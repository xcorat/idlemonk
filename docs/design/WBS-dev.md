Macro WBS — Development-focused (AetherMonk MVP Basic Game UI + Dummy Menus) — DEV-ONLY

Source: docs/design/FRD-basic-ui.md (AetherMonk MVP)

Overview (developers only)
- Objective: implement the MVP Basic Game UI: HUD, Game Canvas (Base, Mines, Drones), Control Panel & Actions (Overclock, Fabricate), and Dummy Menus.
- Assets: dummy images/icons only (MVP) — UX/Art tasks minimal.
- Note: DevOps and CI/CD are out of scope for this WBS (handled separately).
- Default action behavior: Option A (apply immediately on button click — overclock/fabricate update the store).

Duration & cadence
- 6 weekly dev sprints (Week 1 through Week 6). Workstreams can overlap.
- Weekly developer demos and automated test runs mid-week + Friday demo.

Teams (dev-focused)
- Core/Store: Implement Svelte store, types, logic, atomic operations (deposit, overclock, fabricate).
- UI (Svelte): ResourcePanel, ControlPanel, Modal/DummyMenu, toasts, accessibility hooks.
- Engine (Pixi / Canvas): GameCanvas render pipeline, entity drawing, movement/animation and store integration.
- QA (dev-side): unit & integration tests, e2e checks, automated accessibility and performance checks.
- Note: responsibilities are assigned as recommended, but cross-functional pairing is encouraged.

Week 1 — Store, Types & Project Skeleton (Core task focus)
Primary goal
- Build the store core, types, and initial data model so UI/Engine teams can begin development.

Tasks (dev only)
- Implement gameStore Svelte module: types, initial state, helpers, and public API:
  - resources: { lumina, nebula }
  - config: droneSpeed, droneCapacity
  - mines: 3 fixed positions (2 Lumina, 1 Nebula)
  - drones: 2–3 initial drones
  - public methods: depositResource, deductResources, overclock, fabricateDrone, spawnDrone
- Implement simple deterministic helper functions for movement and deposit math.
- Add unit tests for core store logic (vitest): deposit, overclock, fabricate, spawnDrone.
- Add placeholder images into /src/assets/ (dummy icons for base, mines, drone) and confirm imports.
- Create an initial dev route (e.g., /aethermonk) showing a blank canvas & HUD placeholders.

Deliverables
- src/lib/store/gameStore.ts (with types + exported API)
- Unit tests for store core functions passing locally
- Dummy assets present and importable
- Minimal route skeleton

FRD mapping
- FR-07 (store & minimal engine interaction), FR-01 (background asset), FR-02 (canvas placeholder) — engine team will use this later.

Acceptance criteria (dev)
- The store compiles, exports methods, and unit tests pass.
- Other devs can import the store in UI & Engine code to start building components.

Dependencies & blockers
- None; this is the foundational task.

Notes
- Keep API stable (avoid frequent breaking changes). Provide a short module README.


Week 2 — HUD & Control Panel (UI + Core integration)
Primary goal
- Implement components that surface store values and actions.

Tasks (dev only)
- ResourcePanel.svelte
  - Show LUMINA (cyan) and NEBULA (purple) resource cards
  - Display labels, values and left color accent.
  - Subscribe to gameStore.resources for live updates.
  - Add minimal unit tests (render, values update on store change).
- ControlPanel.svelte
  - Bottom centered panel with two large buttons (OVERCLOCK / FABRICATE) with two-line text and costs shown.
  - Connect buttons to store API functions:
    - Overclock: gameStore.overclock() (deduct 50 lumina, increase droneSpeed +0.5)
    - Fabricate: gameStore.fabricateDrone() (deduct 100 lumina, spawn new drone)
  - Implement disabled state (when lumina < cost) and visual disabled style + pointer-events
  - Add visual click feedback (scale/flash) & keyboard event handling
- Integrate ResourcePanel & ControlPanel to route view created in Week 1.
- Add unit tests for UI components (enable/disable state, click handler invocation).

Deliverables
- ResourcePanel.svelte and ControlPanel.svelte components integrated with store.
- Component-level unit tests and storybook (optional) or docs showing the components in isolation.

FRD mapping
- FR-03 Resource Panel; FR-04 Control Panel; FR-06 Action feedback.

Acceptance criteria (dev)
- ResourcePanel reads store values and updates on change.
- Buttons are disabled/enabled according to store values.
- Clicking buttons with enough resources triggers store method calls.

