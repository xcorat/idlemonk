/**
 * AetherMonk Game Store
 * 
 * Core game state management using Svelte 5 stores.
 * Manages resources, drones, mines, and configuration.
 * 
 * @module gameStore
 */

import { writable, derived, get } from 'svelte/store';

// ============================================================================
// Types
// ============================================================================

export type ResourceType = 'lumina' | 'nebula' | 'alloy' | 'aether';

export interface Resources {
	lumina: number;
	nebula: number;
	alloy: number;
	aether: number;
}

export interface Config {
	droneSpeed: number;
	droneCapacity: number;
}

export interface Mine {
	id: string;
	x: number;
	y: number;
	type: ResourceType;
	color: number; // Pixi hex color
}

export type DroneState = 'idle' | 'moving_to_source' | 'collecting' | 'returning' | 'depositing';

export interface Drone {
	id: string;
	x: number;
	y: number;
	state: DroneState;
	targetMineId?: string;
	payload: number;
	payloadType?: ResourceType;
}

export interface GameState {
	resources: Resources;
	config: Config;
	mines: Mine[];
	drones: Drone[];
	viewport: {
		panX: number;
		panY: number;
	};
	ui: {
		isMenuOpen: boolean;
	};
}

// ============================================================================
// Constants
// ============================================================================

const OVERCLOCK_COST = 50;
const OVERCLOCK_SPEED_BOOST = 0.5;
const FABRICATE_COST = 100;

// Initial state based on FRD requirements
const initialState: GameState = {
	resources: {
		lumina: 150, // Start with enough for testing
		nebula: 0,
		alloy: 0,
		aether: 0
	},
	config: {
		droneSpeed: 1.0,
		droneCapacity: 10
	},
	mines: [
		// 2 Lumina mines
		{
			id: 'mine-lumina-1',
			x: 200,
			y: 400,
			type: 'lumina',
			color: 0x45a29e // Lumina Cyan
		},
		{
			id: 'mine-lumina-2',
			x: 700,
			y: 400,
			type: 'lumina',
			color: 0x45a29e
		},
		// 1 Nebula mine
		{
			id: 'mine-nebula-1',
			x: 450,
			y: 600,
			type: 'nebula',
			color: 0x9b59b6 // Nebula Purple
		}
		,
		// 1 Alloy mine (slow/day-scale)
		{
			id: 'mine-alloy-1',
			x: 150,
			y: 300,
			type: 'alloy',
			color: 0xb0b0b0 // Alloy gray
		},
		// 1 Aether node (very rare)
		{
			id: 'mine-aether-1',
			x: 800,
			y: 200,
			type: 'aether',
			color: 0x88ccff // Aether blue-ish
		}
	],
	drones: [
		// Initial 2-3 drones
		{
			id: 'drone-1',
			x: 450,
			y: 1400, // Near base at bottom
			state: 'idle',
			targetMineId: 'mine-lumina-1',
			payload: 0
		},
		{
			id: 'drone-2',
			x: 450,
			y: 1400,
			state: 'idle',
			targetMineId: 'mine-lumina-2',
			payload: 0
		},
		{
			id: 'drone-3',
			x: 450,
			y: 1400,
			state: 'idle',
			targetMineId: 'mine-nebula-1',
			payload: 0
		}
	],
	viewport: {
		panX: 0,
		panY: 0
	},
	ui: {
		isMenuOpen: false
	}
};

// ============================================================================
// Store Creation
// ============================================================================

const gameStore = writable<GameState>(initialState);

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Calculate distance between two points
 */
