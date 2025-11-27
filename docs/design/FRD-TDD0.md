Here is the minimal documentation package for **AetherMonk**.

These documents focus strictly on the **MVP** (Minimum Viable Product) scope: a single-screen, non-scrolling, idle simulation.

-----

# 1\. Functional Requirements Document (FRD)

**Project:** AetherMonk (MVP)
**Theme:** Psyspace / Dark Ethereal / Isolation

### 1.1. Core Gameplay Loop

The game operates on a continuous tick-based loop where resources flow automatically.

  * **FR-01 Generators (Mines):**
      * Mines are fixed locations on the map.
      * Mines have infinite supply but generate resources into a local buffer at a fixed `miningRate`.
      * *MVP Scope:* 3 Mines (2 Lumina, 1 Nebula).
  * **FR-02 Transporters (Drones):**
      * Drones spawn at the Base.
      * Drones automatically assign themselves to a specific mine.
      * **Behavior:** Travel to Mine $\to$ Collect `capacity` $\to$ Return to Base $\to$ Deposit.
  * **FR-03 The Base:**
      * Located at the bottom center.
      * Acts as the central stockpile.
      * Resources are only usable once deposited here.

### 1.2. User Interface (HUD)

The UI sits "above" the world, acting as a glass visor.

  * **FR-04 Resource Display:**
      * Real-time counters for **Lumina** (Cyan) and **Nebula** (Purple).
      * Counters update only when a drone deposits (not continuous tick).
  * **FR-05 Controls:**
      * **Upgrade Button:** "Overclock Drones."
      * *Cost:* 50 Lumina.
      * *Effect:* Increases global drone movement speed by +0.5.
      * *State:* Button is disabled (greyed out) if resources are insufficient.

### 1.3. Visuals & Atmosphere

  * **FR-06 Background:**
      * Static image (900x1600px).
      * Applied CSS Filter: `brightness(0.6) contrast(1.1) grayscale(0.3)`.
  * **FR-07 Entities:**
      * Mines: Glowing circles (pulsing effect optional for MVP).
      * Drones: Simple geometry (circles/sparks) leaving a faint trail or carrying a colored payload indicator.

-----

# 2\. Technical Design Document (TDD)

**Tech Stack:** Svelte 5, Pixi.js, TypeScript, CSS Grid.

### 2.1. System Architecture

We utilize a **3-Layer Rendering Stack** to separate high-fidelity static art from high-performance simulation.

| Layer | Technology | Responsibility |
| :--- | :--- | :--- |
| **0 (Bottom)** | **HTML/CSS** | Renders the 900x1600 background image. Applies CSS filters for color grading. |
| **1 (Middle)** | **Pixi.js** | The `Canvas`. Handles the render loop (60fps), sprite transformations, and particle effects. Transparent background. |
| **2 (Top)** | **Svelte 5** | The `DOM`. Handles game state reactivity, buttons, text, and HUD layout. |

### 2.2. Data Structures (State Management)

We use **Svelte 5 Runes** (`$state`) for a centralized, reactive store. This allows the HUD to update automatically without manual subscription management.

**File:** `src/lib/store/gameState.svelte.ts`

```typescript
type ResourceType = 'lumina' | 'nebula';

interface GlobalState {
  resources: Record<ResourceType, number>;
  config: {
    droneSpeed: number;     // Pixels per tick
    droneCapacity: number;  // Resource units per trip
  };
  mines: Array<{
    id: string;
    x: number;
    y: number;
    type: ResourceType;
    color: number;          // Hex for Pixi tinting
  }>;
}
```

### 2.3. Entity Logic (The Simulation)

Logic is decoupled from the framework. The `Engine` class runs pure TypeScript logic and updates Pixi Graphics.

**The Drone Finite State Machine (FSM):**

1.  **IDLE:** Waiting for assignment (MVP: Instant assignment).
2.  **MOVING\_TO\_SOURCE:** Vector movement toward `mine.x, mine.y`.
      * *Math:* Normalize vector $v = (target - current) / distance$. Update position $p = p + v \times speed$.
3.  **COLLECTING:** Instant action on arrival (frame 1). Drone `load` becomes full.
4.  **RETURNING:** Vector movement toward `base.x, base.y`.
5.  **DEPOSITING:** Instant action on arrival. `GlobalState.resources[type] += load`.

### 2.4. Asset Pipeline

  * **Source Image:** `image_8759d6.png`.
  * **Processing:**
    1.  Resize to `900w x 1600h` (Cover fit).
    2.  Saved in `src/assets/`.
    3.  Loaded via Svelte import to ensure hash-caching in build.

### 2.5. Scalability & Modularity

  * **Separation of Concerns:** The Pixi engine knows *nothing* about the HTML DOM. It only reads data from the Svelte Store.
  * **Configuration:** Mine locations are coordinate-based configuration objects, making it easy to generate them programmatically later without rewriting the rendering logic.

