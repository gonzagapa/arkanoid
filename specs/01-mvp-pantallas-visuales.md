# SPEC 01 — MVP visual de Arcade Vault (5 pantallas)

> **Status:** Aprobado
> **Depends on:** Ninguna
> **Date:** 2026-12-05
> **Objective:** Portar las 5 pantallas de `references/templates/` (biblioteca, detalle, reproductor, login, salón de la fama) a páginas reales del App Router de Next.js, solo en su parte visual y con datos mock tipados en `db/`.

---

## Por qué existe esta spec

El repo es el starter de Next con los estilos del template ya copiados (`app/globals.css`) y las fuentes cargadas (`app/layout.tsx`). Falta la capa de páginas. El template original es una SPA con React por CDN, hash routing y `localStorage`; aquí se traduce a rutas reales y componentes TypeScript sin cambiar el aspecto.

---

## Alcance

**Dentro:**

- Rutas App Router: `/`, `/juegos/[id]`, `/juegos/[id]/jugar`, `/login`, `/salon`.
- Layout global con `Nav` (desktop + panel móvil) y footer, igual que `nav.jsx` y `app.jsx`.
- Capa de abstracción de datos en `db/` (patrón repositorio): interfaz `GameRepository`, implementación `MockGameRepository` (datos mock tipados) y clase esqueleto `DatabaseGameRepository` (sin lógica real). Un único punto, `db/index.ts`, decide qué clase se usa; las páginas no saben de dónde vienen los datos.
- Biblioteca: hero, búsqueda por nombre, chips de categoría, grid de tarjetas con efecto tilt, estado vacío "NO HAY RESULTADOS".
- Detalle: portada, tags, descripción, stats, botones, top 10 de puntuaciones.
- Reproductor: HUD, pantalla CRT, pausa, botón FIN, modal de fin de juego con input de iniciales y estado "guardada". Score simulado por timer, como en el template.
- Login/registro: tarjeta con tabs "Iniciar sesión" / "Crear cuenta", campo email solo en registro, botón invitado, botones sociales.
- Salón de la fama: tabs por juego, podio top 3, tabla de 12 filas.
- Responsive tal como lo define `app/globals.css`.
- Pantallas responsive para dispositos: mobile (320px), tablet(750px) y deskton (> 1200px)

**Fuera de alcance (para otras specs):**

- El juego Arkanoid jugable (canvas, física, ladrillos). El reproductor es una maqueta.
- Autenticación real, sesión, OAuth Google/GitHub.
- Persistencia de puntajes (ni `localStorage` ni base de datos).
- Base de datos real y API/Server Actions de escritura.
- Fila "TU MEJOR MARCA" del salón (depende de sesión).
- Tests automatizados (el repo no tiene runner).
- Contador de créditos funcional (queda como texto estático "CRÉDITOS · 03").

---

## Modelo de datos

Los datos son mock en memoria. Tipos en `db/types.ts`:

```ts
export type Category = "ARCADE" | "PUZZLE" | "SHOOTER" | "VERSUS";
export type CoverId =
  | "cover-bricks" | "cover-tetro" | "cover-snake" | "cover-glot"
  | "cover-invaders" | "cover-rocas" | "cover-rana" | "cover-duelo";

export type Game = {
  id: string;            // slug: "bloque-buster", "caida", ...
  title: string;
  short: string;
  long: string;
  cat: Category;
  cover: CoverId;
  color: "cyan" | "magenta" | "yellow" | "green";
  best: number;
  plays: string;         // ya formateado: "12.4K"
};

export type ScoreRow = { rank: number; name: string; score: number; date: string }; // date "DD/MM/2026"
```

Contrato en `db/repository.ts` (todos los métodos `async`, sin lógica de UI):

```ts
export interface GameRepository {
  getGames(): Promise<Game[]>;
  getGame(id: string): Promise<Game | undefined>;
  getScores(gameId: string, count: number): Promise<ScoreRow[]>;
}
```

Estructura de archivos:

```
db/
  types.ts                         // Game, ScoreRow, Category, CoverId
  repository.ts                    // interface GameRepository
  mock/data.ts                     // GAMES, CATS, PLAYERS, seededScores
  mock/mock-repository.ts          // class MockGameRepository implements GameRepository
  database/database-repository.ts  // class DatabaseGameRepository implements GameRepository (métodos lanzan "No implementado")
  index.ts                         // export const gameRepository: GameRepository
```

Punto único de cambio en `db/index.ts`, elegido por la variable de entorno `DATA_SOURCE` (`"mock"` por defecto, `"database"` para la base de datos):

```ts
export const gameRepository: GameRepository =
  process.env.DATA_SOURCE === "database"
    ? new DatabaseGameRepository()
    : new MockGameRepository();
```

