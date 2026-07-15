# Platelabs Storefront Project Context

Use this document to provide a complete overview of the project, its structural architecture, file layout, and specifications to another LLM or developer.

---

## 1. Project Overview & Objective
- **Concept**: Platelabs is an interactive, high-end 3D configurator for customizing luxury license plates on a **single vehicle: the Ferrari SF90**.
- **Aesthetic**: Moody, cinematic warehouse style with a glossy dark reflective concrete floor, volumetric fog, dynamic lighting, and an **iOS-like transparent liquid glass customizer card**.
- **User Interactions**: 
  - Real-time text inscription input (caps locked, capped at 8 characters).
  - Design style picker (Maranello, Heritage, GT Carbon, CSL Platinum, Stealth Bull).
  - Real-time dragging/orbiting around the 3D vehicle canvas.

---

## 2. Technical Stack & Dependencies
- **Core Framework**: React 19 (Vite 8 bundler, fast ES modules).
- **3D Graphics Engine**: Raw Three.js (WebGL renderer, GLTFLoader, DracoLoader). **No React Three Fiber (R3F) or Drei wrappers.**
- **Styling**: Vanilla CSS with strictly isolated media queries.
- **Key Asset**: The Ferrari model is loaded from `/public/models/ferrari.glb` (Draco compressed).

---

## 3. Structural File Organization

```
platelabsindia/
├── public/
│   └── models/
│       └── ferrari.glb        <-- Compressed Ferrari SF90 Model
├── src/
│   ├── components/
│   │   ├── GarageScene.jsx    <-- Three.js scene initializer, lighting, and camera LERP loop
│   │   ├── CustomizerOverlay.jsx <-- Form overlays for input text and design style picker
│   │   ├── Header.jsx         <-- Sticky navigation bar with status indicators
│   │   ├── ReviewsOverlay.jsx <-- Customer feedback testimonial cards (styled as liquid glass)
│   │   ├── FAQOverlay.jsx     <-- Accordion layout Q&A cards
│   │   └── FooterOverlay.jsx  <-- Bottom CTAs and action triggers
│   ├── App.jsx                <-- Core root container orchestrating decoupled layers and state
│   ├── index.css              <-- Strict layout separation and custom liquid glass filters
│   └── main.jsx               <-- React DOM entrypoint
```

---

## 4. Architectural Layout & Scrolling Strategy

The layout relies on a **fully decoupled viewport skeleton** inside `src/App.jsx` and `src/index.css`. The 3D canvas and the interactive DOM elements never compete for layout dimensions:

### Layer 1: Fixed WebGL Viewport (`.canvas-wrapper`)
- Absolute layout (`position: fixed; inset: 0; z-index: 1; pointer-events: none`).
- Houses the Three.js viewport canvas and a radial overlay vignette gradient.
- Click actions pass through empty space, while the canvas container itself allows dragging and orbiting around the vehicle.

### Layer 2: Interactive UI Overlay (`.ui-layer`)
- Absolute layout overlay (`position: absolute; inset: 0; z-index: 10; pointer-events: none`).
- Interactive headers and customizer overlays selectively restore interactions using `pointer-events: auto`.

---

## 5. Strict Layout Separation

Layout rules inside `src/index.css` are split with zero overlap using strict media queries:

### PC Split-Screen Layout (`@media (min-width: 769px)`)
- **Grid Structure**: Customizer panel is pushed to the right side of the screen (`width: 400px; max-height: 800px; border-radius: 24px;`).
- **Alignment**: Align items right using flexbox layouts (`justify-content: flex-end; padding: 100px 40px 40px;`).

### Mobile Bottom Sheet Drawer (`@media (max-width: 768px)`)
- **Drawer Structure**: Customizer overlay morphs into a bottom sheet drawer locked to the bottom (`width: 100%; height: 45dvh; border-radius: 24px 24px 0 0; overflow-y: auto;`).
- **UI Safety Space**: The top `55dvh` is kept completely clear of DOM overlays, ensuring the vehicle bumper and license plate are fully visible.

---

## 6. Dynamic Camera Resizing & Aspect Ratio Math

The WebGL camera coordinates inside `src/components/GarageScene.jsx` adjust instantly on window resize:

### PC Aspect Ratios (width >= 769px)
- **Offset Centering**: The camera position X and lookAt coordinates are shifted slightly to the LEFT (`-1.1`). This centers the car inside the empty left 60% of the screen, completely clear of the right customizer panel.

### Mobile Aspect Ratios (width <= 768px)
- **Vertical Framing**: The camera position X and lookAt X coordinates reset to `0` (centered horizontally).
- **Height Shifting**: The lookAt coordinate shifts UPWARD on the Y-axis (`0.55` instead of `0.22`), which frames the Ferrari bumper inside the top 55% of the viewport, avoiding the bottom sheet drawer.
- **Warp Prevention**: The field of view (FOV) is reduced to `42` on mobile screens, and the Z-distance moves to `3.8` to eliminate wide-angle edge warping.

---

## 7. Performance & Optimization Configurations

To keep the 3D scene running at a smooth 60 FPS on both mobile devices and desktop screens, several visual optimizations are active:

1. **Draco Compression & Loading**: The GLTF loading pipeline utilizes the official Google Draco decoders to ensure fast file decompression.
2. **Mesh Pruning**: When the model is loaded, the loader traverses the scene hierarchy and dynamically deletes non-visible chassis components (seats, engine block, steering wheels, suspension gears) to optimize GPU memory.
3. **Capped Pixel Ratios**: Renderer pixel ratio is capped at `Math.min(window.devicePixelRatio, 1.5)` to optimize performance on high-resolution Retina displays.
4. **Environment Lighting**: Reflected highlights are generated using a custom PMREM softbox card scene rather than a heavy equirectangular HDR image, keeping file footprint small.
5. **Cached Plate Canvas**: Plate textures are drawn onto a dynamic `<canvas>` 2D context. Redraws are only fired when inscription text or style templates change, preventing redundant render cycles.
