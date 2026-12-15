# Feria Andina

Aplicación full-stack del catálogo y gestión de pedidos de **Feria Andina**, organizada en dos paquetes independientes:
- **`api/`**: API REST con Node.js 22, Express 5, TypeScript (`strict: true`) y SQLite nativo (`node:sqlite`).
- **`web/`**: Front-end con React 19, TypeScript (`strict: true`), Redux Toolkit, Vite y CSS Modules.

## Requisitos previos

- **Node.js 22 o superior** (requerido por el módulo nativo `node:sqlite`).
- **npm 10 o superior**.
- **Git** (para clonar el repositorio).

## Instalación

```bash
git clone https://github.com/brunoarga/repodeprueba.git Feria-Andina
cd Feria-Andina
npm --prefix api ci
npm --prefix web ci
```

*(Si preferís instalar sin lockfile estricto, podés usar `npm --prefix api install` y `npm --prefix web install`).*

## Variables de entorno

Existe una plantilla en [`.env.example`](.env.example). El back-end lee actualmente:

| Variable | Obligatoria | Valor por defecto | Descripción |
| :--- | :--- | :--- | :--- |
| `PORT` | No | `3001` | Puerto en el que escucha la API (`api/src/server.ts`) |

- En desarrollo local no es obligatorio crear `.env` si usás el puerto `3001`; si querés cambiarlo, podés exportar `PORT` en tu shell antes de levantar `api/` (por ejemplo en PowerShell: `$env:PORT=4000; npm --prefix api run dev`).
- La base de datos de desarrollo se inicializa actualmente en memoria (`:memory:`) con 5 productos semilla en `api/src/db.ts`.
- **URL de despliegue en producción**: `⚠️ COMPLETAR` *(todavía no configurada en el repositorio)*.

## Ejecución en desarrollo

Abrí dos terminales en la raíz del proyecto:

1. **Back-end (`api/`)** — levanta en `http://localhost:3001`:
   ```bash
   npm --prefix api run dev
   ```
2. **Front-end (`web/`)** — levanta en `http://localhost:5173` (con proxy `/api` hacia `http://localhost:3001`):
   ```bash
   npm --prefix web run dev
   ```

## Tests y verificación de build

```bash
# Back-end: chequeo de tipos TypeScript y suite Vitest + Supertest
npm --prefix api run build
npm --prefix api test

# Front-end: chequeo de tipos + build Vite y suite Vitest + Testing Library
npm --prefix web run build
npm --prefix web test
```

## Contrato de API y documentación

- **Especificación OpenAPI 3.0**: [`docs/openapi.yaml`](docs/openapi.yaml) — documenta todos los endpoints reales (`/api/productos`, `/productos`, `/api/pedidos`, `/pedidos` y `/api/pedidos/:id`).
- **Historial de versiones**: [`CHANGELOG.md`](CHANGELOG.md).
- **Reglas de ingeniería del repositorio**: [`AGENTS.md`](AGENTS.md).
- **Diseño y bitácoras**: [`docs/api-pedidos.md`](docs/api-pedidos.md), [`docs/bitacora-m2.md`](docs/bitacora-m2.md), [`docs/bitacora-m3.md`](docs/bitacora-m3.md) y [`docs/bitacora-m4.md`](docs/bitacora-m4.md).

## Estructura del proyecto

```text
Feria-Andina/
├── .github/workflows/ci.yml        # Pipeline de CI (build + tests en api/ y web/)
├── .agents/skills/                 # Skills reutilizables del equipo
├── api/                            # API REST (Express + TypeScript + node:sqlite)
│   └── src/
│       ├── app.ts                  # Express, montaje de rutas y middleware global de errores
│       ├── db.ts                   # Esquema SQLite (PRAGMA foreign_keys = ON) y datos semilla
│       ├── server.ts               # Arranque del servidor HTTP
│       ├── validacion.ts           # Helper compartido de validación de enteros positivos
│       ├── productos/              # GET /api/productos (paginado, SQL parametrizado)
│       └── pedidos/                # POST /api/pedidos y GET /api/pedidos/:id (stock atómico, A01)
├── web/                            # Front-end (React + Redux Toolkit + CSS Modules)
│   └── src/
│       ├── store.ts                # Store de Redux Toolkit
│       ├── hooks.ts                # Hooks tipados (useAppDispatch / useAppSelector)
│       └── catalogo/               # Slice catalogo, Catalogo, TarjetaProducto y tests RTL
├── docs/
│   ├── openapi.yaml                # Contrato OpenAPI 3.0 sincronizado con el código
│   ├── api-pedidos.md              # Diseño incremental de la API de pedidos
│   └── bitacora-m2..m4.md          # Bitácoras técnicas por módulo
├── .env.example                    # Plantilla de variables de entorno
├── AGENTS.md                       # Convenciones y reglas obligatorias
├── CHANGELOG.md                    # Registro de versiones (Keep a Changelog + SemVer)
└── README.md                       # Guía de instalación, ejecución y pruebas
```
