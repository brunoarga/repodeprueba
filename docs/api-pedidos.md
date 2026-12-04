# Diseño de la API de Pedidos · Feria Andina

Documento de diseño técnico aprobado mediante cadena incremental de 4 pasos (Modelo de datos → Contrato de endpoints → Estructura en Express → Validaciones y errores). Sirve como insumo directo para la implementación en `api/`.

## Convenciones aplicables (`AGENTS.md`)

- **Stack**: Express + TypeScript (`strict: true`, prohibido `any`) + SQLite (`node:sqlite`), sin agregar dependencias externas nuevas.
- **Seguridad SQL**: consultas 100 % parametrizadas (`?`), sin concatenación de strings y sin `SELECT *` (proyección explícita de columnas públicas).
- **Errores uniformes**: todas las respuestas de error usan `{ "error": string }`.
- **Paginación**: límite acotado de 20 registros por página con orden determinista (`ORDER BY id ASC`).
- **Precios**: montos enteros en pesos argentinos (ARS).

---

## 1. Modelo de datos

### Esquema SQLite (`node:sqlite`)

Al abrir la conexión se habilita integridad referencial con `PRAGMA foreign_keys = ON;`.

```sql
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS cooperativas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL,
  localidad TEXT NOT NULL DEFAULT '',
  activa INTEGER NOT NULL DEFAULT 1 CHECK (activa IN (0, 1)),
  creado_en TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS productos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  cooperativa_id INTEGER NOT NULL REFERENCES cooperativas(id),
  nombre TEXT NOT NULL,
  precio INTEGER NOT NULL,
  stock INTEGER NOT NULL,
  costo_interno INTEGER NOT NULL DEFAULT 0,
  notas_privadas TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS pedidos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  cooperativa_id INTEGER NOT NULL REFERENCES cooperativas(id),
  cliente_nombre TEXT NOT NULL,
  cliente_contacto TEXT NOT NULL,
  estado TEXT NOT NULL DEFAULT 'pendiente'
    CHECK (estado IN ('pendiente', 'confirmado', 'preparando', 'entregado', 'cancelado')),
  total INTEGER NOT NULL CHECK (total >= 0),
  creado_en TEXT NOT NULL DEFAULT (datetime('now')),
  actualizado_en TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS pedido_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  pedido_id INTEGER NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
  producto_id INTEGER NOT NULL REFERENCES productos(id),
  cantidad INTEGER NOT NULL CHECK (cantidad > 0),
  precio_unitario INTEGER NOT NULL CHECK (precio_unitario >= 0),
  UNIQUE (pedido_id, producto_id)
);
```

### Columnas públicas vs. internas en `productos`

- **Públicas**: `id`, `nombre`, `precio`, `stock`.
- **Internas** *(nunca se exponen en el catálogo)*: `cooperativa_id`, `costo_interno`, `notas_privadas`.

### Relaciones

```mermaid
erDiagram
  cooperativas ||--o{ productos : "ofrece"
  cooperativas ||--o{ pedidos : "recibe"
  pedidos ||--|{ pedido_items : "contiene"
  productos ||--o{ pedido_items : "referenciado_en"
```

### Reglas de dominio

1. **Un pedido pertenece a una única cooperativa**: todos los `producto_id` de `pedido_items` deben corresponder al `cooperativa_id` del pedido.
2. **Snapshot de precio**: `precio_unitario` y `total` se calculan y persisten en el servidor al crear el pedido; nunca se aceptan precios enviados por el cliente.
3. **Consistencia de stock**:
   - Al crear un pedido se descuenta `stock` de cada producto dentro de una transacción (`BEGIN` / `COMMIT` / `ROLLBACK`).
   - Al cancelar un pedido desde `pendiente`, `confirmado` o `preparando`, se restaura el stock de sus ítems en la misma transacción.
4. **Ciclo de vida de estados**:
   - `pendiente` → `confirmado` | `cancelado`
   - `confirmado` → `preparando` | `cancelado`
   - `preparando` → `entregado` | `cancelado`
   - `entregado` y `cancelado` son estados finales.

---

## 2. Contrato de endpoints

