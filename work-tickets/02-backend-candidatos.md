# Ticket 2: Backend para alta de candidatos

**Épica:** Añadir Candidato al Sistema
**Tipo:** Backend
**Depende de:** Ticket 1 (DB)
**Bloquea a:** Ticket 3 (Frontend)

## Descripción

Implementar el endpoint y la lógica necesaria para recibir, validar y persistir los datos del formulario de alta de candidato, incluyendo la carga del CV.

## Alcance

- Endpoint `POST /candidates` en Express (nuevo router, ej. `src/routes/candidates.ts`).
- Validación de payload (ej. con `express-validator` o `zod`):
  - Campos obligatorios: firstName, lastName, email.
  - Formato válido de email.
  - Formato válido de teléfono (opcional pero si viene, validar patrón).
  - Arrays de `education` y `workExperience` opcionales, validando estructura si están presentes.
- Carga de CV:
  - Middleware `multer` para recibir `multipart/form-data`.
  - Aceptar únicamente `.pdf` y `.docx` (validar mimetype y extensión).
  - Límite de tamaño de archivo de 1MB.
  - Guardar archivo en disco (`uploads/`), y persistir referencia en DB.
- Persistencia con Prisma: crear `Candidate` junto con sus `Education`, `WorkExperience` y `Resume` en una transacción (`prisma.$transaction`).
- Manejo de errores:
  - 400 para validación fallida (payload claro con detalle de errores por campo).
  - 409 si el email ya existe.
  - 500 para errores inesperados (conexión DB, IO de archivo), con mensaje genérico al cliente y log en servidor.
- Respuesta 201 con el candidato creado (sin exponer paths internos del filesystem).

## Criterios de aceptación

- [ ] `POST /candidates` crea el candidato y devuelve 201 con los datos guardados.
- [ ] Falta de campos obligatorios devuelve 400 con detalle de qué campo falla.
- [ ] Email duplicado devuelve 409.
- [ ] Subida de archivo distinto a PDF/DOCX es rechazada con 400.
- [ ] Archivo mayor al límite de tamaño es rechazado con 400.
- [ ] Error simulado de DB devuelve 500 con mensaje genérico (no detalles internos).
- [ ] Tests en `src/tests/` cubren: caso feliz, validación de campos, email duplicado, archivo inválido.
- [ ] `npx eslint .` sin errores.

## Notas técnicas

- Reutilizar instancia `prisma` exportada desde `src/index.ts`.
- Sanitizar nombre de archivo antes de guardarlo (evitar path traversal).
- Dejar preparado el endpoint para CORS desde `frontend` (puerto 3000 → 3010).