Dependencies & blockers
- Completed gameStore from Week 1.

Notes
- Keep the components accessible (aria-labels, roles) and mobile-friendly (>=48px hit area).
- Use ephemeral dummy images/icons where needed for button visuals.


Week 3 — Game Canvas + Drone Rendering (Engine + Core integration)
Primary goal
- Implement GameCanvas: draw Base, Mines, Drones, and a basic movement FSM; ensure canvas draws based on store state.

Tasks (dev only)
- Build GameCanvas.svelte using Pixi.js (or HTML Canvas fallback):
  - Transparent canvas (over background) anchored to viewport
  - Draw Base (bottom center) and Mines at fixed coordinates
  - Create drone sprite primitive (circle + payload ring)
- Implement drone movement system (simple FSM):
  - IDLE -> MOVING_TO_SOURCE -> COLLECTING (frame action) -> RETURNING -> DEPOSIT
  - Movement based on store.config.droneSpeed
  - When depositing, call gameStore.depositResource(type, amount)
- Implement a store-subscribe renderer: read store.mines & store.drones and update Pixi display objects
- Add tests for engine/store integration:
  - Simulate a drone movement scenario and assert deposit leads to store.resources change
- Optional: basic trails or simple animation easing

Deliverables
- GameCanvas.svelte with Pixi rendering and drone movement
- Engine integration tests

FRD mapping
- FR-02 Game Canvas; FR-07 engine & store interaction

Acceptance criteria (dev)
- Mines & Base render at fixed positions
- Drones are rendered and move along expected paths to deposit resources
- Deposits are reflected in ResourcePanel via store updates
- Canvas maintains acceptable frame rates (target ~60fps)

Dependencies & blockers
- GameStore (Week 1) & HUD components (Week 2)

Notes
- Performance: avoid redrawing static objects each frame. Only update drone positions each frame.
- Keep Pixi layer decoupled from DOM. Widgets (HUD) should be in Svelte DOM and above the Pixi canvas.


Week 4 — Menus & Actions (Complete apply logic: Overclock & Fabricate) (Core + UI + Engine)
Primary goal
- Implement dummy modals (DummyMenu) and ensure actions fully update the store and UI/canvas respond in real time.

Tasks (dev only)
- Implement DummyMenu.svelte (modal overlay component):
  - Focus trap, backdrop click to close, ESC key to close
  - Title, description, and placeholder option entries
  - Apply/Close button
- Integrate Top-Right menu icon to open DummyMenu
- Finish Overclock & Fabricate store methods in gameStore:
  - Overclock: check cost, deduct lumina, modify droneSpeed (+0.5), show toast
  - Fabricate: check cost, deduct lumina, create new Drone object with initial state and spawn animation
- Update ControlPanel to call store methods directly for immediate apply (Option A). Ensure atomic updates & disable control while operation in progress.
- Engine: respond to config.droneSpeed changes by updating drone movement speed mid-flight.
- Unit/integration tests for actions & menu: ensure clicking apply updates store, HUD and Canvas reflect changes.

Deliverables
- DummyMenu component is implemented and accessible
- Overclock/Fabricate fully apply and update store, HUD, & Engine
- Toast / confirmation visual feedback

FRD mapping
- FR-05 Dummy Menus; FR-06 Action feedback; FR-07 minimal engine interaction

Acceptance criteria (dev)
- DummyMenu open/close with focus trap working and keyboard support
- Overclock / Fabricate events update store and cause canvas & HUD changes
- Edge cases: insufficient lumina -> no change; visual shake/flash on the button

Dependencies & blockers
- Week 1–3 components implemented; engine must be able to read updated config values.

Notes
- Menu apply can be a mock or simply call the same store methods used by ControlPanel buttons
- Lock store updates so multiple actions cannot corrupt resource balance (synchronized operations)


Week 5 — Accessibility, Performance, Tests & CI Integration (QA/Dev tasks)
Primary goal
- Harden the MVP: accessibility, performance fixes, test coverage.

Tasks (dev only)
- Accessibility audit and fixes:
  - Ensure Role & aria attributes on modals and buttons
  - Manage focus (focus trapping), keyboard navigation, and visible focus outlines
  - Add automated axe-core or jest-axe checks for critical components
- Performance profiling and optimization:
  - Reduce store re-renders; throttle update events for Pixi
  - Use texture caching for sprites; minimize GC pressure
  - Verify target FPS on mid-range mobile emulators
