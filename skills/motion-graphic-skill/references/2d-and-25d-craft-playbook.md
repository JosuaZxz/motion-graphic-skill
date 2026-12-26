# Pure 2D & Silky 2.5D Motion Craft Playbook (v15.1)

Evidence-backed standard distilled from watching and measuring **11 acclaimed YouTube films**, **10 locally cached studio/SaaS reels**, and **5 After Effects / animation craft tutorials** (Ordinary Folk, Figma, Ravie & Co., Oddfellows, Buck, Apple, Notion, Linear, Buff Motion, Claude Design, LangEase, EDITKIT, Bricks, Ben Marriott, Manuel does Motion, Emanuele Colombo, AI LABS).

> [!IMPORTANT]
> **Hard Rule: Pure 2D & 2.5D Planar Camera FIRST.**
> Do **NOT** default to Three.js / WebGL 3D meshes (glass arcs, torus knots, spheres, dark sci-fi shader voids, stipple noise). Real world-class SaaS and brand motion graphics achieve silk-smooth depth with **flat crisp 2D layers in CSS/AE 2.5D perspective, nested overlapping camera nulls, selective Z-depth DoF blur, fake-3D edge extrusion, and tactile motion curves**. Only enable `@remotion/three` when the user explicitly asks for true 3D CGI.

## 1. Measured Studio Reference Table (`10fps` velocity + `2fps` luma/sat)

| Reference Film | Style | `med_d` | `static (<0.6)` | `fluid (0.6-15)` | `punch (>15)` | `luma_med` (`p10..p90`) | `sat_mean` | `light >0.55` |
| --- | --- | ---: | ---: | ---: | ---: | --- | ---: | ---: |
| **Ordinary Folk: Google Gemini** | Pure 2D/2.5D Launch | `2.52` | `14.7%` | **`76.3%`** | `9.1%` | **`0.932`** (`0.07..0.96`) | **`0.062`** | **`65.5%`** |
| **Figma: Config 2025 Launches** | Pure 2D UI & Vector | `5.04` | `15.7%` | **`61.9%`** | `22.5%` | **`0.684`** (`0.00..0.94`) | `0.227` | `57.4%` |
| **Ordinary Folk: Reel II** | 2D Graphic/Vector | `8.24` | `8.4%` | `65.5%` | `26.1%` | `0.346` (`0.05..0.87`) | `0.346` | `38.0%` |
| **Oddfellows: Reel 2017** | 2D Illustrated Vector | `4.83` | `13.8%` | `58.2%` | `28.0%` | `0.515` (`0.04..0.93`) | `0.349` | `46.9%` |
| **Ravie: 5-Year Showreel** | Kinetic Type + 2D | `14.47` | `7.2%` | `44.9%` | `47.9%` | `0.523` (`0.06..0.93`) | `0.378` | `45.3%` |
| **Buck: Metamorphosis** | 2D Shape Morph | `5.67` | `9.3%` | `66.4%` | `24.3%` | `0.076` (`0.00..0.92`) | `0.132` | `34.3%` |
| **Buck: Safari** | Tactile Morph Commercial | `11.02` | `2.0%` | `62.2%` | `35.8%` | `0.478` (`0.34..0.61`) | `0.326` | `41.7%` |
| **Apple: Don't Blink** | Minimal Kinetic Type | `0.66` | `47.9%` | `40.5%` | `11.5%` | `0.063` (`0.06..0.92`) | `0.029` | `15.5%` |
| **Notion Calendar** | Calm 2D Product UI | `0.17` | `70.0%` | `25.7%` | `4.3%` | `0.922` (`0.55..0.96`) | `0.137` | `98.1%` |
| **Linear (New)** | Restrained Dark 2.5D UI | `0.45` | `59.4%` | `40.2%` | `0.4%` | `0.040` (`0.00..0.07`) | `0.147` | `0.0%` |
| **Nike Kinetic Typography** | Minimal Black/White Type | `0.38` | `63.0%` | `35.3%` | `1.7%` | `0.000` (`0.00..0.00`) | `0.004` | `0.0%` |
| **`kinetic_2d_v2.mp4` (Our Benchmark)** | Pure 2D/2.5D Flagship | `2.15` | **`16.1%`** | **`78.5%`** | `5.4%` | **`0.902`** (`0.29..0.96`) | **`0.095`** | Daylight + 1 Drop |

