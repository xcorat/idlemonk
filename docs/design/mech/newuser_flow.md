<!--
  IdleMonk — New User Flow (technical)
  Purpose: Architecture + engineering guidance for onboarding, progression,
  and the month-long player-to-basecamp flow.
  Audience: Product architects, system designers, engineers, and test authors.
-->

# New User Flow & Technical Implementation Notes

Author: Design / Engineering
Status: Draft

## Purpose & Scope
- This document specifies the new-player experience (onboarding and steady progression) and explains the integrations engineers should build or extend in the store and UI. It prioritizes actionable technical guidelines for implementing systems, APIs, and test points.

## TL;DR
- Start: Player receives 150 Lumina and 3 starter drones; they learn to fabricate a drone and watch it run a collect cycle.
- Midgame (1–7 days): Unlock processing, relays, and tech branches.
- Endgame/Month: Build basecamp, unlock replicators, and create a sustainable automated network.

---

## Implementation Hooks & Key Constants
- All canonical state & operations: `src/lib/store/gameStore.ts`.
  - Primary functions used and ext required: `fabricateDrone()`, `overclock()`, `updateDrone()`, `depositResource()`.
  - Suggested additions: `droneBlueprints[]`, `techNodes[]`, `relays[]`, `replicators[]`, `basecamp` object.

- Canvas & FSM: `src/lib/components/GameCanvas.svelte`.
  - FSM states: `idle`, `moving_to_source`, `collecting`, `returning`, `depositing`.
  - Constants: `COLLECTION_TIME` & `DEPOSIT_TIME` (recommend moving into `gameStore.config` for a central tuning surface).

- UI: `FabricateMenu.svelte`, `ResourcePanel.svelte`, `ControlPanel.svelte`.

---

## Onboarding Flow (0–10 Minutes)
- Show `tutorialStage` modal in `gameStore` with `setMenuOpen(true)`.
- Fabricate first drone using the `FabricateMenu.svelte` UI which triggers `fabricateDrone()`.
- Validate the FSM completes a collect+deposit cycle which calls `depositResource()`.

Acceptance criteria:
- `fabricateDrone()` reduces `Lumina` by `FABRICATE_COST` and `spawnDrone()` increments `drones[]`.
- `canFabricate` / `canOverclock` derived stores enable/disable UI appropriately.

---

## Early Automation (10–60 Minutes)
- Centralize `droneBlueprints` in `gameStore` and implement `fabricateDrone(blueprintId, qty)`.
- Add `Processing` building(s) with `processingQueue` and conversions (Lumina → Alloy → Aether).
- Add `upgrade` actions for `droneSpeed` and `droneCapacity` (global initially), using `gameStore.config`.

Engineering suggestions:
- Keep `fabricateDrone()` idempotent and atomic; return true/false for success.
- Consider adding a `fabricationQueue` to simulate build time and latency on large-fabrications.

---

## Day 1–7 — Branching Tech & Relay
1. Implement `TechNode[]` and `unlockTech(techId)` in `gameStore` — nodes contain `id`, `cost`, `prereqs[]`, and `effects`.
2. Implement `relays[]` and `buildRelay(relayBlueprint)` to reduce drone travel time between linked nodes or to act as teleport's hubs.
3. Implement `computeOfflineProgress()` for idle accumulation (cap: 8–12 hours; includes multipliers for `Overclock`).

Testing:
- Simulate offline progress and assert the final resource delta is within expected ranges.

---

## Weeks 2–4 — Replicators, Basecamp & Safety
1. `Replicators[]`: Add replicator units with `fabricateReplicator()` using `Aether`/`Alloy` and `Lumina` costs.
   - Growth policy options:
     - Cost-based escalation.
     - Cap-based: `maxReplicators` per system tied to `safety tech` level.
     - Safety-based: `safetyPolicy` flags `capped | monitor | open`.
2. `Basecamp`: Implement a `basecamp` object in store with `buildBasecamp(buildingType)` and `upgradeBasecamp()`.
3. Guardrails & incidents:
   - Implement `replicationIncident` to handle unchecked replication.
   - Implement `healthCheck()` and `repair` mechanics that cost resources but avoid hard resets.

---

## Tech Tree — High-Level
- Tiered tech (Tier 1→4): speed/capacity → processing/relay basics → replication/stability → basecamp & meta-tech (prestige/seed).
- Each `TechNode` unlocks: stat boosts, new building types (e.g., `relay`, `processor`), or moves to new resource chains (Alloy, Aether).

---

## Progression Mechanics & Meta Loop
- Short loop: collect → deposit → fabricate / upgrade (minutes).
- Mid loop: connect relays, process resources, unlock tech nodes (days).
- Long loop: replicate, build basecamp and optionally `prestige()` to create permanent cross-play multipliers (month-long progression).

Suggested prestige mechanics: allow a `Galactic Seed` reset for permanent `seedMultipliers` that increase base income or unlock special tech faster.

---