- **Ruta base**: `/api/pedidos`
- **Content-Type**: `application/json`
- **Formato de error**: `{ "error": "Mensaje descriptivo" }`

### 2.1. Crear un pedido

- **Método y ruta**: `POST /api/pedidos`
- **Body**:

```json
{
  "cooperativaId": 1,
  "clienteNombre": "María López",
  "clienteContacto": "maria@ejemplo.com",
  "items": [
    { "productoId": 1, "cantidad": 2 },
    { "productoId": 2, "cantidad": 1 }
  ]
}
```

- **Respuesta exitosa — `201 Created`**:

```json
{
  "id": 10,
  "cooperativaId": 1,
  "clienteNombre": "María López",
  "clienteContacto": "maria@ejemplo.com",
  "estado": "pendiente",
  "total": 16200,
  "creadoEn": "2026-12-04T19:20:00Z",
  "actualizadoEn": "2026-12-04T19:20:00Z",
  "items": [
    {
      "productoId": 1,
      "nombreProducto": "Yerba mate orgánica 500g",
      "cantidad": 2,
      "precioUnitario": 4500,
      "subtotal": 9000
    },
    {
      "productoId": 2,
      "nombreProducto": "Miel de monte 1kg",
      "cantidad": 1,
      "precioUnitario": 7200,
      "subtotal": 7200
    }
  ]
}
```

- **Errores**: `400 Bad Request` (datos inválidos), `404 Not Found` (cooperativa inactiva/inexistente o producto inexistente), `409 Conflict` (producto de otra cooperativa o stock insuficiente).

### 2.2. Consultar un pedido por ID

- **Método y ruta**: `GET /api/pedidos/:id`
- **Parámetros de ruta**: `id` (entero positivo).
- **Respuesta exitosa — `200 OK`**: misma estructura JSON que la respuesta de `POST /api/pedidos` (cabecera + `items`).
- **Errores**: `400 Bad Request` (`id` inválido), `404 Not Found` (pedido inexistente).

### 2.3. Listar pedidos por cooperativa (paginado)

- **Método y ruta**: `GET /api/pedidos`
- **Query params**:
  - `cooperativaId` *(obligatorio, entero positivo)*
  - `pagina` *(opcional, entero positivo, por defecto `1`)*
  - `estado` *(opcional, `pendiente | confirmado | preparando | entregado | cancelado`)*
- **Paginación**: 20 registros por página, `ORDER BY id ASC`.
- **Respuesta exitosa — `200 OK`**:

```json
{
  "pedidos": [
    {
      "id": 10,
      "cooperativaId": 1,
      "clienteNombre": "María López",
      "clienteContacto": "maria@ejemplo.com",
      "estado": "pendiente",
      "total": 16200,
      "creadoEn": "2026-12-04T19:20:00Z",
      "actualizadoEn": "2026-12-04T19:20:00Z"
    }
  ],
  "pagina": 1,
  "porPagina": 20
}
```

- **Errores**: `400 Bad Request` (`cooperativaId`, `pagina` o `estado` inválidos).

### 2.4. Cambiar el estado de un pedido

- **Método y ruta**: `PATCH /api/pedidos/:id/estado`
- **Parámetros de ruta**: `id` (entero positivo).
- **Body**:

```json
{
  "estado": "confirmado"
}
```

- **Respuesta exitosa — `200 OK`**:

```json
{
  "id": 10,
  "estadoAnterior": "pendiente",
  "estado": "confirmado",
  "actualizadoEn": "2026-12-04T19:25:00Z"
}
```

- **Errores**: `400 Bad Request` (`id` o `estado` inválidos), `404 Not Found` (pedido inexistente), `409 Conflict` (transición de estado no permitida).

---

## 3. Estructura en Express