- Tests & automation:
  - Unit tests (vitest) for store & UI components
  - Integration tests (vitest or testing-library) for component interactions
  - E2E tests (playwright/cypress) for major flows: deposit flows, overclock, fabricate, menu open/close, keyboard accessibility.
- Resolve any cross-browser rendering quirks and pointer-events issues with canvas overlay vs DOM.

Deliverables
- Test suite for store & UI with basic coverage
- Accessbility & performance improvements applied
- Test templates for regressions

FRD mapping
- FR-08 Accessibility; FR-09 Performance; All FRs via tests

Acceptance criteria (dev)
- Passes automated accessibility checks for HUD & modals
- 60fps benchmark on desktop & acceptable frame rates on emulated mobile
- E2E tests demonstrate main flows: deposit, overclock, fabricate

Dependencies & blockers
- Implementation tasks from Weeks 1–4 complete

Notes
- Keep tests as dev responsibilities; QA team owns in-depth exploratory testing


Week 6 — Stabilize, Documentation & Handoff (Dev finalization)
Primary goal
- Final cleanup, docs, bug fixes and developer handoff.

Tasks (dev only)
- Fix remaining bugs and finalize code cleanup
- Final developer docs & README updates:
  - gameStore API: methods, data shapes, event hooks
  - Component mapping & usage examples
  - How to run locally & test
- Final acceptance end-to-end run and regression test to ensure the product meets FRD acceptance criteria
- Merge branches and finalize PRs for staging (DevOps handled outside scope)

Deliverables
- Release candidate branch with all FRs implemented and tests passing
- Developer docs & handoff notes
- List of follow-up tasks for next phase (full drone FSM, persistence, art)

FRD mapping
- All FRs (final check)

Acceptance criteria (dev)
- All automated + manual tests pass
- Acceptance tests (AC-01 to AC-07) satisfy product owner

Dependencies & blockers
- All prior weeks tasks complete and reviewed

Notes
- Keep a 2–3 day buffer to address critical findings. Avoid scope creep.


Parallel Workflows & Overlap — Dev-centric
- Core/Store (Weeks 1–6): Continues as the center of integration.
- UI (Weeks 2–6): Begins Week 2 (ResourcePanel/ControlPanel) and iterates across Weeks 3–6 for menus & accessibility.
- Engine (Weeks 3–5): Starts Week 3 and iterates with UI changes; Week 4 applies Overclock effect and tests fabrications; Week 5 optimizations.
- QA (Weeks 2–6): Starts light smoke tests Week 2 and increases testing coverage as features complete.

Cross-team coordination
- API contract first (store): UI/Engine match store API & events, avoid frequent changes.
- Weekly syncs posted by Core/Store team: new store methods or API changes scheduled in mid-week to minimize breaking work.

Estimated Developer Effort (Macro)
- Core/Store: 4–6 dev-weeks (including tests)
- UI: 3–4 dev-weeks (HUD + ControlPanel + Menus + Accessibility)
- Engine: 3–4 dev-weeks (Canvas, drones, animation & performance)
- QA/Test: 2–3 dev-weeks across Weeks 2–6 for automation & test scripts

Risks & Mitigations (dev
- API drift: mitigate by locking store API and communicating mid-week; QA uses test doubles to simulate engine/store.
- Race conditions: make store functions atomic & idempotent; implement optimistic UI & server side consistency (not in scope).
- Resource & performance: keep drawing simple, cached textures, and avoid expensive re-renders.

Acceptance test checklist (dev-ready)
- [ ] Background visible (FR-01)
- [ ] Game Canvas renders Base/Mines/Drones (FR-02)
- [ ] HUD reflects store values in real-time (FR-03)
- [ ] Control Panel buttons show cost and disabled state (FR-04)
- [ ] Menus open & close correctly; keyboard accessible (FR-05)
- [ ] Overclock & Fabricate update store & visuals (FR-06 & FR-07)
- [ ] Buttons & menus meet accessibility & hit area requirements (FR-08)
- [ ] Canvas & interactions are performant (FR-09)

Deliverables & Handoff
- Final sibling deliverables: gameStore + components + engine + tests
- Developer handoff doc + simple run instructions

Next steps (if approved)
- Convert this WBS into backlog items & epics in your tracking tool (Jira/GitHub Projects)
- Create component skeletons & storybook entries for UI dev
- Begin Week 1 work immediately after sprint planning

If you want I can convert the WBS to Jira-ready tasks or CSV for import — tell me the tracking tool you use.