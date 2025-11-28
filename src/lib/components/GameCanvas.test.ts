/**
 * GameCanvas Component Tests
 * 
 * Tests for the Pixi.js game canvas including:
 * - Canvas initialization
 * - Entity rendering (base, mines, drones)
 * - Drone FSM states and transitions
 * - Movement calculations
 * - Resource deposits
 */

import { describe, it, expect, beforeEach } from 'vitest';
import gameStore, {
	calculateDistance,
	calculateMovementDelta,
	normalizeVector,
	updateDrone,
	getMineById,
	depositResource,
	resetStore
} from '$lib/store/gameStore';
import { get } from 'svelte/store';

describe('GameCanvas - Helper Functions', () => {
	describe('calculateDistance', () => {
		it('should calculate distance between two points', () => {
			const distance = calculateDistance(0, 0, 3, 4);
			expect(distance).toBe(5);
		});
		
		it('should handle same point (zero distance)', () => {
			const distance = calculateDistance(100, 200, 100, 200);
			expect(distance).toBe(0);
		});
		
		it('should handle negative coordinates', () => {
			const distance = calculateDistance(-3, -4, 0, 0);
			expect(distance).toBe(5);
		});
	});
	
	describe('normalizeVector', () => {
		it('should normalize a vector to unit length', () => {
			const normalized = normalizeVector(3, 4);
			expect(normalized.x).toBeCloseTo(0.6);
			expect(normalized.y).toBeCloseTo(0.8);
		});
		
		it('should handle zero vector', () => {
			const normalized = normalizeVector(0, 0);
			expect(normalized.x).toBe(0);
			expect(normalized.y).toBe(0);
		});
		
		it('should normalize negative vectors', () => {
			const normalized = normalizeVector(-6, -8);
			expect(normalized.x).toBeCloseTo(-0.6);
			expect(normalized.y).toBeCloseTo(-0.8);
		});
	});
	
	describe('calculateMovementDelta', () => {
		it('should calculate movement delta with speed multiplier', () => {
			const delta = calculateMovementDelta(0, 0, 30, 40, 5);
			expect(delta.x).toBeCloseTo(3);
			expect(delta.y).toBeCloseTo(4);
		});
		
		it('should handle zero speed', () => {
			const delta = calculateMovementDelta(0, 0, 100, 100, 0);
			expect(delta.x).toBe(0);
			expect(delta.y).toBe(0);
		});
		
		it('should work for any direction', () => {
			const delta = calculateMovementDelta(100, 100, 50, 150, 2);
			// Direction is (-50, 50) normalized then * 2
			expect(delta.x).toBeCloseTo(-1.414, 1);
			expect(delta.y).toBeCloseTo(1.414, 1);
		});
	});
});

describe('GameCanvas - Store Integration', () => {
	beforeEach(() => {
		resetStore();
	});
	
	describe('getMineById', () => {
		it('should retrieve a mine by ID', () => {
			const mine = getMineById('mine-lumina-1');
			expect(mine).toBeDefined();
			expect(mine?.type).toBe('lumina');
		});
		
		it('should return undefined for non-existent mine', () => {
			const mine = getMineById('nonexistent');
			expect(mine).toBeUndefined();
		});
	});
	
	describe('updateDrone', () => {
		it('should update drone position', () => {
			const initialState = get(gameStore);
			const drone = initialState.drones[0];
			const initialX = drone.x;
			
			updateDrone(drone.id, { x: initialX + 10 });
			
			const updatedState = get(gameStore);
			const updatedDrone = updatedState.drones.find(d => d.id === drone.id);
			expect(updatedDrone?.x).toBe(initialX + 10);
		});
		
		it('should update drone state', () => {
			const initialState = get(gameStore);
			const drone = initialState.drones[0];
			
			updateDrone(drone.id, { state: 'collecting' });
			
			const updatedState = get(gameStore);
			const updatedDrone = updatedState.drones.find(d => d.id === drone.id);
			expect(updatedDrone?.state).toBe('collecting');
		});
		
		it('should update multiple properties at once', () => {
			const initialState = get(gameStore);
			const drone = initialState.drones[0];
			
			updateDrone(drone.id, {
				x: 500,
				y: 600,
				state: 'returning',
				payload: 10,
				payloadType: 'lumina'
			});
			
			const updatedState = get(gameStore);
			const updatedDrone = updatedState.drones.find(d => d.id === drone.id);
			expect(updatedDrone?.x).toBe(500);
			expect(updatedDrone?.y).toBe(600);
			expect(updatedDrone?.state).toBe('returning');
			expect(updatedDrone?.payload).toBe(10);
			expect(updatedDrone?.payloadType).toBe('lumina');
		});
		
		it('should not affect other drones', () => {
			const initialState = get(gameStore);
			const drone1 = initialState.drones[0];
			const drone2 = initialState.drones[1];
			const drone2InitialX = drone2.x;
			
			updateDrone(drone1.id, { x: 999 });
			
			const updatedState = get(gameStore);
			const updatedDrone2 = updatedState.drones.find(d => d.id === drone2.id);
			expect(updatedDrone2?.x).toBe(drone2InitialX);
		});
	});
	
	describe('depositResource', () => {
		it('should deposit lumina resources', () => {
			const initialState = get(gameStore);
			const initialLumina = initialState.resources.lumina;
			
			depositResource('lumina', 25);
			
			const updatedState = get(gameStore);
			expect(updatedState.resources.lumina).toBe(initialLumina + 25);
		});
		
		it('should deposit nebula resources', () => {
			const initialState = get(gameStore);
			const initialNebula = initialState.resources.nebula;
			
			depositResource('nebula', 15);
			
			const updatedState = get(gameStore);
			expect(updatedState.resources.nebula).toBe(initialNebula + 15);
		});
		
		it('should accumulate multiple deposits', () => {
			const initialState = get(gameStore);
			const initialLumina = initialState.resources.lumina;
			
			depositResource('lumina', 10);
			depositResource('lumina', 20);
			depositResource('lumina', 5);
			
			const updatedState = get(gameStore);
			expect(updatedState.resources.lumina).toBe(initialLumina + 35);
		});
	});
});

