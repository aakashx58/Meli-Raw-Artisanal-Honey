# Meli — Raw Artisanal Honey

An interactive, one-screen product hero for **Meli**, an artisanal raw-honey brand. A full-viewport WebGL canvas plays a continuous studio pour over a clear glass cube that transforms into a hexagonal honey jar, paired with live per-pixel honey variety recolouring and staggered editorial typography.

<img width="1919" height="893" alt="image" src="https://github.com/user-attachments/assets/bbeb7cc9-14fe-40a7-95fa-304155bae805" />

---

## Features

- **WebGL Video Pour & Transformation**: Plays the pour clip once automatically on load (`muted`, `playsInline`) and holds cleanly on the final hexagonal jar frame without looping or reversing.
- **Live Per-Pixel Honey Recolouring**: A custom GLSL fragment shader isolates honey pixels via saturation (`smoothstep(0.2, 0.52, sat)`) and warmth (`smoothstep(0.0, 0.12, R - B)`), preserving the studio cream background, glass highlights, wood lid, and paper label.
- **Smooth Variety Switching**: Switch between **Wildflower**, **Acacia**, and **Buckwheat** using the three bottom pagination dashes or `ArrowLeft` / `ArrowRight` keys. Shader parameters ease exponentially at `3.2/s`, while the eyebrow, subtitle, and paragraph slide through individual clipping masks (`0.5s`, `70ms` stagger).
- **Seamless Studio Extension & Background Sampling**: Samples the studio backdrop from the video (`93%` across, `30%` down) and extends the nearest edge pixels across the full viewport, blending the lower glossy floor reflection into the background over `22%` of the video height.
- **Interactive Drawers**: Functional slide-over panels for **Shop & Bag**, **Search**, **Our Hives**, **Table Pairings**, **About**, and the **Meli Tasting Desk** chat popover.

---

## Honey Varieties

| Variety | Gamma | Multiply `(R, G, B)` | Desaturation | Accent |
| :--- | :---: | :---: | :---: | :--- |
| **Wildflower** *(default)* | `1.0` | `1.00, 1.00, 1.00` | `0%` | `#E89A1C` |
| **Acacia** | `0.62` | `1.10, 1.16, 1.32` | `12%` | `#F0CD64` |
| **Buckwheat** | `1.5` | `0.62, 0.40, 0.30` | `0%` | `#703610` |

---

## Layout & Responsive Scaling

- **Typography**: `Cormorant Garamond` (`500`) for the **Meli** wordmark and **Honey** hero title; `Poppins` (`400`, `500`, `600`) for navigation, copy, and controls.
- **Dynamic `rem` Scale**: `1rem = min(1vw, 1.778vh)` (`16px` at `1600 × 900`), with a legible mobile clamp on portrait viewports.
- **Landscape / Near-Square (`>= 11:10`)**: Video object centre placed at `27.5%` viewport width, vertically centred at `scale = min(vw / vidW, 1.12 * vh / vidH)`; copy block positioned at `57.8%` left.
- **Portrait (`< 11:10`)**: Video anchored to the top and centred horizontally (scaled to at least `60%` viewport height), navigation links hidden, and the copy block repositioned to the bottom with `2.6rem` side margins.

---

## Project Structure

```text
├── .vscode/
│   └── launch.json             # VS Code server, client, and full-stack debug configs
├── app/
│   ├── globals.css             # Dynamic rem scale, layout geometry, and motion keyframes
│   ├── layout.tsx              # Google Fonts (Cormorant Garamond, Poppins) & metadata
│   └── page.tsx                # Entry page rendering MeliHero
├── components/
│   ├── HoneyPourCanvas.tsx     # Full-viewport WebGL canvas, GLSL shader, video & bg sampler
│   ├── MeliDrawers.tsx         # Shop/Bag, Search, Hives, Recipes, About & Tasting Desk
│   └── MeliHero.tsx            # Hero layout, keyboard controls, and staggered text transitions
├── lib/
│   └── varieties.ts            # Variety definitions, shader targets, and editorial copy
├── metadata.json               # App name and capabilities
└── package.json                # Dependencies and npm scripts
```

---

## Getting Started

### Prerequisites

- **Node.js** `20+`
- **npm** (or **bun**)

### Installation & Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the Next.js development server on port `3000` |
| `npm run build` | Creates an optimized production build |
| `npm run start` | Runs the production server |
| `npm run lint` | Runs ESLint across the codebase |

### Debugging in VS Code

A `.vscode/launch.json` configuration is included with three launch targets:

1. **Next.js: debug server-side** — Runs `npm run dev` with Node debugging attached.
2. **Next.js: debug client-side (Chrome)** — Launches Chrome against `http://localhost:3000` for inspecting client components and WebGL.
3. **Next.js: debug full stack** — Starts the dev server and automatically attaches Chrome once `http://localhost:3000` is ready.

---

## Tech Stack

- **Framework**: Next.js 15 (App Router) & React 19
- **Language**: TypeScript
- **Graphics**: Vanilla WebGL / GLSL (no external WebGL libraries)
- **Styling**: Tailwind CSS v4 & custom CSS variables
- **Icons**: `lucide-react`
