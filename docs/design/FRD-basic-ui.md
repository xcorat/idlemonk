# Functional Requirements Document (FRD) - Basic Game UI & Dummy Menus

Project: AetherMonk (MVP)
Version: 0.1
Date: 2025-11-27
Author: IdleMonk Team

---

1. Overview

This FRD defines the functional requirements to implement the initial Basic Game UI and Display for AetherMonk, along with placeholder dummy menus for Upgrades and Fabrication. The feature set is scoped as a single-screen (non-scrolling) mobile portrait experience (900 x 1600), implementing the HUD, a game canvas with minimal visuals (base, mines, and drones), and dummy menus that appear in response to user actions.

This FRD builds on the initial design guidance provided in docs/design/home_ui.md and docs/design/FRD-TDD0.md.

2. Goals & Objectives

- Implement a clean, single-screen HUD with resource counters anchoring the left, the canvas in the center, and a primary control row across the bottom.
- Render a simple game canvas showing the Base, Mines, and Drones using Pixi.js or HTML canvas (MVP placeholder rendering acceptable as long as the visual relationships are represented).
- Provide two primary action buttons in the Control Panel: "OVERCLOCK DRONES" and "FABRICATE DRONE" with costs shown; buttons toggle enabled/disabled based on resource availability.
- Provide dummy modal/drawer menus for "Upgrades" and "Fabrication" to present placeholder options and descriptions; menus must be accessible from defined UI points.
- The UI should be responsive and accessible (touch-friendly and keyboard friendly for basic interactions).

3. Scope (In/Out)

In-scope:
- A single-screen UX implementing Resource Panel, Control Panel, and Game Canvas.
- Core HUD elements and layout (visual presentation only).
- Dummy menus: overlay UI with placeholder content for Upgrades & Fabrication.
- Minimal game state store (Svelte store) holding resource counters, basic config, mine and drone mock data for display purposes.
- Button state: enabled/disabled behavior according to resource availability.
- Simple drone visuals and movement to show action (optional: basic simulated movement loop / placeholder animations).
- Basic interaction flows and visual feedback (button disabled states, menus open/close, small animations at apply actions).

Out-of-scope:
- Full simulation logic, physics, or advanced drone AI beyond basic movement and mock deposit logic.
- Any server-side persistence or user authentication flows.
- Production art or full audio/visual polish.
- Full implementation of all upgrade and fabrication effects (Menus are dummy placeholders).

4. Stakeholders

- Product Owner (PO)
- UX/UI Designer
- Frontend Engineers (Svelte / Pixi)
- QA / Testers
- Project Manager

5. Assumptions and Constraints

- Tech stack: Svelte 5, TypeScript, Pixi.js (or HTML Canvas for the MVP), CSS Grid.
- Viewport: Primary development target is 900 x 1600 (mobile portrait).
- Reference assets: `src/assets/*` for background. Placeholder graphics (shapes/colors) allowed for MVP.
- Accessibility: Buttons must be accessible via keyboard and screen reader-friendly markup (aria-labels).
- No persistence is required for the UI state for the MVP.

6. Functional Requirements (FR- IDs)

FR-01 - HUD & Background:
- Display a full screen background image at 900x1600 with a CSS Filter: brightness(0.6) contrast(1.1) grayscale(0.3).
- The background layer sits under the canvas and UI (z-index/stacking order).

FR-02 - Game Canvas:
- Implement a canvas area that fills the viewport (transparent background) and sits above the background layer.
- Draw the Base (center bottom), Mines (3 fixed positions: 2 Lumina, 1 Nebula), and Drones (list of drones from store) as simple shapes.
- For MVP, drones may be animated using simple linear movement between Base and assigned Mines, but advanced simulation is not required.

FR-03 - Resource Panel:
- Top-left corner shows two resource cards: LUMINA (cyan), NEBULA (purple).
- Each resource card shows label (small) and value (large). Nebula card displays only once it's unlocked or has a non-zero value (optional for MVP—can be shown as 0 initially if preferred).
- Resource values update when the Svelte store changes.

FR-04 - Control Panel:
- Bottom-centered panel (bottom: 20px) with 90% width and large touch-friendly buttons.
- Buttons included: "OVERCLOCK DRONES" / "50 LUMINA" and "FABRICATE DRONE" / "100 LUMINA".
- Buttons disabled when the player has insufficient Lumina for the action (visual state: greyscale/low opacity + cursor not-allowed).
- The Overclock and Fabricate buttons provide immediate visual feedback (click animation or scale, color flash). For the MVP, clicking performs a mock action (see FR-07) or opens the dummy menu depending on the chosen pattern (see FR-07).