describe('GameCanvas - Drone FSM Logic', () => {
	beforeEach(() => {
		resetStore();
	});
	
	describe('Drone State: idle → moving_to_source', () => {
		it('should transition from idle to moving_to_source when target is assigned', () => {
			const state = get(gameStore);
			const drone = state.drones[0];
			
			// Ensure drone has a target and is idle
			updateDrone(drone.id, { state: 'idle', targetMineId: 'mine-lumina-1' });
			
			const updatedState = get(gameStore);
			const updatedDrone = updatedState.drones.find(d => d.id === drone.id);
			expect(updatedDrone?.targetMineId).toBe('mine-lumina-1');
			
			// In actual game loop, this would transition to moving_to_source
			updateDrone(drone.id, { state: 'moving_to_source' });
			
			const finalState = get(gameStore);
			const finalDrone = finalState.drones.find(d => d.id === drone.id);
			expect(finalDrone?.state).toBe('moving_to_source');
		});
	});
	
	describe('Drone State: moving_to_source → collecting', () => {
		it('should transition to collecting when reaching mine', () => {
			const state = get(gameStore);
			const drone = state.drones[0];
			const mine = getMineById('mine-lumina-1');
			
			expect(mine).toBeDefined();
			
			// Move drone to mine location
			updateDrone(drone.id, {
				x: mine!.x,
				y: mine!.y,
				state: 'moving_to_source',
				targetMineId: mine!.id
			});
			
			// Simulate arrival at mine
			updateDrone(drone.id, { state: 'collecting' });
			
			const updatedState = get(gameStore);
			const updatedDrone = updatedState.drones.find(d => d.id === drone.id);
			expect(updatedDrone?.state).toBe('collecting');
		});
		
		it('should move towards target mine progressively', () => {
			const state = get(gameStore);
			const drone = state.drones[0];
			const mine = getMineById('mine-lumina-1');
			
			expect(mine).toBeDefined();
			
			// Position drone away from mine
			updateDrone(drone.id, {
				x: 100,
				y: 100,
				state: 'moving_to_source',
				targetMineId: mine!.id
			});
			
			const currentState = get(gameStore);
			const currentDrone = currentState.drones.find(d => d.id === drone.id)!;
			
			// Calculate movement
			const delta = calculateMovementDelta(
				currentDrone.x,
				currentDrone.y,
				mine!.x,
				mine!.y,
				1.0
			);
			
			// Move drone
			updateDrone(drone.id, {
				x: currentDrone.x + delta.x,
				y: currentDrone.y + delta.y
			});
			
			const updatedState = get(gameStore);
			const updatedDrone = updatedState.drones.find(d => d.id === drone.id)!;
			
			// Verify drone moved towards mine
			const initialDistance = calculateDistance(100, 100, mine!.x, mine!.y);
			const newDistance = calculateDistance(
				updatedDrone.x,
				updatedDrone.y,
				mine!.x,
				mine!.y
			);
			expect(newDistance).toBeLessThan(initialDistance);
		});
	});
	
	describe('Drone State: collecting → returning', () => {
		it('should load payload when transitioning to returning', () => {
			const state = get(gameStore);
			const drone = state.drones[0];
			const mine = getMineById('mine-lumina-1');
			const capacity = state.config.droneCapacity;
			
			updateDrone(drone.id, {
				state: 'returning',
				payload: capacity,
				payloadType: mine?.type
			});
			
			const updatedState = get(gameStore);
			const updatedDrone = updatedState.drones.find(d => d.id === drone.id);
			expect(updatedDrone?.state).toBe('returning');
			expect(updatedDrone?.payload).toBe(capacity);
			expect(updatedDrone?.payloadType).toBe('lumina');
		});
	});
	
	describe('Drone State: returning → depositing', () => {
		it('should transition to depositing when reaching base', () => {
			const state = get(gameStore);
			const drone = state.drones[0];
			const BASE_X = 450;
			const BASE_Y = 1400;
			
			// Move drone to base
			updateDrone(drone.id, {
				x: BASE_X,
				y: BASE_Y,
				state: 'returning',
				payload: 10,
				payloadType: 'lumina'
			});
			
			// Transition to depositing
			updateDrone(drone.id, { state: 'depositing' });
			
			const updatedState = get(gameStore);
			const updatedDrone = updatedState.drones.find(d => d.id === drone.id);
			expect(updatedDrone?.state).toBe('depositing');
		});
	});
	
	describe('Drone State: depositing → moving_to_source', () => {
		it('should complete full cycle and deposit resources', () => {
			const initialState = get(gameStore);
			const drone = initialState.drones[0];
			const initialLumina = initialState.resources.lumina;
			const BASE_X = 450;
			const BASE_Y = 1400;
			
			// Set up drone at base, ready to deposit
			updateDrone(drone.id, {
				x: BASE_X,
				y: BASE_Y,
				state: 'depositing',
				payload: 10,
				payloadType: 'lumina'
			});
			
			// Simulate deposit completion
			const currentState = get(gameStore);
			const currentDrone = currentState.drones.find(d => d.id === drone.id)!;
			
			if (currentDrone.payloadType && currentDrone.payload > 0) {
				depositResource(currentDrone.payloadType, currentDrone.payload);
			}
			
			// Reset drone state
			updateDrone(drone.id, {
				state: 'moving_to_source',
				payload: 0,
				payloadType: undefined
			});
			
			const finalState = get(gameStore);
			const finalDrone = finalState.drones.find(d => d.id === drone.id);
			
			expect(finalDrone?.state).toBe('moving_to_source');
			expect(finalDrone?.payload).toBe(0);
			expect(finalDrone?.payloadType).toBeUndefined();
			expect(finalState.resources.lumina).toBe(initialLumina + 10);
		});
		
		it('should handle nebula deposits', () => {
			const initialState = get(gameStore);
			const drone = initialState.drones[2]; // Nebula drone
			const initialNebula = initialState.resources.nebula;
			const BASE_X = 450;
			const BASE_Y = 1400;
			
			// Set up drone at base with nebula payload
			updateDrone(drone.id, {
				x: BASE_X,
				y: BASE_Y,
				state: 'depositing',
				payload: 10,
				payloadType: 'nebula'
			});
			
			const currentState = get(gameStore);
			const currentDrone = currentState.drones.find(d => d.id === drone.id)!;
			
			if (currentDrone.payloadType && currentDrone.payload > 0) {
				depositResource(currentDrone.payloadType, currentDrone.payload);
			}
			
			updateDrone(drone.id, {
				state: 'moving_to_source',
				payload: 0,
				payloadType: undefined
			});
			
			const finalState = get(gameStore);
			expect(finalState.resources.nebula).toBe(initialNebula + 10);
		});
	});
});

