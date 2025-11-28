<script lang="ts">
	import gameStore from '$lib/store/gameStore';
	import { Button } from '$lib/components/ui/button';
	import { Sheet, SheetHeader, SheetContent, SheetTitle } from '$lib/components/ui/sheet';
	import { Badge } from '$lib/components/ui/badge';

	// Subscribe to store for reactive updates
	let gameState = $derived($gameStore);
	let drones = $derived(gameState.drones);
	let mines = $derived(gameState.mines);
	let viewport = $derived(gameState.viewport);

	// Base coordinates (fixed position from GameCanvas.svelte)
	const BASE_X = 450;
	const BASE_Y = 1400;

	// Panel open/closed state
	let isOpen = $state(false);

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

<div class="absolute right-5 top-5 z-[100] pointer-events-auto max-sm:right-2.5 max-sm:top-2.5">
	<!-- Toggle Button -->
	<Button
		size="icon"
		class="size-12 rounded-full border-2 border-[#45a29e] bg-[#0b0c10]/90 text-[#45a29e] shadow-md transition-all hover:scale-105 hover:bg-[#45a29e]/20 hover:shadow-[0_0_20px_rgba(69,162,158,0.4)] active:scale-95 data-[open=true]:border-[#66c2bf] data-[open=true]:bg-[#45a29e]/30 max-sm:size-11"
		onclick={togglePanel}
		onkeydown={handleKeyDown}
		aria-label="Toggle debug info panel"
		aria-expanded={isOpen}
		title="Debug Info"
		data-open={isOpen}
	>
		<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
			<path
				d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM13 17H11V15H13V17ZM13 13H11V7H13V13Z"
				fill="currentColor"
			/>
		</svg>
	</Button>

	<!-- Debug Panel -->
	<Sheet bind:open={isOpen} side="right" class="w-80 max-h-[600px] bg-[#0b0c10]/95 border-2 border-[#45a29e] max-sm:w-[calc(100vw-20px)] max-sm:max-h-[400px]">
		<SheetHeader class="border-b border-[#45a29e] bg-[#45a29e]/20">
			<SheetTitle class="text-base font-bold uppercase tracking-wide text-[#45a29e]">
				Debug Info
			</SheetTitle>
		</SheetHeader>

		<SheetContent class="scrollbar-thin scrollbar-track-black/20 scrollbar-thumb-[#45a29e]/50 hover:scrollbar-thumb-[#45a29e]/70">
			<!-- Viewport Pan -->
			<div class="mb-5">
				<h4 class="mb-2.5 text-[13px] uppercase tracking-wider text-[#c5c6c7]/90">Viewport</h4>
				<div class="mb-1 flex items-center gap-2 rounded-sm bg-white/[0.03] px-2 py-1.5 font-['Courier_New',monospace] text-xs">
					<span class="min-w-[110px] shrink-0 text-[#c5c6c7]/80 max-sm:min-w-[90px]">Pan Offset:</span>
					<span class="min-w-[90px] font-bold text-white max-sm:min-w-[70px] max-sm:text-[11px]">
						({Math.round(viewport.panX)}, {Math.round(viewport.panY)})
					</span>
				</div>
			</div>

			<!-- Base Coordinates -->
			<div class="mb-5">
				<h4 class="mb-2.5 text-[13px] uppercase tracking-wider text-[#c5c6c7]/90">Base</h4>
				<div class="mb-1 flex items-center gap-2 rounded-sm bg-white/[0.03] px-2 py-1.5 font-['Courier_New',monospace] text-xs">
					<span class="min-w-[110px] shrink-0 text-[#c5c6c7]/80 max-sm:min-w-[90px]">Position:</span>
					<span class="min-w-[90px] font-bold text-white max-sm:min-w-[70px] max-sm:text-[11px]">
						({BASE_X}, {BASE_Y})
					</span>
				</div>
			</div>

			<!-- Mines Coordinates -->
			<div class="mb-5">
				<h4 class="mb-2.5 text-[13px] uppercase tracking-wider text-[#c5c6c7]/90">
					Mines ({mines.length})
				</h4>
				{#each mines as mine}
					<div class="mb-1 flex items-center gap-2 rounded-sm bg-white/[0.03] px-2 py-1.5 font-['Courier_New',monospace] text-xs">
						<span class="min-w-[110px] shrink-0 text-[#c5c6c7]/80 max-sm:min-w-[90px]">{mine.id}:</span>
						<span class="min-w-[90px] font-bold text-white max-sm:min-w-[70px] max-sm:text-[11px]">
							({mine.x}, {mine.y})
						</span>
						<Badge
							variant="outline"
							class="whitespace-nowrap rounded-sm px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider {mine.type === 'lumina' ? 'border-[#45a29e]/30 bg-[#45a29e]/30 text-[#45a29e]' : 'border-[#9b59b6]/30 bg-[#9b59b6]/30 text-[#9b59b6]'}"
						>
							{mine.type}
						</Badge>
					</div>
				{/each}
			</div>

			<!-- Drones/Transporters Coordinates -->
			<div class="mb-0">
				<h4 class="mb-2.5 text-[13px] uppercase tracking-wider text-[#c5c6c7]/90">
					Transporters ({drones.length})
				</h4>
				{#each drones as drone}
					<div class="mb-1 flex items-center gap-2 rounded-sm bg-white/[0.03] px-2 py-1.5 font-['Courier_New',monospace] text-xs">
						<span class="min-w-[110px] shrink-0 text-[#c5c6c7]/80 max-sm:min-w-[90px]">{drone.id}:</span>
						<span class="min-w-[90px] font-bold text-white max-sm:min-w-[70px] max-sm:text-[11px]">
							({Math.round(drone.x)}, {Math.round(drone.y)})
						</span>
						<Badge
							variant="outline"
							class="whitespace-nowrap rounded-sm border-[#45a29e]/20 bg-[#45a29e]/20 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#45a29e]"
						>
							{drone.state}
						</Badge>
					</div>
				{/each}
			</div>
		</SheetContent>
	</Sheet>
</div>
