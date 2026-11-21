# Storyboard-First & Brand Folder Workflow

Distilled from commercial AI motion production workflows (`Rourke: Claude Opus 5.5` and `Matteo AI: Claude Fable 5.2`). Every high-craft motion graphic starts with real ingredients and a locked visual plan before spending render or video-generation cycles.

## 1. The Brand Ingredients Folder (`public/assets/`)
Garbage or improvised shapes in equal generic output out. Populate `public/assets/` before authoring any scene:
- `logo.png` / `logo.svg`: High-resolution official brand mark (never recreate an intricate brand logo from approximate primitive arcs unless no file exists).
- `ui/*.png`: Real app screens, player widgets, feeds, or dashboard captures so product demos look authentic rather than fake mockup wireframes.
- `product_ref.*`: Real physical product photos (front, side, detail macro) used as ground truth for 3D modeling **Shape Checks** and lighting reference.
- `brand-sheet.md` (or `brand-sheet.png`): Optional 1-page identity contract specifying:
  - Exactly `3-5` locked hex colors (e.g., `Night Blue`, `Night Blue Lift`, `Sand`, `Glow`)
  - `1` primary typeface (e.g., `DM Sans` or `Instrument Serif` + `Inter`)
  - Exact geometric logo construction rules
  - Explicit motion personality (e.g., *"Nothing pops in; everything eases in smoothly over 0.6s"*)
- `sfx/`: Optional user-supplied foley library (e.g., Ocular Sounds, Artlist SaaS packs) placed directly into the project folder so audio scoring uses studio-grade tactile hits.
- `end_ref.png` / `live_clip.mp4`: Optional target real-world reference frame or live footage clip when seamlessly ending CGI/motion graphics into live action.

## 2. Four Control Modes (Match User Input Depth)
1. **One-Line Direction (`HALDEN` mode):** User gives a single vibe/product prompt. Invent the brand name, disciplined palette, macro camera story, exploded product beat, minimal spec labels, and closing lockup.
2. **Brand-Sheet Strict Mode (`Kova` mode):** User drops a 1-page brand sheet with colors, font, tagline, and motion rules. Invent concrete product scenes (e.g., dusk living room wind-down + sunrise rise routine) while obeying every token and easing rule on the sheet.
3. **Script-Driven Explainer (`Vox Time Zones` mode):** User writes 4-8 exact narration lines plus visual style notes. Split the script 1-line-per-beat and design a dedicated visual metaphor for every spoken sentence.
4. **Shot-List + Stills-First Mode (`VOLT` / `AirPods` / `Spotify` mode):** User controls the exact shots. Generate and present all hero stills or numbered storyboard previews first, approve them, and only then animate/render.

## 3. Mandatory Approval Gate (`make_storyboard_grid.py`)
Before writing full animation sequences or calling video generation APIs:

### Mode A: Visual Numbered Storyboard Grid (`--mode grid`)
Build `storyboard.json` and run:
```bash
python scripts/make_storyboard_grid.py storyboard.json out/storyboard_grid.png --mode grid
```
Every storyboard grid MUST include:
- Optional **Tile 0 (`Shape Check`)**: Real product reference photo beside your 3D/brand render check (*"Same outline, seam, lid, and LED placement"*).
- **Numbered Tiles (`1..N`)**: Real preview renders of each beat with:
  - Exact time range (`0.0-2.5s`, `2.5-4.8s`, ...)
  - Short beat title
  - Explicit **Physical Transition / Morph Line** explaining *"How Shot N physically becomes Shot N+1"* (e.g., *"Three soundwave arcs join into a circle, the circle flips over and opens into the Now Playing album square"*).
- End by asking: **"Approve this storyboard, or tell me what to change, before I animate anything."**

### Mode B: Stills-First Approval Filmstrip (`--mode strip`)
For AI footage, macro food/material ads, or photorealistic commercials, generate every shot as a high-resolution **still image first** (0 video credits spent yet), pack them with:
```bash
python scripts/make_storyboard_grid.py storyboard.json out/stills_strip.png --mode strip
```
Inspect every still for lighting consistency, silhouette fidelity, and text-safe negative space, get approval, and only then animate the approved stills.

## 4. The 12 Non-Negotiable Commercial Motion Rules
1. **Real High-Res Brand Assets First:** Never crop fuzzy icons out of screenshots or fake recognizable logos with crude shapes.
2. **Numbered Storyboard Approved First:** Lock beats and transitions before rendering full frame sequences.
3. **Zero Cross-Dissolves:** Physically morph shapes, flip planes, carry camera momentum, or slide paper sheets from shot to shot. Cross-dissolves read as cheap slideshows.
4. **Dead-Center Eye Anchor:** Keep the main focal subject anchored near dead center so the viewer's gaze stays locked while supporting effects unfold around it.
5. **Perpetual Subtle Motion:** Never let a beat sit dead still; maintain gentle orbital drift, push-in, or parallax at all times.
6. **Visuals First, Sound Design Last:** Lock edit timing before placing SFX, music, and VO so visual revisions never break audio sync.
7. **Shallow Depth of Field (Cinema Optics):** Blur foreground/background depth planes (`camera.data.dof` in Blender or layered optical blur in 2.5D UI) to emulate real lenses.
8. **Cutout Assets + Puppet Life:** For illustrated ads, cut out crisp high-res characters/objects on plain grounds and add subtle limb/tilt puppet motion rather than stiff flat icons.
9. **Clean Word Slide-Up Typography (Default SaaS/Product):** No elastic bouncing, no letter-by-letter opacity fading; each word slides cleanly upward into its mask one after another.
10. **Duration-Locked Voiceover & Music:** Fit exact narration word count and music bed length to the approved video runtime.
11. **One Motivated Light Source in 3D:** Use one dramatic studio key light with rich shadow falloff in Blender instead of flooding every side equally.
12. **Real-Product Verification & End-Frame Lock:** Audit every rendered frame against the physical product (catch intersecting geometry, wrong proportions, or clipping stems) and optionally lock the final frame silhouette to transition straight into live footage.
