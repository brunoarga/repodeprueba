# Feria Andina · Catálogo (Módulo 3)

Proyecto full-stack del catálogo de productos de **Feria Andina**, con back-end en Express + SQLite (`node:sqlite`) y front-end en React + TypeScript + Redux Toolkit.

## Estructura del proyecto

```text
.
├── api/                         # API REST (Express + TypeScript + node:sqlite)
│   └── src/
│       ├── app.ts               # Configuración de Express y montaje de rutas
│       ├── db.ts                # Esquema SQLite y datos iniciales
│       ├── server.ts            # Arranque del servidor en desarrollo
│       └── productos/
│           ├── productos.types.ts
│           ├── productos.repository.ts  # Consultas SQL parametrizadas
│           ├── productos.router.ts      # GET /api/productos y validaciones
│           └── productos.test.ts        # Tests de integración con Supertest
├── web/                         # Front-end (React + TypeScript + Redux Toolkit)
│   └── src/
│       ├── store.ts             # Store Redux Toolkit
│       ├── hooks.ts             # useAppDispatch y useAppSelector tipados
│       └── catalogo/
│           ├── types.ts
│           ├── catalogoSlice.ts         # createAsyncThunk cargarProductos
│           ├── Catalogo.tsx
│           ├── Catalogo.module.css
│           ├── TarjetaProducto.tsx
│           ├── TarjetaProducto.module.css
│           └── TarjetaProducto.test.tsx # Tests con Testing Library
└── docs/
    └── bitacora-m3.md           # Registro de decisiones, pruebas y aprendizajes
```

## API · `GET /api/productos` (alias `GET /productos`)

Devuelve los productos de una cooperativa paginados de a **20** registros, exponiendo solo las columnas que consume el front-end (`id`, `nombre`, `precio`, `stock`).

### Parámetros de query

| Parámetro | Obligatorio | Validación | Descripción |
| :--- | :--- | :--- | :--- |
| `cooperativaId` | Sí | Entero positivo (`>= 1`) | Filtra los productos por cooperativa |
| `pagina` | No (default `1`) | Entero positivo (`>= 1`) | Página solicitada (20 resultados por página) |

### Respuestas

- **`200 OK`**:
  ```json
  {
    "productos": [
      { "id": 1, "nombre": "Yerba mate orgánica 500g", "precio": 4500, "stock": 18 }
    ],
    "pagina": 1,
    "porPagina": 20
  }
  ```
- **`400 Bad Request`**:
  ```json
  {
    "error": "El parámetro cooperativaId es obligatorio."
  }
  ```

## Comandos

### Back-end (`api/`)
```bash
npm --prefix api install
npm --prefix api test
npm --prefix api run build
npm --prefix api run dev
```

### Front-end (`web/`)
```bash
npm --prefix web install
npm --prefix web test
npm --prefix web run build
npm --prefix web run dev
```
