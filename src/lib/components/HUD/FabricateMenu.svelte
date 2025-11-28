<script lang="ts">
	/**
	 * FabricateMenu - Drone fabrication interface
	 */
	
	import DummyMenu from './DummyMenu.svelte';
	import { fabricateDrone } from '$lib/store/gameStore';
	import gameStore from '$lib/store/gameStore';
	
	interface Props {
		visible: boolean;
		onClose: () => void;
		onSuccess?: () => void;
		onError?: (message: string) => void;
	}
	
	let { visible = $bindable(false), onClose, onSuccess, onError }: Props = $props();
	
	interface DroneOption {
		id: string;
		name: string;
		description: string;
		cost: number;
		speed: number;
		capacity: number;
		color: string;
	}
	
	const droneOptions: DroneOption[] = [
		{
			id: 'scout',
			name: 'Scout Drone',
			description: 'Fast and efficient basic drone',
			cost: 100,
			speed: 1.0,
			capacity: 10,
			color: '#45a29e'
		},
		{
			id: 'hauler',
			name: 'Hauler Drone',
			description: 'Slower but carries more cargo',
			cost: 150,
			speed: 0.8,
			capacity: 20,
			color: '#7fff00'
		}
	];
	
	let selectedDrone = $state<string>('scout');
	let quantity = $state(1);
	
	// Subscribe to store reactively
	let storeState = $derived($gameStore);
	const selectedOption = $derived(droneOptions.find(d => d.id === selectedDrone));
	const totalCost = $derived(selectedOption ? selectedOption.cost * quantity : 0);
	const affordable = $derived(storeState.resources.lumina >= totalCost);
	
	function handleQuantityChange(delta: number) {
		quantity = Math.max(1, Math.min(5, quantity + delta));
	}
	
	function handleFabricate() {
		const option = droneOptions.find(d => d.id === selectedDrone);
		if (!option) return;
		
		const totalCost = option.cost * quantity;
		
		if (storeState.resources.lumina < totalCost) {
			onError?.(`Insufficient Lumina. Need ${totalCost}, have ${storeState.resources.lumina}`);
			return;
		}
		
		// Fabricate drones
		let successCount = 0;
		for (let i = 0; i < quantity; i++) {
			if (fabricateDrone()) {
				successCount++;
			}
		}
		
		if (successCount > 0) {
			onSuccess?.();
			onClose();
		} else {
			onError?.('Fabrication failed');
		}
	}
</script>

