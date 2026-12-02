---
name: prompt-estructurado
description: >-
  Construye, revisa y mejora prompts estructurados usando los 5 pilares:
  rol, objetivo, contexto, restricciones y formato de salida. Usar cuando el
  usuario quiera redactar un prompt efectivo, refinar una instrucción ambigua
  o estandarizar prompts para tareas de desarrollo con IA.
---

# Prompt Estructurado

Guía para diseñar prompts claros, reproducibles y de alta precisión aplicando la estructura de 5 componentes.

## Flujo de trabajo

1. **Identificar la necesidad**: Determinar qué tarea quiere resolver el usuario y qué nivel de detalle falta en su idea inicial. Si faltan datos clave (lenguaje, audiencia, criterio de éxito), hacer preguntas breves antes de redactar.
2. **Construir los 5 bloques obligatorios**:
   - **Rol**: Quién es la IA y qué especialidad o criterio adopta (ej. "Actúa como arquitecto backend senior especializado en Node.js y APIs REST").
   - **Objetivo**: Qué debe lograr exactamente, expresado con un verbo de acción concreto y verificable.
   - **Contexto**: Información del proyecto, stack tecnológico, archivos relevantes, estado actual y convenciones aplicables.
   - **Restricciones**: Límites explícitos (qué evitar, librerías prohibidas o permitidas, estándares de seguridad, longitud, compatibilidad, no inventar datos).
   - **Formato de salida**: Estructura exacta esperada (Markdown, JSON con esquema, código listo para pegar, tabla comparativa, diff, etc.).
3. **Revisar con la lista de verificación**:
   - ¿El objetivo es medible y sin ambigüedades?
   - ¿El contexto incluye solo lo relevante sin ruido innecesario?
   - ¿Las restricciones previenen errores comunes o suposiciones no deseadas?
   - ¿El formato de salida permite usar la respuesta directamente?
4. **Entregar el resultado**: Presentar el prompt final dentro de un bloque de código listo para copiar, acompañado de una breve explicación de por qué se incluyó cada sección si el usuario está practicando o aprendiendo.

## Plantilla base

```markdown
### Rol
[Especialidad, nivel de experiencia y enfoque]

### Objetivo
[Tarea concreta y resultado esperado]

### Contexto
- Proyecto / dominio: [...]
- Stack y versiones: [...]
- Convenciones relevantes: [...]

### Restricciones
- [Regla o límite 1]
- [Regla o límite 2]

### Formato de salida
[Estructura exacta esperada para la respuesta]
```
