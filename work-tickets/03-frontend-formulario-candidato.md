# Ticket 3: UI del formulario de añadir candidato

**Épica:** Añadir Candidato al Sistema
**Tipo:** Frontend
**Depende de:** Ticket 2 (Backend)
**Bloquea a:** -

## Descripción

Implementar la interfaz de usuario para que el reclutador pueda añadir un candidato desde el dashboard, incluyendo formulario, validaciones, carga de CV y feedback de confirmación/error.

## Alcance

- Botón/enlace "Añadir candidato" visible en la página principal del dashboard.
- Formulario (nuevo componente, ej. `frontend/src/components/AddCandidateForm.tsx`) con campos:
  - Nombre, apellido, correo electrónico, teléfono, dirección.
  - Sección repetible de educación (institución, título, fechas).
  - Sección repetible de experiencia laboral (empresa, puesto, descripción, fechas).
  - Input de carga de archivo restringido a `.pdf`/`.docx`.
- Validación en cliente antes de enviar:
  - Campos obligatorios no vacíos.
  - Formato de email válido.
  - Tipo de archivo válido (feedback inmediato si no lo es).
- Integración con `POST /candidates` del backend (fetch/axios, `multipart/form-data`).
- Estados de UI:
  - Mensaje de confirmación al añadir exitosamente (y limpiar/cerrar formulario).
  - Mensaje de error claro ante fallos de red o respuesta de error del servidor (400/409/500), mostrando el detalle relevante cuando aplica (ej. email duplicado).
  - Estado de carga (spinner/disable submit) mientras se envía.
- Accesibilidad y responsive:
  - Labels asociados a inputs, mensajes de error anunciados (aria-live o similar).
  - Formulario usable en mobile y desktop, y probado en un navegador principal (Chrome).

## Criterios de aceptación

- [ ] El botón "Añadir candidato" es visible y accesible desde el dashboard principal.
- [ ] El formulario muestra todos los campos requeridos por la historia de usuario.
- [ ] Enviar con campos obligatorios vacíos muestra errores de validación sin llamar al backend.
- [ ] Email con formato inválido es rechazado en cliente.
- [ ] Subir un archivo no PDF/DOCX muestra error antes de enviar.
- [ ] Envío exitoso muestra mensaje de confirmación.
- [ ] Error del backend (ej. 409 email duplicado) se muestra al usuario con mensaje entendible.
- [ ] Error de conexión (backend caído) muestra mensaje de error de red.
- [ ] Tests en `frontend/src/tests/` cubren render del formulario, validación de campos y manejo de éxito/error (mock de fetch).
- [ ] Verificado manualmente en el navegador (`npm start`) el flujo completo: abrir formulario → completar → enviar → confirmación.

## Notas técnicas

- Mantener consistencia visual con el resto del dashboard existente.
- Dejar como nota para futura iteración (no bloqueante): autocompletado de educación/experiencia basado en datos preexistentes (mencionado en la historia de usuario, no es parte de este ticket).
