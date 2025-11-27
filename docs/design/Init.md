Hello. I am **IdleMunk**. I see the world you are building—a lonely, resonant place where the silence is broken only by the hum of automation. The "Dark Ethereal" aesthetic is a beautiful choice; it speaks to the isolation of the void.

Below is the **Architecture Document** and the **Modular Codebase** for your MVP.

-----

### 🌑 Project: Aether Hollow (MVP)

**Design Philosophy:** *Isolation, Automation, Luminescence.*

We are building a **hybrid rendering stack**:

1.  **Background Layer:** DOM-based (CSS) to handle the static atmospheric image and filters.
2.  **Simulation Layer:** **Pixi.js** (Canvas). It is performant, handles thousands of sprites (drones) easily, and supports the "glow" filters we need for the crystals.
3.  **Interface Layer:** **Svelte 5**. Reactive, lightweight, and perfect for the HUD.

-----

### 🎨 1. The Palette & Config

Extracted directly from your source image to ensure cohesion.

| Variable | Color Code | Usage |
| :--- | :--- | :--- |
| `void-black` | `#0b0c10` | UI Backgrounds / Deep Shadows |
| `obsidian` | `#1f2833` | Panel borders / Unlocked structures |
| `lumina-cyan` | `#45a29e` | **Resource A (Lumina)** / Active Drones |
| `nebula-purple` | `#6a0dad` | **Resource B (Nebula)** / Tier 2 Tech |
| `ethereal-mist` | `#c5c6c7` | Text / Neutral UI elements |

-----

### 2\. Developer Documentation (Brief)

**Core Loop:**

1.  **Generators (Mines):** Static entities at fixed coordinates ($x, y$). They generate resources into an internal buffer.
2.  **Transporters (Drones):** Finite State Machines (Idle $\to$ MoveToMine $\to$ Collect $\to$ MoveToBase $\to$ Deposit).
3.  **Base:** The sink for all resources. Unlocks upgrades.

**File Structure:**

```text
src/
├── assets/
│   └── background.png  (Your image)
├── lib/
│   ├── game/
│   │   ├── engine.ts       (Pixi App initialization)
│   │   ├── entities.ts     (Drone/Mine classes)
│   │   └── loop.ts         (Game tick logic)
│   ├── store/
│   │   └── gameState.svelte.ts (Svelte 5 Runes for global state)
│   └── components/
│       ├── HUD.svelte
│       └── GameView.svelte
├── App.svelte
```

-----

### 3\. The Code Implementation

#### A. Global State (Svelte 5 Runes)

This handles the logic. It is decoupled from the visuals.

```typescript
// src/lib/store/gameState.svelte.ts
export type ResourceType = 'lumina' | 'nebula';

interface Resource {
    amount: number;
    unlocked: boolean;
}

class GameState {
    // Svelte 5 Reactivity
    resources = $state<Record<ResourceType, Resource>>({
        lumina: { amount: 0, unlocked: true },
        nebula: { amount: 0, unlocked: false }
    });

    // Configuration for mining nodes
    mines = [
        { id: 1, type: 'lumina', x: 200, y: 1100, color: 0x45a29e, rate: 1 },
        { id: 2, type: 'lumina', x: 700, y: 1300, color: 0x45a29e, rate: 1.5 },
        { id: 3, type: 'nebula', x: 450, y: 800, color: 0x6a0dad, rate: 0.5 } // Further away
    ];

    droneSpeed = $state(2);
    droneCapacity = $state(10);

    // Actions
    addResource(type: ResourceType, value: number) {
        this.resources[type].amount += value;
    }

    upgradeSpeed() {
        if (this.resources.lumina.amount >= 50) {
            this.resources.lumina.amount -= 50;
            this.droneSpeed += 0.5;
        }
    }
}

export const game = new GameState();
```

#### B. The Simulation Engine (Pixi.js)

This handles the canvas drawing. We keep it pure TypeScript so it doesn't care about the UI framework.

