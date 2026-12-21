# Plan de migración a Bun 1.5

**Decisión del 2026-12-21.** Usar [Bun 1.5.0](https://github.com/oven-sh/bun/releases/tag/bun-v1.5.0) para instalar dependencias, ejecutar scripts, revisar el código y correr las pruebas unitarias. Los diagnósticos y el formato de Bun serán la referencia para Shelfboxd. Se mantienen Vite, Nitro sobre Node y Playwright. El mismo día, el [ADR 0001](adr/0001-ejecutar-el-backend-con-bun.md) pasó Nitro a Bun.

## Punto de partida

En `565c328`, con Bun 1.4.5 y Node 26.10.0 en local, pasaron `bun run check` (15 pruebas unitarias) y `bun run test:e2e` (2 pruebas en Chromium). GitHub Actions fijaba Bun 1.4.5 y Node 26. El último despliegue correcto de Railway antes de la migración fue el de `565c328` (2026-12-20 a las 04:31 UTC, identificador `eaf6f628`). El registro de Railpack 0.44.0 muestra Bun 1.4.5 y Node 26.14.0.

Los [cambios de Bun 1.5](https://bun.com/blog/bun-v1.5) en el modo de producción de `bun build` y `Bun.serve()` no requieren cambios directos aquí. El script `bun run build` llama a `vite build` y `bun run start` ejecuta `node .output/server/index.mjs`.

## 1. Fijar la versión de Bun

- [x] Anotar el último despliegue correcto de Railway y las versiones de Bun y Node que aparecen en sus registros.
- [x] Usar Bun 1.5.0 en una copia limpia del proyecto, con su propio `node_modules`. Dejar en marcha el servidor del puerto 3000.
- [x] En [package.json](../package.json), añadir `"packageManager": "bun@1.5.0"`.
- [x] En [ci.yml](../.github/workflows/ci.yml), cambiar `bun-version: 1.4.5` por `bun-version-file: package.json`. Verificar antes de instalar que `bun --version` coincide con la versión declarada. Conservar Node 26 y la instalación con `--frozen-lockfile`.
- [x] En [README.md](../README.md), indicar cómo comprobar la versión local y usar `bun run dev` y `bun run build` como en el flujo habitual, sin forzar Vite a ejecutarse bajo Bun con `--bun`.

[setup-bun](https://github.com/oven-sh/setup-bun#usage) y [Railpack](https://railpack.com/languages/node/) pueden leer la versión de `packageManager`. En local hay que seleccionar el binario correspondiente y comprobarlo, porque editar el manifiesto por sí solo no actualiza la instalación.

## 2. Adoptar las herramientas de Bun

| Tarea | Comando | Cambios en el proyecto |
|---|---|---|
| Lint | `bun lint` | Sustituir Oxlint. Conservar las reglas sobre ciclos, dirección de las importaciones y acceso a proveedores. |
| Formato | `bun fmt` | Sustituir Oxfmt. Mantener el orden de importaciones configurado y las exclusiones de Markdown, `.cta.json` y el árbol de rutas generado. |
| Tipos | `bun check` | Sustituir `tsc --noEmit`. Mantener el modo estricto y resolver los diagnósticos de Bun en el código o la configuración. |
| Pruebas unitarias | `bun test` | Sustituir Vitest. Migrar las importaciones a `bun:test` y conservar el aislamiento de las pruebas de IGDB, incluido el reemplazo de `fetch`. |

- [x] Crear `bunfig.toml` con `root = "src"` en [la sección `[test]`](https://bun.com/docs/test/configuration) para que las pruebas de `e2e/` queden a cargo de Playwright. Retirar `vitest.config.ts`.
- [x] Actualizar los scripts de [package.json](../package.json) según la tabla siguiente. Mantener `bun run check` como comando único en local y CI.
- [x] Retirar `oxlint`, `oxfmt`, `typescript` y `vitest` de las dependencias directas de desarrollo. Actualizar las referencias a sus esquemas y añadir los tipos de Bun para las pruebas. Actualizar `bun.lock` junto con el manifiesto.
- [x] Aplicar `bun run fix` y resolver los errores restantes según las reglas de Bun. Actualizar las instrucciones de desarrollo y la tabla de tecnologías del [documento del proyecto](game-shelf-concept.md).

| Script | Contenido |
|---|---|
| `check` | `bun lint && bun fmt --check && bun check && bun test` |
| `fix` | `bun lint --fix && bun fmt` |
| `test` | `bun test` |
| `test:e2e` | `playwright test` |

Bun lee directamente `.oxlintrc.json` y `.oxfmtrc.json`. Los enlaces a los esquemas permiten que el editor valide la configuración sin instalar Oxlint ni Oxfmt. Para revisar solo los tipos fuera del script `check`, usar `bun check --no-script`.

## 3. Verificar la migración

La verificación local se hizo en una copia limpia con Bun 1.5.0 y Node 26.10.0, sin `.env.local`. GitHub Actions repite estos pasos en Linux con Node 26.

```sh
bun --version
node --version
bun install --frozen-lockfile
bun run check
bun run test:e2e
```

- [x] Comprobar que la instalación usa el `bun.lock` actualizado sin modificarlo.
- [x] Confirmar que pasan las mismas 15 pruebas unitarias y las 2 de Chromium. El [flujo de Playwright](../playwright.config.ts) ya compila y arranca Nitro en el puerto 3100. Las pruebas deben seguir funcionando sin credenciales de IGDB.

## 4. Verificar el despliegue y la vuelta atrás

- [x] El 2026-12-21 pasó el [CI de `main`](https://github.com/moralesbang/shelfboxd/actions/runs/50832091976) para `acd5a75`. En el despliegue `d76939f1`, Railpack 0.44.0 usó Bun 1.5.0 y Node 26.15.0. Nitro arrancó con `node .output/server/index.mjs` y quedó escuchando en el puerto 8080.
- [x] En producción se comprobaron el frente, el lomo y la parte trasera de la caja al girarla. La búsqueda real en IGDB devolvió Elden Ring (2022). Tras seleccionarlo y recargar [el enlace del juego](https://shelfboxd.up.railway.app/?game=elden-ring), se conservaron el juego y su carátula sin errores en la consola.

**Vuelta atrás si aparece una regresión.** Restaurar el despliegue anterior de Railway (`eaf6f628`). Revertir la migración completa, incluidos los scripts, las configuraciones, las pruebas y `bun.lock`. Volver a seleccionar Bun 1.4.5 en local y repetir las verificaciones.
