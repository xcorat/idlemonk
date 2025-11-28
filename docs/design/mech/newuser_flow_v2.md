<!--
  IdleMonk — New User Flow (technical) — v2
  Purpose: Architecture + engineering guidance for onboarding, progression,
  and the month-long player-to-basecamp flow.
  Audience: Product architects, system designers, engineers, and test authors.
-->

# New User Flow & Technical Implementation Notes (v2)

Author: Design / Engineering
Status: Draft — v2 (complete)

## Purpose & Scope
- Same as v1 — this version is an updated, complete copy for implementation planning and engineering reference.

## TL;DR
- Start: Player receives 150 Lumina and 3 starter drones; they learn to fabricate a drone and watch it run a collect cycle.
- Midgame (1–7 days): Unlock processing, relays, and tech branches.
- Endgame/Month: Build basecamp, unlock replicators, and create a sustainable automated network.

---

## Implementation Hooks & Key Constants
**(copy of v1 with small clarifications)**
- All canonical state & operations: `src/lib/store/gameStore.ts`.
  - Primary functions used and ext required: `fabricateDrone()`, `overclock()`, `updateDrone()`, `depositResource()` etc.
  - Add: `droneBlueprints[]`, `techNodes[]`, `relays[]`, `replicators[]`, `basecamp` object.

- Canvas & FSM: `src/lib/components/GameCanvas.svelte`.
  - FSM states: `idle`, `moving_to_source`, `collecting`, `returning`, `depositing`.
  - Constants: `COLLECTION_TIME` & `DEPOSIT_TIME` (move to `config` for tuning).

- UI: `FabricateMenu.svelte`, `ResourcePanel.svelte`, `ControlPanel.svelte`.

---

## Onboarding Flow (Technical Steps)
- Show `tutorialStage` modal in `gameStore` with `setMenuOpen`.
- Fabricate first drone using `FabricateMenu.svelte` with `fabricateDrone()`.
- Validate FSM with tests; use `updateDrone()` state transitions.

---

## Early Automation (10–60 Minutes)
- Move to blueprint-driven fabrications and blueprint-based `fabricateDrone(blueprintId, qty)`.
- Add `processing` building and `processingQueue` for transforming resources to `alloy`/`aether`.

---

## Day 1–7: Tech Tree & Relays
1. `TechNode` data model and `unlockTech(techId)`.
2. `Relay` building and `buildRelay(relayBlueprint)` that reduces travel time between linked nodes.
3. offline progress: `computeOfflineProgress()` with cap and multipliers.

---

## Weeks 2–4: Replication & Basecamp
1. `Replicators[]` with fabricator `fabricateReplicator()` that unlocks unit replication capabilities.
2. `Basecamp` building: `buildBasecamp()` and `upgradeBasecamp`.
3. Guardrails: `replicationIncident` handling, `repairCost`, `healthCheck()`.

---

## Tech Tree Sample (brief)
- Tiered nodes: speed, capacity, relay basics, replication algorithms, processing tiers, safety and governance.

---

## Acceptance Tests & Implementation Checklist
1. Move blueprint management to store; update UI.
2. Implement `buildRelay()` and sample network visual in `GameCanvas`.
3. Add `replicator` prototype and safety policies.
4. Add `prestige()/seed` meta loop.

---

## Telemetry & KPIs
- Events such as `fabricateDrone`, `overclock`, `buildRelay`, `fabricateReplicator`, `replicationIncident`.
- KPIs: `Lumina/min`, `timeToFirstRelay`, `timeToReplicator`, `percentPlayersAtBasecampAt30d`.

---

## Drone AI — Story snippet (for UI flavor & tutorial logs)
"Aether-01 arrived in silence — it surveyed, extracted, and learned. A single fragment of Lumina paid for a firmware patch; a fabricator turned that firmware into Scout-04. Routine sharpened routine: collect, deposit, fabricate. Before long, relays closed distances. Replicators seeded factories. Safety controls prevented disaster. By day 30 the base hummed like something alive."

Use short lines for the tutorial modal and milestone toast text.

---

### Next Steps
1. Implement `droneBlueprints` and blueprint-driven `fabricateDrone()` in `gameStore`.
2. Prototype `relays` + pathing change, validate via tests.
3. Add `replicators` MVP + `repair` incident handling for QA.

---

End of v2.
