# Ticket 1: Modelo de datos para Candidatos

**Épica:** Añadir Candidato al Sistema
**Tipo:** Backend / DB
**Depende de:** -
**Bloquea a:** Ticket 2 (Backend)

## Descripción

Crear el esquema de base de datos (Prisma + PostgreSQL) necesario para almacenar candidatos, su educación, experiencia laboral y el documento de CV.

## Alcance

- Definir modelos Prisma en `backend/prisma/schema.prisma`:
  - `Candidate`: firstName, lastName, email (unique), phone, address, createdAt, updatedAt.
  - `Education`: institution, title, startDate, endDate, candidateId (FK 1:N).
  - `WorkExperience`: company, position, description, startDate, endDate, candidateId (FK 1:N).
  - `Resume` (o campo en Candidate): filePath/fileName, mimeType (pdf/docx), uploadedAt, candidateId (FK 1:1 o 1:N).
- Relaciones `onDelete: Cascade` desde Education/WorkExperience/Resume hacia Candidate.
- Generar migración: `npx prisma migrate dev --name add_candidate_tables`.
- Regenerar cliente: `npm run prisma:generate`.
- No incluir lógica de negocio ni endpoints (eso es el Ticket 2).

## Criterios de aceptación

- [ ] `schema.prisma` incluye los modelos y relaciones descritos.
- [ ] La migración se aplica limpiamente sobre el contenedor de PostgreSQL (`docker-compose up -d`).
- [ ] `email` de `Candidate` tiene constraint `@unique`.
- [ ] Campos obligatorios (firstName, lastName, email) son `NOT NULL`.
- [ ] El cliente Prisma generado compila sin errores (`npm run build`).

## Notas técnicas

- Mantener el modelo `User` existente sin cambios.
- Usar tipos `DateTime` de Prisma para fechas.
- Considerar índice en `email` para búsquedas rápidas (ya cubierto por `@unique`).