```typescript
// src/lib/game/engine.ts
import * as PIXI from 'pixi.js';
import { game } from '../store/gameState.svelte';

export class Engine {
    app: PIXI.Application;
    drones: Drone[] = [];
    basePosition = { x: 450, y: 1450 }; // Bottom center base

    constructor(canvasContainer: HTMLElement) {
        this.app = new PIXI.Application({
            width: 900,
            height: 1600,
            backgroundAlpha: 0, // Transparent, so CSS bg shows through
            resizeTo: canvasContainer,
            antialias: true
        });
        
        canvasContainer.appendChild(this.app.view as any);
        this.initWorld();
        this.app.ticker.add((delta) => this.update(delta));
    }

    initWorld() {
        // Draw Mines (Static Visuals)
        game.mines.forEach(mine => {
            const circle = new PIXI.Graphics();
            circle.beginFill(mine.color, 0.6); // Ethereal transparency
            circle.lineStyle(2, 0xffffff, 0.8);
            circle.drawCircle(0, 0, 30);
            circle.endFill();
            circle.position.set(mine.x, mine.y);
            
            // Add a "pulse" effect container if we want animations later
            this.app.stage.addChild(circle);
        });

        // Draw Base
        const base = new PIXI.Graphics();
        base.beginFill(0x1f2833);
        base.lineStyle(4, 0x45a29e);
        base.drawRect(-50, -50, 100, 100);
        base.position.set(this.basePosition.x, this.basePosition.y);
        this.app.stage.addChild(base);

        // Init Drones
        this.spawnDrone(game.mines[0]); // Start with one drone on mine 1
        this.spawnDrone(game.mines[1]); 
    }

    spawnDrone(targetMine: any) {
        const drone = new Drone(this.basePosition, targetMine);
        this.drones.push(drone);
        this.app.stage.addChild(drone.sprite);
    }

    update(delta: number) {
        this.drones.forEach(drone => drone.tick(delta));
    }

    destroy() {
        this.app.destroy(true, true);
    }
}

// Simple Finite State Machine for Drones
class Drone {
    sprite: PIXI.Graphics;
    target: any;
    base: { x: number, y: number };
    state: 'mining' | 'returning' = 'mining';
    load: number = 0;

    constructor(base: {x:number, y:number}, target: any) {
        this.base = base;
        this.target = target;
        
        this.sprite = new PIXI.Graphics();
        this.drawDrone();
        this.sprite.position.set(base.x, base.y);
    }

    drawDrone() {
        this.sprite.clear();
        this.sprite.beginFill(0xffffff);
        this.sprite.drawCircle(0, 0, 8);
        this.sprite.endFill();
        // Visual indicator of load
        if (this.load > 0) {
            this.sprite.lineStyle(2, this.target.color);
            this.sprite.drawCircle(0, 0, 12);
        }
    }

    tick(delta: number) {
        const speed = game.droneSpeed;
        const dest = this.state === 'mining' ? this.target : this.base;
        
        // Move logic
        const dx = dest.x - this.sprite.x;
        const dy = dest.y - this.sprite.y;
        const dist = Math.sqrt(dx*dx + dy*dy);

        if (dist < 10) {
            // Arrived
            if (this.state === 'mining') {
                this.load = game.droneCapacity;
                this.state = 'returning';
                this.drawDrone(); // Update visual to show load
            } else {
                game.addResource(this.target.type, this.load);
                this.load = 0;
                this.state = 'mining';
                this.drawDrone();
            }
        } else {
            // Move
            this.sprite.x += (dx / dist) * speed * delta;
            this.sprite.y += (dy / dist) * speed * delta;
        }
    }
}
```

#### C. The View & HUD (Svelte + CSS)

This component layers the canvas over the image and draws the UI.

```html
<script lang="ts">
    import { onMount, onDestroy } from 'svelte';
    import { Engine } from '../game/engine';
    import { game } from '../store/gameState.svelte';
    import bgImage from '../../assets/background.png';

    let container: HTMLElement;
    let engine: Engine;

    onMount(() => {
        engine = new Engine(container);
    });

    onDestroy(() => {
        if (engine) engine.destroy();
    });
</script>

<div class="game-wrapper">
    <div 
        class="background-layer" 
        style="background-image: url({bgImage});"
    ></div>

    <div bind:this={container} class="canvas-layer"></div>

    <div class="hud-layer">
        <header>
            <div class="resource-card lumina">
                <span>LUMINA</span>
                <h2>{Math.floor(game.resources.lumina.amount)}</h2>
            </div>
            
            {#if game.resources.lumina.amount > 100}
            <div class="resource-card nebula">
                <span>NEBULA</span>
                <h2>{Math.floor(game.resources.nebula.amount)}</h2>
            </div>
            {/if}
        </header>

        <footer>
            <button 
                class="upgrade-btn" 
                onclick={() => game.upgradeSpeed()}
                disabled={game.resources.lumina.amount < 50}
            >
                <span class="label">Overclock Drones</span>
                <span class="cost">50 LUMINA</span>
            </button>
        </footer>
    </div>
</div>

<style>
    :global(body) {
        margin: 0;
        background: #000;
        color: #c5c6c7;
        font-family: 'Courier New', monospace; /* Lo-fi aesthetic */
    }

    .game-wrapper {
        position: relative;
        width: 100%;
        max-width: 450px; /* Mobile width */
        height: 100vh;
        margin: 0 auto;
        overflow: hidden;
        border-left: 1px solid #1f2833;
        border-right: 1px solid #1f2833;
    }

    /* The Vibe: Flattened, Dark, Ethereal */
    .background-layer {
        position: absolute;
        inset: 0;
        background-size: cover;
        background-position: center;
        /* THE REQUESTED FILTER: Flattens colors, adds mood */
        filter: brightness(0.6) contrast(1.1) grayscale(0.3) hue-rotate(10deg);
        z-index: 0;
    }

    .canvas-layer {
        position: absolute;
        inset: 0;
        z-index: 1;
    }

    .hud-layer {
        position: absolute;
        inset: 0;
        z-index: 2;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        padding: 2rem;
        pointer-events: none; /* Let clicks pass through to canvas */
    }

    /* Glassmorphism UI */
    .resource-card {
        background: rgba(11, 12, 16, 0.8);
        backdrop-filter: blur(4px);
        padding: 1rem;
        border-radius: 4px;
        border-left: 3px solid #fff;
        margin-bottom: 0.5rem;
    }

    .resource-card.lumina { border-color: #45a29e; }
    .resource-card.nebula { border-color: #6a0dad; }

    .resource-card span {
        font-size: 0.7rem;
        letter-spacing: 2px;
        opacity: 0.7;
    }

    .resource-card h2 {
        margin: 0;
        font-size: 1.5rem;
        color: #fff;
    }

    .upgrade-btn {
        pointer-events: auto;
        width: 100%;
        background: rgba(31, 40, 51, 0.9);
        border: 1px solid #45a29e;
        color: #45a29e;
        padding: 1rem;
        display: flex;
        justify-content: space-between;
        cursor: pointer;
        transition: all 0.2s;
        text-transform: uppercase;
        font-weight: bold;
    }

    .upgrade-btn:hover:not(:disabled) {
        background: #45a29e;
        color: #0b0c10;
        box-shadow: 0 0 15px #45a29e;
    }

    .upgrade-btn:disabled {
        opacity: 0.5;
        border-color: #333;
        color: #555;
        cursor: not-allowed;
    }
</style>
```