FR-05 - Dummy Menus (Upgrades & Fabrication):
- Provide two dummy menus available to the user via: 1) a small top-right Menu/Settings icon; 2) a soft secondary pathway from the Control Panel.
- Menus are Overlays: centered sheet or drawer with a dark translucent backdrop; include a title, a short description, and placeholder entries for options.
- Dummy menu entries should be visually distinct and include a cost-like label for realism.
- Each menu includes a Close (X) in the corner and a "Back"/"Done" action at the bottom which closes the menu.
- The menus are non-functional (no persistent game or simulation effects) except for mock-apply feedback (an animated check / toast) if the user chooses to press a placeholder Apply button.

FR-06 - Action Feedback & Disabled States:
- Button disabled state reflects the current Lumina amount.
- Clicking an action without sufficient resources should animate a short shake or flash indicating insufficient funds; no state changes occur.
- Clicking an action with sufficient funds either:
  - Option A (preferred for better UX/testing): Applies the change immediately and updates the store (i.e., Overclock deducts 50 Lumina and modifies droneSpeed by +0.5; Fabricate deducts 100 Lumina and spawns a dummy drone). The menus remain accessible but primarily informational. OR
  - Option B (alternate): Buttons open their respective dummy menu and require an Apply button in the menu to perform a mock operation; the underlying store may or may not be modified (NOTE: FR-07 clarifies this choice below)

FR-07 - Minimal Engine Interaction (store-backed mock updates):
- Implement a minimal store structure so the HUD can reflect state changes in real-time.
- `gameStore` must be implemented via a simple Svelte store (, or $state if using Svelte runes) that exposes the following fields:
  - resources: { lumina: number, nebula: number }
  - config: { droneSpeed: number (initial e.g., 1.0), droneCapacity: number (e.g., 10) }
  - mines: array of objects with id,x,y,type
  - drones: array of objects with id,x,y,state,targetMineId,payload
- For MVP: The Drones can be pre-populated with 2-3 mock drones moving in simple loop behavior to demonstrate the UI and update counters when they "deposit"; if implementing deposits, they should increment the store resources.

FR-08 - Accessibility & Interaction:
- Buttons must be large enough for mobile touch (hit target >= 48dp/px). Provide focus states and tools via keyboard.
- All interactive elements provide an aria-label and role attributes.

FR-09 - Non-functional Requirements:
- Render with 60FPS in modern browsers (actual PIXI render is acceptable; a simple CSS or Canvas fallback is ok for placeholder animations).
- Memory and CPU: No heavy interval-based computations; fps-friendly animations.

7. UX / Interaction Flows

Flow 1 - Control Panel action (Primary):
1. User views HUD: Lumina displayed > 50, Overclock button enabled.
2. User taps Overclock button.
3a. Implementation Option A: Overclock is applied immediately (store.droneSpeed += 0.5; store.resources.lumina -= 50) and visual confirmation toast appears ("Overclock engaged — +0.5 speed").
3b. Option B: Tapping Overclock opens dummy Overclock Menu with placeholder upgrade entries. User can optionally press "Apply" to animate local feedback; store updates are not necessary for a dummy flow.

Flow 2 - Dummy Menu (Open/Close):
1. User clicks the Menu icon in the top-right or Control Panel link.
2. A modal overlay renders, trapping focus, and adds a backdrop (clicking backdrop closes modal).
3. User reads placeholder options and clicks Close.
4. Modal closes and the UI returns to the game canvas.

Flow 3 - Fabricate Drone (Primary UI vs Menu):
- Similar to Overclock: immediate apply if resource criteria are met (spawn a mock drone), or open the Fabricate dummy menu for user to preview options.

8. UI Layout & Visual Design Notes (per home_ui.md)

