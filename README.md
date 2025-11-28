# IdleMonk (Aethermonk)

IdleMonk is a Svelte 5 idle/strategy game featuring a reactive store, Pixi.js canvas rendering, and a drone-based resource collection system.

## Tech Stack

- Svelte 5
- TypeScript
- Pixi.js
- Vite
- Vitest for unit tests

## Quick Start

```bash
npm install
npm run dev
```

Build and test:

```bash
npm run build
npm run test
npm run check
```

## Progress

### Completed

- ✅ **Week 1**: Game store + types + assets (35 tests passing)
- ✅ **Week 2**: HUD components (ResourcePanel, ControlPanel)
- ✅ **Week 3**: Game Canvas with Pixi.js + Drone FSM (30 tests passing)

### Current Status

- **Tests**: 65/65 passing (store + canvas logic)
- **TypeScript**: 0 errors, 0 warnings
- **Build**: Success
- **Next**: Week 4 - Menus & Actions

## Docs & Important Files

- `START_HERE.md` - Quick navigation guide
- `docs/implementation/WEEK3-SUMMARY.md` - Latest progress summary
- `docs/WORK_REQUIREMENTS_PHASE2.md` - Full specifications
- `src/lib/store/README.md` - Store API and usage notes
- `src/routes/+page.svelte` - Main game page

## Notes

- Default Svelte scaffolding and demo assets removed during cleanup to avoid confusion.
- `.svelte-kit` and other build artifacts are not tracked in VCS (.gitignore).
