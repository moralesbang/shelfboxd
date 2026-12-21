# 0001. Ejecutar el backend con Bun

- **Estado:** aceptada
- **Fecha:** 2026-12-21

## Contexto

La primera versión guardará sus datos en SQLite. Bun trae un controlador propio, `bun:sqlite`, que solo funciona si Bun ejecuta la aplicación. Hasta ahora, Bun instalaba las dependencias y corría las revisiones, pero Node ejecutaba el servidor.

## Decisión

Bun ejecuta el backend en desarrollo, en las pruebas end-to-end y en Railway. El acceso a SQLite usará `bun:sqlite` con Drizzle ORM.

- `bun run dev` usa `bun --bun vite dev`. Sin `--bun`, Vite corre en Node y no puede abrir `bun:sqlite`.
- Nitro compila con el preset `bun`.
- `bun run start` ejecuta `bun .output/server/index.mjs`.

## Alternativa descartada

**Seguir con Node.** Drizzle ORM 0.45.4 no incluye un controlador para `node:sqlite`, el que trae Node. Habría que agregar `better-sqlite3`, una dependencia con código nativo. Además, las pruebas unitarias corren en Bun, así que usarían un entorno distinto al de producción.

## Comprobación

El 2026-12-21 se probó en local con Bun 1.5.0, en desarrollo y con la aplicación compilada:

- Una búsqueda real en IGDB y la apertura del juego encontrado.
- Una migración de Drizzle ORM 0.45.4 y consultas con `bun:sqlite`.
- La creación de una cuenta y su sesión con Better Auth 1.7.31, guardadas en SQLite.

Better Auth también generó la dirección de acceso de Google con credenciales de prueba. El acceso completo con Google queda por comprobar cuando se integre.

## Consecuencias

- No hace falta otra dependencia para usar SQLite.
- El código del servidor puede usar las funciones propias de Bun. Volver a Node obligaría a cambiar el controlador de SQLite.
- Node sigue instalado en GitHub Actions, porque Playwright lo usa.
