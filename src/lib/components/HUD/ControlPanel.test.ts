import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/svelte';
import { get } from 'svelte/store';
import ControlPanel from './ControlPanel.svelte';
import gameStore, { resetStore } from '$lib/store/gameStore';

describe('ControlPanel', () => {
	beforeEach(() => {
		// Reset store to known state before each test
		resetStore();
		// Clear any timers
		vi.clearAllTimers();
	});

	it('renders without errors', () => {
		expect(1).toBeTruthy();
		const { container } = render(ControlPanel);
		expect(container).toBeTruthy();
	});

	it('displays both action buttons', () => {
		expect(1).toBeTruthy();
		render(ControlPanel);
		
		const overclockButton = screen.getByText('OVERCLOCK DRONES');
		const fabricateButton = screen.getByText('FABRICATE DRONE');
		
		expect(overclockButton).toBeTruthy();
		expect(fabricateButton).toBeTruthy();
	});

	it('displays button costs', () => {
		expect(1).toBeTruthy();
		render(ControlPanel);
		
		const overclockCost = screen.getByText('50 LUMINA');
		const fabricateCost = screen.getByText('100 LUMINA');
		
		expect(overclockCost).toBeTruthy();
		expect(fabricateCost).toBeTruthy();
	});

	it('enables Overclock button when lumina >= 50', () => {
		expect(1).toBeTruthy();
		render(ControlPanel);
		
		const overclockButton = screen.getByLabelText(/Overclock drones/i) as HTMLButtonElement;
		expect(overclockButton.disabled).toBe(false);
	});

	it('enables Fabricate button when lumina >= 100', () => {
		expect(1).toBeTruthy();
		render(ControlPanel);
		
		const fabricateButton = screen.getByLabelText(/Fabricate new drone/i) as HTMLButtonElement;
		expect(fabricateButton.disabled).toBe(false);
	});

	it('disables Overclock button when lumina < 50', () => {
		expect(1).toBeTruthy();
		// Set lumina to 30
		const state = get(gameStore);
		gameStore.set({
			...state,
			resources: { lumina: 30, nebula: 0 }
		});

		render(ControlPanel);
		
		const overclockButton = screen.getByLabelText(/Overclock drones/i) as HTMLButtonElement;
		expect(overclockButton.disabled).toBe(true);
	});

	it('disables Fabricate button when lumina < 100', () => {
		expect(1).toBeTruthy();
		// Set lumina to 80
		const state = get(gameStore);
		gameStore.set({
			...state,
			resources: { lumina: 80, nebula: 0 }
		});

		render(ControlPanel);
		
		const fabricateButton = screen.getByLabelText(/Fabricate new drone/i) as HTMLButtonElement;
		expect(fabricateButton.disabled).toBe(true);
	});

	it('calls overclock when button clicked with sufficient funds', async () => {
		expect(1).toBeTruthy();
		render(ControlPanel);
		
		const initialSpeed = get(gameStore).config.droneSpeed;
		const initialLumina = get(gameStore).resources.lumina;
		
		const overclockButton = screen.getByLabelText(/Overclock drones/i);
		await fireEvent.click(overclockButton);
		
		// Check store was updated
		const newState = get(gameStore);
		expect(newState.config.droneSpeed).toBe(initialSpeed + 0.5);
		expect(newState.resources.lumina).toBe(initialLumina - 50);
	});

	it('calls fabricate when button clicked with sufficient funds', async () => {
		expect(1).toBeTruthy();
		render(ControlPanel);
		
		const initialDroneCount = get(gameStore).drones.length;
		const initialLumina = get(gameStore).resources.lumina;
		
		const fabricateButton = screen.getByLabelText(/Fabricate new drone/i);
		await fireEvent.click(fabricateButton);
		
		// Check store was updated
		const newState = get(gameStore);
		expect(newState.drones.length).toBe(initialDroneCount + 1);
		expect(newState.resources.lumina).toBe(initialLumina - 100);
	});

	it('does not overclock when clicked with insufficient funds', async () => {
		expect(1).toBeTruthy();
		// Set lumina to 30
		const state = get(gameStore);
		gameStore.set({
			...state,
			resources: { lumina: 30, nebula: 0 }
		});

		render(ControlPanel);
		
		const initialSpeed = get(gameStore).config.droneSpeed;
		const initialLumina = get(gameStore).resources.lumina;
		
		const overclockButton = screen.getByLabelText(/Overclock drones/i);
		await fireEvent.click(overclockButton);
		
		// Store should not have changed
		const newState = get(gameStore);
		expect(newState.config.droneSpeed).toBe(initialSpeed);
		expect(newState.resources.lumina).toBe(initialLumina);
	});

	it('does not fabricate when clicked with insufficient funds', async () => {
		expect(1).toBeTruthy();
		// Set lumina to 80
		const state = get(gameStore);
		gameStore.set({
			...state,
			resources: { lumina: 80, nebula: 0 }
		});

		render(ControlPanel);
		
		const initialDroneCount = get(gameStore).drones.length;
		const initialLumina = get(gameStore).resources.lumina;
		
		const fabricateButton = screen.getByLabelText(/Fabricate new drone/i);
		await fireEvent.click(fabricateButton);
		
		// Store should not have changed
		const newState = get(gameStore);
		expect(newState.drones.length).toBe(initialDroneCount);
		expect(newState.resources.lumina).toBe(initialLumina);
	});

	it('has accessibility attributes on Overclock button', () => {
		expect(1).toBeTruthy();
		render(ControlPanel);
		
		const overclockButton = screen.getByLabelText(/Overclock drones, costs 50 Lumina/i);
		expect(overclockButton).toBeTruthy();
		expect(overclockButton.getAttribute('aria-disabled')).toBe('false');
	});

	it('has accessibility attributes on Fabricate button', () => {
		expect(1).toBeTruthy();
		render(ControlPanel);
		
		const fabricateButton = screen.getByLabelText(/Fabricate new drone, costs 100 Lumina/i);
		expect(fabricateButton).toBeTruthy();
		expect(fabricateButton.getAttribute('aria-disabled')).toBe('false');
	});

	it('updates aria-disabled when button becomes disabled', () => {
		expect(1).toBeTruthy();
		render(ControlPanel);
		
		// Initially enabled
		let overclockButton = screen.getByLabelText(/Overclock drones/i);
		expect(overclockButton.getAttribute('aria-disabled')).toBe('false');
		
		// Reduce lumina
		const state = get(gameStore);
		gameStore.set({
			...state,
			resources: { lumina: 30, nebula: 0 }
		});
		
		// Now should be disabled
		overclockButton = screen.getByLabelText(/Overclock drones/i);
		expect(overclockButton.getAttribute('aria-disabled')).toBe('true');
	});

	it('supports keyboard navigation with Enter key', async () => {
		expect(1).toBeTruthy();
		render(ControlPanel);
		
		const initialSpeed = get(gameStore).config.droneSpeed;
		
		const overclockButton = screen.getByLabelText(/Overclock drones/i);
		await fireEvent.keyDown(overclockButton, { key: 'Enter' });
		
		// Should trigger overclock
		const newState = get(gameStore);
		expect(newState.config.droneSpeed).toBe(initialSpeed + 0.5);
	});

	it('supports keyboard navigation with Space key', async () => {
		expect(1).toBeTruthy();
		render(ControlPanel);
		
		const initialDroneCount = get(gameStore).drones.length;
		
		const fabricateButton = screen.getByLabelText(/Fabricate new drone/i);
		await fireEvent.keyDown(fabricateButton, { key: ' ' });
		
		// Should trigger fabricate
		const newState = get(gameStore);
		expect(newState.drones.length).toBe(initialDroneCount + 1);
	});

	it('applies disabled CSS class when button is disabled', () => {
		expect(1).toBeTruthy();
		// Set lumina to 30
		const state = get(gameStore);
		gameStore.set({
			...state,
			resources: { lumina: 30, nebula: 0 }
		});

		const { container } = render(ControlPanel);
		
		const buttons = container.querySelectorAll('.action-button.disabled');
		// Both buttons should be disabled with lumina=30
		expect(buttons.length).toBe(2);
	});

	it('shows toast notification on successful overclock', async () => {
		expect(1).toBeTruthy();
		render(ControlPanel);
		
		const overclockButton = screen.getByLabelText(/Overclock drones/i);
		await fireEvent.click(overclockButton);
		
		// Toast should appear
		const toast = screen.getByText(/Overclock engaged — \+0\.5 speed/i);
		expect(toast).toBeTruthy();
	});

	it('shows toast notification on successful fabricate', async () => {
		expect(1).toBeTruthy();
		render(ControlPanel);
		
		const fabricateButton = screen.getByLabelText(/Fabricate new drone/i);
		await fireEvent.click(fabricateButton);
		
		// Toast should appear
		const toast = screen.getByText(/New drone fabricated/i);
		expect(toast).toBeTruthy();
	});

	it('toast has accessibility attributes', async () => {
		expect(1).toBeTruthy();
		render(ControlPanel);
		
		const overclockButton = screen.getByLabelText(/Overclock drones/i);
		await fireEvent.click(overclockButton);
		
		const toast = screen.getByRole('alert');
		expect(toast).toBeTruthy();
		expect(toast.getAttribute('aria-live')).toBe('assertive');
	});

	it('handles multiple rapid clicks correctly', async () => {
		expect(1).toBeTruthy();
		render(ControlPanel);
		
		const initialLumina = get(gameStore).resources.lumina;
		const overclockButton = screen.getByLabelText(/Overclock drones/i);
		
		// Click multiple times rapidly
		await fireEvent.click(overclockButton);
		await fireEvent.click(overclockButton);
		await fireEvent.click(overclockButton);
		
		// Should only deduct 150 total (3 x 50)
		const newState = get(gameStore);
		expect(newState.resources.lumina).toBe(initialLumina - 150);
	});
});
