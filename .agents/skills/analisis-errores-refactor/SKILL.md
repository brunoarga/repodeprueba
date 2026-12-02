---
name: analisis-errores-refactor
description: >-
  Analiza mensajes de error, logs y stack traces para diagnosticar la causa
  raíz, proponer y validar correcciones seguras, y aplicar refactorizaciones
  limpias. Usar cuando el usuario comparta un error o stack trace, reporte un
  bug o pida corregir y refactorizar código problemático.
---

# Análisis de Errores, Stack Traces y Refactorización

Procedimiento sistemático para diagnosticar fallos, corregir su causa raíz con evidencia y mejorar la calidad del código sin introducir regresiones.

## Flujo de trabajo

1. **Leer y descomponer el error / stack trace**:
   - Identificar tipo de error, mensaje exacto y archivo/línea donde se origina.
   - Separar los frames propios del proyecto de los frames internos de librerías o del runtime.
2. **Inspeccionar el código y el contexto**:
   - Leer las líneas señaladas en el stack trace y las llamadas previas relevantes.
   - Revisar entradas, tipos de datos, estado compartido, asincronía o configuración involucrada.
3. **Diagnosticar la causa raíz**:
   - Distinguir claramente entre el **síntoma** (dónde explota) y la **causa raíz** (por qué llegó un estado inválido ahí).
   - Explicar el diagnóstico de forma concisa antes de modificar código.
4. **Proponer la solución y alternativas**:
   - Presentar la corrección mínima y segura para resolver el bug.
   - Si el error revela un problema de diseño (duplicación, acoplamiento, validación faltante), proponer una refactorización separada indicando sus beneficios y riesgos.
5. **Aplicar y validar la corrección**:
   - Aplicar el cambio de forma acotada.
   - Validar mediante reproducción del escenario original, pruebas automatizadas existentes o un nuevo test de regresión que cubra el caso fallido.
6. **Refactorizar de forma controlada (si aplica)**:
   - Solo después de confirmar que el bug está resuelto y las pruebas pasan, aplicar mejoras de legibilidad, tipado o modularidad.
   - Volver a ejecutar las pruebas tras refactorizar para garantizar que el comportamiento se mantiene intacto.

## Formato de reporte de diagnóstico

- **Error detectado**: Tipo y ubicación exacta.
- **Causa raíz**: Explicación breve de por qué ocurre.
- **Corrección aplicada**: Qué se cambió y por qué resuelve el problema.
- **Validación**: Cómo se comprobó que el error desapareció y no hubo regresiones.
- **Refactorización sugerida / aplicada**: Mejoras estructurales opcionales para evitar errores similares.