**Key Calibration Takeaways:**
- **`of_gemini` (`static=14.7%`, `fluid=76.3%`, `punch=9.1%`, `med_d=2.52`)** and **`figma_config25` (`static=15.7%`, `fluid=61.9%`, `punch=22.5%`, `med_d=5.04`)** are the exact sweet spot for modern 2D/2.5D commercial and product films.
- Minimalist monochrome films (`apple_dontblink`, `notion_calendar`, `linear_new`) score high `static` purely because large calm margins stay uniform while the crisp focal subject moves.
- **Bright canvas + single dark polarity flip wins over permanent dark void:** `of_gemini` spends `65.5%` on luminous `#F6F7FB` (soft pastel lilac/blue edge washes) and flips ONCE to `#0F1012` at the drop. `figma_config25` alternates bright neutral canvases with bold editorial color blocks (forest green, ochre, stark black title breaks).

## 2. How World-Class Studios Make 2D Feel Smoothly "3D" (2.5D Without 3D CGI)

1. **Nested Overlapping Camera Nulls (`Bricks` AE Technique):**
   - Never jump a single camera from move A to stop to move B.
   - Chain independent transform wrappers (`Null1` pan -> `Null2` zoom -> `Null3` tilt/rotate -> `Null4` exit whip).
   - **Rule of Overlap:** Start `Null(k+1)` **before** `Null(k)` finishes (`25-45%` overlap!). The blended velocity never hits zero between camera beats, yielding silky continuous inertia.
   - Animate **internal 2D UI elements first** (staggered `2-3f` at `30fps` / `4-6f` at `60fps`) while the camera drifts gently, rather than freezing elements during camera moves.

2. **Restrained Perspective Tilt + Z-Depth Planes:**
   - Apply CSS `perspective(1400px)` with subtle planar tilt (`rotateX: 4deg..12deg`, `rotateY: -12deg..10deg`, `rotateZ: -2deg..2deg`) to **flat 2D UI windows, cards, and vector compositions**.
   - Place elements across `3-4` tight Z-planes (`BG`, `Mid`, `Hero`, `FG`). Keep Z gaps tight so objects feel cohesive, not torn apart like cardboard boxes in a shoebox.
   - Add **soft layered drop shadows** whose blur radius and offset scale slightly with elevation.

3. **Selective Optical Depth of Field (DoF) on 2D Layers:**
   - In `of_gemini`, floating background/foreground typography (`ideas`, `Brainstorm`) carries `filter: blur(3px..10px)` + lower opacity while the focal word is razor-sharp (`blur(0px)`). Rack-focus blur transitions immediately turn flat CSS layers into cinema-lens 2.5D.

4. **Fake-3D Solid Extrusion Using Pure 2D Layers (`Manuel does Motion`):**
   - Drive rotation from a single normalized progress/slider (`p` from `0..1` mapped to `-18deg..+18deg` `rotateY`).
   - Clone the silhouette behind the front face as a darker `back/edge` layer shifting oppositely in X (`±maxOffset`), bridged by clean intermediate slices or subtle horizontal directional spread to read as physical thickness.
   - Move a soft diagonal gradient sheen (`linear-gradient`) and edge highlight across the front screen proportional to `p`, clipped to the rounded silhouette mask.

## 3. Expressive 2D Typography & UI Choreography (Never Slideshow!)

Observed directly in `of_gemini`, `figma_config25`, `ravie_5yr`, `claude_design`, `lang_ease`, `editkit`, and `oddfellows_reel`:

