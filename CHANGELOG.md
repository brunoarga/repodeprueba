# Changelog

Todos los cambios notables de **Feria Andina** se documentan en este archivo siguiendo el formato [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y versionado semántico [SemVer](https://semver.org/lang/es/).

## [Unreleased]

### Planned
- Autenticación simple con roles `cooperativa` y `comprador` (RF1).
- ABM completo de productos (RF2), listado/cambio de estado de pedidos (RF4) y panel de ventas por producto y mes (RF5).

## [0.2.0] - 2026-12-14

> **Justificación SemVer (`MINOR`)**: agrega nueva funcionalidad retrocompatible (`POST /api/pedidos`, `GET /api/pedidos/:id`, contrato OpenAPI 3.0, plantilla `.env.example` y endurecimiento de CI) y correcciones de seguridad sin romper el contrato público existente de `GET /api/productos`.

### Added
- Endpoints `POST /api/pedidos` (alias `/pedidos`) y `GET /api/pedidos/:id` con creación transaccional en SQLite (`BEGIN IMMEDIATE` / `COMMIT` / `ROLLBACK`) y descuento atómico de stock (`c3c0c7a`).
- Reglas de negocio puras de stock, cálculo de totales y transiciones de estado (`recibido → preparado → entregado`) con 7 tests unitarios de casos borde y 5 tests de integración con Supertest (`c3c0c7a`, `74d4e74`).
- Contrato `docs/openapi.yaml` (OpenAPI 3.0.3) sincronizado con las rutas reales implementadas en `api/src/`, plantilla `.env.example` y guía reproducible en `README.md` (`a76b57a`).
- Bitácora de calidad pre-deploy en `docs/bitacora-m4.md` (`e2f41c8`, `01b18fd`).

### Changed
- Refactor de validaciones en `api/src/pedidos/pedidos.router.ts` eliminando números mágicos y extrayendo `LIMITES_PEDIDO`, `validarTextoEnRango` y `validarItemsPedido` (`34ca4bd`).
- Extracción del helper compartido `parsearEnteroPositivo` en `api/src/validacion.ts` para eliminar duplicación entre routers (`c6f1e45`).
- Endurecimiento de `.github/workflows/ci.yml` con permisos mínimos (`permissions: contents: read`) y actualización a `actions/checkout@v7` y `actions/setup-node@v7`.

### Security
- **OWASP A01:2025 (Broken Access Control)**: validación estricta de pertenencia de cada producto a la `cooperativaId` del pedido en `POST /api/pedidos`, respondiendo `403 Forbidden` sin alterar el stock de otras cooperativas (`74d4e74`).
- **OWASP A10:2025 (Mishandling of Exceptional Conditions)**: middleware global de errores en `api/src/app.ts` que devuelve `400 { error }` ante JSON malformado y `500 { error }` ante fallos inesperados sin exponer stack traces (`74d4e74`).

## [0.1.0] - 2026-12-04

### Added
- Estructura inicial full-stack (`api/` con Express + TypeScript + `node:sqlite`, `web/` con React + TypeScript + Redux Toolkit + CSS Modules) y pipeline inicial de CI (`b26cbaa`).
- Endpoint `GET /api/productos` (alias `/productos`) paginado de a 20 registros con SQL parametrizado y proyección de columnas públicas (`b26cbaa`).
- Componentes `Catalogo` y `TarjetaProducto` con tests en Testing Library (`b26cbaa`).
- Diseño incremental de la API de pedidos (`docs/api-pedidos.md`), skills del proyecto en `.agents/skills/` y bitácoras M2 y M3 (`cbeb32f`).
