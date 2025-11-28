<script lang="ts">
	import gameStore from '$lib/store/gameStore';

	// Subscribe to store for reactive updates
	$: resources = $gameStore.resources;
</script>

<div class="resource-panel">
	<div class="resource-card lumina" role="region" aria-label="Lumina resource count">
		<span class="resource-label">LUMINA</span>
		<span class="resource-value" aria-live="polite">{resources.lumina.toLocaleString()}</span>
	</div>
	{#if resources.nebula > 0}
		<div class="resource-card nebula" role="region" aria-label="Nebula resource count">
			<span class="resource-label">NEBULA</span>
			<span class="resource-value" aria-live="polite">{resources.nebula.toLocaleString()}</span>
		</div>
	{/if}
</div>

<style>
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
		transition: transform 0.2s ease;
	}

	.resource-card:hover {
		transform: translateX(2px);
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
		text-transform: uppercase;
	}

	.resource-value {
		font-size: 28px;
		font-weight: bold;
		margin-top: 4px;
		font-family: 'Courier New', monospace;
	}

	.resource-card.lumina .resource-value {
		color: #45a29e;
	}

	.resource-card.nebula .resource-value {
		color: #9b59b6;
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
	}
</style>
