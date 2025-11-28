<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";
	import { cn, type WithElementRef } from "$lib/utils.js";
	import { fly, fade } from "svelte/transition";

	let {
		ref = $bindable(null),
		class: className,
		open = $bindable(false),
		side = "right",
		children,
		...restProps
	}: WithElementRef<HTMLAttributes<HTMLDivElement>> & {
		open?: boolean;
		side?: "left" | "right" | "top" | "bottom";
	} = $props();

	const sideStyles = {
		left: "left-0 top-0 h-full border-r",
		right: "right-0 top-0 h-full border-l",
		top: "top-0 left-0 w-full border-b",
		bottom: "bottom-0 left-0 w-full border-t"
	};

	const transitions = {
		left: { x: -300 },
		right: { x: 300 },
		top: { y: -300 },
		bottom: { y: 300 }
	};
</script>

{#if open}
	<!-- Backdrop -->
	<div
		class="fixed inset-0 z-50 bg-black/50"
		transition:fade={{ duration: 200 }}
		onclick={() => (open = false)}
		role="presentation"
	></div>

	<!-- Sheet Content -->
	<div
		bind:this={ref}
		data-slot="sheet"
		class={cn(
			"bg-card text-card-foreground fixed z-50 flex flex-col border shadow-lg",
			sideStyles[side],
			className
		)}
		transition:fly={{ ...transitions[side], duration: 300 }}
		{...restProps}
	>
		{@render children?.()}
	</div>
{/if}
