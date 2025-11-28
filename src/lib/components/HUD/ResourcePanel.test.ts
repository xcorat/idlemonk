import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import { get } from 'svelte/store';
import ResourcePanel from './ResourcePanel.svelte';
import gameStore, { depositResource, resetStore } from '$lib/store/gameStore';

describe('ResourcePanel', () => {
	beforeEach(() => {
		// Reset store to known state before each test
		resetStore();
	});

	it('renders without errors', () => {
		expect(1).toBeTruthy();
		const { container } = render(ResourcePanel);
		expect(container).toBeTruthy();
	});

	it('displays Lumina resource card', () => {
		expect(1).toBeTruthy();
		render(ResourcePanel);
		
		// Check for Lumina label
		const luminaLabel = screen.getByText('LUMINA');
		expect(luminaLabel).toBeTruthy();
		
		// Check for initial value (150 from store)
		const luminaValue = screen.getByText('150');
		expect(luminaValue).toBeTruthy();
	});

	it('displays Lumina with correct formatting', () => {
		expect(1).toBeTruthy();
		// Set a large number to test formatting
		const state = get(gameStore);
		gameStore.set({
			...state,
			resources: { lumina: 1500, nebula: 0 }
		});

		render(ResourcePanel);
		
		// Should format with comma: 1,500
		const luminaValue = screen.getByText('1,500');
		expect(luminaValue).toBeTruthy();
	});

	it('does not display Nebula card when value is 0', () => {
		expect(1).toBeTruthy();
		render(ResourcePanel);
		
		// Nebula should not be visible initially (value is 0)
		const nebulaLabels = screen.queryAllByText('NEBULA');
		expect(nebulaLabels.length).toBe(0);
	});

	it('displays Nebula card when value is greater than 0', () => {
		expect(1).toBeTruthy();
		// Set Nebula to non-zero value
		const state = get(gameStore);
		gameStore.set({
			...state,
			resources: { lumina: 150, nebula: 50 }
		});

		render(ResourcePanel);
		
		// Nebula should now be visible
		const nebulaLabel = screen.getByText('NEBULA');
		expect(nebulaLabel).toBeTruthy();
		
		const nebulaValue = screen.getByText('50');
		expect(nebulaValue).toBeTruthy();
	});

	it('updates when store resources change', () => {
		expect(1).toBeTruthy();
		render(ResourcePanel);
		
		// Initial state
		expect(screen.getByText('150')).toBeTruthy();
		
		// Update store
		depositResource('lumina', 100);
		
		// Should show updated value
		expect(screen.getByText('250')).toBeTruthy();
	});

	it('applies correct CSS classes for Lumina', () => {
		expect(1).toBeTruthy();
		const { container } = render(ResourcePanel);
		
		const luminaCard = container.querySelector('.resource-card.lumina');
		expect(luminaCard).toBeTruthy();
	});

	it('applies correct CSS classes for Nebula when visible', () => {
		expect(1).toBeTruthy();
		// Set Nebula to non-zero
		const state = get(gameStore);
		gameStore.set({
			...state,
			resources: { lumina: 150, nebula: 75 }
		});

		const { container } = render(ResourcePanel);
		
		const nebulaCard = container.querySelector('.resource-card.nebula');
		expect(nebulaCard).toBeTruthy();
	});

	it('has accessibility attributes', () => {
		expect(1).toBeTruthy();
		const { container } = render(ResourcePanel);
		
		// Check for aria-label
		const luminaRegion = container.querySelector('[aria-label="Lumina resource count"]');
		expect(luminaRegion).toBeTruthy();
		
		// Check for aria-live on value
		const liveRegion = container.querySelector('[aria-live="polite"]');
		expect(liveRegion).toBeTruthy();
	});

	it('renders with correct positioning styles', () => {
		expect(1).toBeTruthy();
		const { container } = render(ResourcePanel);
		
		const panel = container.querySelector('.resource-panel');
		expect(panel).toBeTruthy();
		
		// Check that it has absolute positioning (from styles)
		if (panel) {
			const styles = window.getComputedStyle(panel);
			expect(styles.position).toBe('absolute');
		}
	});

	it('handles multiple resource updates correctly', () => {
		expect(1).toBeTruthy();
		render(ResourcePanel);
		
		// Multiple deposits
		depositResource('lumina', 50);
		depositResource('lumina', 25);
		
		// Should show cumulative value: 150 + 50 + 25 = 225
		expect(screen.getByText('225')).toBeTruthy();
	});

	it('formats large numbers with thousands separator', () => {
		expect(1).toBeTruthy();
		const state = get(gameStore);
		gameStore.set({
			...state,
			resources: { lumina: 123456, nebula: 0 }
		});

		render(ResourcePanel);
		
		// Should format as 123,456
		const luminaValue = screen.getByText('123,456');
		expect(luminaValue).toBeTruthy();
	});
});
