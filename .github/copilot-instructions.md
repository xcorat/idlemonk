# IdleMonk (AetherMonk) - AI Coding Agent Instructions

## Project Overview

**IdleMonk** is a Svelte 5 idle/strategy game featuring reactive store-based state management, Pixi.js canvas rendering (900x1600 mobile portrait), and a drone-based resource collection system with FSM (Finite State Machine) logic.

**Tech Stack**: Svelte 5 (runes), TypeScript, Pixi.js v8, Vite, Vitest, TailwindCSS v4, SvelteKit, Shadcn-Svelte UI components, lucide-svelte icons

**Current Status**: Week 3 complete (65/65 tests passing) - Canvas rendering + Drone FSM functional. Week 4 next: Menus & complete action integration.

---

## Architecture & Core Patterns

### 1. Centralized Game State (Store-First Architecture)

**All game state lives in `src/lib/store/gameStore.ts`** - a Svelte writable store with pure helper functions:

```typescript
// Core data model
interface GameState {
  resources: { lumina: number; nebula: number };
  config: { droneSpeed: number; droneCapacity: number };
  mines: Mine[];  // Fixed positions with type/color
  drones: Drone[]; // FSM-driven entities
  viewport: { panX: number; panY: number };
}
```

**Critical patterns**:
- **Immutable updates**: Always spread `{ ...state }` to trigger Svelte reactivity
- **Derived stores** for UI state: `canOverclock`, `canFabricate` (boolean affordability checks)
- **Action methods** return `boolean` success/failure (e.g., `overclock()`, `fabricateDrone()`)
- **Helper functions** are pure: `calculateDistance()`, `normalizeVector()`, `calculateMovementDelta()`

**Component subscription pattern**:
```svelte
<script lang="ts">
  import gameStore, { overclock, canOverclock } from '$lib/store/gameStore';
  
  let state = $state($gameStore); // Svelte 5 rune
  // OR for derived:
  $: affordOverclock = $canOverclock; // Svelte 4 style still works
</script>
```

### 2. Drone FSM (Finite State Machine)

Implemented in `GameCanvas.svelte` with 5 states:
1. `idle` → 2. `moving_to_source` → 3. `collecting` (1000ms) → 4. `returning` → 5. `depositing` (500ms) → repeat

**State transitions use distance thresholds**:
- Transition when `distance <= 5px` to target
- Timing states use `droneTimers[id]` accumulator (deltaTime-based)
- Movement uses `calculateMovementDelta()` with speed normalization: `speed * (deltaTime / 16.67)` for 60 FPS baseline

**Store integration**:
- `updateDrone(id, { state, x, y, payload })` - update position/state
- `getMineById(targetMineId)` - fetch mine for collection
- `depositResource(type, amount)` - increment resources on deposit

### 3. Pixi.js Rendering Strategy (GameCanvas.svelte)

**Layered architecture**:
- `staticLayer`: Base + Mines (render once, never re-draw)
- `droneLayer`: Drones (clear + redraw every frame)

**Game loop**:
```typescript
function gameLoop(currentTime: number): void {
  const deltaTime = lastTime ? currentTime - lastTime : 16.67;
  lastTime = currentTime;
  updateDroneStates(deltaTime); // FSM logic
  drawDrones(); // Re-render droneLayer only
  animationFrameId = requestAnimationFrame(gameLoop);
}
```

**Lifecycle management**:
- `onMount`: Initialize Pixi app, create layers, subscribe to store, start game loop
- `onDestroy`: Unsubscribe store, cancel RAF, destroy Pixi app (prevent memory leaks)

### 4. Component Hierarchy & Styling

**Layout structure** (`src/routes/+page.svelte`):
```
.game-container (fixed, 100vw × 100vh)
├── .background (z-index: 0, CSS filtered)
├── .canvas-layer (z-index: 1, pointer-events: auto)
└── .hud (z-index: 2, pointer-events: none on container)
    ├── ResourcePanel (top-left, pointer-events: auto)
    ├── ControlPanel (bottom-center, pointer-events: auto)
    └── DebugPanel (top-right)
```

**HUD component patterns**:
- Absolute positioning with translucent backgrounds `rgba(11,12,16,0.8)`
- Cyan theme color: `#45a29e` for borders/accents
- Touch-friendly sizing: 48px+ hit targets, large padding
- Accessibility: `aria-label`, `aria-disabled`, keyboard support (Enter/Space)

**UI component library** (`src/lib/components/ui/`):
- Uses `tailwind-variants` for variant-based styling
- shadcn-svelte pattern: `button.svelte`, `card.svelte`, `badge.svelte`, `sonner.svelte`
- Import via barrel exports: `from '$lib/components/ui/button'`