<DummyMenu {visible} {onClose} title="Fabricate Drone" size="md">
	<div class="drone-options">
		{#each droneOptions as option (option.id)}
			<button
				class="drone-card"
				class:selected={selectedDrone === option.id}
				onclick={() => selectedDrone = option.id}
				style="border-left: 3px solid {option.color}"
			>
				<div class="drone-header">
					<h3>{option.name}</h3>
					<span class="cost" style="background: {option.color}">
						{option.cost} LUMINA
					</span>
				</div>
				<p class="description">{option.description}</p>
				<div class="stats">
					<div class="stat">
						<span class="label">Speed:</span>
						<span class="value">{option.speed}x</span>
					</div>
					<div class="stat">
						<span class="label">Capacity:</span>
						<span class="value">{option.capacity} units</span>
					</div>
				</div>
			</button>
		{/each}
	</div>
	
	<div class="quantity-selector">
		<span class="quantity-label">Quantity:</span>
		<div class="quantity-controls">
			<button class="qty-btn" onclick={() => handleQuantityChange(-1)} disabled={quantity <= 1} aria-label="Decrease quantity">−</button>
			<span class="qty-value" aria-live="polite">{quantity}</span>
			<button class="qty-btn" onclick={() => handleQuantityChange(1)} disabled={quantity >= 5} aria-label="Increase quantity">+</button>
		</div>
		<span class="total-cost">
			Total: {totalCost} LUMINA
		</span>
	</div>
	
	<div class="actions">
		<button class="btn secondary" onclick={onClose}>Cancel</button>
		<button class="btn primary" onclick={handleFabricate} disabled={!affordable}>
			Fabricate {quantity} Drone{quantity > 1 ? 's' : ''}
		</button>
	</div>
</DummyMenu>

<style>
	.drone-options {
		display: flex;
		flex-direction: column;
		gap: 12px;
		margin-bottom: 20px;
	}
	
	.drone-card {
		background: rgba(69, 162, 158, 0.05);
		border: 1px solid #c5c6c7;
		border-radius: 4px;
		padding: 16px;
		cursor: pointer;
		transition: all 0.2s;
		text-align: left;
		width: 100%;
	}
	
	.drone-card:hover {
		background: rgba(69, 162, 158, 0.15);
	}
	
	.drone-card.selected {
		background: rgba(69, 162, 158, 0.25);
		border-color: #45a29e;
	}
	
	.drone-card:focus-visible {
		outline: 2px solid #45a29e;
		outline-offset: 2px;
	}
	
	.drone-header {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		margin-bottom: 8px;
		gap: 8px;
	}
	
	h3 {
		margin: 0;
		font-size: 16px;
		color: #45a29e;
		font-weight: bold;
	}
	
	.cost {
		padding: 4px 8px;
		border-radius: 3px;
		font-size: 11px;
		font-weight: bold;
		color: #000;
		white-space: nowrap;
	}
	
	.description {
		margin: 0 0 12px 0;
		font-size: 13px;
		color: #c5c6c7;
		line-height: 1.4;
	}
	
	.stats {
		display: flex;
		gap: 16px;
		font-size: 12px;
	}
	
	.stat {
		display: flex;
		gap: 4px;
	}
	
	.label {
		color: #888;
	}
	
	.value {
		color: #45a29e;
		font-weight: bold;
	}
	
	.quantity-selector {
		display: flex;
		align-items: center;
		gap: 16px;
		padding: 16px;
		background: rgba(69, 162, 158, 0.05);
		border-radius: 4px;
		margin-bottom: 20px;
	}
	
	.quantity-label {
		font-weight: bold;
		color: #c5c6c7;
	}
	
	.quantity-controls {
		display: flex;
		align-items: center;
		gap: 12px;
	}
	
	.qty-btn {
		width: 32px;
		height: 32px;
		border: 1px solid #45a29e;
		background: transparent;
		color: #45a29e;
		border-radius: 4px;
		cursor: pointer;
		font-size: 18px;
		display: flex;
		align-items: center;
		justify-content: center;
		transition: all 0.2s;
	}
	
	.qty-btn:hover:not(:disabled) {
		background: rgba(69, 162, 158, 0.2);
	}
	
	.qty-btn:disabled {
		opacity: 0.3;
		cursor: not-allowed;
	}
	
	.qty-value {
		font-size: 18px;
		font-weight: bold;
		color: #45a29e;
		min-width: 24px;
		text-align: center;
	}
	
	.total-cost {
		margin-left: auto;
		font-weight: bold;
		color: #45a29e;
	}
	
	.actions {
		display: flex;
		gap: 12px;
		justify-content: flex-end;
		padding-top: 16px;
		border-top: 1px solid rgba(69, 162, 158, 0.3);
	}
	
	.btn {
		padding: 10px 20px;
		border-radius: 4px;
		font-family: 'Courier New', monospace;
		font-size: 14px;
		cursor: pointer;
		transition: all 0.2s;
		text-transform: uppercase;
		letter-spacing: 0.5px;
		border: 1px solid;
	}
	
	.btn.primary {
		background: #45a29e;
		color: #000;
		border-color: #45a29e;
	}
	
	.btn.primary:hover:not(:disabled) {
		background: #52b8b3;
		transform: translateY(-1px);
	}
	
	.btn.primary:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}
	
	.btn.secondary {
		background: transparent;
		color: #c5c6c7;
		border-color: #c5c6c7;
	}
	
	.btn.secondary:hover {
		background: rgba(197, 198, 199, 0.1);
	}
	
	.btn:focus-visible {
		outline: 2px solid #45a29e;
		outline-offset: 2px;
	}
</style>