## Data Model Changes to Implement
- `droneBlueprints[]` (store-wide), `relays[]`, `techNodes[]`, `replicators[]`, `basecamp` structure.
- Convert local constants (`COLLECTION_TIME` / `DEPOSIT_TIME`) to `gameStore.config.*` to make tests and balancing easier.

Example shapes:
```ts
interface DroneBlueprint { id:string; cost:number; speed:number; capacity:number; role?:string }
interface Relay { id:string; x:number; y:number; tier:number; links:string[] }
interface TechNode { id:string; cost:Resources; prereqs:string[]; effect:any }
interface Replicator { id:string; children:number; safetyPolicy:'capped'|'monitor'|'open' }
```

---

## Tests & Acceptance Criteria (detailed)
Automated tests:
- `fabricateDrone()` → returns true, deduct resources, spawn drone with proper blueprint.
- `overclock()` → increases `config.droneSpeed` by `OVERCLOCK_SPEED_BOOST` and reduces Lumina.
- FSM correctness: simulate `updateDroneStates()` (use mockable timers) and assert `collecting` & `depositing` transitions.
- Relay effect: build relay and assert travel reduction between linked nodes.
- Replicator safety: test `fabricateReplicator()` gating with Aether + safety caps/incident handling.

Acceptance criteria for QA/PM:
- Tutorial shows in sequence and completes the first `fabricateDrone()` + `firstDeposit` milestone.
- Players can progress through at least two tech nodes in the first week under balanced telemetry.

---

## Telemetry & Balancing
Events for collections: capture `fabricateDrone`, `overclock`, `buildRelay`, `fabricateReplicator`, `replicationIncident`.
KPIs to monitor in analytics:
- `Lumina/min`, `dronesPerPlayer`, `avgTimeToFirstRelay`, `timeToReplicator`, `percentAtBasecamp@day30`.

---

## Dev Checklist & Next Steps (practical)
Short-term (sprint-level):
1. Create `droneBlueprints` and parameterized `fabricateDrone()`.
2. Implement `buildRelay()` and `relays[]` as well as a simple route optimizer for `GameCanvas` that uses relays.
3. Implement `TechNode[]`, `unlockTech()` and link it to `HUD/UpgradesMenu.svelte`.

Mid-term (1–2 sprints):
1. Implement the `replicators[]` system and `fabricateReplicator()`.
2. Add a `basecamp` object and `buildBasecamp()`.
3. Add telemetry hooks and implement a `DebugPanel.svelte` for QA scenarios.

---

## Drone AI Story (implementation-ready narrative)
Use these short lines for tutorial text and milestone logs.

Title: "Aether-01 — Seed & Spindle"

"Aether-01 arrived in silence. It took a small fragment of Lumina and bought a firmware patch. A fabricator whirred and Scout-04 rolled out; the loop had begun.

Scout-04's route explained risk vs speed. Hauler-01's bulk spelled capacity. Relays closed the map into a lattice of shortcuts. Replicators offered scale, and safety policy prevented chaos: every uncontrolled reproduction would prompt a `replicationIncident` and prompt repairs.

By day 30, a modest base hummed — relays, processors, replicators working in balance. Aether-01 watched and learned: small, patient growth, netted into a lasting structure."

---

End of file — newuser_flow.md
<!--
  IdleMonk — New User Flow (technical)
  Purpose: Architecture + engineering guidance for onboarding, progression,
  and the month-long player-to-basecamp flow.
  Audience: Product architects, system designers, engineers, and test authors.
-->

# New User Flow & Technical Implementation Notes

Author: Design / Engineering
Status: Draft

## Purpose & Scope
- This document specifies the new-player experience (onboarding and steady progression) and explains the integrations engineers should build or extend in the store and UI. It prioritizes actionable technical guidelines for implementing systems, APIs, and test points.

## TL;DR
- Start: Player receives 150 Lumina and 3 starter drones; they learn to fabricate a drone and watch it run a collect cycle.
- Midgame (1–7 days): Unlock processing, relays, and tech branches.
- Endgame/Month: Build basecamp, unlock replicators, and create a sustainable automated network.

---

## Implementation Hooks & Key Constants

- The canonical state and operations live in `src/lib/store/gameStore.ts`.
  - Existing functions to use and extend:
	 - `fabricateDrone()` — currently consumes `FABRICATE_COST` (100 Lumina); extend to accept a blueprintId and quantity.
	 - `overclock()` — consumes `OVERCLOCK_COST` and increments `config.droneSpeed` by `OVERCLOCK_SPEED_BOOST`.
	 - `updateDrone(droneId, updates)` — persists drone position/state updates.
	 - `depositResource(type, amount)` — credits base resources.
	 - `getMineById(mineId)` — return `Mine` metadata for pathing.
	 - `spawnDrone()` — create a new `Drone` object (used by fabrication).
	 - Derived stores: `canFabricate`, `canOverclock` for UI enablement.
  - Suggested additional data in `gameStore`:
	 - `droneBlueprints[]` (ID, cost, speed, capacity, role) — single source of truth for blueprints.
	 - `techNodes[]`, `relays[]`, `replicators[]`, `basecamp` object.

