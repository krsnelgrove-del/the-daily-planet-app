<div align="center">

# 🌍 The Daily Planet

**An interactive 3D globe of Earth, rendered with three.js and custom GLSL shaders, that puts each news story on the map where it happened.**

Spin the planet, watch the day/night line, hover a marker to preview a story, and click it to read the full article.

[![CI](https://github.com/krsnelgrove-del/the-daily-planet-app/actions/workflows/ci.yml/badge.svg)](https://github.com/krsnelgrove-del/the-daily-planet-app/actions/workflows/ci.yml)

[![Live Demo](https://img.shields.io/badge/Live_Demo-the--daily--planet-1e6fd9?style=for-the-badge&logo=vercel&logoColor=white)](https://the-daily-planet-app-two.vercel.app/home)

[![GitHub Repo](https://img.shields.io/badge/GitHub-the--daily--planet--app-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/krsnelgrove-del/the-daily-planet-app)

![Next.js](https://img.shields.io/badge/Next.js_16-000000?style=flat-square&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React_19-20232a?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![three.js](https://img.shields.io/badge/three.js-000000?style=flat-square&logo=threedotjs&logoColor=white)
![GLSL](https://img.shields.io/badge/GLSL_Shaders-5586A4?style=flat-square&logo=opengl&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB_Atlas-47A248?style=flat-square&logo=mongodb&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-6E9F18?style=flat-square&logo=vitest&logoColor=white)
![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-2088FF?style=flat-square&logo=githubactions&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=flat-square&logo=vercel&logoColor=white)

</div>

<div align="center">

![Demo: zooming in on the globe, hovering story markers to preview them, and clicking through to full article cards over the Americas and India](docs/demo.gif)

<sub>Hover a marker to preview a story, click to pin it, then open the full article</sub>

<br><br>

![The Americas at night with city lights, red story markers, and a pinned popup for a Florida story](docs/americas-browse.png)

<sub>A pinned popup over Florida, with the sun's glint on the Atlantic and city lights on the night side</sub>

![The full article card for the Florida story, with a hero image, source, date, byline, categories and a link to the original](docs/article-view.png)

<sub>The full article card, with a link out to the original source</sub>

</div>

---

## Overview

The Daily Planet is a browser-based 3D Earth that shows news stories as markers on the globe, at the place each story comes from. The planet is drawn with **three.js** and a hand-written **GLSL shader** that blends daytime and night-time imagery across a soft terminator and adds a specular glint on the oceans.

Stories are stored in **MongoDB Atlas** and served by a Next.js API route. The articles carry a country code but no coordinates, so the server picks a **stable point inside that country's real border** for each story. The client turns that latitude and longitude into a position on the sphere, and each marker opens a popup that stays attached to the globe as it turns.

I built it to go deep on the parts of front-end work that sit outside the usual React toolbox: **writing shaders**, **mapping between 3D world space and the DOM**, **raycasting to pick objects in a scene**, **geographic math**, and **running a render loop inside a React component without fighting the render cycle**. Along the way I added a test suite and a CI pipeline so every change is checked before it ships.

> **Status:** work in progress. The globe, shading, data pipeline, story placement, popups, article cards, tests, CI and Vercel deployment are all in place. The database currently holds sample articles; connecting a live news feed is the next milestone (see the [Roadmap](#roadmap)).

## Features

| | |
|---|---|
| 🌍 **Interactive 3D Earth** | A textured sphere you can orbit, zoom and pan, with damped camera motion for a smooth, weighty feel |
| 🌗 **Day/night shading** | A custom fragment shader blends a daytime texture with a city-lights night texture across a soft terminator band |
| ✨ **Ocean specular** | A specular map limits the sun's highlight to water, so oceans glint and land stays matte |
| 🗄️ **Stories from MongoDB** | A Next.js API route reads the newest stories from MongoDB Atlas, filterable by country |
| 📍 **Country-accurate placement** | Each story lands at a stable point inside its country's real border, worked out on the server from Natural Earth outlines |
| 👆 **Hover to preview** | Markers grow on hover and show a preview with the source, how long ago it was posted, the headline and a summary |
| 📌 **Click to pin** | Clicking a marker pins its popup so you can interact with it; clicking empty space un-pins it. Dragging the globe never counts as a click |
| 📰 **Full article card** | A modal with the hero image, source, date, byline, full text, categories and a link to the original article |
| 🌑 **Far-side hiding** | Markers behind the planet can't be hovered, and popups hide when their marker turns away from the camera |
| ✅ **Tested and checked in CI** | 60 unit tests plus lint, type-check and a production build on every push and pull request |

## Tech Stack

| Layer | Choice | Why |
|---|---|---|
| Framework | **Next.js 16** (App Router) | API routes and pages in one project, simple Vercel deploys, and Turbopack rules for importing shader files |
| UI | **React 19** + **React Compiler** | Component model for the overlay, popups and article card; the compiler handles memoization automatically |
| Language | **TypeScript** (strict mode) | Typed renderer props, three.js objects, the post schema shared by the API and the UI, and module declarations for `.glsl` imports |
| 3D | **three.js** | Scene graph, camera, `OrbitControls`, raycasting and a WebGL renderer, without writing raw WebGL boilerplate |
| Shaders | **GLSL** | Full control over how the planet is lit, which built-in materials can't give |
| Database | **MongoDB Atlas** | Stories are stored as documents shaped like a news API's articles, so the schema can grow with the feed |
| Geo | **d3-geo**, **world-atlas**, **topojson-client**, **i18n-iso-countries** | Spherical point-in-polygon tests and bounding boxes, country outlines from Natural Earth, and mapping ISO numeric codes to the two-letter codes stories use |
| Styling | **Tailwind CSS 4** | Overlay, popup and card styling, plus a CSS keyframe animation driven by a custom property |
| Testing | **Vitest**, **React Testing Library**, **jsdom** | Fast unit tests for the geo math, the API route and the React components, with no browser or database needed |
| CI/CD | **GitHub Actions**, **Dependabot**, **Vercel** | Lint, type-check, tests and a production build on every change; automatic dependency update PRs; deploys on push |
| Debug UI | **lil-gui** | Live tweaking of scene values during development |
| Tooling | **pnpm**, **ESLint 9**, **raw-loader** | |

## Architecture

The page is a thin shell. `GlobeWrapper` fetches the stories and hands them to `GlobeRenderer`, which owns the whole three.js scene and its render loop. `PopupBlip` runs its own lightweight loop to keep each popup attached to its marker, and `ExpandedCard` shows the full article.

```mermaid
flowchart LR
  subgraph Server["Next.js API route"]
    ROUTE["GET /api/countries/[code]/posts"]
    PLACE["placePost(): point inside the country"]
  end

  DB[("MongoDB Atlas<br/>posts collection")]

  subgraph Client["Browser"]
    HOOK["useDatabase()"]
    WRAP["GlobeWrapper"]
    subgraph Globe["GlobeRenderer"]
      CONV["latLonToVector3()"]
      MARK["Marker meshes"]
      LOOP["rAF loop + raycaster"]
    end
    POP["PopupBlip"]
    CARD["ExpandedCard"]
  end

  ROUTE -->|newest first| DB
  DB --> ROUTE
  ROUTE --> PLACE
  PLACE -->|posts + lat/lon| HOOK
  HOOK --> WRAP --> CONV --> MARK
  LOOP -->|hovered / clicked marker| POP
  POP -->|Read more| CARD
```

### From a database document to a marker

```mermaid
sequenceDiagram
  participant B as Browser
  participant R as API route
  participant M as MongoDB Atlas
  participant P as placePost()

  B->>R: GET /api/countries/ALL/posts
  R->>M: find({}).sort({ published_at: -1 }).limit(20)
  M-->>R: post documents
  loop each post without a stored location
    R->>P: seed = post id, codes = post.country
    P-->>R: { lat, lon, precision: "country" } or null
  end
  R-->>B: posts with location
  Note over B: latLonToVector3(lat, lon, radius)<br/>places one shared-geometry mesh per post
```

### Earth shader pipeline

```mermaid
flowchart LR
  DAY["day.jpg"] --> FRAG
  NIGHT["night.jpg"] --> FRAG
  SPEC["specularClouds.jpg"] --> FRAG
  SUN["uSolarMeridianLongitude"] --> ROT["Rotate light direction about Y"] --> FRAG
  VERT["Vertex shader: world position + normal"] --> FRAG["Fragment shader"]
  FRAG --> MIX["smoothstep day/night mix"]
  FRAG --> HL["Specular highlight x spec map"]
  MIX --> OUT["Tone mapping + color space"]
  HL --> OUT
```

### API

`GET /api/countries/{countryCode}/posts?limit={n}`

| Parameter | Values | Behaviour |
|---|---|---|
| `countryCode` | `ALL`, or a two-letter ISO code (`US`, `gb`) | `ALL` returns every story; a code filters by country, in any letter case. Anything else returns `400` |
| `limit` | number | Defaults to 20, capped at 100 |

Stories come back newest first. Each one gets a `location` field: the location stored on the document if there is one, otherwise a point worked out by `placePost()`, or `null` when the country isn't recognised (those stories get no marker).

## Engineering Highlights

### 📍 Placing stories inside real country borders

News articles come with a country code but no coordinates. `placePost()` turns `["US"]` into a believable point on the map:

- Country outlines come from **world-atlas** (Natural Earth, 1:50m). Their ISO numeric IDs (`"840"`) are mapped to the two-letter codes stories use (`"US"`) with **i18n-iso-countries**, and the lookup is built once per server process.
- For countries made of several pieces, it keeps the **largest polygon**, so US stories land in the contiguous states rather than in Alaska or Hawaii.
- It uses **rejection sampling**: pick a random point inside the country's bounding box and keep it only if it's inside the border. `d3-geo` does the inside test on the sphere, and bounding boxes that cross the 180° line (Russia, Fiji) are handled.
- The random numbers come from a **seeded generator** (FNV-1a hash of the post ID feeding mulberry32), so a story always lands on the same spot and markers don't jump around when the data is fetched again.
- If 64 tries miss (very thin or unusual shapes), it falls back to the country's centroid.

### 🎯 Raycasting once per frame, with the planet in the way

Pointer events can fire many times between frames. The `pointermove` handler only records the pointer position and sets a flag, and the render loop does **at most one raycast per frame**:

- The raycast tests the markers **and the Earth mesh**, and only counts a hit if a marker is the nearest object. That stops markers on the far side of the planet from being hovered through it.
- React state for the hovered marker is only updated when it **changes**, not every frame, so the 60fps loop doesn't trigger 60 re-renders a second.
- A click is a `pointerdown` and `pointerup` less than 5px apart, so orbiting the globe never opens a popup by accident. Click listeners sit on the canvas, so clicks inside a popup never reach the globe.
- Each marker stores its post in `userData`, which links the 3D object straight to the data it represents. All markers share one geometry and one material.

### 💬 DOM popups that stay attached to 3D objects

`PopupBlip` keeps a regular HTML popup anchored to a marker in the 3D scene, so it can use Tailwind, text wrapping and accessible markup instead of being drawn into the canvas:

- Every frame it reads the marker's world position, **projects it into screen space** with the camera, and writes a CSS `transform` straight to the element. There's no React re-render in that path.
- A dot-product test (`worldPos · toCamera > 0`) hides the popup when its marker rotates to the **far side of the planet**, and a depth check hides it when it's behind the camera.
- Visibility is only written to the DOM when it **changes**, and the working vectors are allocated once at module level instead of every frame, which avoids garbage-collection stutter.
- The same component has two modes: a **hover preview** that ignores the pointer, and a **pinned** version with a close button and a "Read more" link into the full article card.

### 🌗 A hand-written Earth shader

The planet uses a `ShaderMaterial` with its own vertex and fragment shaders instead of a built-in three.js material:

- The vertex shader passes **world-space** position and normal to the fragment stage, so lighting is calculated against the real orientation of the planet.
- The light direction is rotated around the Y axis by a `uSolarMeridianLongitude` uniform, so the shader can place the sun anywhere around the globe.
- `smoothstep(-0.15, 0.25, sunDot)` gives the terminator a **soft twilight band** instead of a hard cut between day and night, and the night texture shows city lights on the dark side.
- A specular map multiplies the Phong highlight, so only water reflects the sun.
- The shader ends with three.js's `tonemapping_fragment` and `colorspace_fragment` includes, so its output matches the renderer's color pipeline.

### 📦 Shaders as importable modules

Shaders live in their own `.glsl` files and are imported like any other module:

```ts
import earthVertexShader from "@/(shaders)/earth/vertex.glsl"
import earthFragmentShader from "@/(shaders)/earth/fragment.glsl"
```

That takes two pieces: a **Turbopack rule** in `next.config.ts` that runs `.glsl/.vert/.frag/.vs/.fs` files through `raw-loader`, and a `glsl.d.ts` declaration so TypeScript treats each import as a string. Shader code keeps its own syntax highlighting and never ends up buried in template strings.

### 🧹 Scene and data kept apart

The scene (renderer, camera, controls, Earth) is built in one effect, and the markers in a second effect that only depends on the stories. New data rebuilds the markers without tearing down the WebGL context. Each effect's cleanup disposes of everything it created: geometries, materials, textures, the renderer, `OrbitControls`, the timer, the debug GUI and every listener. That keeps hot reloads and React Strict Mode's double-mount from leaking WebGL contexts or stacking duplicate listeners.

### ✅ Tests and CI

The suite has **60 unit tests** across five files:

| Suite | What it proves |
|---|---|
| `placePost` | Unknown codes return `null`; the same story always gets the same spot; points for 12 countries (including Fiji, Russia and Singapore) fall inside the real border; US stories stay in the contiguous states |
| `latLonToVector3` | Poles and compass directions land where they should, every point is at the given radius, and the result matches `SphereGeometry`'s texture mapping vertex by vertex |
| API route | Input validation, the query sent to MongoDB, the limit default and cap, locations added or kept, and the `500` path. MongoDB is replaced with a fake, so no database is needed |
| `PopupBlip` | Content and "2h ago" formatting, hover vs pinned behaviour, screen positioning, far-side hiding and loop cleanup |
| `ExpandedCard` | Content, safe external links, optional fields, and closing with the button, Escape or the backdrop but not a click inside the card |

**GitHub Actions** runs two jobs on every push to `main` and every pull request. One installs from the lock file, then runs lint, Next.js type generation, the TypeScript check and the tests. The other runs a production build. `main` is protected: changes go through pull requests with signed commits, and **Dependabot** opens update PRs that go through the same checks.

## Debugging Case Study: a bug that "looked fine"

**Symptom.** Before real stories were connected, test markers were placed with a textbook spherical-to-Cartesian formula. They sat neatly on the surface of a spinning globe, so nothing looked wrong. The bug only shows up once a marker has to land on a *specific* country.

**Cause.** The formula assumed **Z is up** (`z = r·sin(lat)`), but three.js is **Y-up**, and it had no degrees-to-radians conversion even though latitude and longitude come in degrees. On top of that, the formula has to agree with how `SphereGeometry` wraps the texture around the sphere, not just with geometry in general. A marker could be the right distance from the centre and still be far from where the texture draws its country.

**Fix.** I derived the conversion from `SphereGeometry`'s own vertex formula, so the marker and the texture share one definition of "where is this latitude and longitude":

```ts
// lat/lon in degrees → position on a three.js SphereGeometry (Y-up)
x =  r · cos(lat) · cos(lon)
y =  r · sin(lat)
z = -r · cos(lat) · sin(lon)
```

**Proof.** Instead of checking by eye, a unit test walks every vertex of a `SphereGeometry`, converts the vertex's texture coordinates back to latitude and longitude, runs them through `latLonToVector3()`, and checks the result against the vertex's real position. The largest difference is under one millionth of a unit. If the formula ever drifts, the test fails, even if the globe still "looks fine".

**Lesson.** In 3D work, "looks right" is a weak test. When two systems have to agree, like a texture mapping and a coordinate formula, derive one from the other and write a test that compares them directly.

## Getting Started

### Prerequisites

- **Node.js 22+** (CI uses Node 24)
- **pnpm** (the repo pins its version in `package.json` via `packageManager`)
- A **MongoDB** database, such as a free MongoDB Atlas cluster
- A browser with **WebGL** support

### Install and run

```bash
# 1. Clone the repo
git clone https://github.com/krsnelgrove-del/the-daily-planet-app.git
cd the-daily-planet-app

# 2. Install dependencies
pnpm install

# 3. Add your MongoDB connection string
echo 'MONGODB_URI="mongodb+srv://<user>:<password>@<cluster>/"' > .env.local

# 4. Start the dev server
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). The root redirects to `/home`.

### Database

Stories are read from the `posts` collection in the `TDP-Posts-Database` database. Each document follows a news-API article shape. These are the fields the app uses:

```js
{
  id: "news-0001",
  title: "Federal Reserve Holds Interest Rates Steady Heading Into the New Year",
  meta_description: "Policymakers signaled patience as inflation data continues to cool.",
  content: "Policymakers signaled patience as inflation data continues to cool...",
  url: "https://example.com/news/us-fed-holds-rates-steady",
  published_at: ISODate("2026-12-17T21:30:00Z"),
  country: ["US"],              // ISO alpha-2; used to place the marker
  category: ["business", "politics"],
  creator: ["Dana Whitfield"],
  media: { image_url: "https://...", video_url: null },
  source: { name: "Sample Wire", url: "https://...", icon_url: "https://..." }
}
```

If you're using Atlas, allow your IP under **Network Access**. For the Vercel deployment, Atlas also needs to accept connections from Vercel's servers, which don't have fixed IPs.

### Scripts

| Command | What it does |
|---|---|
| `pnpm dev` | Start the development server |
| `pnpm build` | Create a production build |
| `pnpm start` | Serve the production build |
| `pnpm lint` | Run ESLint |
| `pnpm test` | Run the unit tests in watch mode |
| `pnpm test --run` | Run the unit tests once, as CI does |

### Deploying

The app is deployed on **Vercel**. Set `MONGODB_URI` under the project's environment variables (Production and Preview) and redeploy. CI needs the same value as a GitHub Actions repository secret named `MONGODB_URI` for its production build step.

## Controls

| Input | Action |
|---|---|
| **Left-click + drag** / **one-finger drag** | Rotate the globe |
| **Scroll wheel** / **pinch** | Zoom in and out |
| **Right-click + drag** / **two-finger drag** | Pan the camera |
| **Hover a marker** | Enlarge the marker and preview its story |
| **Click a marker** | Pin its popup; click **Read more →** to open the full article |
| **Click empty space** | Close the pinned popup |
| **Escape** / **click outside the card** | Close the article card |

## Project Structure

```
.github/
├── workflows/ci.yml                  # Lint, type-check, tests and production build
└── dependabot.yml                    # Weekly package and monthly action update PRs
docs/                                 # README screenshots and demo GIF
global-unit-tests/
└── vitest.config.mts                 # Vitest config (path aliases, jsdom, setup file)
src/
├── app/
│   ├── api/countries/[countryCode]/posts/
│   │   └── route.ts                  # GET stories from MongoDB, attach locations
│   ├── home/page.tsx                 # Page entry: overlay UI and the globe
│   ├── layout.tsx                    # Root layout, fonts and metadata
│   └── globals.css                   # Tailwind import, theme tokens, popup keyframes
├── components/
│   ├── globeWrapper.tsx              # Fetches stories and computes the sun's longitude
│   ├── globeRenderer.tsx             # three.js scene, markers, raycasting, render loop
│   ├── popupBlip.tsx                 # DOM popup that tracks a 3D marker every frame
│   └── expandedCard.tsx              # Full article modal
├── hooks/
│   ├── useDatabase.ts                # Fetches stories; shared Post type
│   └── useLocalStorage.ts            # localStorage via useSyncExternalStore
├── lib/
│   ├── mongodb.ts                    # Shared MongoDB client
│   ├── placePost.ts                  # Stable point inside a country's border
│   └── geo/latLonToVector3.ts        # Lat/lon → position on the sphere
├── (shaders)/earth/
│   ├── vertex.glsl                   # World-space position and normal
│   └── fragment.glsl                 # Day/night blend, specular, tone mapping
├── (utils)/
│   └── getCurrentMerdianLocation.ts  # Subsolar longitude from UTC time
├── __tests__/                        # Unit tests, fixtures and test setup
└── textures/
    ├── earth/                        # Day, night and specular maps
    └── lenses/                       # Lens-flare sprites
glsl.d.ts                             # Module typings for shader imports
next.config.ts                        # React Compiler, Turbopack loaders, / → /home redirect
```

## Roadmap

Done:

- [x] Store stories in **MongoDB Atlas** and serve them from an API route
- [x] Place each story inside its **country's border**, at a stable spot
- [x] Map latitude/longitude onto three.js's **Y-up** sphere so markers line up with the texture
- [x] Fill popups with real **headlines and summaries**, and open the full article on click
- [x] **Unit tests** for the geo utilities, the API route and the popup components
- [x] **CI** with GitHub Actions, protected `main` and Dependabot
- [x] Deploy to **Vercel** with a live demo link

Next:

- [ ] Ingest a **live news feed** in place of the sample articles, and save each story's location when it's stored instead of on every request
- [ ] **Geocode** cities and places mentioned in a story, for placement more precise than country level
- [ ] Pass the sun longitude to the shader **in radians**, and include the sun's **seasonal latitude** so the terminator tilts correctly through the year
- [ ] Show **loading and error states** in the UI while stories load
- [ ] Let the database client **retry after a failed connection** instead of reusing the failure
- [ ] **Atmosphere glow**, a cloud layer and a **sun lens flare** (the flare sprites are already in the repo)
- [ ] Remove the debug pointer readout and `lil-gui` panel from production builds
- [ ] Tests for the sun-position utility, and **end-to-end tests** for the 3D scene with Playwright

## Credits

- Built with [three.js](https://threejs.org)
- Country outlines from [Natural Earth](https://www.naturalearthdata.com) via [world-atlas](https://github.com/topojson/world-atlas)
- Geographic math by [d3-geo](https://github.com/d3/d3-geo)

## Author

**Kyle Snelgrove**, full-stack software engineer.

[![LinkedIn](https://img.shields.io/badge/LinkedIn-kyle--snelgrove-0A66C2?style=flat-square&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/kyle-snelgrove/)
[![GitHub](https://img.shields.io/badge/GitHub-krsnelgrove--del-181717?style=flat-square&logo=github&logoColor=white)](https://github.com/krsnelgrove-del)

If you've read this far, thanks for taking a look. Feedback and questions are welcome.
