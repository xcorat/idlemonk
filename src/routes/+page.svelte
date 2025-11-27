<script lang="ts">
	import gameStore from '$lib/store/gameStore';
	import backgroundImage from '../assets/background.svg';

	let state: any;
	$: state = $gameStore;
</script>

<div class="game-container">
	<!-- Background Layer -->
	<div class="background" style="background-image: url({backgroundImage})"></div>

	<!-- Canvas Placeholder -->
	<div class="canvas-placeholder">
		<p class="placeholder-text">Game Canvas will render here</p>
		<p class="placeholder-subtext">(Pixi.js - Week 3)</p>
	</div>

	<!-- HUD Placeholders -->
	<div class="hud">
		<!-- Resource Panel (Top-Left) -->
		<div class="resource-panel">
			<div class="resource-card lumina">
				<span class="resource-label">LUMINA</span>
				<span class="resource-value">{state.resources.lumina.toLocaleString()}</span>
			</div>
			{#if state.resources.nebula > 0}
				<div class="resource-card nebula">
					<span class="resource-label">NEBULA</span>
					<span class="resource-value">{state.resources.nebula.toLocaleString()}</span>
				</div>
			{/if}
		</div>

		<!-- Control Panel Placeholder (Bottom-Center) -->
		<div class="control-panel-placeholder">
			<p>Control Panel (Week 2)</p>
			<p class="debug-info">
				Speed: {state.config.droneSpeed.toFixed(1)} | Drones: {state.drones.length}
			</p>
		</div>
	</div>
</div>

<style>
	.game-container {
		position: fixed;
		top: 0;
		left: 0;
		width: 100vw;
		height: 100vh;
		overflow: hidden;
		font-family: 'Courier New', monospace;
	}

	.background {
		position: absolute;
		top: 0;
		left: 0;
		width: 100%;
		height: 100%;
		background-size: cover;
		background-position: center;
		filter: brightness(0.6) contrast(1.1) grayscale(0.3);
		z-index: 0;
	}

	.canvas-placeholder {
		position: absolute;
		top: 0;
		left: 0;
		width: 100%;
		height: 100%;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		z-index: 1;
		pointer-events: none;
	}

	.placeholder-text {
		color: #45a29e;
		font-size: 24px;
		margin: 0;
		opacity: 0.5;
	}

	.placeholder-subtext {
		color: #c5c6c7;
		font-size: 16px;
		margin: 8px 0 0 0;
		opacity: 0.3;
	}

	.hud {
		position: relative;
		width: 100%;
		height: 100%;
		z-index: 2;
		pointer-events: none;
	}

	.resource-panel {
		position: absolute;
		top: 20px;
		left: 20px;
		display: flex;
		flex-direction: column;
		gap: 12px;
		pointer-events: auto;
	}

	.resource-card {
		background: rgba(11, 12, 16, 0.8);
		padding: 12px 20px;
		border-radius: 4px;
		display: flex;
		flex-direction: column;
		min-width: 150px;
		border-left: 3px solid;
	}

	.resource-card.lumina {
		border-left-color: #45a29e;
	}

	.resource-card.nebula {
		border-left-color: #9b59b6;
	}

	.resource-label {
		font-size: 12px;
		color: #c5c6c7;
		opacity: 0.8;
		letter-spacing: 1px;
	}

	.resource-value {
		font-size: 28px;
		font-weight: bold;
		margin-top: 4px;
	}

	.resource-card.lumina .resource-value {
		color: #45a29e;
	}

	.resource-card.nebula .resource-value {
		color: #9b59b6;
	}

	.control-panel-placeholder {
		position: absolute;
		bottom: 20px;
		left: 50%;
		transform: translateX(-50%);
		background: rgba(11, 12, 16, 0.8);
		border: 1px solid #45a29e;
		border-radius: 4px;
		padding: 20px 40px;
		text-align: center;
		color: #c5c6c7;
		pointer-events: auto;
	}

	.control-panel-placeholder p {
		margin: 4px 0;
		font-size: 14px;
	}

	.debug-info {
		font-size: 12px;
		opacity: 0.6;
		margin-top: 8px;
	}

	/* Mobile viewport */
	@media (max-width: 900px) {
		.resource-panel {
			top: 10px;
			left: 10px;
		}

		.resource-card {
			min-width: 120px;
			padding: 10px 16px;
		}

		.resource-value {
			font-size: 24px;
		}

		.control-panel-placeholder {
			bottom: 10px;
			padding: 16px 32px;
		}
	}
</style>