- **Single-Thought Framing:** Most frames show ONE clear focal action (one word/phrase, one dragging handle, one button press, one color-ramp flip). Never stack dense paragraphs, badge clouds, or corner HUD metadata.
- **Kinetic Text Behaviors (`of_gemini`):**
  - Moving text-selection highlight box sweeping over a keyword (`Write [emails]`).
  - Organic scattered-letter snap into alignment (`S o l v e` -> `Solve problems`).
  - Curved-path word dip (single word follows a smooth subtle arc inside a sentence).
  - Restrained single gradient accent word inside dark/ink body copy (`Designed to **supercharge** your ideas`).
- **Live Layout Manipulation (`figma_config25`):**
  - Single container stretching fluidly across responsive breakpoints while an arrow cursor pulls the edge handle (`Browse everything.`).
  - Live wireframe grid collapsing/expanding smoothly from `3x2` empty slots into filled cards, resizing smoothly with active selection handles.
  - Multi-cursor colored collaborator tags gliding along gentle arcs (`Emanuele Colombo`), never teleporting straight-line A->B.
  - Bold editorial **single-color break frames** (`Figma Make` / `Figma Draw` on flat matte black with minimal vector accent) resetting pacing before the next UI burst.
- **Hand-Crafted Flat Graphic Moments (`ravie_5yr` & `oddfellows_reel`):**
  - Stepped color swatch stairs, flat cel-shaded geometric compositions, clean rounded pill slabs passing each other, crisp concentric vector shapes, subtle animated grain overlay tying flat fills together.

## 4. Seamless Match Cuts & 12 Principles in 2D

- **Velocity-Matched Cuts (`Ben Marriott` & `Bricks`):**
  - **Outgoing clip:** accelerate RIGHT INTO the cut with zero deceleration (`cubic-bezier(0.75, 0.0, 1.0, 0.25)`), matching direction (zoom-in, pan-left, or clockwise spin).
  - **Incoming clip:** start at peak speed in the **same direction** and decelerate smoothly to rest (`cubic-bezier(0.0, 0.75, 0.25, 1.0)`).
  - Even a subtle `3-5%` scale velocity match turns a hard cut into a cohesive cinematic glide. Keep it tasteful, not jittery TikTok shake.
- **Disney 12 Principles Mapped to 2D UI/Shapes (`Emanuele Colombo`):**
  - **Arcs:** Offset X and Y curves slightly or follow quadratic beziers so cursors, icons, and cards travel along graceful curves.
  - **Anticipation:** Subtle `3-6f` opposite pull (`scale: 0.96`, slight dip) before a major launch/pop.
  - **Follow-Through & Overlap:** Child badges, cursors, highlights, and secondary text lag `2-5f` behind their parent card.
  - **Squash & Stretch:** Micro `scaleX/scaleY` elastic tension on snappy pops (preserving area).
  - **Staging:** Blurring or dimming non-hero layers guarantees immediate eye tracking.

## 5. Audio Craft Matched to 2D/2.5D Films

- **`of_gemini` Energy:** Bright, confident, driving electronic/pop-synth groove with crisp clap/snare backbeat, short melodic riser into the light-to-dark brand flip drop. Avoid gloomy sci-fi brooding drones unless the brand explicitly calls for dark thriller tone.
- **`figma_config25` Tactility:** Tight funky minimal electronic pulse paired with **quiet, ultra-crisp micro-clicks, soft wooden/plastic pops, and subtle snap ticks** locked strictly to cursor grabs, handle drops, and grid reveals. Never spam loud cinematic trailer booms or identical swooshes on every cut.
- **Workflow Hygiene (`AI LABS`):** Never skip the brief/storyboard/contact-sheet review gate before full render. Ban corner timecodes, fake HUD labels, `border:` outlines, and recycled templates upfront before writing scene code.