```text
api/src/
├── app.ts                          # Monta /api/productos, /api/pedidos y middleware global de errores
├── db.ts                           # SQLite (node:sqlite), PRAGMA foreign_keys = ON y DDL de tablas
├── server.ts                       # Arranque del servidor HTTP
├── middlewares/
│   └── error.middleware.ts         # Centraliza respuestas de error en formato { error: string }
├── productos/                      # Módulo existente (sin cambios de contrato)
│   ├── productos.repository.ts
│   ├── productos.router.ts
│   ├── productos.test.ts
│   └── productos.types.ts
└── pedidos/                        # Nuevo módulo de pedidos por capas
    ├── routes/
    │   └── pedidos.routes.ts       # Mapea endpoints HTTP -> validadores -> controladores
    ├── validators/
    │   └── pedidos.validator.ts    # Valida params, query y body con unknown + narrowing
    ├── controllers/
    │   └── pedidos.controller.ts   # Orquesta req/res HTTP y devuelve 200 / 201
    ├── services/
    │   └── pedidos.service.ts      # Lógica de negocio: totales, stock, transiciones y transacciones
    ├── repositories/
    │   └── pedidos.repository.ts   # Consultas SQLite parametrizadas (?) sin SELECT *
    ├── types/
    │   └── pedidos.types.ts        # Tipos de dominio, DTOs y clase ErrorAplicacion
    └── pedidos.test.ts             # Tests de integración con Supertest (200/201, 400, 404, 409)
```

### Flujo de una petición

```mermaid
flowchart LR
  R["routes/pedidos.routes.ts"] --> V["validators/pedidos.validator.ts"]
  V --> C["controllers/pedidos.controller.ts"]
  C --> S["services/pedidos.service.ts"]
  S --> P["repositories/pedidos.repository.ts"]
  P --> DB[("SQLite (db.ts)")]
  V -. "400" .-> E["middlewares/error.middleware.ts"]
  S -. "404 / 409" .-> E
  C -. "500" .-> E
```

### Responsabilidades por capa

- **`routes/`**: registra `POST /`, `GET /`, `GET /:id` y `PATCH /:id/estado` en `/api/pedidos`.
- **`validators/`**: valida todos los datos de entrada (`params`, `query`, `body`) antes de acceder a la base de datos.
- **`controllers/`**: recibe datos validados y tipados, llama a `services/` y envía respuestas `200`/`201`; delega errores vía `next(err)`.
- **`services/`**: ejecuta reglas de negocio, verificación de cooperativa/productos/stock, cálculo de totales, control de transiciones y transacciones SQLite.
- **`repositories/`**: única capa con acceso a `DatabaseSync`; consultas parametrizadas (`?`) con proyección explícita de columnas.
- **`middlewares/error.middleware.ts`**: traduce errores de JSON malformado (`400`), `ErrorAplicacion` (`400`/`404`/`409`) y errores no controlados (`500`) al formato `{ error: string }`.

---

## 4. Validaciones y errores

### Reglas transversales

- Toda validación de formato y tipo ocurre en `validators/` antes de consultar SQLite (`400`).
- JSON malformado en `express.json()` responde `400 { "error": "El cuerpo de la solicitud no es un JSON válido." }`.
- Errores inesperados responden `500 { "error": "Error interno del servidor." }` sin exponer detalles internos.

### Matriz de validaciones por endpoint

#### `POST /api/pedidos`

| Campo / Regla | Capa | Condición válida | HTTP | Ejemplo de mensaje `error` |
|---|---|---|---|---|
| `body` | Validator | Objeto JSON no nulo | `400` | `"El cuerpo de la solicitud es obligatorio."` |
| `cooperativaId` | Validator | Entero seguro `>= 1` | `400` | `"El campo cooperativaId debe ser un entero positivo."` |
| `clienteNombre` | Validator | String con `trim().length` entre 2 y 120 | `400` | `"El campo clienteNombre es obligatorio y debe tener entre 2 y 120 caracteres."` |
| `clienteContacto` | Validator | String con `trim().length` entre 3 y 150 | `400` | `"El campo clienteContacto es obligatorio y debe tener entre 3 y 150 caracteres."` |
| `items` | Validator | Array no vacío (1 a 50 ítems) | `400` | `"El pedido debe incluir al menos un ítem."` |
| `items[i].productoId` | Validator | Entero seguro `>= 1`, sin duplicados | `400` | `"Cada ítem debe tener un productoId entero positivo y sin duplicados."` |
| `items[i].cantidad` | Validator | Entero seguro `>= 1` | `400` | `"La cantidad de cada ítem debe ser un entero positivo."` |
| Existencia cooperativa | Service | Cooperativa existente y `activa = 1` | `404` | `"No se encontró una cooperativa activa con el id indicado."` |
| Existencia productos | Service | Todos los `productoId` existen | `404` | `"El producto con id <X> no existe."` |
| Pertenencia cooperativa | Service | Todos los productos pertenecen a `cooperativaId` | `409` | `"El producto con id <X> no pertenece a la cooperativa indicada."` |
| Stock suficiente | Service | `producto.stock >= item.cantidad` (en transacción) | `409` | `"Stock insuficiente para el producto <nombre> (disponible: <N>)."` |