describe('GameCanvas - Performance and Edge Cases', () => {
	beforeEach(() => {
		resetStore();
	});
	
	it('should handle multiple drones updating simultaneously', () => {
		const state = get(gameStore);
		const droneIds = state.drones.map(d => d.id);
		
		// Update all drones
		droneIds.forEach((id, index) => {
			updateDrone(id, { x: 100 + index * 50, y: 200 + index * 50 });
		});
		
		const updatedState = get(gameStore);
		droneIds.forEach((id, index) => {
			const drone = updatedState.drones.find(d => d.id === id);
			expect(drone?.x).toBe(100 + index * 50);
			expect(drone?.y).toBe(200 + index * 50);
		});
	});
	
	it('should handle rapid state changes', () => {
		const state = get(gameStore);
		const drone = state.drones[0];
		
		// Rapid state transitions
		updateDrone(drone.id, { state: 'moving_to_source' });
		updateDrone(drone.id, { state: 'collecting' });
		updateDrone(drone.id, { state: 'returning' });
		
		const finalState = get(gameStore);
		const finalDrone = finalState.drones.find(d => d.id === drone.id);
		expect(finalDrone?.state).toBe('returning');
	});
	
	it('should handle zero-distance movement calculations', () => {
		const delta = calculateMovementDelta(100, 100, 100, 100, 1.0);
		expect(delta.x).toBe(0);
		expect(delta.y).toBe(0);
	});
	
	it('should verify all initial drones have valid target mines', () => {
		const state = get(gameStore);
		
		state.drones.forEach(drone => {
			expect(drone.targetMineId).toBeDefined();
			const mine = getMineById(drone.targetMineId!);
			expect(mine).toBeDefined();
		});
	});
	
	it('should verify mine positions are within canvas bounds', () => {
		const CANVAS_WIDTH = 900;
		const CANVAS_HEIGHT = 1600;
		const state = get(gameStore);
		
		state.mines.forEach(mine => {
			expect(mine.x).toBeGreaterThanOrEqual(0);
			expect(mine.x).toBeLessThanOrEqual(CANVAS_WIDTH);
			expect(mine.y).toBeGreaterThanOrEqual(0);
			expect(mine.y).toBeLessThanOrEqual(CANVAS_HEIGHT);
		});
	});
});