Las páginas y componentes solo importan `gameRepository` desde `@/db` y los tipos desde `@/db/types`.

Convenciones:

- `CATS` es dato de UI/mock; la biblioteca lo deriva de `getGames()` o lo exporta `db/types.ts`, nunca de `db/mock/`.
- Los 8 juegos, `CATS` (`"TODOS"` + categorías) y `PLAYERS` se copian tal cual de `references/templates/data.jsx`.
- `seededScores(seed, count)` se porta sin cambiar el algoritmo. La semilla se calcula dentro de `MockGameRepository.getScores` como `gameId.length * 17 + 3`, igual para detalle (10 filas) y salón (12 filas), de modo que el ranking de un juego es coherente entre pantallas. (Cambia respecto al template, que usaba semillas distintas por pantalla.)
- Números con `toLocaleString("es-ES")`.

---

## Plan de implementación

Antes del paso 1: leer la guía relevante en `node_modules/next/dist/docs/` (layouts, `params` asíncrono, `cacheComponents`), según `AGENTS.md`.

1. Crear `db/types.ts` y `db/repository.ts` (interfaz). Verificar con `npm run lint`.
2. Crear `db/mock/data.ts` y `db/mock/mock-repository.ts` (`MockGameRepository`), más `db/database/database-repository.ts` (esqueleto) y `db/index.ts` con el selector por `DATA_SOURCE`. Verificar que compila y que con `DATA_SOURCE` sin definir se obtiene la instancia mock.
3. Crear `components/nav.tsx` (client: `usePathname`, panel móvil, estado activo según ruta) y `components/footer.tsx`. Integrarlos en `app/layout.tsx` con `<main className="av-main">`. Probar: `npm run dev`, el nav aparece en `/` con enlaces a `/` y `/salon`.
4. Biblioteca en `app/page.tsx` (server) + `components/library/library-view.tsx` (client: búsqueda y chips) + `components/library/game-card.tsx` (client: tilt). La tarjeta y el botón JUGAR navegan a `/juegos/[id]` con `next/link`. Reemplaza el starter.
5. Detalle en `app/juegos/[id]/page.tsx`: `params` asíncrono, `notFound()` si el id no existe, leaderboard con `gameRepository.getScores`. Botón JUGAR AHORA → `/juegos/[id]/jugar`; VOLVER AL VAULT → `/`.
6. Reproductor en `app/juegos/[id]/jugar/page.tsx` + `components/player/game-player.tsx` (client: score por `setInterval`, pausa, FIN, modal). "GUARDAR PUNTUACIÓN" solo cambia el estado local a "guardada". SALIR → `/juegos/[id]`; VOLVER AL VAULT → `/`.
7. Login en `app/login/page.tsx` + `components/auth/auth-form.tsx` (client: tabs, campo email condicional). Submit e "INVITADO" hacen `router.push("/")` sin guardar nada. Botones sociales sin acción.
8. Salón en `app/salon/page.tsx` (server, carga puntajes de todos los juegos) + `components/hall/hall-view.tsx` (client: tabs, podio, tabla). Botón VOLVER A LA BIBLIOTECA → `/`.
9. Ajustar `generateMetadata`/`metadata` por página (título por juego) y eliminar assets sin uso del starter en `public/` si nada los referencia.

Cada paso deja la app arrancable con `npm run dev`.

---

## Criterios de aceptación

- [ ] `npm run lint` y `npm run build` terminan sin errores.
- [ ] `/` muestra 8 tarjetas de juego con el hero "ARCADE VAULT".
- [ ] Escribir "caí" en el buscador deja solo la tarjeta CAÍDA; escribir "zzz" muestra "NO HAY RESULTADOS".
- [ ] Pulsar el chip "SHOOTER" muestra exactamente INVASORES y ROCAS; "TODOS" vuelve a mostrar los 8.
- [ ] Hacer clic en una tarjeta navega a `/juegos/<id>` y la URL cambia.
- [ ] `/juegos/inexistente` muestra la página 404 de Next.
- [ ] `/juegos/bloque-buster` muestra título, tags, stats y 10 filas de puntuaciones con las 3 primeras destacadas.
- [ ] "JUGAR AHORA" lleva a `/juegos/bloque-buster/jugar`.
- [ ] En el reproductor la puntuación aumenta sola; "PAUSA" la detiene y muestra "EN PAUSA"; "REANUDAR" la reanuda.
- [ ] "FIN" abre el modal con la puntuación final; "GUARDAR PUNTUACIÓN" muestra "PUNTUACIÓN GUARDADA_" y no escribe en `localStorage`.
- [ ] "JUGAR DE NUEVO" reinicia el score a 0 y cierra el modal.
- [ ] En `/login` el campo "Correo electrónico" solo aparece en la pestaña "CREAR CUENTA".
- [ ] Enviar el formulario o pulsar "JUGAR COMO INVITADO" redirige a `/`.
- [ ] `/salon` muestra podio (02, 01, 03) y 12 filas; cambiar de chip cambia los nombres y puntajes.
- [ ] El enlace activo del nav se resalta en `/`, `/juegos/*`, `/juegos/*/jugar` (Biblioteca) y `/salon` (Salón).
- [ ] A ancho < 768 px aparece el botón hamburguesa y abre el panel móvil con los enlaces.
- [ ] Ningún archivo fuera de `db/` importa de `db/mock/` ni de `db/database/`; todo consumo pasa por `gameRepository` de `@/db`.
- [ ] Con `DATA_SOURCE` sin definir, la app usa `MockGameRepository` y todas las pantallas cargan datos.
- [ ] Cambiar solo `db/index.ts` (o `DATA_SOURCE=database`) cambia la implementación sin modificar ninguna página ni componente.
- [ ] `MockGameRepository` y `DatabaseGameRepository` compilan contra `GameRepository` (`npm run build` sin errores de tipos).
- [ ] No hay errores en la consola del navegador en ninguna de las 5 rutas.

