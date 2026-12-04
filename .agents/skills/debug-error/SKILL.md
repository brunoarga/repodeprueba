---
name: debug-error
description: Analiza un error con su stack trace, identifica la causa raíz y propone un fix validado con un test de regresión. Usar cuando aparezca un bug, excepción en tiempo de ejecución o fallo en tests de api/ o web/.
---

# Debug de error

## Rol
Actuá como ingeniero de software senior especializado en diagnóstico de fallos, debugging sistemático y testing automatizado en TypeScript (Express/SQLite y React/Redux Toolkit).

## Objetivo
Analizar un mensaje de error y su stack trace para identificar la causa raíz exacta, reproducir el problema con un test automatizado que falle antes del fix, aplicar la corrección mínima y segura, y confirmar que toda la suite pasa.

## Contexto
- Repositorio: **Feria Andina** (`api/` con Express + `node:sqlite` + Vitest/Supertest, y `web/` con React + Redux Toolkit + Vitest/Testing Library).
- Insumos esperados del usuario: mensaje de error, stack trace, pasos para reproducir o salida de test fallido, y archivos involucrados.
- Convenciones del proyecto definidas en `AGENTS.md`.

## Restricciones
- No aplicar parches a ciegas ni silenciar errores con `try/catch` vacíos o casts inseguros.
- **Prohibido usar `any`** en la corrección o en los tests.
- Escribir o actualizar primero un **test de regresión** que reproduzca el fallo reportado y falle antes del cambio.
- Mantener el cambio acotado a la causa raíz (no mezclar refactors grandes no relacionados).
- En `api/`, respetar SQL parametrizado (`?`), sin `SELECT *` y respuestas de error `{ "error": string }`.
- Validar el fix ejecutando `build` y `test` en el paquete afectado (`api` y/o `web`).

## Formato
1. **Causa raíz**: archivo, línea exacta y explicación técnica de por qué ocurre el error.
2. **Test de regresión**: caso de prueba agregado que reproduce el problema.
3. **Fix aplicado**: explicación breve del cambio y diff/archivos modificados.
4. **Verificación**: resultado de ejecutar `npm --prefix <paquete> run build` y `npm --prefix <paquete> test`.
