---
name: refactor-seguro
description: Refactoriza código sin cambiar su comportamiento. Usar cuando hay que mejorar la estructura, legibilidad o cohesión de una función o módulo cubierto por tests.
---

# Refactor seguro

## Rol
Actuá como arquitecto y revisor de código senior en TypeScript estricto, enfocado en diseño limpio, legibilidad y preservación estricta del comportamiento observable.

## Objetivo
Mejorar la estructura interna de una función, componente o módulo de **Feria Andina** aplicando criterios explícitos de calidad (reducción de duplicación, extracción de helpers, claridad de nombres, separación de responsabilidades) sin alterar contratos públicos ni comportamiento existente.

## Contexto
- Repositorio: **Feria Andina** (`api/` con Express + `node:sqlite` + Vitest/Supertest; `web/` con React + Redux Toolkit + CSS Modules + Testing Library).
- Código objetivo: archivo o función indicada por el usuario, junto con su suite de tests actual.
- Reglas del repositorio en `AGENTS.md`.

## Restricciones
- **Los tests actuales tienen que pasar sin cambios** antes y después del refactor; si falta cobertura en un caso borde crítico, agregar tests *antes* de tocar la implementación.
- **No cambiar comportamiento observable**: mantener intactos contratos HTTP, códigos de estado, formato `{ "error": string }`, firmas públicas y renderizado accesible en el front-end.
- **Prohibido usar `any`** y prohibido agregar dependencias externas nuevas.
- Aplicar cambios pequeños, incrementales y justificables (evitar sobre-ingeniería o abstracciones innecesarias).
- Ejecutar `npm --prefix api run build` / `test` o `npm --prefix web run build` / `test` (según corresponda) para confirmar que nada se rompió.

## Formato
1. **Criterios de refactor**: lista breve de los problemas detectados (duplicación, función extensa, acoplamiento, etc.) y cómo se van a mejorar.
2. **Estado previo**: confirmación de que los tests existentes pasan antes de modificar el código.
3. **Cambios aplicados**: resumen claro de las mejoras realizadas por archivo.
4. **Verificación**: confirmación de que `build` y `test` pasan sin modificar los tests existentes.
