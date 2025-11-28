# Resources & Technology — Mechanic Notes

This document defines the resource taxonomy, sources/sinks, progression pacing, and the base tech/upgrade structure for IdleMonk (AetherMonk).

Goal: provide a compact, implementation-friendly spec for adding four resource types and a tiered progression where acquisition times increase (minutes → hours → days → longer).

## Resource Taxonomy (4 types)

- `lumina` (Primary - Fast)
  - Flavor: Energetic crystals, common luminous resource used for powering drones and basic fabrication.
  - Timescale: minute-scale collection and short-term buffer (fast flow).
  - Uses: Fabricate drones, basic overclocks, low-tier upgrades, UI actions.

- `nebula` (Secondary - Moderate)
  - Flavor: Volatile vaporic resource, rarer than Lumina and used for higher-tier upgrades and intermediate crafting.
  - Timescale: hour-scale accumulation (slower than Lumina).
  - Uses: Medium-tier upgrades, unlocks for automation, some tech nodes.

- `alloy` (Tertiary - Slow)
  - Flavor: Refined metal alloy produced by smelting Lumina/Nebula or from special mines. Used for durable components.
  - Timescale: day-scale accumulation; appears after players reach mid-game automation.
  - Uses: High-tier fabrication (drone chassis), capacity upgrades, persistent bonuses.

- `aether` (Late - Long Tail)
  - Flavor: Esoteric research currency representing knowledge/attunement. Very rare.
  - Timescale: multi-day / long-tail; earned via advanced nodes, milestones, or slow passive income.
  - Uses: End-game tech, prestige/ascension mechanics, powerful unique unlocks.

## Sources & Sinks

- Sources
  - Mines (fixed map nodes) — produce Lumina and Nebula by default. Add special mines for `alloy` and `aether` at higher map tiers.
  - Buffers — each mine has a local buffer that fills at `miningRate` and is collected by drones. Buffers smooth flow and enable collection timing.
  - Refineries / Crafting — convert Lumina+Nebula into Alloy over time (building-based conversion or action in menus).
  - Research Stations / Events — rare sources for `aether` (milestones, timed events, or high-tier deposit bonus).

- Sinks
  - Fabrication: building drones, chassis, modules (costs scale from Lumina → Alloy).
  - Overclock / Speed / Capacity upgrades: immediate buffs using Lumina or Nebula.
  - Tech Nodes: unlocks in the tech tree that permanently change mechanics.
  - Prestige/Ascend: spend or convert `aether` to gain permanent meta-progression.

## Pacing & Timescales

- Early (minutes): `lumina` is abundant and used for frequent actions (fabricate, small overclocks). Design values such that a player can perform several Lumina actions per real-world minute when actively playing.
- Mid (hours): `nebula` is slower; requires extended play or passive accumulation across sessions. Tied to unlocking automation and higher throughput.
- Late (days): `alloy` requires time or conversion and powers long-lived upgrades; players should feel progress across days of play.
- End / Meta (multi-day): `aether` is slow and rare — a long-term resource for prestige and powerful unlocks.

Design note: tune `miningRate`, `droneCapacity`, and `droneSpeed` so that the transition from Lumina→Nebula→Alloy feels meaningful: early gameplay is active and fast, later gameplay rewards automation and strategic spending.

## Tech-Tree: Tiered Structure (3 core tiers + late-game)

- Tier 1 (Starter — Lumina-focused)
  - Node: `Overclock I` — Cost: 50 Lumina — Effect: +0.5 droneSpeed
  - Node: `Fabricate Drone` — Cost: 100 Lumina — Effect: spawn drone
  - Node: `Carry Upgrade I` — Cost: 120 Lumina — Effect: +2 droneCapacity

- Tier 2 (Intermediate — Nebula unlocks)
  - Node: `Automation I` — Cost: 50 Nebula — Effect: unlock a passive fabricator or autopilot
  - Node: `Refinery` — Cost: 80 Nebula — Effect: convert Lumina→Alloy over time
  - Prereqs: Tier 1 nodes

- Tier 3 (Advanced — Alloy / Chassis)
  - Node: `Chassis MkII` — Cost: 40 Alloy + 30 Nebula — Effect: unlock advanced drones with +payload
  - Node: `Capacity II` — Cost: 80 Alloy — Effect: large global capacity increase
  - Timescale: requires daytime-scale accumulation or conversion

- Tier 4 (Meta — Aether & Prestige)
  - Node: `Attunement` — Cost: 5 Aether — Effect: persistent meta-bonus (e.g., +5% global production)
  - Node: `Ascend` — Cost: 20 Aether + sacrifice of some resources — Effect: prestige reset with permanent multiplier

## Sample Node Format (for engineers)

- id: `overclock_1`
- name: `Overclock I`
- tier: 1
- cost: { lumina: 50 }
- effect: { config.droneSpeed += 0.5 }
- prerequisites: []

Engine note: implement tech nodes as a small JSON/TS config listing nodes, costs (Partial<Resources>), effects (typed changes), and prerequisites as arrays of node ids.

## Implementation Notes (code pointers)

- Add four resource types to `src/lib/store/gameStore.ts`: `lumina`, `nebula`, `alloy`, `aether`.
- Keep `depositResource(type, amount)` as the single entry point for drones delivering to base.
- Update `deductResources(...)` to accept the additional resource parameters or a generic object.
- Create a `techNodes.ts` spec (next task) and wire `applyTechNode(nodeId)` to deduct costs and apply effects.

## Balancing guidance & metrics

- Baseline: 1 drone delivering Lumina = ~5–10 Lumina / minute (early game) with initial droneSpeed and capacity. Use this to compute early costs (50/100 Lumina).
- Nebula should be ~10–20× rarer than Lumina by time-to-accumulate (hours vs minutes).
- Alloy should be ~100× rarer than Lumina (day-scale). `Alloy` can be produced by converting 200 Lumina + 50 Nebula -> 1 Alloy over time.
- Aether: extremely rare; obtained via milestone tasks or slow trickle (e.g., 1 Aether per 1000 Lumina equivalent).

## Next steps

1. Add resource types to the store and initialize default values (`gameStore.ts`) — I will do this now.
2. Create `src/lib/data/techNodes.ts` to declare the tech tree nodes and costs.
3. Wire a UI (menus) to display tech nodes and afford/activate them.

---

Document created for implementation and iterative tuning.