---

## Decisiones

- **Sí:** App Router con rutas reales. URLs compartibles y aprovecha Next; el hash routing del template era una limitación de la SPA por CDN.
- **No:** replicar la SPA con estado de ruta en una sola `page.tsx`. Pierde las ventajas del framework.
- **Sí:** patrón repositorio: interfaz `GameRepository` + clases intercambiables, con un único selector en `db/index.ts`. Cambiar mock por base de datos es cambiar una línea o una variable de entorno.
- **Sí:** variable `DATA_SOURCE` con default `mock`. Evita editar código para alternar entre entornos.
- **Sí:** `DatabaseGameRepository` como esqueleto que lanza "No implementado". Fija el contrato y el punto de enchufe sin elegir motor (Postgres, SQLite, Prisma, Drizzle) todavía.
- **No:** elegir ORM o motor de base de datos en esta spec. Va con la spec de persistencia.
- **No:** funciones sueltas `getGames()` importadas del mock ni acceder a `GAMES` desde páginas. Acoplan la UI al mock y obligan a tocar todas las páginas al cambiar.
- **No:** inyección de dependencias con contenedor. Sobredimensionado para 3 métodos.
- **Sí:** auth y guardado de puntaje solo como UI. La persistencia y la sesión van en una spec propia.
- **No:** `localStorage` (`av_user`, `av_scores`). Sería código desechable al llegar el backend.
- **Sí:** como no hay sesión, el Nav muestra siempre "Iniciar Sesión" y el salón omite la fila "TU MEJOR MARCA". Se acepta perder esos dos estados del template.
- **Sí:** reproductor como maqueta con score simulado. Valida HUD, pausa y modal; el juego real es otra spec.
- **Sí:** rutas en español (`/juegos`, `/jugar`, `/login`, `/salon`) para coincidir con el idioma de la UI.
- **Sí:** componentes client solo donde hay interactividad (nav, filtros, tilt, reproductor, auth, tabs del salón); las páginas son server components.
- **Sí:** reutilizar `app/globals.css` sin reescribirlo; si falta alguna clase, se añade ahí.

---

## Riesgos

| Riesgo | Mitigación |
| ------ | ---------- |
| Next 16 con `cacheComponents` y `partialPrefetching` cambia el manejo de `params` y datos dinámicos respecto a lo conocido | Leer la guía en `node_modules/next/dist/docs/` antes del paso 1; `params` se espera como `Promise`. |
| `DatabaseGameRepository` se activa con `DATA_SOURCE=database` y rompe todas las pantallas | Sus métodos lanzan un error claro "No implementado"; el default sigue siendo mock. |
| La interfaz queda sesgada por el mock (p. ej. `count` y semillas) y no encaja con una base real | La interfaz solo expone lo que la UI necesita (`getGames`, `getGame`, `getScores`); las semillas viven dentro de `MockGameRepository`. |
| `Math.random()` en el reproductor puede causar errores de hidratación o de prerender | Solo se usa dentro de `useEffect`/`setInterval` en el componente client, nunca en el render. |
| `toLocaleString("es-ES")` difiere entre servidor y cliente | Pasar siempre el locale explícito `"es-ES"`. |
| `seededScores` con claves `name` duplicadas en la lista | Usar `name + index` como `key` en tablas. |

---

## Qué **no** está en esta spec

- Arkanoid jugable ni ningún otro juego real.
- Login/registro real, sesión, OAuth.
- Guardado de puntajes (local o remoto).
- Base de datos o API (solo existe el esqueleto `DatabaseGameRepository`, sin lógica ni motor elegido).
- Fila de marca personal en el salón.
- Tests automatizados.

Cada punto, si se aborda, va en su propia spec.