---

## Development Workflows

### Build & Test Commands

```bash
pnpm install          # Install dependencies
pnpm run dev          # Dev server (Vite)
pnpm run build        # Production build
pnpm run preview      # Preview build
pnpm run check        # Type-check + svelte-check
pnpm run test         # Run all tests (Vitest)
pnpm run test:unit    # Run tests in watch mode
pnpm run format       # Format with Prettier
pnpm run lint         # Lint with ESLint
```

**CI check sequence** (run before commits):
```bash
pnpm run check && pnpm run test && pnpm run build
```

### Testing Strategy (Vitest)

**Two test environments** (configured in `vite.config.ts`):
1. **Server tests** (Node): `src/**/*.test.ts` (store logic, helpers)
2. **Browser tests** (jsdom): `src/lib/components/**/*.test.ts` (Svelte components)

**Test file conventions**:
- Store tests: Pure logic testing (65 store + canvas tests passing)
- Component tests: Currently blocked by Svelte 5 SSR/DOM issues (deferred to Week 5)
- Use `beforeEach(() => resetStore())` to isolate test state

**Key testing patterns**:
```typescript
import { get } from 'svelte/store';
import gameStore, { overclock, resetStore } from '$lib/store/gameStore';

describe('Store Actions', () => {
  beforeEach(() => resetStore());
  
  it('should deduct resources on overclock', () => {
    const initialLumina = get(gameStore).resources.lumina;
    overclock();
    expect(get(gameStore).resources.lumina).toBe(initialLumina - 50);
  });
});
```

### File Organization

```
src/
├── lib/
│   ├── store/
│   │   ├── gameStore.ts       # Central state + actions + helpers
│   │   ├── gameStore.test.ts  # Store unit tests
│   │   └── README.md          # Store API documentation (MUST READ)
│   ├── components/
│   │   ├── GameCanvas.svelte  # Pixi.js rendering + FSM
│   │   ├── HUD/               # UI overlays (ResourcePanel, ControlPanel, DebugPanel)
│   │   └── ui/                # Reusable UI primitives (shadcn-svelte style)
│   ├── utils.ts               # cn() helper (clsx + tailwind-merge)
│   └── hooks/                 # (Future: custom Svelte hooks)
├── routes/
│   └── +page.svelte           # Main game page (layout composition)
└── app.html                   # Root HTML template
```

---

## Project-Specific Conventions

### 1. Svelte 5 Runes (New Reactive Primitives)

**Use `$state` for local component state**:
```svelte
<script lang="ts">
  let count = $state(0); // Reactive local state
  let derived = $derived(count * 2); // Computed value
</script>
```

**Store subscriptions with `$store` syntax** still work:
```svelte
import gameStore from '$lib/store/gameStore';
let state = $state($gameStore); // Subscribe + unwrap
```

### 2. Resource Types & Constants

**Two resource types**: `'lumina'` (cyan, primary) and `'nebula'` (purple, secondary)

**Action costs** (defined in `gameStore.ts`):
- `OVERCLOCK_COST = 50` Lumina → `droneSpeed += 0.5`
- `FABRICATE_COST = 100` Lumina → Spawn new drone

**Canvas dimensions**: 900×1600 (mobile portrait, fixed aspect ratio)

**Physics constants**:
- `COLLECTION_DISTANCE = 5px` (state transition threshold)
- `COLLECTION_TIME = 1000ms` (gathering duration)
- `DEPOSIT_TIME = 500ms` (deposit animation)

### 3. Naming Conventions

**Component files**: PascalCase `.svelte` (e.g., `GameCanvas.svelte`, `ResourcePanel.svelte`)
**Test files**: Match source file + `.test.ts` (e.g., `gameStore.test.ts`)
**Types**: Export from source files, not separate `.types.ts` (co-located with implementation)
**Store methods**: Verb-based (e.g., `depositResource()`, `updateDrone()`, `resetStore()`)

### 4. Color Palette (Cyan/Purple Theme)

```css
/* Primary colors */
--lumina-cyan: #45a29e;
--nebula-purple: #9b59b6;
--background-dark: #0b0c10;
--text-light: #ffffff;

/* Borders/accents */
border: 2px solid #45a29e;
background: rgba(11, 12, 16, 0.8);
```

---

## Integration Points & External Dependencies

### Pixi.js v8 Integration

**Initialization pattern** (async):
```typescript
import { Application, Graphics, Container } from 'pixi.js';

const app = new Application();
await app.init({ width: 900, height: 1600, backgroundAlpha: 0 });
container.appendChild(app.canvas);
```

