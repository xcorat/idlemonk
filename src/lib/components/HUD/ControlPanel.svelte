<script lang="ts">
	import gameStore, { canOverclock, canFabricate, overclock, fabricateDrone } from '$lib/store/gameStore';

	// Subscribe to derived stores for button states
	$: canOverclockDrones = $canOverclock;
	$: canFabricateNew = $canFabricate;

	// Track action feedback states
	let overclockFeedback = false;
	let fabricateFeedback = false;
	let insufficientFundsShake = '';

	// Overclock handler
	function handleOverclock() {
		if (!canOverclockDrones) {
			// Show insufficient funds feedback
			insufficientFundsShake = 'overclock';
			setTimeout(() => {
				insufficientFundsShake = '';
			}, 500);
			return;
		}

		// Apply overclock
		overclock();

		// Show success feedback
		overclockFeedback = true;
		setTimeout(() => {
			overclockFeedback = false;
		}, 2000);
	}

	// Fabricate handler
	function handleFabricate() {
		if (!canFabricateNew) {
			// Show insufficient funds feedback
			insufficientFundsShake = 'fabricate';
			setTimeout(() => {
				insufficientFundsShake = '';
			}, 500);
			return;
		}

		// Apply fabricate
		fabricateDrone();

		// Show success feedback
		fabricateFeedback = true;
		setTimeout(() => {
			fabricateFeedback = false;
		}, 2000);
	}

	// Keyboard event handlers
	function handleOverclockKey(event: KeyboardEvent) {
		if (event.key === 'Enter' || event.key === ' ') {
			event.preventDefault();
			handleOverclock();
		}
	}

	function handleFabricateKey(event: KeyboardEvent) {
		if (event.key === 'Enter' || event.key === ' ') {
			event.preventDefault();
			handleFabricate();
		}
	}
</script>

<div class="control-panel">
	<button
		class="action-button"
		class:disabled={!canOverclockDrones}
		class:shake={insufficientFundsShake === 'overclock'}
		class:success={overclockFeedback}
		disabled={!canOverclockDrones}
		on:click={handleOverclock}
		on:keydown={handleOverclockKey}
		aria-label="Overclock drones, costs 50 Lumina, increases drone speed by 0.5"
		aria-disabled={!canOverclockDrones}
	>
		<span class="button-title">OVERCLOCK DRONES</span>
		<span class="button-cost">50 LUMINA</span>
	</button>

	<button
		class="action-button"
		class:disabled={!canFabricateNew}
		class:shake={insufficientFundsShake === 'fabricate'}
		class:success={fabricateFeedback}
		disabled={!canFabricateNew}
		on:click={handleFabricate}
		on:keydown={handleFabricateKey}
		aria-label="Fabricate new drone, costs 100 Lumina, spawns a new drone"
		aria-disabled={!canFabricateNew}
	>
		<span class="button-title">FABRICATE DRONE</span>
		<span class="button-cost">100 LUMINA</span>
	</button>
</div>

<!-- Toast Notifications -->
{#if overclockFeedback}
	<div class="toast" role="alert" aria-live="assertive">
		Overclock engaged — +0.5 speed
	</div>
{/if}

{#if fabricateFeedback}
	<div class="toast" role="alert" aria-live="assertive">
		New drone fabricated
	</div>
{/if}

<style>
	.control-panel {
		position: absolute;
		bottom: 20px;
		left: 50%;
		transform: translateX(-50%);
		display: flex;
		gap: 16px;
		width: 90%;
		max-width: 600px;
		justify-content: center;
		pointer-events: auto;
	}

	.action-button {
		flex: 1;
		background: rgba(11, 12, 16, 0.8);
		border: 2px solid #45a29e;
		border-radius: 4px;
		padding: 16px 24px;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 6px;
		cursor: pointer;
		font-family: 'Courier New', monospace;
		transition: all 0.2s ease;
		min-height: 70px;
		position: relative;
	}

	.action-button:hover:not(.disabled) {
		background: rgba(69, 162, 158, 0.1);
		transform: scale(0.98);
		box-shadow: 0 0 20px rgba(69, 162, 158, 0.3);
	}

	.action-button:active:not(.disabled) {
		transform: scale(0.95);
	}

	.action-button:focus-visible {
		outline: 2px solid #45a29e;
		outline-offset: 2px;
	}

	.action-button.disabled {
		opacity: 0.5;
		cursor: not-allowed;
		border-color: #666;
		background: rgba(11, 12, 16, 0.6);
		filter: grayscale(0.8);
	}

	.action-button.shake {
		animation: shake 0.5s ease-in-out;
	}

	.action-button.success {
		animation: pulse 0.3s ease-in-out;
		background: rgba(69, 162, 158, 0.2);
		border-color: #45a29e;
		box-shadow: 0 0 30px rgba(69, 162, 158, 0.5);
	}

	.button-title {
		font-size: 16px;
		font-weight: bold;
		color: #ffffff;
		text-transform: uppercase;
		letter-spacing: 1px;
	}

	.button-cost {
		font-size: 12px;
		color: #45a29e;
		opacity: 0.9;
		letter-spacing: 0.5px;
	}

	.action-button.disabled .button-title {
		color: #666;
	}

	.action-button.disabled .button-cost {
		color: #666;
	}

	/* Toast notification */
	.toast {
		position: fixed;
		bottom: 120px;
		left: 50%;
		transform: translateX(-50%);
		background: rgba(69, 162, 158, 0.95);
		color: #0b0c10;
		padding: 12px 24px;
		border-radius: 4px;
		font-family: 'Courier New', monospace;
		font-size: 14px;
		font-weight: bold;
		box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5);
		animation: toast-slide-in 0.3s ease-out, toast-fade-out 0.5s ease-in 1.5s;
		z-index: 1000;
		pointer-events: none;
	}

	/* Animations */
	@keyframes shake {
		0%,
		100% {
			transform: translateX(0);
		}
		25% {
			transform: translateX(-5px);
		}
		75% {
			transform: translateX(5px);
		}
	}

	@keyframes pulse {
		0%,
		100% {
			transform: scale(1);
		}
		50% {
			transform: scale(1.05);
		}
	}

	@keyframes toast-slide-in {
		from {
			opacity: 0;
			transform: translate(-50%, 20px);
		}
		to {
			opacity: 1;
			transform: translate(-50%, 0);
		}
	}

	@keyframes toast-fade-out {
		from {
			opacity: 1;
		}
		to {
			opacity: 0;
		}
	}

	/* Mobile viewport */
	@media (max-width: 900px) {
		.control-panel {
			bottom: 10px;
			flex-direction: column;
			gap: 10px;
			width: 95%;
		}

		.action-button {
			padding: 14px 20px;
			min-height: 60px;
		}

		.button-title {
			font-size: 14px;
		}

		.button-cost {
			font-size: 11px;
		}

		.toast {
			bottom: 140px;
			font-size: 12px;
			padding: 10px 20px;
		}
	}
</style>