- Primary Palette: Lumina Cyan (#45a29e), Ethereal Mist (#c5c6c7), Nebula Purple for Nebula resources.
- Font: Monospace (Courier New or similar) for terminal style.
- HUD anchored to viewport edges; canvas is the main focus.
- Control Panel: dark translucent background (`rgba(11,12,16,0.8)`) with a thin cyan border.
- Resource Cards: 3px colored left border accent; label small text, value medium-large bold.

9. Data Model (example)

Note: this is intentionally minimal and mock-ready for UI integration.

typescript

// Suggested store shape
export type ResourceType = 'lumina' | 'nebula';

export interface Mine { id: string; x: number; y: number; type: ResourceType; color: number; }
export interface Drone { id: string; x: number; y: number; state: 'idle' | 'toMine' | 'toBase'; target?: string; }

export interface GameStore {
  resources: Record<ResourceType, number>;
  config: {
    droneSpeed: number;
    droneCapacity: number;
  };
  mines: Mine[];
  drones: Drone[];
}

10. Component Breakdown (File map suggestions)

- src/lib/store/gameStore.ts — Svelte store for the minimal GameStore object.
- src/lib/components/HUD/ResourcePanel.svelte — shows Lumina & Nebula.
- src/lib/components/HUD/ControlPanel.svelte — bottom action buttons.
- src/lib/components/HUD/DummyMenu.svelte — generic overlay container for menus.
- src/lib/components/Canvas/GameCanvas.svelte — Pixi.js canvas that draws Base, Mines, Drones.
- src/routes/aether-hollow/+page.svelte — container page to hold game canvas and HUD.

11. Acceptance Criteria & Test Cases

AC-01 (Background): The background image is visible under the canvas and HUD; CSS filters applied.
AC-02 (Canvas): Game Canvas renders Base, 3 Mines, and 2-3 Drones. Drones can be visible in different states.
AC-03 (Resource Panel): Resource values render and reflect updates from the Svelte store.
AC-04 (Control Panel): Buttons display costs and reflect enabled/disabled states based on Lumina count.
AC-05 (Button Behavior): Clicking Overclock with enough Lumina deducts 50 Lumina and shows feedback (either apply effect or mock toast).
AC-06 (Dummy Menus): Clicking the top-right Menu or a secondary icon opens the dummy menu. The dummy menu contains placeholder options and a Close button, traps focus, and closes when backdrop clicked or Esc pressed.
AC-07 (Accessibility): The Panel buttons and menus include `aria-labels`, keyboard focusable, and mobile-friendly target sizes.

12. QA Checks (Manual)

- Verify HUD anchors correctly by resizing the viewport to the target mobile size.
- Verify resource value updates when the store is modified (manual dev modification to store values is a valid test).
- Ensure that when Lumina is less than the required cost, the button appears disabled and clicking does not change resources.
- When the dummy menu opens, ensure focus is trapped and `Esc` closes the menu.

13. Non-functional acceptance

- Load time: Background image should be optimized and used via Svelte import to benefit from bundling/cache.
- 60fps for canvas and button motions under standard mobile device loads.

14. Implementation Notes & Recommendations

- Keep the Pixi layer separate from Svelte DOM to avoid reflows; read store state without creating a tight coupling (subscribe once and redraw on change).
- Use Svelte's stores for reactivity and to drive HUD updates.
- Dummy menus should be implemented as Svelte components with a boolean `visible` prop and portal-attached to the body to avoid z-index issues.
- Use accessible modal patterns: focus trap, aria-hidden on main content while open, close on Esc.

15. Tasks & Milestones

- Task 1: Implement Game Store with initial mock data (resources, mines, drones) — 2d.
- Task 2: Create HUD components (ResourcePanel & Control Panel) with basic styles and behavior — 2d.
- Task 3: Implement a simple Game Canvas (Pixi-based or HTML canvas) to draw base, mines, drones — 3d.
- Task 4: Implement DummyMenu component and link it to the UI (Menu Icon & Control Panel secondary invocation) — 2d.
- Task 5: Hook up actions (Overclock, Fabricate) to the store with mock effects — 1d.
- Task 6: Accessibility polish and QA — 1d.

16. Risks

- Pure DOM overlays overlaying the canvas can cause pointer-event conflicts; use pointer-events appropriately and ensure the Control Panel uses pointer-events: auto.
- Pixi canvas overlay may consume touch events; ensure Svelte DOM elements are above the canvas and intercept clicks as needed.
- Performance risk if excessive animations or large number of sprites used on canvas.

17. Future Considerations

- Implement full drone FSM and resource deposits.
- Replace dummy menus with full persistent menus with backend save/load.
- Accessibility and Internationalisation (i18n) support.

---

End of document.
