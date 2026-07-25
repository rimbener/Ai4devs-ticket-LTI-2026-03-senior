# Ticket 4: Eliminar boilerplate de Create React App

**Épica:** Añadir Candidato al Sistema
**Tipo:** Frontend / Limpieza
**Depende de:** Ticket 3 (Frontend)
**Bloquea a:** -

## Descripción

El frontend conserva contenido de demostración generado por `create-react-app` (logo giratorio, enlace "Learn React", textos de ejemplo, metadata genérica). Limpiar ese contenido para que el dashboard sea la única pantalla, sin referencias a la plantilla original.

## Alcance

- `src/App.tsx`: eliminar el bloque `<header>` de demo (logo, texto "Edit src/App.tsx...", enlace "Learn React"). El componente debe renderizar únicamente el dashboard (título, botón "Añadir candidato", mensaje de éxito y el formulario).
- `src/App.css`: eliminar las reglas de la demo (`.App-logo`, `@keyframes App-logo-spin`, `.App-header`, `.App-link`) y conservar/adaptar solo los estilos del dashboard.
- `src/logo.svg`: eliminar (ya no se usa).
- `src/tests/App.test.tsx`: eliminar el test `renders learn react link` (contenido que deja de existir); conservar los tests del botón y del formulario.
- `public/manifest.json`: reemplazar `short_name`/`name` genéricos ("React App" / "Create React App Sample") por el nombre del proyecto y quitar las referencias a `logo192.png`/`logo512.png`.
- `public/logo192.png`, `public/logo512.png`: eliminar (ya no referenciados).
- `public/index.html`: actualizar `<title>` y meta `description` genéricos ("React App" / "Web site created using create-react-app") por el nombre del proyecto; quitar el `<link rel="apple-touch-icon">` a `logo192.png`.
- `README.md`: sustituir el README por defecto de CRA (instrucciones genéricas de `npm run eject`, etc.) por una versión breve específica del proyecto, o referenciar `AGENTS.md`.

## Fuera de alcance

- `src/reportWebVitals.ts`, `src/index.tsx`, `src/react-app-env.d.ts`, `src/setupTests.ts`, `src/index.css`, `public/favicon.ico`: son utilidades/infraestructura legítima de CRA (no contenido de demo visual) y se mantienen sin cambios.

## Criterios de aceptación

- [ ] `App.tsx` no contiene el logo, ni el texto de ejemplo, ni el enlace "Learn React".
- [ ] No queda ningún archivo `logo.svg`, `logo192.png` ni `logo512.png` en el repo.
- [ ] `manifest.json` e `index.html` no mencionan "React App" ni "create-react-app".
- [ ] `npm test` pasa sin referencias al contenido eliminado.
- [ ] `npm run build` compila sin errores.
- [ ] Verificado manualmente en el navegador que el dashboard se muestra igual que antes (sin la demo de React) y el flujo de añadir candidato sigue funcionando.