#### `GET /api/pedidos/:id`

| Campo / Regla | Capa | Condición válida | HTTP | Ejemplo de mensaje `error` |
|---|---|---|---|---|
| `params.id` | Validator | Entero positivo (`/^[1-9]\d*$/`) | `400` | `"El parámetro id debe ser un entero positivo."` |
| Existencia del pedido | Service | Pedido existente en `pedidos` | `404` | `"No se encontró el pedido solicitado."` |

#### `GET /api/pedidos`

| Campo / Regla | Capa | Condición válida | HTTP | Ejemplo de mensaje `error` |
|---|---|---|---|---|
| `query.cooperativaId` | Validator | Obligatorio, entero positivo (`/^[1-9]\d*$/`) | `400` | `"El parámetro cooperativaId es obligatorio y debe ser un entero positivo."` |
| `query.pagina` | Validator | Opcional; si se envía, entero positivo (default `1`) | `400` | `"El parámetro pagina debe ser un entero positivo."` |
| `query.estado` | Validator | Opcional; uno de los 5 estados válidos | `400` | `"El parámetro estado no es válido."` |

#### `PATCH /api/pedidos/:id/estado`

| Campo / Regla | Capa | Condición válida | HTTP | Ejemplo de mensaje `error` |
|---|---|---|---|---|
| `params.id` | Validator | Entero positivo (`/^[1-9]\d*$/`) | `400` | `"El parámetro id debe ser un entero positivo."` |
| `body.estado` | Validator | Obligatorio, uno de los 5 estados válidos | `400` | `"El campo estado debe ser uno de: pendiente, confirmado, preparando, entregado, cancelado."` |
| Existencia del pedido | Service | Pedido existente en `pedidos` | `404` | `"No se encontró el pedido solicitado."` |
| Transición permitida | Service | Permitida según la tabla de transiciones | `409` | `"No se puede cambiar el estado de '<actual>' a '<nuevo>'."` |

### Tabla de transiciones de estado

| Estado actual | Transiciones válidas (`200 OK`) | Efecto en stock | Cualquier otro destino |
|---|---|---|---|
| `pendiente` | `confirmado`, `cancelado` | Si pasa a `cancelado`, restaura stock | `409 Conflict` |
| `confirmado` | `preparando`, `cancelado` | Si pasa a `cancelado`, restaura stock | `409 Conflict` |
| `preparando` | `entregado`, `cancelado` | Si pasa a `cancelado`, restaura stock | `409 Conflict` |
| `entregado` | *(ninguna — estado final)* | Sin cambios | `409 Conflict` |
| `cancelado` | *(ninguna — estado final)* | Sin cambios | `409 Conflict` |

---

## 5. Siguiente paso (Clase en vivo 2)

Al convertir este diseño en código:
1. Actualizar `api/src/db.ts` con `PRAGMA foreign_keys = ON`, las nuevas tablas y datos semilla de `cooperativas`.
2. Implementar las capas en orden de menor a mayor acoplamiento: `types` → `validators` → `repositories` → `services` → `controllers` → `routes` → `error.middleware.ts`.
3. Cubrir cada endpoint en `api/src/pedidos/pedidos.test.ts` con Supertest (`200`/`201`, `400`, `404`, `409`).
4. Verificar con `npm --prefix api run build` y `npm --prefix api test`.
