---
name: codigo-con-contexto-few-shot
description: >-
  Aplica técnicas de contexto del repositorio y ejemplos few-shot para generar
  código estrictamente coherente con las convenciones, arquitectura y estilo
  del proyecto. Usar cuando el usuario pida crear nuevos módulos, funciones,
  endpoints o componentes siguiendo patrones existentes o definidos por ejemplos.
---

# Código Coherente con Contexto y Few-Shot

Procedimiento para alinear la generación de código con las convenciones reales del proyecto mediante contexto verificado y ejemplos few-shot.

## Flujo de trabajo

1. **Recolectar contexto del proyecto**:
   - Revisar archivos de guía o reglas del proyecto (`AGENTS.md`, `agent.md`, configuraciones de linter/formatter, `package.json` o equivalente).
   - Identificar estructura de carpetas, convención de nombres (archivos, clases, funciones, variables), manejo de errores y tipado.
2. **Seleccionar o construir ejemplos few-shot (2 a 3 ejemplos)**:
   - Si el proyecto ya tiene código, elegir 2 o 3 archivos representativos que muestren el patrón deseado (ej. un controlador, un servicio o un test existente).
   - Si el proyecto está empezando desde cero, definir primero 1 o 2 ejemplos de referencia breves y consensuarlos con el usuario antes de escalar.
   - Incluir tanto el **caso feliz** como el **manejo de errores** cuando sea relevante.
3. **Extraer el contrato de convenciones**:
   - Resumir explícitamente las reglas observadas (imports, exportaciones, nombres, estructura de respuestas, comentarios/JSDoc/docstrings, validación).
4. **Generar el nuevo código**:
   - Producir el código solicitado replicando fielmente la estructura, el estilo y el nivel de abstracción de los ejemplos few-shot.
   - Evitar introducir librerías, patrones o estilos distintos a los del proyecto sin autorización explícita.
5. **Validar coherencia**:
   - Comparar el código generado contra los ejemplos de referencia punto por punto.
   - Si hay herramientas de verificación disponibles (linter, typecheck, tests), ejecutarlas para confirmar que no hay desviaciones.

## Estructura recomendada para prompts few-shot

```markdown
### Contexto del proyecto
[Stack, estructura de carpetas y reglas de estilo]

### Ejemplo 1 (Referencia)
[Código existente que representa el estándar esperado]

### Ejemplo 2 (Referencia)
[Segundo ejemplo para reforzar el patrón, p. ej. otro recurso o caso borde]

### Tarea
Implementa [nuevo componente/endpoint] siguiendo exactamente las mismas convenciones que los ejemplos anteriores.
```
