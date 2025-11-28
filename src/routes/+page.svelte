<script lang="ts">
	import ResourcePanel from '$lib/components/HUD/ResourcePanel.svelte';
	import ControlPanel from '$lib/components/HUD/ControlPanel.svelte';
	import DebugPanel from '$lib/components/HUD/DebugPanel.svelte';
	import GameCanvas from '$lib/components/GameCanvas.svelte';
	import backgroundImage from '../assets/background_img.png';
</script>


<div class="game-container">
	<!-- Background Layer -->
	<div class="background" style="background-image: url({backgroundImage})"></div>

	<!-- Game Canvas Layer -->
	<div class="canvas-layer">
		<GameCanvas />
	</div>

	<!-- HUD -->
	<div class="hud">
		<ResourcePanel />
		<ControlPanel />
		<DebugPanel />
	</div>
</div>

<style>
	.game-container {
		position: fixed;
		top: 0;
		left: 0;
		width: 100vw;
		height: 100vh;
		overflow-y: auto;
		overflow-x: hidden;
		-webkit-overflow-scrolling: touch;
		overscroll-behavior: contain;
		scrollbar-gutter: stable;
		font-family: 'Courier New', monospace;
	}

	.background {
		position: fixed;
		top: 0;
		left: 0;
		width: 100%;
		height: 100%;
		background-size: cover;
		background-position: center;
		background-repeat: no-repeat;
		filter: saturate(0.4) hue-rotate(210deg) brightness(0.8);
		z-index: 0;
	}

	.canvas-layer {
		position: relative;
		width: 100%;
		height: auto;
		display: flex;
		justify-content: center;
		z-index: 1;
		pointer-events: auto;
	}

	.hud {
		position: fixed;
		top: 0;
		left: 0;
		width: 100%;
		height: 100%;
		z-index: 2;
		pointer-events: none;
	}
</style>
