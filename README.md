<div align="center">

# 🌍 The Daily Planet

**An interactive 3D globe of Earth, rendered with three.js and custom GLSL shaders, built to put the day's news where it happened.**

Spin the planet, see where it's day and where it's night, and hover markers to open story popups that stay pinned to the globe as it moves.

<!-- Add your deployed URL here, then uncomment:
[![Live Demo](https://img.shields.io/badge/Live_Demo-the--daily--planet-1e6fd9?style=for-the-badge&logo=vercel&logoColor=white)](https://YOUR-DEPLOYMENT-URL.vercel.app/home)
-->
[![GitHub Repo](https://img.shields.io/badge/GitHub-the--daily--planet--app-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/krsnelgrove-del/the-daily-planet-app)

![Next.js](https://img.shields.io/badge/Next.js_16-000000?style=flat-square&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React_19-20232a?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![three.js](https://img.shields.io/badge/three.js-000000?style=flat-square&logo=threedotjs&logoColor=white)
![GLSL](https://img.shields.io/badge/GLSL_Shaders-5586A4?style=flat-square&logo=opengl&logoColor=white)
![WebGL](https://img.shields.io/badge/WebGL-990000?style=flat-square&logo=webgl&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)

</div>

<div align="center">

![The Daily Planet: the Americas in daylight with the sun's glint over Central America, story markers, and a popup open over North America](docs/screenshot-day.png)

<sub>Daylight over the Americas, with the ocean glint and a story popup open on a hovered marker</sub>

![The Daily Planet zoomed in on Asia at night, with city lights, a lit rim on the day side, and a popup over Southeast Asia](docs/screenshot-night.png)

<sub>Zoomed in on the night side, where the city-lights texture takes over</sub>


</div>

---

## Overview

The Daily Planet is a browser-based 3D Earth that will display the most recent news stories as markers on the globe, at the place each story happened. The planet is drawn with **three.js** and a hand-written **GLSL shader** that blends daytime and night-time imagery across a soft terminator and adds a specular glint on the oceans.

I built it to go deep on the parts of front-end work that sit outside the usual React toolbox: **writing shaders**, **mapping between 3D world space and the DOM**, **raycasting for picking objects in a scene**, and **running a render loop inside a React component without fighting the render cycle**.

> **Status:** work in progress. The globe, shading, camera controls and the marker/popup system are built. Connecting a live news feed is the next milestone (see the [Roadmap](#roadmap)).

## Features

| | |
|---|---|
| 🌍 **Interactive 3D Earth** | A textured sphere you can orbit, zoom and pan, with damped camera motion for a smooth, weighty feel |
| 🌗 **Day/night shading** | A custom fragment shader blends a daytime texture with a city-lights night texture across a soft terminator band |
| ✨ **Ocean specular** | A specular map limits the sun's highlight to water, so oceans glint and land stays matte |
| ☀️ **Sun position from the clock** | A small utility works out where the sun is overhead from the current UTC time and passes it to the shader |
| 📍 **Hoverable markers** | Story markers sit just above the surface, grow when you hover them, and open a popup |
| 💬 **Popups pinned to the globe** | Each popup is a normal DOM element that follows its marker every frame and hides when the marker turns to the far side of the planet |
| 🧩 **Fully client-side** | No backend or database. Runs as a standard Next.js app. |

## Tech Stack

| Layer | Choice | Why |
|---|---|---|
| Framework | **Next.js 16** (App Router) | File-based routing, simple Vercel deploys, and Turbopack rules for importing shader files |
| UI | **React 19** + **React Compiler** | Component model for the overlay and popups; the compiler handles memoization automatically |
| Language | **TypeScript** (strict mode) | Typed renderer props, three.js objects, and module declarations for `.glsl` imports |
| 3D | **three.js** | Scene graph, camera, `OrbitControls`, raycasting and a WebGL renderer, without writing raw WebGL boilerplate |
| Shaders | **GLSL** | Full control over how the planet is lit, which built-in materials can't give |
| Styling | **Tailwind CSS 4** | Overlay layout and popup styling, plus a CSS keyframe animation driven by a custom property |
| Debug UI | **lil-gui** | Live tweaking of scene values during development |
| Tooling | **pnpm**, **ESLint 9**, **raw-loader** | |

## Architecture

The page is a thin shell. `GlobeRenderer` owns the whole three.js scene and its render loop, and `PopupBlip` runs its own lightweight loop to keep each popup attached to its marker.

```mermaid
flowchart LR
  subgraph Page["home/page.tsx"]
    MER["getCurrentMeridianLocation()"]
    OVL["Title / help overlay"]
  end

  subgraph Globe["GlobeRenderer"]
    SCN["Scene + Groups"]
    EARTH["Earth mesh (ShaderMaterial)"]
    PLOTS["Marker meshes"]
    CAM["PerspectiveCamera + OrbitControls"]
    LOOP["rAF render loop"]
    RAY["Raycaster"]
  end

  subgraph Popup["PopupBlip"]
    PROJ["World to screen projection (rAF)"]
    DOM["Positioned DOM popup"]
  end

  MER -->|sun longitude| EARTH
  SCN --> EARTH
  SCN --> PLOTS
  LOOP -->|once per frame| RAY
  RAY -->|hovered marker| PLOTS
  LOOP -->|active marker + camera| PROJ
  PROJ -->|translate / visibility| DOM
  CAM --> LOOP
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

## Engineering Highlights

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

That takes three pieces: a **Turbopack rule** that runs `.glsl/.vert/.frag/.vs/.fs` files through `raw-loader`, a **webpack fallback** that loads the same files as `asset/source`, and a `glsl.d.ts` declaration so TypeScript treats each import as a string. Shader code keeps its own syntax highlighting and never ends up buried in template strings.

### 🎯 Raycasting once per frame, not once per mouse event

Pointer events can fire many times between frames. The `pointermove` handler only records the pointer position and sets a `needsRaycast` flag, and the render loop does **at most one raycast per frame**:

- Raycasts only test the marker group, not the 64×64 Earth mesh.
- Markers are small sphere meshes with `MeshBasicMaterial` instead of `Points`, so the raycaster hits their actual geometry rather than a screen-space point size.
- All markers share one geometry and one material, which keeps draw setup and memory low as more markers are added.
- Hovering a marker scales it up 2×, and leaving it restores the original size.

### 💬 DOM popups that stay attached to 3D objects

`PopupBlip` keeps a regular HTML popup anchored to a marker in the 3D scene, so it can use Tailwind, text wrapping and accessible markup instead of being drawn into the canvas:

- Every frame it reads the marker's world position, **projects it into screen space** with the camera, and writes a CSS `transform` straight to the element. There's no React re-render in that path.
- A dot-product test (`worldPos · toCamera > 0`) hides the popup when its marker rotates to the **far side of the planet**, and a depth check hides it when it's behind the camera.
- Visibility is only written to the DOM when it **changes**, and the working vectors are allocated once at module level instead of every frame, which avoids garbage-collection stutter.
- The popup enters with a slide-and-fade keyframe animation whose direction is set through a `--SLIDE-X` CSS custom property, so the same animation can be reused for other directions.

### 🧹 Clean setup and teardown

The scene is created inside a single `useEffect`, and its cleanup disposes of everything it created: geometries, materials, the WebGL renderer, `OrbitControls`, the timer, the debug GUI, and every window listener. That keeps hot reloads and React Strict Mode's double-mount from leaking WebGL contexts or stacking duplicate listeners.

### ☀️ Sun position from UTC

`getCurrentMeridianLocation()` works out the **subsolar longitude** (where the sun is directly overhead) from the current UTC time. The sun crosses 15° of longitude per hour and sits over 0° at 12:00 UTC, and the result is wrapped into the −180° to 180° range before it's passed to the shader.

## Getting Started

### Prerequisites

- **Node.js 20+**
- **pnpm** (the repo pins its version in `package.json` via `packageManager`)
- A browser with **WebGL** support

### Install and run

```bash
# 1. Clone the repo
git clone https://github.com/krsnelgrove-del/the-daily-planet-app.git
cd the-daily-planet-app

# 2. Install dependencies
pnpm install

# 3. Start the dev server
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). The root redirects to `/home`.

No environment variables or database are required yet.

### Scripts

| Command | What it does |
|---|---|
| `pnpm dev` | Start the development server |
| `pnpm build` | Create a production build |
| `pnpm start` | Serve the production build |
| `pnpm lint` | Run ESLint |

## Controls

| Input | Action |
|---|---|
| **Left-click + drag** / **one-finger drag** | Rotate the globe |
| **Scroll wheel** / **pinch** | Zoom in and out |
| **Right-click + drag** / **two-finger drag** | Pan the camera |
| **Hover a marker** | Enlarge the marker and open its story popup |

## Project Structure

```
src/
├── app/
│   ├── home/page.tsx                 # Page entry: overlay UI, computes the sun's longitude
│   ├── layout.tsx                    # Root layout, fonts and metadata
│   └── globals.css                   # Tailwind import, theme tokens, popup keyframes
├── components/
│   ├── globeRenderer.tsx             # three.js scene, camera, controls, raycasting, render loop
│   └── popupBlip.tsx                 # DOM popup that tracks a 3D marker every frame
├── (shaders)/earth/
│   ├── vertex.glsl                   # World-space position and normal
│   └── fragment.glsl                 # Day/night blend, specular, tone mapping
├── (utils)/
│   └── getCurrentMerdianLocation.ts  # Subsolar longitude from UTC time
└── textures/
    ├── earth/                        # Day, night and specular maps
    └── lenses/                       # Lens-flare sprites
glsl.d.ts                             # Module typings for shader imports
next.config.ts                        # Turbopack/webpack shader loaders, / → /home redirect
```

## Roadmap

Known gaps and next steps:

- [ ] Connect a **live news feed** (the New York Times API is the planned source) and place each story at its location
- [ ] **Geocode** story locations into latitude/longitude for marker placement
- [ ] Convert marker coordinates from **degrees to radians** and map them to three.js's Y-up sphere so markers line up with the texture
- [ ] Pass the computed **sun longitude** to the shader in radians, and include the sun's **seasonal latitude** so the terminator tilts correctly through the year
- [ ] Fill popups with real **headlines and summaries**, and open the full article on click
- [ ] **Atmosphere glow**, a cloud layer and a **sun lens flare** (the flare sprites are already in the repo)
- [ ] Remove the debug pointer readout and `lil-gui` panel from production builds
- [ ] Deploy to Vercel and add a live demo link
- [ ] Automated tests for the coordinate and sun-position utilities

## Credits

- Built with [three.js](https://threejs.org) and [lil-gui](https://lil-gui.georgealways.com).
<!-- TODO: credit the source and license of the Earth day/night/specular textures and the lens-flare sprites here. -->

## Author

**Kyle Snelgrove**, full-stack software engineer.

[![LinkedIn](https://img.shields.io/badge/LinkedIn-kyle--snelgrove-0A66C2?style=flat-square&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/kyle-snelgrove/)
[![GitHub](https://img.shields.io/badge/GitHub-krsnelgrove--del-181717?style=flat-square&logo=github&logoColor=white)](https://github.com/krsnelgrove-del)

If you've read this far, thanks for taking a look. Feedback and questions are welcome.
