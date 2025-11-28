<script lang="ts">
	import gameStore from '$lib/store/gameStore';

	// Subscribe to store for reactive updates
	$: state = $gameStore;
	$: drones = state.drones;
	$: mines = state.mines;

	// Base coordinates (fixed position from GameCanvas.svelte)
	const BASE_X = 450;
	const BASE_Y = 1400;

	// Panel open/closed state
	let isOpen = false;

	function togglePanel() {
		isOpen = !isOpen;
	}

	function handleKeyDown(event: KeyboardEvent) {
		if (event.key === 'Enter' || event.key === ' ') {
			event.preventDefault();
			togglePanel();
		}
	}
</script>

<div class="debug-container">
	<!-- Toggle Button -->
	<button
		class="debug-toggle"
		class:open={isOpen}
		on:click={togglePanel}
		on:keydown={handleKeyDown}
		aria-label="Toggle debug info panel"
		aria-expanded={isOpen}
		title="Debug Info"
	>
		<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
			<path
				d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM13 17H11V15H13V17ZM13 13H11V7H13V13Z"
				fill="currentColor"
			/>
		</svg>
	</button>

	<!-- Debug Panel -->
	{#if isOpen}
		<div class="debug-panel" role="region" aria-label="Debug information panel">
			<div class="panel-header">
				<h3>Debug Info</h3>
			</div>

			<div class="panel-content">
				<!-- Base Coordinates -->
				<div class="section">
					<h4>Base</h4>
					<div class="coord-item">
						<span class="coord-label">Position:</span>
						<span class="coord-value">({BASE_X}, {BASE_Y})</span>
					</div>
				</div>

				<!-- Mines Coordinates -->
				<div class="section">
					<h4>Mines ({mines.length})</h4>
					{#each mines as mine}
						<div class="coord-item">
							<span class="coord-label">{mine.id}:</span>
							<span class="coord-value">({mine.x}, {mine.y})</span>
							<span class="coord-type" class:lumina={mine.type === 'lumina'} class:nebula={mine.type === 'nebula'}>
								{mine.type}
							</span>
						</div>
					{/each}
				</div>

				<!-- Drones/Transporters Coordinates -->
				<div class="section">
					<h4>Transporters ({drones.length})</h4>
					{#each drones as drone}
						<div class="coord-item">
							<span class="coord-label">{drone.id}:</span>
							<span class="coord-value">({Math.round(drone.x)}, {Math.round(drone.y)})</span>
							<span class="coord-state">{drone.state}</span>
						</div>
					{/each}
				</div>
			</div>
		</div>
	{/if}
</div>

<style>
	.debug-container {
		position: absolute;
		top: 20px;
		right: 20px;
		pointer-events: auto;
		z-index: 100;
	}

	.debug-toggle {
		background: rgba(11, 12, 16, 0.9);
		border: 2px solid #45a29e;
		border-radius: 50%;
		width: 48px;
		height: 48px;
		display: flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
		color: #45a29e;
		transition: all 0.2s ease;
		box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
	}

	.debug-toggle:hover {
		background: rgba(69, 162, 158, 0.2);
		box-shadow: 0 0 20px rgba(69, 162, 158, 0.4);
		transform: scale(1.05);
	}

	.debug-toggle:active {
		transform: scale(0.95);
	}

	.debug-toggle:focus-visible {
		outline: 2px solid #45a29e;
		outline-offset: 2px;
	}

	.debug-toggle.open {
		background: rgba(69, 162, 158, 0.3);
		border-color: #66c2bf;
	}

	.debug-panel {
		position: absolute;
		top: 60px;
		right: 0;
		width: 320px;
		max-height: 600px;
		background: rgba(11, 12, 16, 0.95);
		border: 2px solid #45a29e;
		border-radius: 4px;
		box-shadow: 0 4px 20px rgba(0, 0, 0, 0.5);
		overflow: hidden;
		animation: slide-in 0.2s ease-out;
	}

	.panel-header {
		background: rgba(69, 162, 158, 0.2);
		padding: 12px 16px;
		border-bottom: 1px solid #45a29e;
	}

	.panel-header h3 {
		margin: 0;
		font-size: 16px;
		font-weight: bold;
		color: #45a29e;
		text-transform: uppercase;
		letter-spacing: 1px;
	}

	.panel-content {
		padding: 16px;
		max-height: 540px;
		overflow-y: auto;
	}

	.section {
		margin-bottom: 20px;
	}

	.section:last-child {
		margin-bottom: 0;
	}

	.section h4 {
		margin: 0 0 10px 0;
		font-size: 13px;
		color: #c5c6c7;
		text-transform: uppercase;
		letter-spacing: 0.5px;
		opacity: 0.9;
	}

	.coord-item {
		display: flex;
		align-items: center;
		gap: 8px;
		padding: 6px 8px;
		margin-bottom: 4px;
		background: rgba(255, 255, 255, 0.03);
		border-radius: 2px;
		font-size: 12px;
		font-family: 'Courier New', monospace;
	}

	.coord-label {
		color: #c5c6c7;
		opacity: 0.8;
		min-width: 110px;
		flex-shrink: 0;
	}

	.coord-value {
		color: #ffffff;
		font-weight: bold;
		min-width: 90px;
	}

	.coord-type {
		padding: 2px 6px;
		border-radius: 2px;
		font-size: 10px;
		text-transform: uppercase;
		font-weight: bold;
		letter-spacing: 0.5px;
	}

	.coord-type.lumina {
		background: rgba(69, 162, 158, 0.3);
		color: #45a29e;
	}

	.coord-type.nebula {
		background: rgba(155, 89, 182, 0.3);
		color: #9b59b6;
	}

	.coord-state {
		padding: 2px 6px;
		border-radius: 2px;
		font-size: 10px;
		text-transform: uppercase;
		font-weight: bold;
		letter-spacing: 0.5px;
		background: rgba(69, 162, 158, 0.2);
		color: #45a29e;
		white-space: nowrap;
	}

	/* Custom scrollbar */
	.panel-content::-webkit-scrollbar {
		width: 6px;
	}

	.panel-content::-webkit-scrollbar-track {
		background: rgba(0, 0, 0, 0.2);
	}

	.panel-content::-webkit-scrollbar-thumb {
		background: rgba(69, 162, 158, 0.5);
		border-radius: 3px;
	}

	.panel-content::-webkit-scrollbar-thumb:hover {
		background: rgba(69, 162, 158, 0.7);
	}

	@keyframes slide-in {
		from {
			opacity: 0;
			transform: translateY(-10px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}

	/* Mobile viewport */
	@media (max-width: 900px) {
		.debug-container {
			top: 10px;
			right: 10px;
		}

		.debug-toggle {
			width: 44px;
			height: 44px;
		}

		.debug-panel {
			width: calc(100vw - 20px);
			right: -10px;
			max-height: 400px;
		}

		.panel-content {
			max-height: 340px;
		}

		.coord-label {
			min-width: 90px;
		}

		.coord-value {
			min-width: 70px;
			font-size: 11px;
		}
	}
</style>
