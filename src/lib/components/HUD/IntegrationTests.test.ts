/**
 * Integration Tests - Action Flows
 * 
 * Tests end-to-end flows for Overclock, Fabricate, and Deposit actions
 */

import { describe, it, expect, beforeEach } from 'vitest';
import gameStore, {
	overclock,
	fabricateDrone,
	depositResource,
	resetStore,
	updateDrone,
	OVERCLOCK_COST,
	FABRICATE_COST,
	OVERCLOCK_SPEED_BOOST
} from '$lib/store/gameStore';
import { get } from 'svelte/store';

describe('Integration Tests - Action Flows', () => {
	beforeEach(() => {
		resetStore();
	});
	
	describe('Overclock Action Flow', () => {
		it('should complete full overclock flow: deduct cost + increase speed', () => {
			const initialState = get(gameStore);
			const initialSpeed = initialState.config.droneSpeed;
			const initialLumina = initialState.resources.lumina;
			
			// Execute overclock
			const success = overclock();
			
			// Verify success
			expect(success).toBe(true);
			
			// Verify state changes
			const updatedState = get(gameStore);
			expect(updatedState.config.droneSpeed).toBe(initialSpeed + OVERCLOCK_SPEED_BOOST);
			expect(updatedState.resources.lumina).toBe(initialLumina - OVERCLOCK_COST);
		});
		
		it('should fail overclock when insufficient lumina', () => {
			// Drain lumina
			const state = get(gameStore);
			gameStore.set({
				...state,
				resources: { ...state.resources, lumina: 10 }
			});
			
			const initialSpeed = get(gameStore).config.droneSpeed;
			
			// Attempt overclock
			const success = overclock();
			
			// Verify failure
			expect(success).toBe(false);
			
			// Verify no changes
			const updatedState = get(gameStore);
			expect(updatedState.config.droneSpeed).toBe(initialSpeed);
			expect(updatedState.resources.lumina).toBe(10);
		});
		
		it('should allow multiple overclocks to stack speed', () => {
			const initialSpeed = get(gameStore).config.droneSpeed;
			
			// Overclock 3 times
			overclock();
			overclock();
			overclock();
			
			const finalState = get(gameStore);
			expect(finalState.config.droneSpeed).toBe(initialSpeed + (OVERCLOCK_SPEED_BOOST * 3));
			expect(finalState.resources.lumina).toBe(150 - (OVERCLOCK_COST * 3));
		});
	});
	
	describe('Fabricate Action Flow', () => {
		it('should complete full fabricate flow: deduct cost + spawn drone', () => {
			const initialState = get(gameStore);
			const initialDroneCount = initialState.drones.length;
			const initialLumina = initialState.resources.lumina;
			
			// Execute fabricate
			const success = fabricateDrone();
			
			// Verify success
			expect(success).toBe(true);
			
			// Verify state changes
			const updatedState = get(gameStore);
			expect(updatedState.drones.length).toBe(initialDroneCount + 1);
			expect(updatedState.resources.lumina).toBe(initialLumina - FABRICATE_COST);
			
			// Verify new drone properties
			const newDrone = updatedState.drones[updatedState.drones.length - 1];
			expect(newDrone.id).toMatch(/^drone-\d+$/);
			expect(newDrone.x).toBe(450);
			expect(newDrone.y).toBe(1400);
			expect(newDrone.state).toBe('idle');
			expect(newDrone.payload).toBe(0);
			expect(newDrone.targetMineId).toBeDefined();
		});
		
		it('should fail fabricate when insufficient lumina', () => {
			// Drain lumina
			const state = get(gameStore);
			gameStore.set({
				...state,
				resources: { ...state.resources, lumina: 50 }
			});
			
			const initialDroneCount = get(gameStore).drones.length;
			
			// Attempt fabricate
			const success = fabricateDrone();
			
			// Verify failure
			expect(success).toBe(false);
			
			// Verify no changes
			const updatedState = get(gameStore);
			expect(updatedState.drones.length).toBe(initialDroneCount);
			expect(updatedState.resources.lumina).toBe(50);
		});
		
		it('should assign new drone to available mine in cycle', () => {
			const state = get(gameStore);
			const mineCount = state.mines.length;
			const initialDroneCount = state.drones.length;
			
			// Fabricate new drone
			fabricateDrone();
			
			const newDrone = get(gameStore).drones[initialDroneCount];
			const expectedMineIndex = initialDroneCount % mineCount;
			const expectedMineId = state.mines[expectedMineIndex].id;
			
			expect(newDrone.targetMineId).toBe(expectedMineId);
		});
		
	it('should handle multiple fabrications correctly', () => {
		// Set enough Lumina for 2 fabrications (200 needed)
		const state = get(gameStore);
		gameStore.set({
			...state,
			resources: { ...state.resources, lumina: 250 }
		});
		
		const initialCount = get(gameStore).drones.length;
		const initialLumina = get(gameStore).resources.lumina;
		
		// Fabricate 2 drones
		const success1 = fabricateDrone();
		const success2 = fabricateDrone();
		
		expect(success1).toBe(true);
		expect(success2).toBe(true);
		
		const finalState = get(gameStore);
		expect(finalState.drones.length).toBe(initialCount + 2);
		expect(finalState.resources.lumina).toBe(initialLumina - (FABRICATE_COST * 2));
	});
	});
	
	describe('Deposit Action Flow', () => {
		it('should complete full deposit flow: drone to base → deposit → resources update', () => {
			const state = get(gameStore);
			const drone = state.drones[0];
			const initialLumina = state.resources.lumina;
			const depositAmount = 10;
			
			// Simulate drone carrying payload and reaching base
			updateDrone(drone.id, {
				x: 450,
				y: 1400,
				state: 'depositing',
				payload: depositAmount,
				payloadType: 'lumina'
			});
			
			// Execute deposit
			depositResource('lumina', depositAmount);
			
			// Verify resources updated
			const updatedState = get(gameStore);
			expect(updatedState.resources.lumina).toBe(initialLumina + depositAmount);
			
			// Clear payload
			updateDrone(drone.id, {
				state: 'moving_to_source',
				payload: 0,
				payloadType: undefined
			});
			
			// Verify drone reset
			const finalState = get(gameStore);
			const finalDrone = finalState.drones.find(d => d.id === drone.id);
			expect(finalDrone?.payload).toBe(0);
			expect(finalDrone?.payloadType).toBeUndefined();
		});
		
		it('should handle nebula deposits correctly', () => {
			const initialNebula = get(gameStore).resources.nebula;
			const depositAmount = 15;
			
			// Execute nebula deposit
			depositResource('nebula', depositAmount);
			
			// Verify nebula updated
			const updatedState = get(gameStore);
			expect(updatedState.resources.nebula).toBe(initialNebula + depositAmount);
		});
		
		it('should accumulate multiple deposits', () => {
			const initialLumina = get(gameStore).resources.lumina;
			
			// Multiple deposits
			depositResource('lumina', 10);
			depositResource('lumina', 20);
			depositResource('lumina', 5);
			
			const finalState = get(gameStore);
			expect(finalState.resources.lumina).toBe(initialLumina + 35);
		});
	});
	
	describe('Combined Action Flows', () => {
		it('should handle overclock → fabricate → deposit sequence', () => {
			const initialState = get(gameStore);
			const initialSpeed = initialState.config.droneSpeed;
			const initialDroneCount = initialState.drones.length;
			const initialLumina = initialState.resources.lumina;
			
			// 1. Overclock
			overclock();
			
			// 2. Deposit to gain resources
			depositResource('lumina', 100);
			
			// 3. Fabricate
			fabricateDrone();
			
			// Verify final state
			const finalState = get(gameStore);
			expect(finalState.config.droneSpeed).toBe(initialSpeed + OVERCLOCK_SPEED_BOOST);
			expect(finalState.drones.length).toBe(initialDroneCount + 1);
			expect(finalState.resources.lumina).toBe(
				initialLumina - OVERCLOCK_COST + 100 - FABRICATE_COST
			);
		});
		
		it('should maintain correct state after multiple actions', () => {
			// Perform complex sequence
			overclock(); // -50 lumina, +0.5 speed
			depositResource('lumina', 50); // +50 lumina
			fabricateDrone(); // -100 lumina, +1 drone
			depositResource('nebula', 25); // +25 nebula
			overclock(); // -50 lumina, +0.5 speed
			
			const finalState = get(gameStore);
			
			// Verify cumulative effects
			expect(finalState.config.droneSpeed).toBe(1.0 + (OVERCLOCK_SPEED_BOOST * 2));
			expect(finalState.drones.length).toBe(4); // 3 initial + 1 fabricated
			expect(finalState.resources.lumina).toBe(150 - 50 + 50 - 100 - 50); // 0
			expect(finalState.resources.nebula).toBe(25);
		});
	});
	
	describe('Edge Cases', () => {
		it('should handle rapid successive actions without race conditions', () => {
			const initialLumina = get(gameStore).resources.lumina;
			
			// Rapid overclocks
			const results = [
				overclock(),
				overclock(),
				overclock()
			];
			
			// All should succeed
			expect(results.every(r => r === true)).toBe(true);
			
			// Verify correct deduction
			const finalState = get(gameStore);
			expect(finalState.resources.lumina).toBe(initialLumina - (OVERCLOCK_COST * 3));
		});
		
		it('should handle action when exactly at cost threshold', () => {
			// Set lumina to exactly OVERCLOCK_COST
			const state = get(gameStore);
			gameStore.set({
				...state,
				resources: { ...state.resources, lumina: OVERCLOCK_COST }
			});
			
			// Should succeed
			const success = overclock();
			expect(success).toBe(true);
			
			// Should be at 0
			const finalState = get(gameStore);
			expect(finalState.resources.lumina).toBe(0);
		});
		
		it('should handle action when one lumina short of cost', () => {
			// Set lumina to one short
			const state = get(gameStore);
			gameStore.set({
				...state,
				resources: { ...state.resources, lumina: FABRICATE_COST - 1 }
			});
			
			// Should fail
			const success = fabricateDrone();
			expect(success).toBe(false);
			
			// Resources unchanged
			const finalState = get(gameStore);
			expect(finalState.resources.lumina).toBe(FABRICATE_COST - 1);
		});
	});
});
