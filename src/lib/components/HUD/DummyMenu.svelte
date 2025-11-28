<script lang="ts">
	/**
	 * DummyMenu - Base modal menu component
	 * 
	 * Features:
	 * - Backdrop overlay with blur
	 * - Focus trap (Tab cycles within menu)
	 * - ESC key closes
	 * - Backdrop click closes
	 * - Full accessibility (ARIA)
	 */
	
	import { onMount } from 'svelte';
	
	import type { Snippet } from 'svelte';
	
	interface Props {
		title: string;
		visible: boolean;
		onClose: () => void;
		size?: 'sm' | 'md' | 'lg';
		children?: Snippet;
	}
	
	let { title, visible = $bindable(false), onClose, size = 'md', children }: Props = $props();
	
	let dialogRef: HTMLElement | undefined = $state();
	let firstFocusableElement: HTMLElement | undefined = $state();
	let lastFocusableElement: HTMLElement | undefined = $state();
	
	// Handle ESC key
	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Escape') {
			e.preventDefault();
			onClose();
		}
		
		// Focus trap
		if (e.key === 'Tab' && dialogRef) {
			const focusableElements = dialogRef.querySelectorAll<HTMLElement>(
				'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
			);
			
			if (focusableElements.length === 0) return;
			
			firstFocusableElement = focusableElements[0];
			lastFocusableElement = focusableElements[focusableElements.length - 1];
			
			if (e.shiftKey && document.activeElement === firstFocusableElement) {
				e.preventDefault();
				lastFocusableElement?.focus();
			} else if (!e.shiftKey && document.activeElement === lastFocusableElement) {
				e.preventDefault();
				firstFocusableElement?.focus();
			}
		}
	}
	
	// Handle backdrop click
	function handleBackdropClick(e: MouseEvent) {
		if (e.target === e.currentTarget) {
			onClose();
		}
	}
	
	// Focus first element when opening
	$effect(() => {
		if (visible && dialogRef) {
			const focusableElements = dialogRef.querySelectorAll<HTMLElement>(
				'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
			);
			if (focusableElements.length > 0) {
				focusableElements[0].focus();
			}
		}
	});
</script>

<svelte:window onkeydown={visible ? handleKeydown : undefined} />

{#if visible}
	<div class="backdrop" onclick={handleBackdropClick} role="presentation">
		<div
			bind:this={dialogRef}
			class="dialog {size}"
			role="dialog"
			aria-modal="true"
			aria-labelledby="dialog-title"
		>
			<header>
				<h2 id="dialog-title">{title}</h2>
				<button class="close-btn" onclick={onClose} aria-label="Close menu">×</button>
			</header>
			
			<div class="content">
				{@render children?.()}
			</div>
		</div>
	</div>
{/if}

<style>
	.backdrop {
		position: fixed;
		top: 0;
		left: 0;
		width: 100%;
		height: 100%;
		background: rgba(0, 0, 0, 0.6);
		backdrop-filter: blur(2px);
		display: flex;
		align-items: center;
		justify-content: center;
		z-index: 1000;
		animation: fadeIn 0.2s ease-out;
		pointer-events: auto;
	}
	
	@keyframes fadeIn {
		from { opacity: 0; }
		to { opacity: 1; }
	}
	
	.dialog {
		background: rgba(11, 12, 16, 0.95);
		border: 1px solid #45a29e;
		border-radius: 8px;
		max-height: 90vh;
		overflow-y: auto;
		animation: slideIn 0.2s ease-out;
		font-family: 'Courier New', monospace;
		box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
		pointer-events: auto;
	}
	
	@keyframes slideIn {
		from {
			opacity: 0;
			transform: translateY(-20px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}
	
	.dialog.sm { width: 90%; max-width: 400px; }
	.dialog.md { width: 90%; max-width: 600px; }
	.dialog.lg { width: 90%; max-width: 800px; }
	
	header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 20px;
		border-bottom: 1px solid rgba(69, 162, 158, 0.3);
	}
	
	h2 {
		margin: 0;
		font-size: 20px;
		color: #45a29e;
		text-transform: uppercase;
		letter-spacing: 1px;
	}
	
	.close-btn {
		background: none;
		border: none;
		color: #c5c6c7;
		font-size: 32px;
		line-height: 1;
		cursor: pointer;
		padding: 0;
		width: 32px;
		height: 32px;
		display: flex;
		align-items: center;
		justify-content: center;
		transition: color 0.2s, transform 0.2s;
	}
	
	.close-btn:hover {
		color: #45a29e;
		transform: scale(1.1);
	}
	
	.close-btn:focus-visible {
		outline: 2px solid #45a29e;
		outline-offset: 2px;
	}
	
	.content {
		padding: 20px;
		color: #c5c6c7;
	}
</style>