**Graphics reuse** (performance optimization):
- Create `Graphics` objects once, clear/redraw with `.clear()` + `.circle()` / `.rect()`
- Avoid recreating objects per frame (causes GC pressure)

### TailwindCSS v4 (Vite Plugin)

**Setup** (`vite.config.ts`):
```typescript
import tailwindcss from '@tailwindcss/vite';
plugins: [tailwindcss(), sveltekit()]
```

**Utility usage**: Mix TailwindCSS utilities with scoped `<style>` blocks
**Custom utilities**: Import `cn()` from `$lib/utils` for conditional classes

### SvelteKit Specifics

**Route structure**: File-based routing (`src/routes/+page.svelte`)
**Type generation**: `$lib` alias auto-generated in `.svelte-kit/tsconfig.json`
**Adapters**: Uses `adapter-auto` (auto-detect deployment platform)

---

## Common Pitfalls & Solutions

### 1. Svelte Reactivity Issues

**Problem**: Store updates don't trigger component re-renders
**Solution**: Always spread objects in store updates:
```typescript
// ❌ Wrong (mutates existing object)
state.resources.lumina += 10;

// ✅ Correct (creates new object)
newState.resources = { ...state.resources, lumina: state.resources.lumina + 10 };
```

### 2. Pixi.js Memory Leaks

**Problem**: Canvas persists after component unmount
**Solution**: Always destroy in `onDestroy`:
```typescript
onDestroy(() => {
  if (animationFrameId) cancelAnimationFrame(animationFrameId);
  if (unsubscribe) unsubscribe();
  if (app) app.destroy(true, { children: true });
});
```

### 3. FSM State Transitions

**Problem**: Drones stuck in `collecting` state
**Solution**: Check timer accumulation logic - must reset `droneTimers[id] = 0` after transition:
```typescript
if (droneTimers[drone.id] >= COLLECTION_TIME) {
  // Transition to returning
  droneTimers[drone.id] = 0; // ← CRITICAL: Reset timer
}
```

### 4. Test Environment Conflicts

**Problem**: Component tests fail with "lifecycle function unavailable"
**Solution**: Known Svelte 5 + jsdom issue - defer component tests, focus on store/logic tests for now. Check `vite.config.ts` test project separation.

---

## Current Phase & Next Steps

**Completed** (Week 3):
- ✅ Game store with 35 passing tests
- ✅ Pixi.js canvas with layered rendering
- ✅ Full drone FSM (5 states, 30 tests)
- ✅ HUD components (ResourcePanel, ControlPanel)
- ✅ Build + type-check clean

**Next (Week 4 - Menus & Actions)**:
- DummyMenu.svelte base component (modal overlay, focus trap, ESC key)
- UpgradesMenu.svelte placeholder content
- FabricateMenu.svelte integration with `fabricateDrone()`
- Action flow testing (button → menu → store update → toast)
- Polish: animations, transitions, accessibility audit

**Out of scope** (Phase 3+):
- Backend/persistence layer
- Advanced drone AI/pathfinding
- Production art/audio assets
- Internationalization (i18n)

---

## Key Documentation References

**Must-read files**:
1. `src/lib/store/README.md` - Complete store API + usage examples
2. `docs/implementation/WEEK3-SUMMARY.md` - Latest completion summary
3. `docs/implementation/ph2/WORK_REQUIREMENTS_PHASE2.md` - Full Phase 2 specs (960 lines)
4. `docs/design/FRD-basic-ui.md` - Functional requirements for UI

**Quick navigation**:
- Store logic: `src/lib/store/gameStore.ts` (350 lines, fully documented)
- Canvas rendering: `src/lib/components/GameCanvas.svelte` (479 lines)
- Main layout: `src/routes/+page.svelte` (clean composition example)

---

## Critical Success Factors

When working on this codebase:

1. **Always update store immutably** - Svelte reactivity depends on reference changes
2. **Test store logic first** - Components are thin wrappers around store methods
3. **Use helper functions from store** - `calculateDistance()`, `calculateMovementDelta()` are tested and reliable
4. **Follow FSM state machine strictly** - Don't add transitions outside the 5-state loop
5. **Clean up Pixi resources** - Memory leaks break multi-session gameplay
6. **Check affordability before actions** - Use `canOverclock`/`canFabricate` derived stores
7. **Maintain 60 FPS** - Profile with browser DevTools if frame drops occur

**Type safety**: 0 TypeScript errors enforced. Run `pnpm run check` before committing.

**Accessibility**: All interactive elements must have `aria-label` and keyboard support (Tab, Enter, Space, Escape).
