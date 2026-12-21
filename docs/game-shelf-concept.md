# Shelfboxd — Concepto técnico y plan de acción

> Documento vivo. Recoge las decisiones, la comprensión técnica y el plan del proyecto.
> Proyecto principal de portafolio.

---

## Estado actual (2026-12-21)

**Fase 1 terminada.** La página de inicio muestra una caja de PS5 en 3D que gira sola y se puede mover con el mouse. La página está en [shelfboxd.up.railway.app](https://shelfboxd.up.railway.app) y el código, en [moralesbang/shelfboxd](https://github.com/moralesbang/shelfboxd).

**Fase 2 en su primera versión.** La caja muestra juegos reales de IGDB. Se eligen con un buscador mínimo de juegos de PlayStation, y cada uno queda en la dirección, por ejemplo `/?game=elden-ring`. Necesita las credenciales de la Fase 2 en `.env.local`; sin un juego elegido, la página muestra la caja de siempre y no las necesita.

**Con el buscador se cierra el prototipo.** Lo que sigue son las bases del proyecto.

### Por dónde seguir

1. Terminar las bases del proyecto: faltan la infraestructura de las solicitudes y la librería de componentes (sección 8).
2. Revisar las cajas de las otras consolas PlayStation: PS4, PS3, PS2 y PS1 (sección 8). Hoy la caja dice "PS5" con cualquier juego, aunque no exista para esa consola.
3. Pulir a fondo la carcasa, que todavía se ve de prototipo, con un modelo 3D hecho con IA (sección 8).
4. Pulir lo provisional: "PS5" es texto simple y no el logo, la parte trasera solo lleva el nombre y el resumen en inglés, y la página de juego no encontrado no tiene diseño.
5. Reescribir el `README.md`, que todavía es el de la plantilla. Es importante porque el proyecto es de portafolio.

### Cómo está hecha la caja

- **Se dibuja con código**, sin modelo GLB: plástico azul translúcido, papel impreso y funda plástica transparente.
- **El plástico usa transparencia simple**, no el efecto `transmission` de Three.js: ese no ve el fondo de la página y apaga el azul.
- **El papel y la funda son continuos**: pasan del frente al lomo y a la parte trasera, como en una caja real.
- **La funda solo dibuja reflejos.** Sus ondas son un efecto de luz, no relieve, porque con relieve parecía flotar. El brillo está limitado para que no tape la carátula.
- **El giro automático es lento** (unos 100 segundos por vuelta), se detiene al mover la caja y sigue 3 segundos después. Se respeta la preferencia de movimiento reducido del sistema.

| Archivo | Qué hace |
|---|---|
| `src/components/case/GameCaseScene.tsx` | Escena, luces, cámara y giro |
| `src/components/case/GameCase.tsx` | La caja: plástico, papel y funda |
| `src/components/case/caseWrap.ts` | La forma que envuelve frente, lomo y parte trasera |
| `src/components/case/casePaper.ts` | Dibuja el frente, el lomo y la parte trasera con los datos de un juego |
| `src/components/search/GameSearch.tsx` | El buscador de juegos |
| `src/games/games.functions.ts` | La única entrada de la app a los datos de juegos |
| `src/games/igdb.server.ts` | La conexión con IGDB; solo corre en el servidor |

**Cuidado:** las herramientas de desarrollo de TanStack rompen los componentes 3D al guardar cambios. `vite.config.ts` ya excluye los archivos `GameCase*.tsx`. Si un componente 3D nuevo tiene otro nombre, hay que agregarlo ahí.

### Carátulas y derechos de autor

- El repositorio es público, así que **no se suben carátulas reales**. La versión pública muestra "Ember Hollow", un juego inventado (`public/covers/ember-hollow/`).
- Las carátulas reales van en `public/covers/local/`, que Git ignora. Cada juego necesita `front.jpg`, `spine.jpg` y `back.jpg`.
- Para ver una en local, se indica su carpeta en `.env.local`, por ejemplo `VITE_COVER_DIR=/covers/local/gta-v-ps5`.
- **Calidad:** de GTA V en PS5 no se encontró un frente mejor que el actual (1204x1471, de LaunchBox). El lomo y la parte trasera son imágenes pequeñas ampliadas.

### Cómo trabajamos

- El código y los commits van en inglés, con Conventional Commits. La conversación y este documento, en español.
- Los commits y el repositorio llevan solo la autoría del dueño, sin coautores ni créditos a herramientas.
- Usamos Bun 1.5.0. Antes de instalar con `bun install --frozen-lockfile`, comprueba que `bun --version` coincide con `packageManager` en `package.json`.
- `bun run check` ejecuta el linter, comprueba el formato y los tipos, y corre las pruebas unitarias. `bun run fix` aplica las correcciones automáticas. Para comprobar solo los tipos, usa `bun check --no-script`.
- Las reglas para los agentes de IA están en `AGENTS.md`.
- El servidor de desarrollo corre en el puerto 3000 (`bun run dev`). Se usa para probar y no se detiene.

---

## 1. La idea

**Shelfboxd** es una página web estilo **Letterboxd, empezando por videojuegos**: cada persona registra los juegos que ha jugado, los califica, los reseña y arma su lista de pendientes.

La diferencia está en dos ejes:

1. **Experiencia inmersiva**: cada usuario tiene un **estante de juegos en 3D**. Puede sacar una caja, girarla casi como si la tuviera en la mano, ver la carátula y su información (cuándo lo jugó, qué le pareció).
2. **Uso de los datos**: un juego no se "ve" como una película; se juega de muchas formas. Por eso se registra *cómo* se jugó, no solo *si* se jugó.

### Alcance

- **Se empieza con juegos.**
- **A futuro**, una de las ideas es extenderlo a **libros** y **películas** (con una interfaz mejor que la de Letterboxd), y quizá a otros hobbies. Por eso la estructura se diseña genérica desde el principio (ver sección 9).
- **Solo web.** Por ahora no habrá app móvil.

### El nombre

- Mantiene el guiño a Letterboxd, así que la referencia se entiende de inmediato.
- Habla del **estante** (*shelf*), que es lo que diferencia la experiencia.
- Un estante sirve para cualquier colección, así que el nombre no queda amarrado a los juegos.

---

## 2. Plan de acción

### Fase 1 — Crear el prototipo (terminada)

**Objetivo:** perderle el miedo al 3D. Una sola caja de juego que gira en pantalla con una carátula real encima. Si esto funciona, ya está el corazón de Shelfboxd; lo demás es repetir esa caja y darle datos.

Pasos:

1. Crear el proyecto con **TanStack Start** (no con Vite solo: TanStack Start ya corre sobre Vite, así que el prototipo no se desecha, es la base del proyecto).
2. Instalar `three`, `@react-three/fiber` y `@react-three/drei`.
3. Montar una escena con `Canvas`, una luz ambiental y una direccional.
   - Three.js necesita el navegador, así que el `Canvas` debe renderizarse **solo en el cliente**, no en el servidor.
4. Dibujar una caja con las **proporciones de un estuche de juego** (alto, ancho y un lomo delgado).
5. Descargar cualquier carátula y pegarla como **textura en la cara frontal**.
6. Agregar `OrbitControls` para girar la caja con el mouse.

**Listo cuando:** la caja se ve con su carátula, se puede girar con el mouse y la página carga sin errores.

### Fase 2 — Datos reales de IGDB

**Primero, las credenciales** (listas desde el 2026-12-19; gratis para uso no comercial). Para volver a crearlas:

1. Crear una cuenta de Twitch, o usar una existente, y activar la verificación en dos pasos.
2. Registrar una aplicación en el [portal de desarrolladores de Twitch](https://dev.twitch.tv/console/apps): URL de redirección `https://localhost` y tipo de cliente **Confidential**.
3. Generar el Client Secret y guardarlo junto con el Client ID en `.env.local`, como `IGDB_CLIENT_ID` e `IGDB_CLIENT_SECRET`. No deben llevar el prefijo `VITE_`, porque eso los expondría en el navegador.
4. Pedir un token y hacer una primera consulta de prueba.

**Después, la integración** (primera versión hecha el 2026-12-19):

- Consultar IGDB desde una **función de servidor** de TanStack Start (las credenciales nunca llegan al navegador).
- La caja toma la carátula y el nombre del juego desde IGDB.
- Dibujar el lomo con el nombre del juego usando un `<canvas>` 2D como textura.

**Lo que se sabe de IGDB (investigado el 2026-12-19 en su [documentación oficial](https://api-docs.igdb.com/)):**

- **Límites:** 4 solicitudes por segundo, 8 abiertas a la vez y 500 resultados por solicitud. El token dura unos 60 días y hay que renovarlo.
- **Búsqueda:** la propia de IGDB solo encuentra palabras completas. Por eso el buscador compara partes del nombre, sin importar los acentos, y ordena por popularidad.
- **Imágenes de la caja:** solo el frente. La lista `image_types`, consultada con las credenciales, no tiene ningún tipo para el lomo, la parte trasera o el disco.
- **Carátula:** proporción 3:4 y sin logos de plataforma, así que la franja de PS5 se dibuja con código. Como es más alta que el frente de la caja, se recorta, sobre todo por abajo, porque la mayoría de los títulos están arriba. En una muestra de 7, el tamaño original iba de 600x800 a 1851x2468.
- **Uso:** por ahora el proyecto es personal y no comercial, así que se usa el acceso gratuito. Si se vuelve comercial, hay que hacer un acuerdo con IGDB.
- **Por aclarar si el proyecto crece:** IGDB permite guardar sus datos, pero el [acuerdo general de Twitch](https://legal.twitch.com/legal/developer-agreement/) limita la caché a 24 horas salvo autorización y prohíbe mezclar sus datos con otros.

### Fase 3 — El estante

- Repetir la caja varias veces sobre un estante.
- Animación de **sacar la caja del estante** y girarla (react-spring o GSAP).
- Ficha del juego flotando con `Html` de Drei.
- Generar el estante o el entorno con otra IA (la idea es usar Astra, de OpenAI) y cargarlo como GLB. Antes hay que escribir el prompt para pedírselo.

### Fase 4 — Usuarios y biblioteca

- Autenticación.
- Base de datos con el modelo de **ítems con tipo** (ver sección 9).
- Agregar juegos a la biblioteca con fecha, calificación y cómo se jugó.
- La parte trasera de la caja muestra los datos personales.

### Fase 5 — Lo social

- Perfil público con el estante.
- Reseñas y comentarios.
- Lista de deseos.

### Futuro

- Extender a **libros** (Open Library) y **películas** (TMDB).

---

## 3. Stack tecnológico

| Necesidad | Tecnología |
|---|---|
| Framework web | **TanStack Start** (sobre Vite) |
| Gestor de paquetes y ejecución de scripts | Bun 1.5.0 |
| UI | React |
| 3D | Three.js + React Three Fiber |
| Ayudas 3D | Drei |
| Animación (sacar la caja, girarla) | react-spring o GSAP |
| Catálogo de juegos | API de IGDB (gratuita) |
| Modelos del entorno | IA (Meshy / Tripo / Higgsfield) → GLB → limpieza en Blender |
| Componentes de la interfaz | React Aria, de Adobe (`react-aria-components`) |
| Validación de datos | Zod |
| Linting y formato | `bun lint` y `bun fmt` |
| Tipos | `bun check` con TypeScript estricto |
| Pruebas unitarias | `bun test` |
| Pruebas end-to-end | Playwright, con Chromium |
| Publicación | Railway |
| Base de datos | SQLite para la primera versión (sección 8) |
| Controlador de SQLite | Por confirmar: `bun:sqlite` exige ejecutar el backend con Bun (sección 8) |
| Esquema y consultas tipadas | Drizzle ORM |
| Generación de migraciones SQL | Drizzle Kit |
| Proveedor de identidad | Google (OpenID Connect sobre OAuth 2.0) |
| Autenticación y sesiones | Better Auth en TanStack Start, con cuentas y sesiones en SQLite |

### Por qué TanStack Start

- **Corre sobre Vite**: el prototipo es la misma base sobre la que crece el proyecto; no hay migración.
- **Renderizado en servidor**: los perfiles públicos cargan rápido, se ven bien al compartir el enlace y se posicionan en buscadores.
- **Funciones de servidor**: permiten esconder las credenciales de IGDB sin montar un backend aparte al principio.
- **Enrutador con tipado fuerte**, lo más fuerte del ecosistema TanStack.
- Se descartó Next.js por preferencia personal (no gusta su filosofía ni la empresa detrás).

**A tener en cuenta:** es más joven que Next.js, así que hay menos ejemplos y tutoriales. Para un proyecto de portafolio, eso hasta suma.

---

## 4. Funcionalidades

### Perfil público
- Estante con los juegos jugados, visible para otras personas.

### Lista de deseos
- Juegos que quiero jugar más adelante: "esto me gustaría jugarlo", e irlo guardando.

### Registro de cada juego
- Calificación (rating).
- Comentario o reseña.
- Fecha en que lo jugó.
- Consolas en las que lo jugó.
- Estado del juego, compartido entre las consolas marcadas (ver [decisiones para la primera versión](#decisiones-para-la-primera-versión)).

---

## 5. La experiencia inmersiva: cómo funciona

### La idea central: un solo modelo, muchas texturas

No hace falta generar un modelo 3D distinto para cada juego. Una caja de videojuego es, en el fondo, un **prisma rectangular**. Se hace **un único modelo genérico** de caja y lo que cambia entre juegos es la **imagen que se le pega encima** (la textura):

| Cara de la caja | Contenido | Origen |
|---|---|---|
| Frente | Carátula del juego | API de IGDB |
| Lomo | Nombre del juego | Dibujado con código |
| Parte trasera | Fecha en que lo jugó, calificación, cómo lo jugó | Dibujado con código a partir de la biblioteca del usuario |

El texto del lomo y la parte trasera se dibuja en un `<canvas>` 2D, y esa imagen se convierte en textura. Así cada caja se ve única sin modelar nada a mano.

### Dónde entra la IA

La IA sirve para **crear el entorno** (el estante, la habitación) y, más adelante, para **pulir la carcasa** del juego (sección 8):

- Herramientas de texto o imagen a modelo 3D: **Meshy**, **Tripo**, **Higgsfield**.
- Ejemplo de prompt: *"estante de madera estilo gamer con luces LED"*.
- **Pedir siempre el formato GLB.**
- Los modelos generados a veces salen pesados o imperfectos: **Blender** (gratuito) sirve para limpiarlos y aligerarlos.

> Aclaración: cuando hablamos de "modelo" nos referimos al **modelo 3D** (el objeto: forma, superficies y texturas guardados en un archivo), no a un modelo de IA. La IA es la herramienta que lo fabrica.

---

## 6. Conceptos básicos de 3D en la web

### Three.js

Librería de JavaScript puro para 3D en el navegador (sobre WebGL). Es **agnóstica**: no depende de ningún framework.

Se puede pensar como **un pequeño estudio de cine dentro del navegador**:

| Pieza | Qué es |
|---|---|
| **Escena** | El escenario donde se ponen las cosas. |
| **Cámara** | Decide desde dónde se mira. |
| **Luces** | Sin luz todo se ve negro. |
| **Renderizador** | Dibuja todo en pantalla muchas veces por segundo. |

Cada objeto se arma con dos partes:

- **Geometría**: la forma.
- **Material**: cómo se ve la superficie (textura, brillo, color).

### Puentes de Three.js con cada framework

| Framework | Librería |
|---|---|
| **React** | **React Three Fiber** (estándar de facto) |
| Vue | TresJS |
| Svelte | Threlte |
| Angular | Angular Three |

**React Three Fiber** no es oficial de React: lo mantiene el colectivo de código abierto **Poimandres** (los mismos de Zustand y Drei). Es muy maduro y en el ecosistema React prácticamente no tiene competencia seria.

### Drei

Colección de componentes ya listos para React Three Fiber ("drei" significa "tres" en alemán). Resuelve lo tedioso:

- `useGLTF` → cargar modelos GLB.
- `OrbitControls` → girar la cámara con el mouse.
- `Html` → poner elementos normales de React flotando sobre un objeto 3D (por ejemplo, la ficha del juego sobre la caja).
- Texto 3D, ambientes de iluminación realistas, etc.

### GLB / glTF

- **glTF** es un formato abierto del **Khronos Group** (el mismo consorcio detrás de WebGL).
- glTF viene en varias partes (un JSON que describe el objeto + imágenes y datos aparte).
- **GLB** es la versión binaria: **todo en un solo archivo** (forma, materiales, texturas e incluso animaciones).
- Le dicen "el JPG del 3D": liviano, pensado para la web y casi todas las herramientas lo exportan.
- Se puede comprimir con **Draco** para bajar mucho el peso; importante si el estante tiene muchas cosas.

### Ejemplo mínimo con React

```bash
bun add three @react-three/fiber @react-three/drei
```

```jsx
import { Canvas } from '@react-three/fiber'
import { OrbitControls, useGLTF } from '@react-three/drei'

function Estante() {
  const { scene } = useGLTF('/modelos/estante.glb')
  return <primitive object={scene} position={[0, -1, 0]} />
}

export default function App() {
  return (
    <Canvas camera={{ position: [0, 1, 5] }}>
      <ambientLight intensity={0.5} />
      <directionalLight position={[3, 5, 2]} />
      <Estante />
      <OrbitControls />
    </Canvas>
  )
}

useGLTF.preload('/modelos/estante.glb')
```

- `Canvas` crea la escena, la cámara y el renderizador de una vez.
- `ambientLight` ilumina todo por igual; `directionalLight` hace de sol y da volumen.
- `Estante` carga el GLB y lo pone en la escena.
- `OrbitControls` permite girar la cámara con el mouse.
- `useGLTF.preload` precarga el archivo para que no tarde al aparecer.

---

## 7. Componentes y cómo interactúan

La primera versión será un **monolito modular**. La interfaz React y el backend se desplegarán juntos en una sola aplicación TanStack Start. Cada módulo se ocupará de una funcionalidad. La organización física de las carpetas y los archivos del backend sigue abierta.

```
                 ┌─────────────────────────────────────┐
                 │            PÁGINA WEB               │
                 │                                     │
                 │  ┌──────────────┐  ┌──────────────┐ │
                 │  │ EXPERIENCIA  │  │  INTERFAZ    │ │
                 │  │ INMERSIVA 3D │  │  NORMAL      │ │
                 │  │              │  │              │ │
                 │  │ • Estante    │  │ • Búsqueda   │ │
                 │  │ • Caja       │  │ • Perfil     │ │
                 │  │ • Ficha      │  │ • Reseñas    │ │
                 │  └──────▲───────┘  └──────▲───────┘ │
                 └─────────┼─────────────────┼─────────┘
                           │                 │
          modelos GLB      │    datos de     │
       ┌───────────────────┤    la biblioteca│
       │                   │                 │
┌──────┴───────┐     ┌─────┴─────────────────┴─────┐      ┌──────────────┐
│ ARCHIVOS 3D  │     │          BACKEND            │◄────►│    IGDB      │
│ (estante,    │     │                             │      │ (catálogo de │
│  entorno,    │     │ • Usuarios                  │      │  juegos y    │
│  hechos con  │     │ • Biblioteca de cada uno    │      │  carátulas)  │
│  IA)         │     │ • Reseñas y calificaciones  │      └──────────────┘
└──────────────┘     └──────────────┬──────────────┘
                                    │
                             ┌──────▼──────┐
                             │ BASE DE     │
                             │ DATOS       │
                             └─────────────┘
```

### Cómo llega React al servidor

La página cargará directamente los modelos GLB del estante y del entorno. Para consultar o modificar datos, los componentes React y los `loader` de las rutas llaman a funciones de servidor de TanStack Start.

Al abrir una página, su [`loader` puede ejecutarse en el servidor](https://tanstack.com/start/latest/docs/framework/react/guide/execution-model). Al navegar dentro de la aplicación, puede ejecutarse en el navegador. En ambos casos, el [`handler` de `createServerFn`](https://tanstack.com/start/latest/docs/framework/react/guide/server-functions) se ejecuta solo en el servidor.

Las rutas y los componentes acceden a los proveedores a través de las funciones de servidor. Los módulos de datos no importan componentes ni rutas.

### Responsabilidades de los módulos

| Módulo | Responsabilidad |
|---|---|
| Autenticación | Gestionar el inicio de sesión con Google y las sesiones mediante Better Auth y una ruta de servidor. |
| Catálogo | Consultar IGDB para obtener los datos del juego, incluidas la carátula y las plataformas. |
| Biblioteca | Gestionar deseos, jugados, consolas, caja principal, valoración, reseña y correcciones del registro. |
| Perfiles | Preparar el perfil y el estante públicos sin exponer la lista de deseos privada ni los ajustes personales. |
| Persistencia | Mantener el esquema y conectar Drizzle ORM con SQLite. |

### El buscador actual

```text
GameSearch.tsx → searchGames en games.functions.ts → igdb.server.ts → IGDB
```

El buscador ya consulta juegos de PlayStation. Al elegir uno, el `loader` de la página llama a `getGame` con el identificador de la URL y React muestra la caja. Las credenciales de IGDB se quedan en el servidor, que además permite guardar en caché lo que ya se consultó. El buscador todavía no consulta la biblioteca personal.

### Flujo previsto para pasar *Elden Ring* de deseos a jugados

```text
React                  El usuario elige «Lo estoy jugando» e indica el año.
  ↓
Función de servidor    Valida los datos con Zod.
  ├─ Autenticación     Identifica al titular a partir de la sesión.
  └─ Catálogo          Consulta las plataformas del juego en IGDB.
  ↓
Reglas de biblioteca   Comprueban el año y las consolas antes de guardar.
  ↓
Persistencia           Guarda el cambio en una transacción con Drizzle.
  ↓
React                  Recibe el resultado y actualiza el estante.
```

**Reglas antes de escribir.** La función de servidor consultará la sesión y el catálogo y pasará los datos a las reglas de la biblioteca. Estas serán funciones puras que se podrán probar sin red ni base de datos. Exigirán que el usuario haya elegido o confirmado explícitamente el año y que haya al menos una consola válida. Si solo hay una plataforma del juego admitida por Shelfboxd, se asignará automáticamente. Si hay varias, el usuario deberá marcar una o más.

**Un solo cambio en la biblioteca.** En la misma transacción se guardarán el estado «Lo estoy jugando», el año y las consolas, y se quitará el juego de deseos. Si falla la operación, *Elden Ring* seguirá en deseos. Si se completa, el estante mostrará la caja con la carátula de IGDB y los datos de la biblioteca.

---

## 8. Pendiente por definir

- [ ] Bases del proyecto: faltan los componentes y las solicitudes, entre otras cosas (ver abajo).
- [ ] Definir la organización de las carpetas del backend, implementar los módulos de la sección 7 e integrar SQLite.
- [ ] Integrar Better Auth con TanStack Start y SQLite e implementar el inicio de sesión con Google.
- [ ] Modelo de datos de la biblioteca (ítems con tipo, estados de juego, reseñas, lista de deseos).
- [ ] Diseño del estante y del entorno 3D.
- [ ] Interacción exacta al sacar y girar una caja.
- [ ] Almacenamiento de los modelos 3D a largo plazo (ver abajo).
- [ ] Abrir la caja y ver el disco por dentro (ver abajo).
- [ ] Cajas de PS4, PS3, PS2 y PS1 (ver abajo).
- [ ] Modelo 3D de la carcasa hecho con IA (ver abajo).
- [ ] Qué va en la parte trasera: la contraportada del juego, como hoy, o los datos personales, como plantea la sección 5.
- [ ] De dónde salen el lomo y la contraportada de cada juego, ya que el plan solo toma de IGDB la carátula frontal (ver abajo).

### Bases del proyecto

Hasta ahora todo ha sido un prototipo, hecho sobre todo para probar el modelado 3D. Antes de que el código crezca, hay que definir las bases.

**[Migración a Bun 1.5](migracion-bun-1-5.md) completada el 2026-12-21.** GitHub Actions lee la versión de `package.json` y la verifica antes de instalar. Railway publicó `acd5a75` con Bun 1.5.0 y Node 26.15.0. Vite sigue compilando la aplicación y Node ejecuta Nitro.

**Hecho:**

- [x] **Linting y formato:** Bun lee `.oxlintrc.json` y `.oxfmtrc.json`. Ordena las importaciones y deja fuera del formato los archivos Markdown, `.cta.json` y el árbol de rutas generado.
- [x] **Reglas del código:** `bun lint` comprueba la dirección de las importaciones, el acceso de la interfaz a los proveedores a través de `*.functions.ts` y la ausencia de dependencias circulares.
- [x] **Estructura de carpetas:** la interfaz se agrupa por tema (`src/components/case`, `src/components/search`) y cada tipo de datos tiene su carpeta (`src/games`). Las páginas usan la interfaz y la interfaz usa los datos, nunca al revés. Se eligió porque el nombre de la carpeta le dice a un agente dónde buscar.
- [x] **Componentes pequeños:** se quedan en el archivo del componente que los usa, para que un agente lea menos archivos.
- [x] **Comando único:** `bun run check`.
- [x] **Pruebas unitarias:** `bun test` busca las pruebas en `src/`. Cubren la conexión con IGDB sin red ni credenciales y la forma que envuelve la caja. Playwright se encarga de `e2e/`.
- [x] **Navegador de Playwright:** Chromium sin ventana. No viene con el paquete: cada computadora lo descarga con `bunx playwright install chromium --only-shell --no-remove`.

- [x] **Pruebas end-to-end:** `bun run test:e2e` compila la página y la prueba en el puerto 3100, sin tocar la del 3000. Las primeras comprueban que la caja carga sin errores y que el buscador avisa cuando falla.
- [x] **CI (revisión automática en GitHub):** corre `bun run check`, la compilación y las pruebas end-to-end con cada push a `main` y cada pull request.
- [x] **CD (publicación automática):** Railway publica `main` en [shelfboxd.up.railway.app](https://shelfboxd.up.railway.app), con el plan Hobby ($5 al mes, con $5 de uso incluidos para toda la cuenta). Se eligió porque funciona con Nitro sin cambiar el código y puede esperar la revisión de GitHub ("Wait for CI"). Las credenciales de IGDB están en las variables de Railway.
- [x] **Espera del CI comprobada:** con la revisión fallida, Railway no publicó; con la revisión aprobada, publicó solo.

**Por definir:**

- [ ] **Componentes:** construir la librería propia sobre React Aria, que ya está instalada. El buscador todavía no la usa. Es parte del prototipo: se cambiará al construir las funciones reales, y ahí se agregará la regla del linter que exige usar React Aria.
- [ ] **Solicitudes:** si se usa TanStack Query, cómo se manejan los errores y qué se guarda en caché.
  - Error por corregir: si el servidor responde 502 durante una búsqueda, el buscador falla con un error interno en vez de mostrar "The search failed". Se vio el 2026-12-19, mientras Railway cambiaba de versión.
- [ ] **Pruebas con respuestas grabadas de IGDB.**

### Bases del manejo de datos

- [x] Elegir el motor de base de datos para la primera versión (SQLite).
- [x] Elegir el proveedor de identidad para la primera versión (Google).
- [x] Elegir la biblioteca de autenticación y gestión de sesiones (Better Auth).
- [x] Elegir las herramientas para el esquema, las consultas y las migraciones (Drizzle ORM y Drizzle Kit).
- [x] Definir la arquitectura del backend como un monolito modular en TanStack Start (sección 7).
- [ ] Confirmar el entorno de ejecución del backend (Bun o Node) y, con él, el controlador de SQLite.
- [ ] Integrar Drizzle, definir el esquema y generar y revisar las primeras migraciones SQL.
- [ ] Verificar la compilación, ejecutar las pruebas con `bun test` y comprobar que Drizzle ORM acceda a SQLite con el controlador elegido.
- [ ] Integrar Better Auth en TanStack Start y guardar las cuentas y sesiones en SQLite.
- [ ] Configurar Google como proveedor e implementar el inicio de sesión y la gestión de sesiones.

#### Decisiones para la primera versión

- **Inicio de sesión.** En la primera versión, Google será el único proveedor de acceso. Cuando el usuario elija «Continuar con Google», Google verificará su identidad. El acceso con Discord queda fuera de esta versión. Shelfboxd no accederá al buzón de Gmail ni solicitará permisos para leer el correo. Tampoco gestionará contraseñas propias ni enviará códigos por correo electrónico.
- **Autenticación y sesiones.** Better Auth gestionará la autenticación y las sesiones dentro de TanStack Start. Las cuentas y las sesiones se guardarán en SQLite.
- **Ejecución del backend, por confirmar.** El 2026-12-19 se eligió Bun para ejecutar el backend en desarrollo y en Railway, con su controlador integrado, `bun:sqlite`. La [migración a Bun 1.5](migracion-bun-1-5.md) del 2026-12-21 mantuvo Nitro sobre Node: `start` ejecuta `node .output/server/index.mjs`. Como `bun:sqlite` solo funciona con Bun, hay que elegir antes de integrar SQLite: ejecutar el backend con Bun o usar un controlador compatible con Node.
- **Base de datos.** Se eligió SQLite para simplificar el desarrollo y las pruebas locales, sin Docker ni un servicio de base de datos aparte. Shelfboxd es un proyecto personal que se desarrolla por afición y para el portafolio. Por ahora no tiene usuarios ni hay un lanzamiento previsto, así que se espera poco tráfico.
  - **Despliegue en Railway.** Se usará una sola instancia del servicio. Habrá que guardar el archivo de SQLite en un [volumen persistente](https://docs.railway.com/volumes) y planificar las [copias de seguridad](https://docs.railway.com/volumes/backups).
  - Se reconsiderará PostgreSQL si se observa [contención entre escrituras](https://www.sqlite.org/whentouse.html) o si hacen falta varias instancias del servicio.
- **Acceso a los datos.** Se usará Drizzle ORM para definir el esquema en TypeScript y hacer consultas tipadas a SQLite. Drizzle Kit generará las migraciones SQL para revisarlas antes de aplicarlas. Se usarán versiones estables de ambas herramientas compatibles con el adaptador de Drizzle de Better Auth.
- **Biblioteca.** Habrá una sola entrada por usuario y juego, sin historial de partidas.
- **Fecha de registro.** Shelfboxd guardará automáticamente en la base de datos la fecha exacta en que se agregó el juego. Será un dato interno y por ahora no se mostrará en ninguna parte de la interfaz.
- **Fecha de juego.** Para registrar un juego en jugados en cualquiera de los tres estados, el usuario siempre deberá elegir o confirmar explícitamente el año en que lo jugó. Si no lo recuerda, podrá estimarlo. El mes será opcional y el día de juego no se pedirá ni se guardará. Para guardar un juego en deseos no se pedirá el año de juego.
  - **Año sugerido.** Si IGDB indica el año del primer lanzamiento del juego, el selector lo mostrará como sugerencia inicial. La preselección por sí sola no bastará para guardar el registro. Si IGDB no proporciona ese dato, el usuario deberá elegir el año igualmente. Se evitará un selector genérico con una larga lista de años desde 1900.
  - **Comprobación con IGDB.** En la [ficha del juego](https://api-docs.igdb.com/#game), `first_release_date` indica la fecha del primer lanzamiento. El buscador obtuvo 2022 para *Elden Ring*. Una consulta específica de juegos sin fecha, con los filtros de PlayStation del buscador, devolvió ocho resultados sin ese campo y alcanzó el límite fijado para la consulta. Esto confirma que el dato puede faltar, aunque no permite estimar con qué frecuencia.
- **Valoración y reseña.** Ambas son opcionales en los tres estados, incluido «Lo jugué». El usuario podrá registrar el juego sin ninguna de las dos y añadirlas después. Cada usuario podrá dar una sola valoración general por juego, compartida entre todas las consolas marcadas. La escala irá de media estrella a cinco estrellas, en incrementos de media estrella.
- **Estado.** El usuario podrá elegir un solo estado por entrada entre «Lo jugué», «Lo estoy jugando» y «Lo dejé a medias». El estado será el mismo para todas las consolas marcadas. «Lo jugué» no implica haber terminado el juego. No se registrarán porcentajes de avance.
- **Consolas.** Registrar un juego en la lista de jugados con cualquiera de los tres estados requiere al menos una consola. De las plataformas que IGDB indica para ese juego, solo se tendrán en cuenta las que admita Shelfboxd (por ahora, PlayStation).
  - Si hay una sola opción, Shelfboxd la asignará sin preguntar. Por ejemplo, si la única opción es PS5, se asignará PS5.
  - Si hay varias, Shelfboxd preguntará en cuáles jugó el usuario, que deberá marcar una o más.
- **Lista de deseos.** Como en Letterboxd, el usuario tendrá una lista independiente donde podrá guardar los juegos que quiere jugar para recordarlos más adelante. Guardar un juego ahí no requiere elegir consola, no implica haberlo jugado ni le asigna un cuarto estado.
  - Al registrar un juego de esa lista con cualquiera de los tres estados, el juego pasará automáticamente de deseos a jugados una vez que el usuario elija o confirme explícitamente el año de juego y haya al menos una consola asignada o elegida. Conservará el estado elegido.
  - **Ejemplo desde el buscador.** El resultado indicará si el juego ya está en deseos. El usuario podrá elegir «Lo estoy jugando» ahí mismo y deberá seleccionar el año en que lo jugó o confirmar la sugerencia si coincide. Si hay una sola consola válida, Shelfboxd la asignará sin preguntar. Si hay varias, el usuario deberá marcar una o más. El juego pasará a jugados con el estado «Lo estoy jugando» sin que el usuario tenga que abrir la lista de deseos ni quitarlo a mano.
- **Edición del registro.** El usuario podrá editar su registro, incluidos el estado y las consolas marcadas. Si pasó un juego de deseos a jugados por error, podrá deshacer el traslado.
- **Privacidad.** Todos los perfiles y estantes serán públicos, al igual que todas las reseñas y calificaciones. En la primera versión no habrá perfiles privados ni ajustes de visibilidad por reseña o calificación. La lista de deseos será privada por defecto.
  - **Vista personal.** Al iniciar sesión, el titular tendrá acceso a sus ajustes y preferencias de visualización, que serán privados y quedarán fuera del perfil público. Solo el titular podrá gestionar su contenido.
- **Catálogo.** En [IGDB](https://api-docs.igdb.com/#game), `platforms` es la lista de identificadores de las plataformas para las que salió el juego. Con `platforms.name` se obtienen sus nombres. Hoy el buscador filtra por PlayStation sin pedir esa lista.
- **Estante 3D.** Si el usuario jugó en varias consolas, podrá elegir entre las cajas de las consolas marcadas cuál será la principal y aparecerá primero en el estante. Podrá seguir alternando entre ellas sin duplicar la entrada.

### Fuentes para el lomo, la parte trasera y el disco

**Investigado el 2026-12-19:** ninguna de las fuentes que se pudieron verificar tiene estas imágenes para la mayoría de los juegos modernos. Por eso el lomo y la parte trasera dibujados con código quedan como respaldo.

#### Para investigar: LaunchBox

[LaunchBox Games Database](https://gamesdb.launchbox-app.com) es un catálogo de videojuegos de varias consolas, hecho por su comunidad. No tiene relación con PlayStation. De ahí salió el frente de GTA V que se usa en local.

- **Qué ofrece:** frente, lomo, parte trasera y disco, con la región de cada imagen.
- **Cómo se accede:** no tiene API. Publica cada día un archivo con todo el catálogo (112 MB comprimido, 531 MB en XML), así que habría que importarlo a una base de datos propia. Hay una [solicitud abierta para que hagan una API](https://feedback.launchbox-app.com/submissions/6805429ae5576641a06e5ae6).
- **Calidad:** en PS5, los lomos de la muestra eran angostos y de baja resolución. El de GTA V mide 67x800.
- **Uso en la caja 3D:** el navegador no puede cargar sus imágenes directamente como texturas. Tendrían que pasar por nuestro servidor.

Juegos con frente, lomo y parte trasera de la misma región:

| Consola | De los 100 más votados | De todo el catálogo |
|---|---|---|
| PS5 | 55 | 118 de 1.080 |
| PS4 | 55 | 312 de 4.854 |
| Switch | 80 | 330 de 8.937 |
| PS3 | 74 | 558 de 2.606 |
| PS2 | 100 | 2.601 de 4.788 |
| Xbox Series | 0 | 0 de 132 |

El catálogo incluye juegos que solo salieron en digital, y en PS5 hay muy pocos votos, así que ese top es poco confiable.

**El permiso de uso no está claro:**

- En un [mensaje antiguo del foro](https://forums.launchbox-app.com/topic/30123-launchbox-games-db-external-scraper/), alguien del equipo habría dicho que los datos son libres para cualquier aplicación. Falta confirmarlo en la fuente.
- Su `robots.txt` no permite descargar archivos `.zip` de forma automática y bloquea a los rastreadores de IA.
- No se encontró una página de términos ni una licencia para las imágenes. Los derechos de las carátulas son de las editoras.

**Preguntas por resolver:**

- [ ] ¿Permiten usar el archivo diario y las imágenes en un sitio público no comercial? Lo mejor es preguntarles por escrito.
- [ ] ¿Hay que darles crédito? ¿Cómo?
- [ ] ¿Se pueden guardar copias de las imágenes en nuestro servidor?
- [ ] ¿Qué tan bien coinciden sus juegos con los de IGDB? Se puede probar con 50 juegos.

#### Otras fuentes

| Fuente | Qué aporta | Límite |
|---|---|---|
| [GameTDB](https://www.gametdb.com/Switch/Downloads) | La mejor para Switch: la carátula completa en una sola imagen | No se vieron secciones de PS4, PS5 ni Xbox; no indica la licencia de las imágenes |
| [ScreenScraper](https://www.screenscraper.fr/webapi2.php) | Frente, lomo, parte trasera y disco | Hay que pedir acceso en su foro; cobertura sin verificar |
| [MobyGames](https://www.mobygames.com/info/api/) | Frente, parte trasera y disco | De pago, desde unos $10 al mes; precio y cobertura sin verificar |

### Cajas distintas según la consola

Un mismo juego puede existir en varias consolas, y cada una tiene su propia caja. Por ejemplo, GTA V en PS5 y Winning Eleven en PS2 no comparten ni el estuche ni el diseño de la portada.

**Decisión (2026-12-19):** por ahora el foco es solo PlayStation. Hoy existe únicamente la caja de PS5.

**Cajas por revisar:**

- [ ] PS4
- [ ] PS3
- [ ] PS2
- [ ] PS1

**Qué revisar en cada una:**

- Medidas y forma del estuche, incluido el grosor del lomo.
- Color y transparencia del plástico.
- Diseño del frente y del lomo: dónde van la franja y el logo de la consola.
- Diferencias entre regiones, si las hay.

**Además:** la app tiene que saber para qué consolas salió cada juego, para no mostrar una caja que no existe. Por ejemplo, Ghost of Tsushima salió primero en PS4, y la versión de PS5 es la Director's Cut. IGDB da las plataformas de cada juego.

### Pulir la carcasa con IA

**Decisión (2026-12-19):** la caja actual se queda así por ahora, porque es un prototipo. Más adelante se generará su modelo 3D con IA, porque la carcasa en sí todavía se ve muy básica. El problema no es tanto la luz.

- **Qué se reutiliza:** lo que ya aprendimos con la caja actual, como las medidas, el papel y la funda continuos, el plástico translúcido y los reflejos (ver "Cómo está hecha la caja").
- **Por definir:** con qué herramienta generarla.

### Abrir la caja y ver el disco

**Decisión por ahora (2026-12-18):** queda fuera del prototipo. Se probó y técnicamente funciona, pero depende de tener imágenes de los discos. La prueba quedó solo en local, en `docs/GameCase-opening.tsx.local`.

**Investigado el 2026-12-19:** no se encontró una fuente con buenos discos para la mayoría de los juegos. La mejor es LaunchBox, que los tiene para 129 de 1.080 juegos de PS5, de unos 770 píxeles. Por ahora la función no va.

### Almacenamiento de los modelos 3D

**Decisión por ahora (2026-12-18):** los modelos se guardan en el repositorio, en `public/models/`, en formato GLB. La página los carga desde `/models/<archivo>.glb`.

**Preocupación para más adelante:** si los archivos pesan mucho o son muchos, el historial de Git crece y clonar el repositorio se vuelve lento. Opciones por evaluar cuando eso pase:

- **Railway Buckets:** almacenamiento compatible con S3 en la misma plataforma donde está alojado el proyecto. [Cuesta $0.015 por GB al mes y la salida de datos del bucket es gratis](https://docs.railway.com/storage-buckets). Los buckets son privados: habría que servir los modelos con URLs firmadas o a través del servidor, y en ese segundo caso sí se cobra la salida de datos del servicio.
- **Git LFS:** los archivos siguen ligados al repositorio, pero se almacenan aparte.

---

## 9. Diseño genérico para varios tipos de colección

Se empieza con juegos, pero como la idea a futuro es extenderlo a libros y películas, conviene pensarlo así desde ya. Así no hay que rehacer nada cuando se agreguen los demás.

### Datos: "ítems" con un tipo

En vez de diseñar la base de datos alrededor de "juegos", se diseña alrededor de **ítems**, cada uno con un **tipo**:

| Tipo de ítem | Fuente de datos externa |
|---|---|
| Juego | IGDB |
| Película | TMDB |
| Libro | Open Library |

- La biblioteca del usuario guarda referencias a ítems, sin importar el tipo.
- Lo común (calificación, reseña, fecha, lista de deseos) vale para todos los tipos.
- Cada tipo puede tener sus propios campos. Por ejemplo, en los juegos se registran las consolas y el estado del juego.
- En el backend, cada fuente externa se conecta detrás de una misma interfaz, para que agregar un tipo nuevo sea agregar un conector nuevo.

### 3D: misma lógica, distintas formas

La caja de juego, el estuche de película y el libro son **formas distintas con la misma lógica de textura encima**: un modelo genérico por tipo, y la carátula y los datos personales pegados como texturas.

### Decisión

- **Empezar solo con juegos**, con la estructura genérica desde el principio.