export function calculateDistance(x1: number, y1: number, x2: number, y2: number): number {
	const dx = x2 - x1;
	const dy = y2 - y1;
	return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Normalize a vector
 */
export function normalizeVector(dx: number, dy: number): { x: number; y: number } {
	const length = Math.sqrt(dx * dx + dy * dy);
	if (length === 0) return { x: 0, y: 0 };
	return { x: dx / length, y: dy / length };
}

/**
 * Calculate movement delta for a drone towards a target
 */
export function calculateMovementDelta(
	fromX: number,
	fromY: number,
	toX: number,
	toY: number,
	speed: number
): { x: number; y: number } {
	const dx = toX - fromX;
	const dy = toY - fromY;
	const normalized = normalizeVector(dx, dy);
	return {
		x: normalized.x * speed,
		y: normalized.y * speed
	};
}

// ============================================================================
// Store API Methods
// ============================================================================

/**
 * Deposit resources to the base
 * Called when a drone completes a delivery
 */
export function depositResource(type: ResourceType, amount: number): void {
	gameStore.update((state) => {
		const newState = { ...state };
		newState.resources = { ...state.resources };
		newState.resources[type] += amount;
		return newState;
	});
}

/**
 * Deduct resources from the base
 * Returns true if successful, false if insufficient resources
 */
export function deductResources(
	lumina: number = 0,
	nebula: number = 0,
	alloy: number = 0,
	aether: number = 0
): boolean {
	const state = get(gameStore);

	if (
		state.resources.lumina < lumina ||
		state.resources.nebula < nebula ||
		state.resources.alloy < alloy ||
		state.resources.aether < aether
	) {
		return false;
	}

	gameStore.update((state) => {
		const newState = { ...state };
		newState.resources = {
			lumina: state.resources.lumina - lumina,
			nebula: state.resources.nebula - nebula,
			alloy: state.resources.alloy - alloy,
			aether: state.resources.aether - aether
		};
		return newState;
	});

	return true;
}

/**
 * Overclock all drones - increases global drone speed
 * Cost: 50 Lumina
 * Effect: +0.5 to droneSpeed
 */
export function overclock(): boolean {
	const state = get(gameStore);

	if (state.resources.lumina < OVERCLOCK_COST) {
		return false;
	}

	gameStore.update((state) => {
		const newState = { ...state };
		newState.resources = {
			...state.resources,
			lumina: state.resources.lumina - OVERCLOCK_COST
		};
		newState.config = {
			...state.config,
			droneSpeed: state.config.droneSpeed + OVERCLOCK_SPEED_BOOST
		};
		return newState;
	});

	return true;
}

/**
 * Fabricate a new drone
 * Cost: 100 Lumina
 * Effect: Spawns a new drone at the base
 */
export function fabricateDrone(): boolean {
	const state = get(gameStore);

	if (state.resources.lumina < FABRICATE_COST) {
		return false;
	}

	const newDrone = spawnDrone();
	if (!newDrone) return false;

	gameStore.update((state) => {
		const newState = { ...state };
		newState.resources = {
			...state.resources,
			lumina: state.resources.lumina - FABRICATE_COST
		};
		newState.drones = [...state.drones, newDrone];
		return newState;
	});

	return true;
}

/**
 * Spawn a new drone at the base
 * Returns the new drone object
 */
export function spawnDrone(): Drone | null {
	const state = get(gameStore);
	const droneCount = state.drones.length;
	const newDroneId = `drone-${droneCount + 1}`;

	// Assign to a mine (cycle through available mines)
	const targetMine = state.mines[droneCount % state.mines.length];

	const newDrone: Drone = {
		id: newDroneId,
		x: 450, // Base X position (center)
		y: 1400, // Base Y position (bottom)
		state: 'idle',
		targetMineId: targetMine.id,
		payload: 0
	};

	return newDrone;
}

/**
 * Update a drone's state
 */
export function updateDrone(droneId: string, updates: Partial<Drone>): void {
	gameStore.update((state) => {
		const newState = { ...state };
		newState.drones = state.drones.map((drone) =>
			drone.id === droneId ? { ...drone, ...updates } : drone
		);
		return newState;
	});
}

/**
 * Get a mine by ID
 */
export function getMineById(mineId: string): Mine | undefined {
	const state = get(gameStore);
	return state.mines.find((mine) => mine.id === mineId);
}

/**
 * Update viewport pan position
 */
export function updateViewport(panX: number, panY: number): void {
	gameStore.update((state) => {
		const newState = { ...state };
		newState.viewport = { panX, panY };
		return newState;
	});
}

/**
 * Set menu open state
 */
export function setMenuOpen(isOpen: boolean): void {
	gameStore.update((state) => {
		const newState = { ...state };
		newState.ui = { ...state.ui, isMenuOpen: isOpen };
		return newState;
	});
}

/**
 * Reset the game store to initial state
 */
export function resetStore(): void {
	gameStore.set(initialState);
}

// ============================================================================
// Derived Stores
// ============================================================================

/**
 * Check if player can afford overclock
 */
export const canOverclock = derived(gameStore, ($store) => {
	return $store.resources.lumina >= OVERCLOCK_COST;
});

/**
 * Check if player can afford to fabricate a drone
 */
export const canFabricate = derived(gameStore, ($store) => {
	return $store.resources.lumina >= FABRICATE_COST;
});

// ============================================================================
// Exports
// ============================================================================

export default gameStore;

export { OVERCLOCK_COST, FABRICATE_COST, OVERCLOCK_SPEED_BOOST };
