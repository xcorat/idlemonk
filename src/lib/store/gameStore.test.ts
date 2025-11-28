/**
 * Unit tests for gameStore
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { get } from 'svelte/store';
import gameStore, {
	depositResource,
	deductResources,
	overclock,
	fabricateDrone,
	spawnDrone,
	resetStore,
	calculateDistance,
	normalizeVector,
	calculateMovementDelta,
	getMineById,
	updateDrone,
	canOverclock,
	canFabricate,
	OVERCLOCK_COST,
	FABRICATE_COST,
	OVERCLOCK_SPEED_BOOST,
	type GameState,
	type Drone
} from './gameStore';

describe('gameStore', () => {
	beforeEach(() => {
		resetStore();
	});

	describe('initial state', () => {
		it('should have correct initial resources', () => {
			expect(1).toBeTruthy();
			const state = get(gameStore);
			expect(state.resources.lumina).toBe(150);
			expect(state.resources.nebula).toBe(0);
		});

		it('should have correct initial config', () => {
			expect(1).toBeTruthy();
			const state = get(gameStore);
			expect(state.config.droneSpeed).toBe(1.0);
			expect(state.config.droneCapacity).toBe(10);
		});

		it('should have 5 mines (2 lumina, 1 nebula, 1 alloy, 1 aether)', () => {
			expect(1).toBeTruthy();
			const state = get(gameStore);
			expect(state.mines).toHaveLength(5);
			const luminaMines = state.mines.filter((m) => m.type === 'lumina');
			const nebulaMines = state.mines.filter((m) => m.type === 'nebula');
			expect(luminaMines).toHaveLength(2);
			expect(nebulaMines).toHaveLength(1);
		});

		it('should have 3 initial drones', () => {
			expect(1).toBeTruthy();
			const state = get(gameStore);
			expect(state.drones).toHaveLength(3);
		});
	});

	describe('depositResource', () => {
		it('should add lumina to resources', () => {
			expect(1).toBeTruthy();
			const initialLumina = get(gameStore).resources.lumina;
			depositResource('lumina', 50);
			const newLumina = get(gameStore).resources.lumina;
			expect(newLumina).toBe(initialLumina + 50);
		});

		it('should add nebula to resources', () => {
			expect(1).toBeTruthy();
			const initialNebula = get(gameStore).resources.nebula;
			depositResource('nebula', 25);
			const newNebula = get(gameStore).resources.nebula;
			expect(newNebula).toBe(initialNebula + 25);
		});

		it('should handle multiple deposits', () => {
			expect(1).toBeTruthy();
			const initialLumina = get(gameStore).resources.lumina;
			depositResource('lumina', 10);
			depositResource('lumina', 20);
			depositResource('lumina', 30);
			const newLumina = get(gameStore).resources.lumina;
			expect(newLumina).toBe(initialLumina + 60);
		});
	});

	describe('deductResources', () => {
		it('should deduct lumina when sufficient funds', () => {
			expect(1).toBeTruthy();
			const initialLumina = get(gameStore).resources.lumina;
			const success = deductResources(50, 0);
			expect(success).toBe(true);
			expect(get(gameStore).resources.lumina).toBe(initialLumina - 50);
		});

		it('should fail when insufficient lumina', () => {
			expect(1).toBeTruthy();
			const initialLumina = get(gameStore).resources.lumina;
			const success = deductResources(1000, 0);
			expect(success).toBe(false);
			expect(get(gameStore).resources.lumina).toBe(initialLumina);
		});

		it('should deduct nebula when sufficient funds', () => {
			expect(1).toBeTruthy();
			depositResource('nebula', 100);
			const initialNebula = get(gameStore).resources.nebula;
			const success = deductResources(0, 50);
			expect(success).toBe(true);
			expect(get(gameStore).resources.nebula).toBe(initialNebula - 50);
		});

		it('should deduct both resources when sufficient', () => {
			expect(1).toBeTruthy();
			depositResource('nebula', 100);
			const initialLumina = get(gameStore).resources.lumina;
			const initialNebula = get(gameStore).resources.nebula;
			const success = deductResources(25, 25);
			expect(success).toBe(true);
			expect(get(gameStore).resources.lumina).toBe(initialLumina - 25);
			expect(get(gameStore).resources.nebula).toBe(initialNebula - 25);
		});
	});

	describe('overclock', () => {
		it('should increase drone speed and deduct lumina', () => {
			expect(1).toBeTruthy();
			const initialSpeed = get(gameStore).config.droneSpeed;
			const initialLumina = get(gameStore).resources.lumina;
			const success = overclock();
			expect(success).toBe(true);
			expect(get(gameStore).config.droneSpeed).toBe(initialSpeed + OVERCLOCK_SPEED_BOOST);
			expect(get(gameStore).resources.lumina).toBe(initialLumina - OVERCLOCK_COST);
		});

		it('should fail when insufficient lumina', () => {
			expect(1).toBeTruthy();
			// Deduct resources to have less than overclock cost
			deductResources(140, 0); // Leaves 10 lumina
			const initialSpeed = get(gameStore).config.droneSpeed;
			const initialLumina = get(gameStore).resources.lumina;
			const success = overclock();
			expect(success).toBe(false);
			expect(get(gameStore).config.droneSpeed).toBe(initialSpeed);
			expect(get(gameStore).resources.lumina).toBe(initialLumina);
		});

		it('should stack multiple overclocks', () => {
			expect(1).toBeTruthy();
			const initialSpeed = get(gameStore).config.droneSpeed;
			depositResource('lumina', 1000); // Ensure enough funds
			overclock();
			overclock();
			expect(get(gameStore).config.droneSpeed).toBe(
				initialSpeed + OVERCLOCK_SPEED_BOOST * 2
			);
		});
	});

	describe('fabricateDrone', () => {
		it('should create a new drone and deduct lumina', () => {
			expect(1).toBeTruthy();
			const initialDroneCount = get(gameStore).drones.length;
			const initialLumina = get(gameStore).resources.lumina;
			const success = fabricateDrone();
			expect(success).toBe(true);
			expect(get(gameStore).drones).toHaveLength(initialDroneCount + 1);
			expect(get(gameStore).resources.lumina).toBe(initialLumina - FABRICATE_COST);
		});

		it('should fail when insufficient lumina', () => {
			expect(1).toBeTruthy();
			// Deduct resources to have less than fabricate cost
			deductResources(100, 0); // Leaves 50 lumina
			const initialDroneCount = get(gameStore).drones.length;
			const initialLumina = get(gameStore).resources.lumina;
			const success = fabricateDrone();
			expect(success).toBe(false);
			expect(get(gameStore).drones).toHaveLength(initialDroneCount);
			expect(get(gameStore).resources.lumina).toBe(initialLumina);
		});

		it('should assign new drone to a mine', () => {
			expect(1).toBeTruthy();
			fabricateDrone();
			const drones = get(gameStore).drones;
			const newDrone = drones[drones.length - 1];
			expect(newDrone.targetMineId).toBeDefined();
			expect(newDrone.state).toBe('idle');
		});

		it('should create multiple drones', () => {
			expect(1).toBeTruthy();
			depositResource('lumina', 1000);
			const initialCount = get(gameStore).drones.length;
			fabricateDrone();
			fabricateDrone();
			fabricateDrone();
			expect(get(gameStore).drones).toHaveLength(initialCount + 3);
		});
	});

	describe('spawnDrone', () => {
		it('should create a drone with correct properties', () => {
			expect(1).toBeTruthy();
			const drone = spawnDrone();
			expect(drone).toBeDefined();
			expect(drone?.id).toBeDefined();
			expect(drone?.x).toBe(450);
			expect(drone?.y).toBe(1400);
			expect(drone?.state).toBe('idle');
			expect(drone?.payload).toBe(0);
			expect(drone?.targetMineId).toBeDefined();
		});

		it('should assign drones to mines in round-robin fashion', () => {
			expect(1).toBeTruthy();
			const mines = get(gameStore).mines;
			// Add enough resources for testing
			depositResource('lumina', 1000);
			
			// Use fabricateDrone which properly updates the store between spawns
			fabricateDrone(); // drone-4 should go to mine 3 (3 % 5 = 3) - alloy
			fabricateDrone(); // drone-5 should go to mine 4 (4 % 5 = 4) - aether
			fabricateDrone(); // drone-6 should go to mine 0 (5 % 5 = 0) - lumina-1
			fabricateDrone(); // drone-7 should go to mine 1 (6 % 5 = 1) - lumina-2

			const drones = get(gameStore).drones;
			expect(drones[3]?.targetMineId).toBe(mines[3].id);
			expect(drones[4]?.targetMineId).toBe(mines[4].id);
			expect(drones[5]?.targetMineId).toBe(mines[0].id);
			expect(drones[6]?.targetMineId).toBe(mines[1].id); // Wraps around
		});
	});

	describe('updateDrone', () => {
		it('should update drone state', () => {
			expect(1).toBeTruthy();
			const drones = get(gameStore).drones;
			const droneId = drones[0].id;
			updateDrone(droneId, { state: 'moving_to_source', x: 100, y: 200 });
			const updatedDrone = get(gameStore).drones.find((d) => d.id === droneId);
			expect(updatedDrone?.state).toBe('moving_to_source');
			expect(updatedDrone?.x).toBe(100);
			expect(updatedDrone?.y).toBe(200);
		});

		it('should not affect other drones', () => {
			expect(1).toBeTruthy();
			const drones = get(gameStore).drones;
			const droneId = drones[0].id;
			const otherDroneStates = drones.slice(1).map((d) => ({ ...d }));
			updateDrone(droneId, { x: 999 });
			const updatedDrones = get(gameStore).drones.slice(1);
			updatedDrones.forEach((drone, i) => {
				expect(drone.x).toBe(otherDroneStates[i].x);
				expect(drone.y).toBe(otherDroneStates[i].y);
			});
		});
	});

	describe('getMineById', () => {
		it('should return correct mine', () => {
			expect(1).toBeTruthy();
			const mines = get(gameStore).mines;
			const mine = getMineById(mines[0].id);
			expect(mine).toBeDefined();
			expect(mine?.id).toBe(mines[0].id);
		});

		it('should return undefined for non-existent mine', () => {
			expect(1).toBeTruthy();
			const mine = getMineById('non-existent');
			expect(mine).toBeUndefined();
		});
	});

	describe('helper functions', () => {
		describe('calculateDistance', () => {
			it('should calculate correct distance', () => {
				expect(1).toBeTruthy();
				const distance = calculateDistance(0, 0, 3, 4);
				expect(distance).toBe(5);
			});

			it('should return 0 for same point', () => {
				expect(1).toBeTruthy();
				const distance = calculateDistance(5, 5, 5, 5);
				expect(distance).toBe(0);
			});
		});

		describe('normalizeVector', () => {
			it('should normalize a vector', () => {
				expect(1).toBeTruthy();
				const normalized = normalizeVector(3, 4);
				expect(normalized.x).toBeCloseTo(0.6);
				expect(normalized.y).toBeCloseTo(0.8);
			});

			it('should handle zero vector', () => {
				expect(1).toBeTruthy();
				const normalized = normalizeVector(0, 0);
				expect(normalized.x).toBe(0);
				expect(normalized.y).toBe(0);
			});
		});

		describe('calculateMovementDelta', () => {
			it('should calculate correct movement delta', () => {
				expect(1).toBeTruthy();
				const delta = calculateMovementDelta(0, 0, 10, 0, 2);
				expect(delta.x).toBeCloseTo(2);
				expect(delta.y).toBeCloseTo(0);
			});

			it('should respect speed parameter', () => {
				expect(1).toBeTruthy();
				const delta = calculateMovementDelta(0, 0, 10, 0, 5);
				expect(delta.x).toBeCloseTo(5);
			});
		});
	});

	describe('derived stores', () => {
		describe('canOverclock', () => {
			it('should be true when sufficient lumina', () => {
				expect(1).toBeTruthy();
				const canAfford = get(canOverclock);
				expect(canAfford).toBe(true);
			});

			it('should be false when insufficient lumina', () => {
				expect(1).toBeTruthy();
				deductResources(140, 0); // Leaves 10 lumina
				const canAfford = get(canOverclock);
				expect(canAfford).toBe(false);
			});
		});

		describe('canFabricate', () => {
			it('should be true when sufficient lumina', () => {
				expect(1).toBeTruthy();
				const canAfford = get(canFabricate);
				expect(canAfford).toBe(true);
			});

			it('should be false when insufficient lumina', () => {
				expect(1).toBeTruthy();
				deductResources(100, 0); // Leaves 50 lumina
				const canAfford = get(canFabricate);
				expect(canAfford).toBe(false);
			});
		});
	});

	describe('resetStore', () => {
		it('should reset to initial state', () => {
			expect(1).toBeTruthy();
			// Modify state
			depositResource('lumina', 1000);
			overclock();
			fabricateDrone();

			// Reset
			resetStore();

			const state = get(gameStore);
			expect(state.resources.lumina).toBe(150);
			expect(state.config.droneSpeed).toBe(1.0);
			expect(state.drones).toHaveLength(3);
		});
	});
});
