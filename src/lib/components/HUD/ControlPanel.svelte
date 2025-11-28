<script lang="ts">
	/**
	 * ControlPanel - Action buttons with menu integration
	 */
	
	import gameStore, { canOverclock, canFabricate, overclock, setMenuOpen } from '$lib/store/gameStore';
	import { toast } from 'svelte-sonner';
	import UpgradesMenu from './UpgradesMenu.svelte';
	import FabricateMenu from './FabricateMenu.svelte';
	
	// Subscribe to derived stores
	let canOverclockDrones = $derived($canOverclock);
	let canFabricateNew = $derived($canFabricate);
	
	// Animation states
	let overclockPulse = $state(false);
	let fabricatePulse = $state(false);
	let overclockShake = $state(false);
	let fabricateShake = $state(false);
	
	// Menu visibility
	let upgradesMenuVisible = $state(false);
	let fabricateMenuVisible = $state(false);
	
	// Overclock handler - opens menu
	function handleOverclockClick() {
		if (!canOverclockDrones) {
			overclockShake = true;
			setTimeout(() => { overclockShake = false; }, 500);
			toast.error('Insufficient Lumina for Overclock');
			return;
		}
		
		upgradesMenuVisible = true;
		setMenuOpen(true);
	}
	
	function handleOverclockSuccess() {
		overclockPulse = true;
		setTimeout(() => { overclockPulse = false; }, 300);
		toast.success('Overclock engaged — +0.5 speed');
	}
	
	// Fabricate handler - opens menu
	function handleFabricateClick() {
		if (!canFabricateNew) {
			fabricateShake = true;
			setTimeout(() => { fabricateShake = false; }, 500);
			toast.error('Insufficient Lumina for Fabrication');
			return;
		}
		
		fabricateMenuVisible = true;
		setMenuOpen(true);
	}
	
	function handleFabricateSuccess() {
		fabricatePulse = true;
		setTimeout(() => { fabricatePulse = false; }, 300);
		toast.success('Drone fabricated successfully!');
	}
	
	function handleFabricateError(message: string) {
		toast.error(message);
	}
	
	function handleUpgradeApply(upgradeId: string) {
		if (upgradeId === 'speed') {
			handleOverclockSuccess();
		}
	}
	
	// Keyboard handlers
	function handleKey(event: KeyboardEvent, action: () => void) {
		if (event.key === 'Enter' || event.key === ' ') {
			event.preventDefault();
			action();
		}
	}
	
	// Update menu state when any menu closes
	$effect(() => {
		const anyMenuOpen = upgradesMenuVisible || fabricateMenuVisible;
		setMenuOpen(anyMenuOpen);
	});
</script>

<div class="control-panel">
	<button
		class="action-btn"
		class:pulse={overclockPulse}
		class:shake={overclockShake}
		class:disabled={!canOverclockDrones}
		disabled={!canOverclockDrones}
		onclick={handleOverclockClick}
		onkeydown={(e) => handleKey(e, handleOverclockClick)}
		aria-label="Overclock drones, costs 50 Lumina, increases speed by 0.5"
		aria-disabled={!canOverclockDrones}
	>
		<span class="btn-label">OVERCLOCK DRONES</span>
		<span class="btn-cost">50 LUMINA</span>
	</button>
	
	<button
		class="action-btn"
		class:pulse={fabricatePulse}
		class:shake={fabricateShake}
		class:disabled={!canFabricateNew}
		disabled={!canFabricateNew}
		onclick={handleFabricateClick}
		onkeydown={(e) => handleKey(e, handleFabricateClick)}
		aria-label="Fabricate new drone, costs 100 Lumina"
		aria-disabled={!canFabricateNew}
	>
		<span class="btn-label">FABRICATE DRONE</span>
		<span class="btn-cost">100 LUMINA</span>
	</button>
</div>

<!-- Menus -->
<UpgradesMenu
	bind:visible={upgradesMenuVisible}
	onClose={() => upgradesMenuVisible = false}
	onApply={handleUpgradeApply}
	onSuccess={handleOverclockSuccess}
	onError={(msg) => {
		overclockShake = true;
		setTimeout(() => { overclockShake = false; }, 500);
		toast.error(msg);
	}}
/>

<FabricateMenu
	bind:visible={fabricateMenuVisible}
	onClose={() => fabricateMenuVisible = false}
	onSuccess={handleFabricateSuccess}
	onError={handleFabricateError}
/>

<style>
	.control-panel {
		position: fixed;
		bottom: 20px;
		left: 50%;
		transform: translateX(-50%);
		display: flex;
		gap: 16px;
		width: 90%;
		max-width: 600px;
		pointer-events: auto;
		z-index: 100;
	}
	
	.action-btn {
		flex: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 8px;
		padding: 16px;
		min-height: 70px;
		background: rgba(11, 12, 16, 0.8);
		border: 2px solid #45a29e;
		border-radius: 4px;
		font-family: 'Courier New', monospace;
		cursor: pointer;
		transition: all 0.2s;
	}
	
	.action-btn:hover:not(:disabled) {
		background: rgba(69, 162, 158, 0.1);
		box-shadow: 0 0 20px rgba(69, 162, 158, 0.3);
		transform: translateY(-2px);
	}
	
	.action-btn:active:not(:disabled) {
		transform: translateY(0);
	}
	
	.action-btn.pulse {
		animation: pulse 0.3s ease-in-out;
		background: rgba(69, 162, 158, 0.2);
		box-shadow: 0 0 30px rgba(69, 162, 158, 0.5);
	}
	
	.action-btn.shake {
		animation: shake 0.5s ease-in-out;
	}
	
	.action-btn:disabled,
	.action-btn.disabled {
		opacity: 0.5;
		filter: grayscale(0.8);
		cursor: not-allowed;
		border-color: #666;
		background: rgba(11, 12, 16, 0.6);
	}
	
	.action-btn:focus-visible {
		outline: 2px solid #45a29e;
		outline-offset: 2px;
	}
	
	.btn-label {
		font-size: 16px;
		font-weight: bold;
		text-transform: uppercase;
		letter-spacing: 1px;
		color: white;
	}
	
	.action-btn:disabled .btn-label,
	.action-btn.disabled .btn-label {
		color: #666;
	}
	
	.btn-cost {
		font-size: 12px;
		letter-spacing: 0.5px;
		color: rgba(69, 162, 158, 0.9);
	}
	
	.action-btn:disabled .btn-cost,
	.action-btn.disabled .btn-cost {
		color: #666;
	}
	
	@keyframes pulse {
		0%, 100% { transform: scale(1) translateY(0); }
		50% { transform: scale(1.05) translateY(-2px); }
	}
	
	@keyframes shake {
		0%, 100% { transform: translateX(0); }
		25% { transform: translateX(-5px); }
		75% { transform: translateX(5px); }
	}
	
	/* Mobile responsiveness */
	@media (max-width: 640px) {
		.control-panel {
			flex-direction: column;
			gap: 12px;
			bottom: 10px;
			width: 95%;
		}
		
		.action-btn {
			min-height: 60px;
			padding: 12px;
		}
		
		.btn-label {
			font-size: 14px;
		}
		
		.btn-cost {
			font-size: 11px;
		}
	}
</style>
