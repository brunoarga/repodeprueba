---
name: diseno-api-rest-incremental
description: >-
  Diseña y genera una API REST completa y su arquitectura mediante una cadena
  de prompts incremental por fases verificables (dominio, arquitectura,
  contratos, capas de implementación, manejo de errores y pruebas). Usar cuando
  el usuario quiera construir una API REST desde cero o diseñar una cadena de
  prompts paso a paso.
---

# Diseño Incremental de API REST (Cadena de Prompts)

Flujo iterativo para diseñar e implementar una API REST completa dividiendo el trabajo en fases pequeñas, encadenadas y verificables.

## Principio clave

No generar toda la API en un solo paso monolítico. Cada fase toma como entrada el resultado validado de la fase anterior y produce un entregable concreto antes de avanzar.

## Cadena de fases

### Fase 1: Dominio y Requisitos
- Definir entidades principales, relaciones, reglas de negocio y casos de uso.
- Acordar stack tecnológico (lenguaje, framework, base de datos o almacenamiento en memoria).
- **Checkpoint**: Confirmar alcance y entidades con el usuario antes de diseñar carpetas.

### Fase 2: Arquitectura y Estructura de Carpetas
- Proponer arquitectura por capas (ej. `routes` -> `controllers` -> `services` -> `repositories` -> `models`/`schemas`).
- Definir responsabilidades de cada capa y flujo de dependencias.
- **Checkpoint**: Validar el árbol de directorios y la separación de responsabilidades.

### Fase 3: Contrato de la API (Endpoints y Esquemas)
- Especificar rutas REST, métodos HTTP, códigos de estado, parámetros, payloads de entrada y respuestas de éxito/error.
- Documentar DTOs/esquemas de validación (y especificación OpenAPI si aplica).
- **Checkpoint**: Verificar consistencia REST (recursos en plural, verbos HTTP adecuados, códigos `200/201/204/400/404/409/500`).

### Fase 4: Implementación por Capas
- Implementar en orden de menor a mayor acoplamiento:
  1. Modelos / tipos / validadores.
  2. Repositorio / capa de datos.
  3. Servicios con lógica de negocio.
  4. Controladores y rutas.
  5. Middleware global de errores y configuración de la app.
- **Checkpoint**: Revisar que cada capa respete las convenciones del proyecto.

### Fase 5: Validación y Pruebas
- Crear pruebas unitarias para la lógica de negocio y pruebas de integración para los endpoints críticos (casos exitosos y de error).
- Ejecutar el servidor o la suite de pruebas y verificar cada endpoint.

### Fase 6: Documentación y Siguientes Pasos
- Documentar cómo instalar, configurar y ejecutar la API (ej. en `README.md` y ejemplos `curl`/HTTP).
- Proponer mejoras futuras (autenticación, paginación, logging, persistencia real) sin mezclarlas con el MVP actual.
