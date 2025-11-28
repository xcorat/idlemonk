<script lang="ts">
	import gameStore from '$lib/store/gameStore';
	import { Card, CardContent } from '$lib/components/ui/card';

	// Subscribe to store for reactive updates
	$: resources = $gameStore.resources;
</script>

<div class="absolute left-5 top-5 flex flex-col gap-3 pointer-events-auto max-sm:left-2.5 max-sm:top-2.5">
	<Card
		class="min-w-[150px] border-l-4 border-l-[#45a29e] bg-[#0b0c10]/80 px-5 py-3 shadow-sm transition-transform hover:translate-x-0.5 max-sm:min-w-[120px] max-sm:px-4 max-sm:py-2.5"
		role="region"
		aria-label="Lumina resource count"
	>
		<CardContent class="flex flex-col gap-0 p-0">
			<span class="text-xs uppercase tracking-wide text-[#c5c6c7]/80">LUMINA</span>
			<span
				class="mt-1 font-['Courier_New',monospace] text-[28px] font-bold text-[#45a29e] max-sm:text-2xl"
				aria-live="polite"
			>
				{resources.lumina.toLocaleString()}
			</span>
		</CardContent>
	</Card>

	{#if resources.nebula > 0}
		<Card
			class="min-w-[150px] border-l-4 border-l-[#9b59b6] bg-[#0b0c10]/80 px-5 py-3 shadow-sm transition-transform hover:translate-x-0.5 max-sm:min-w-[120px] max-sm:px-4 max-sm:py-2.5"
			role="region"
			aria-label="Nebula resource count"
		>
			<CardContent class="flex flex-col gap-0 p-0">
				<span class="text-xs uppercase tracking-wide text-[#c5c6c7]/80">NEBULA</span>
				<span
					class="mt-1 font-['Courier_New',monospace] text-[28px] font-bold text-[#9b59b6] max-sm:text-2xl"
					aria-live="polite"
				>
					{resources.nebula.toLocaleString()}
				</span>
			</CardContent>
		</Card>
	{/if}
</div>
