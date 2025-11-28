<script lang="ts">
	/**
	 * UpgradesMenu - Upgrade options with store integration
	 */
	
	import DummyMenu from './DummyMenu.svelte';
	import gameStore, { overclock } from '$lib/store/gameStore';
	import type { ResourceType } from '$lib/store/gameStore';
	
	interface Props {
		visible: boolean;
		onClose: () => void;
		onApply?: (upgradeId: string) => void;
		onError?: (message: string) => void;
	}
	
	let { visible = $bindable(false), onClose, onApply, onError }: Props = $props();
	
	interface Upgrade {
		id: string;
		name: string;
		description: string;
		cost: number;
		costType: ResourceType;
		color: string;
		action: () => boolean;
	}
	
	const upgrades: Upgrade[] = [
		{
			id: 'speed',
			name: 'Speed Boost',
			description: 'Increase drone speed by +0.5',
			cost: 50,
			costType: 'lumina',
			color: '#45a29e',
			action: () => overclock()
		},
		{
			id: 'capacity',
			name: 'Capacity Upgrade',
			description: 'Increase drone capacity by +5 units (placeholder)',
			cost: 75,
			costType: 'lumina',
			color: '#9b59b6',
			action: () => {
				// Placeholder: Will be implemented in future phases
				return false;
			}
		},
		{
			id: 'efficiency',
			name: 'Efficiency Module',
			description: 'Reduce collection time by 10% (placeholder)',
			cost: 100,
			costType: 'lumina',
			color: '#c5c6c7',
			action: () => {
				// Placeholder: Will be implemented in future phases
				return false;
			}
		},
		{
			id: 'parallel',
			name: 'Parallelization',
			description: 'Unlock 2nd mine assignment (placeholder)',
			cost: 150,
			costType: 'lumina',
			color: '#7fff00',
			action: () => {
				// Placeholder: Will be implemented in future phases
				return false;
			}
		}
	];
	
	// Get current resources
	let storeState = $state($gameStore);
	let selectedUpgrade = $state<string | null>(null);
	
	function handleSelect(id: string) {
		selectedUpgrade = id;
	}
	
	function handleApply() {
		if (!selectedUpgrade) return;
		
		const upgrade = upgrades.find(u => u.id === selectedUpgrade);
		if (!upgrade) return;
		
		// Check if affordable
		if (storeState.resources.lumina < upgrade.cost) {
			onError?.(`Insufficient Lumina. Need ${upgrade.cost}, have ${storeState.resources.lumina}`);
			return;
		}
		
		// Execute upgrade action
		const success = upgrade.action();
		
		if (success) {
			onApply?.(selectedUpgrade);
			onClose();
		} else {
			if (selectedUpgrade !== 'speed') {
				// Placeholder upgrades
				onError?.('This upgrade is coming soon!');
			}
		}
	}
</script>

<DummyMenu {visible} {onClose} title="Upgrades" size="md">
	<div class="upgrades-grid">
		{#each upgrades as upgrade (upgrade.id)}
			<button
				class="upgrade-card"
				class:selected={selectedUpgrade === upgrade.id}
				onclick={() => handleSelect(upgrade.id)}
				style="border-left: 3px solid {upgrade.color}"
			>
				<div class="upgrade-header">
					<h3>{upgrade.name}</h3>
					<span class="cost" style="background: {upgrade.color}">
						{upgrade.cost} {upgrade.costType.toUpperCase()}
					</span>
				</div>
				<p class="description">{upgrade.description}</p>
			</button>
		{/each}
	</div>
	
	<div class="actions">
		<button class="btn secondary" onclick={onClose} aria-label="Cancel upgrade">Cancel</button>
		<button 
			class="btn primary" 
			onclick={handleApply} 
			disabled={!selectedUpgrade || !upgrades.find(u => u.id === selectedUpgrade) || storeState.resources.lumina < (upgrades.find(u => u.id === selectedUpgrade)?.cost ?? 0)}
			aria-label="Apply selected upgrade"
		>
			Apply Upgrade
		</button>
	</div>
</DummyMenu>

<style>
	.upgrades-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
		gap: 16px;
		margin-bottom: 24px;
	}
	
	.upgrade-card {
		background: rgba(69, 162, 158, 0.05);
		border: 1px solid #c5c6c7;
		border-radius: 4px;
		padding: 16px;
		cursor: pointer;
		transition: all 0.2s;
		text-align: left;
		width: 100%;
	}
	
	.upgrade-card:hover {
		background: rgba(69, 162, 158, 0.15);
		transform: translateY(-2px);
	}
	
	.upgrade-card.selected {
		background: rgba(69, 162, 158, 0.25);
		border-color: #45a29e;
	}
	
	.upgrade-card:focus-visible {
		outline: 2px solid #45a29e;
		outline-offset: 2px;
	}
	
	.upgrade-header {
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
		margin: 0;
		font-size: 13px;
		color: #c5c6c7;
		line-height: 1.4;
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
