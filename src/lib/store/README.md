# Game Store API

Core game state management for AetherMonk using Svelte stores.

## Overview

The game store manages all game state including resources (Lumina, Nebula), drones, mines, and configuration. It provides a reactive API for components to subscribe to state changes and methods to modify the state atomically.

## Data Model

### Types

- `ResourceType`: `'lumina' | 'nebula'`
- `DroneState`: `'idle' | 'moving_to_source' | 'collecting' | 'returning' | 'depositing'`

### Interfaces

```typescript
interface Resources {
  lumina: number;
  nebula: number;
}

interface Config {
  droneSpeed: number;      // Pixels per tick/frame
  droneCapacity: number;   // Resource units per trip
}

interface Mine {
  id: string;
  x: number;               // Canvas X coordinate
  y: number;               // Canvas Y coordinate
  type: ResourceType;
  color: number;           // Pixi.js hex color (e.g., 0x45a29e)
}

interface Drone {
  id: string;
  x: number;               // Current X position
  y: number;               // Current Y position
  state: DroneState;
  targetMineId?: string;
  payload: number;         // Current cargo amount
  payloadType?: ResourceType;
}

interface GameState {
  resources: Resources;
  config: Config;
  mines: Mine[];
  drones: Drone[];
}
```

## Initial State

- **Resources**: 150 Lumina, 0 Nebula
- **Config**: Speed 1.0, Capacity 10
- **Mines**: 3 mines (2 Lumina at (200,400) & (700,400), 1 Nebula at (450,600))
- **Drones**: 3 drones starting at base position (450, 1400)

## API Methods

### Resource Management

#### `depositResource(type: ResourceType, amount: number): void`
Adds resources to the base. Called when drones complete deliveries.

```typescript
depositResource('lumina', 10);
```

#### `deductResources(lumina: number, nebula: number): boolean`
Attempts to deduct resources. Returns `true` if successful, `false` if insufficient funds.

```typescript
if (deductResources(50, 0)) {
  // Purchase successful
}
```

### Player Actions

#### `overclock(): boolean`
Increases all drone speed by +0.5. Costs 50 Lumina.

```typescript
if (overclock()) {
  // Overclock applied
}
```

#### `fabricateDrone(): boolean`
Spawns a new drone at the base. Costs 100 Lumina.

```typescript
if (fabricateDrone()) {
  // New drone created
}
```

### Drone Management

#### `spawnDrone(): Drone | null`
Creates a new drone object (doesn't add to store). Used internally by `fabricateDrone()`.

#### `updateDrone(droneId: string, updates: Partial<Drone>): void`
Updates a specific drone's properties.

```typescript
updateDrone('drone-1', { 
  x: 200, 
  y: 400, 
  state: 'collecting' 
});
```

#### `getMineById(mineId: string): Mine | undefined`
Retrieves a mine by ID.

### Utility Functions

#### `calculateDistance(x1, y1, x2, y2): number`
Euclidean distance between two points.

#### `normalizeVector(dx, dy): { x: number, y: number }`
Returns unit vector.

#### `calculateMovementDelta(fromX, fromY, toX, toY, speed): { x: number, y: number }`
Calculates movement delta for smooth motion toward target.

### Store Management

#### `resetStore(): void`
Resets store to initial state. Useful for testing and game restart.

## Derived Stores

### `canOverclock`
Boolean store indicating if player can afford overclock (Lumina >= 50).

```typescript
import { canOverclock } from '$lib/store/gameStore';

$: affordOverclock = $canOverclock;
```

### `canFabricate`
Boolean store indicating if player can afford drone fabrication (Lumina >= 100).

## Usage in Components

```svelte
<script lang="ts">
  import gameStore, { overclock, fabricateDrone, canOverclock, canFabricate } from '$lib/store/gameStore';
  
  // Subscribe to store
  const state = $derived($gameStore);
  const canAffordOverclock = $derived($canOverclock);
  
  function handleOverclock() {
    if (overclock()) {
      // Show success feedback
    }
  }
</script>

<div>
  <p>Lumina: {state.resources.lumina}</p>
  <button disabled={!canAffordOverclock} onclick={handleOverclock}>
    Overclock (50 Lumina)
  </button>
</div>
```

## Constants

- `OVERCLOCK_COST = 50` (Lumina)
- `FABRICATE_COST = 100` (Lumina)
- `OVERCLOCK_SPEED_BOOST = 0.5`

## Architecture Notes

1. **Immutability**: All store updates create new objects to ensure Svelte reactivity
2. **Atomicity**: Methods that modify state do so atomically (all-or-nothing)
3. **Validation**: Cost-based methods validate resources before applying changes
4. **Separation**: Store is framework-agnostic TypeScript; can be tested independently
5. **Deterministic**: All helper functions are pure and deterministic for testing

## Testing

Unit tests available in `gameStore.test.ts`. Run with:

```bash
npm run test
```

## FRD Mapping

- **FR-07**: Store & minimal engine interaction
- **FR-01**: Background asset management
- **FR-02**: Canvas entity data (mines, drones)
- **FR-03**: Resource panel data
- **FR-04**: Control panel state & validation

## Next Steps (Week 2+)

- Week 2: UI components will subscribe to this store
- Week 3: Engine will read drone/mine data and update positions
- Week 4: Add toast notifications on actions
- Week 5: Performance optimization for store updates