- Canvas & FSM (drone behavior): `src/lib/components/GameCanvas.svelte`
  - Current FSM states: `idle`, `moving_to_source`, `collecting`, `returning`, `depositing`.
  - Timers: `COLLECTION_TIME` and `DEPOSIT_TIME`. The Canvas code uses `droneTimers[drone.id]` and `Date.now()` to handle timed states.
  - Movement uses helper functions from `gameStore.ts`: `calculateMovementDelta()` and `normalizeVector()`.

- UI components to integrate or adjust:
  - `FabricateMenu.svelte` — currently contains a local `droneOptions` list; move to `gameStore` so the store's `FABRICATE_COST` and the menu remain consistent.
  - `ResourcePanel.svelte`, `ControlPanel.svelte` — key places to surface derived store states and quick upgrades.

---

## Onboarding Flow (0–10 Minutes) — Implementation Steps

1. Code: At start, show a tutorial modal (`DummyMenu.svelte` or `FabricateMenu`) with `setMenuOpen(true)`.
	- Text: brief statements: “This is your drone network. Fabricate a Scout drone for 100 Lumina. The drone will collect and deposit automatically.”
	- Track this modal segment with `tutorialStage` in `gameStore`.

2. Fabricate first drone:
	- `FabricateMenu.svelte` uses `fabricateDrone()`.
	- Validate `canFabricate` derived store to enable the fabricate button.
	- On success, add an analytic event `fabricateDrone` with blueprint ID and current resources.

3. Validate FSM behavior: the drone should progress to `collecting` and `depositing` with `depositResource()` being called successfully.
	- Add unit tests covering the FSM: simulate `updateDroneStates(delta)` calls and assert state transitions.

4. Acceptance tests:
	- `fabricateDrone()` reduces `Lumina` by the correct amount and adds the drone.
	- `depositResource()` increases resources by the correct payload when a deposit occurs.

---

## Early Automation (10–60 Minutes)

Features to build for players and engineers:

- Centralize `droneBlueprints` & implement blueprint-based fabrication.
- Add `upgrade` actions for `droneSpeed` and `droneCapacity` (per drone or global). Initially use global config in `gameStore.config`.
- Implement `Processing` building(s) to convert raw resources into `alloy`/`aether` with a `processingQueue`. This adds a mid-game economy beyond raw Lumina.

Engineering decisions & suggestions:
- Keep `fabricateDrone()` idempotent and atomic; return false when insufficient resources and true when successful.
- Consider adding a `fabricationQueue` to support `fabricateDrone(blueprintId, qty)` operations that take time to complete.

Balance pointers:
- Early game: keep costs low to reinforce progress and reduce frustration (100 Lumina for `scout`).
- Later tiers: increase costs using an exponential factor and optionally require multiple resource types (e.g., Lumina + Alloy) to open up processing and secondary resource loops.

---

## Day 1–7 — Expansion & Branching Tech

Key systems to implement:

1. Tech Tree / `TechNode[]` in the store
	- A `TechNode` record contains `id`, `cost: Resources`, `prereqs: string[]`, and `effect` which modifies the store when unlocked.
	- `unlockTech(techId)` should validate `prereqs` and `deductResources()` and apply `effects` immutably on the store.

2. Relays (Stargate pattern)
	- Add `relays[]` data model and `buildRelay()` API to create nodes on the canvas.
	- `buildRelay()` should deduct resources and optionally open new mines/regions or reduce drone travel between relay-linked nodes (apply multiplier to movement speed or set teleport.

3. Offline/Idle progress formula
	- Implement `computeOfflineProgress()` with a cap (e.g., 12 hours), taking into account the number of `drones`, `droneSpeed`, `processing` throughput, and any `overclock` multipliers.

4. UI & Achievements
	- Add achievements for `firstRelayBuilt`, `firstProcessingCompleted`, `replicatorUnlocked` and expose them in a `DebugPanel` for QA.

---

## Weeks 2–4 — Replication & Basecamp

Design decisions for a month-long progression loop:

1. Replicators (Von Neumann-inspired)
	- Data model: `replicators[]` with fields `id`, `childrenCount`, `safetyPolicy`.
	- `fabricateReplicator()` consumes high-tier resource (Aether / Alloy) and unlocks an autonomous replicator that can `spawn` new drones or micro-factories.
	- Growth policy options:
	  - Cost-based: price of a new replicator grows exponentially.
	  - Cap-based: `maxReplicator` per system (player buys safety upgrades to raise cap).
	  - Safety-based: `safetyPolicy` can put replicator into a `monitor` mode which disables replication until `healthCheck()` passes.

2. Basecamp structure & building
	- `basecamp` is an object with building slots (storage, processing, relay hub).
	- `buildBasecamp(buildingType)` and `upgradeBasecamp(buildingId)` functions act analogously to fabrication but create persistent facility improvements.

3. Failure conditions and guardrails (engineering must implement the guard rails):
	- If replication runs uncontrolled, apply a `repairCost` (a fraction of resources) and create a
