<script lang="ts">
	/**
	 * GameCanvas Component
	 * 
	 * Renders the game world using Pixi.js:
	 * - Base (center bottom)
	 * - Mines (3 fixed positions)
	 * - Drones (with FSM-based movement)
	 * 
	 * Runs at 60 FPS with reactive store integration.
	 */
	
	import { onMount, onDestroy } from 'svelte';
	import { Application, Graphics, Container, Text } from 'pixi.js';
	import gameStore, {
		type Drone,
		type Mine,
		calculateDistance,
		calculateMovementDelta,
		updateDrone,
		getMineById,
		depositResource,
		updateViewport
	} from '$lib/store/gameStore';
	
	// Canvas configuration (logical world size)
	const CANVAS_WIDTH = 900;
	const CANVAS_HEIGHT = 1600;
	const BASE_X = 450;
	const BASE_Y = 1400;
	const COLLECTION_DISTANCE = 5; // Distance threshold for state transitions
	const COLLECTION_TIME = 1000; // Time to collect resources (ms)
	const DEPOSIT_TIME = 500; // Time to deposit resources (ms)
	
	// Panning configuration
	const EDGE_SCROLL_ZONE = 50; // Pixels from edge to trigger scrolling (CSS px)
	const MAX_SCROLL_SPEED = 8; // Maximum world units per frame
	const MIN_PAN_X = -200; // Allow slight left pan (world units)
	const MAX_PAN_X = 200; // Allow slight right pan (world units)
	const MIN_PAN_Y = 0; // Start at top (world units)
	
	// HiDPI / safety limits
	const MAX_DPR = 2; // clamp DPR to avoid massive backing store on mobile
	const MAX_BACKING_SIZE = 8192; // maximum canvas backing dimension (device pixels)
	
	let canvasContainer: HTMLDivElement;
	let app: Application | null = null;
	let animationFrameId: number | null = null;
	let resizeObserver: ResizeObserver | null = null;
	
	// Pan state (using $state rune for reactivity)
	let panX = $state(0); // world units
	let panY = $state(0); // world units
	let mouseX = $state(0); // CSS px - used for edge detection, etc
	let mouseY = $state(0); // CSS px
	let viewportWidth = $state(0); // CSS px
	let viewportHeight = $state(0); // CSS px
	let maxPanY = $state(0); // world units
	
	// Additional scale & coordinate variables
	let currentScale = $state(1); // CSS px per world unit: cssWidth / CANVAS_WIDTH
	let mouseXWorld = $state(0); // world units
	let mouseYWorld = $state(0); // world units
	
	// Pixi containers for layering
	let staticLayer: Container;
	let droneLayer: Container;
	
	// Graphics objects
	let baseGraphics: Graphics;
	let mineGraphics: Record<string, Graphics> = {};
	let droneGraphics: Record<string, Graphics> = {};
	let droneLabels: Record<string, Text> = {};
	
	// Timing for collection/deposit states
	let droneTimers: Record<string, number> = {};
	
	// Store state
	let unsubscribe: (() => void) | null = null;
	let currentState = $state($gameStore);
	let isMenuOpen = $derived(currentState.ui.isMenuOpen);
	
	onMount(async () => {
		if (!canvasContainer) return;
		
		// Initialize Pixi Application at the logical world size. We'll resize the renderer on-demand in CSS pixels.
		app = new Application();
		await app.init({
			width: CANVAS_WIDTH,
			height: CANVAS_HEIGHT,
			backgroundAlpha: 0, // Transparent background
			antialias: true,
			resolution: (typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, MAX_DPR) : 1) || 1,
			autoDensity: true
		});
		
		canvasContainer.appendChild(app.canvas);
		
		// Create layers
		staticLayer = new Container();
		droneLayer = new Container();
		app.stage.addChild(staticLayer);
		app.stage.addChild(droneLayer);
		
		// Subscribe to store
		unsubscribe = gameStore.subscribe((state) => {
			currentState = state;
		});
		
		// Initial render
		drawBase();
		drawMines();
		drawDrones();
		
		// Ensure canvas scales at startup and whenever the container size changes
		resizeCanvasToContainer();
		// Use ResizeObserver for container changes; fallback to window resize
		resizeObserver = new ResizeObserver(() => resizeCanvasToContainer());
		resizeObserver.observe(canvasContainer);
		
		// Listen to visualViewport for mobile keyboard/showing UI
		if (typeof window !== 'undefined' && (window as any).visualViewport) {
			(window as any).visualViewport.addEventListener('resize', resizeCanvasToContainer);
		}
		
		// Start game loop
		startGameLoop();
	});
	
	// Use $effect for window resize handling (Svelte 5 pattern)
	$effect(() => {
		if (typeof window === 'undefined' || !canvasContainer) return;
		
		function handleWindowResize() {
			resizeCanvasToContainer();
		}
		
		window.addEventListener('resize', handleWindowResize, { passive: true });
		
		// Cleanup function
		return () => {
			window.removeEventListener('resize', handleWindowResize);
		};
	});
	
	onDestroy(() => {
		// Clean up
		if (animationFrameId !== null) {
			cancelAnimationFrame(animationFrameId);
		}
		
		if (unsubscribe) {
			unsubscribe();
		}
		
		if (app) {
			app.destroy(true, { children: true, texture: true, textureSource: true });
		}
		
		if (resizeObserver && canvasContainer) {
			resizeObserver.unobserve(canvasContainer);
		}
	});
	
	/**
	 * Compute a safe renderer resolution (DPR) that prevents overly large canvas backing store dimensions.
	 */
	function computeResolution(cssWidth: number): number {
		let dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, MAX_DPR) : 1;
		// If the backing store would exceed our limit, reduce dpr accordingly
		if (cssWidth * dpr > MAX_BACKING_SIZE) {
			dpr = Math.max(1, Math.floor(MAX_BACKING_SIZE / cssWidth));
		}
		return dpr;
	}
	
	/**
	 * Resize canvas to container keeping the logical world units.
	 * Strategy:
	 * - Compute cssWidth from container and derive cssHeight to preserve aspect ratio.
	 * - Compute currentScale = cssWidth / CANVAS_WIDTH.
	 * - Set renderer resolution and resize renderer to css dimensions (app.renderer.resize(cssW, cssH));
	 * - Scale stage to map world units to renderer units using app.stage.scale.set(currentScale).
	 * - Update viewport, pan limits, and reapply stage translation.
	 */
	function resizeCanvasToContainer(): void {
		if (!app || !canvasContainer) return;
		
		// Container CSS size
		const rect = canvasContainer.getBoundingClientRect();
		const cssWidth = Math.max(1, Math.round(rect.width));
		// Maintain the aspect ratio of the logical canvas
		const cssHeight = Math.max(1, Math.round((CANVAS_HEIGHT / CANVAS_WIDTH) * cssWidth));
		
		// Prevent backing store from being huge; compute a safe resolution
		const resolution = computeResolution(cssWidth);
		app.renderer.resolution = resolution;
		
		// Resize renderer in CSS layout units — autoDensity will adjust backing store size by resolution
		app.renderer.resize(cssWidth, cssHeight);
		
		// Compute CSS->world scale (css px per world unit)
		currentScale = cssWidth / CANVAS_WIDTH;
		app.stage.scale.set(currentScale, currentScale);
		
		// Apply layout sizes to the view (CSS) directly so layout engines know the canvas height
		canvasContainer.style.height = cssHeight + 'px';
		app.view.style.width = cssWidth + 'px';
		app.view.style.height = cssHeight + 'px';
		
		// Update viewport and pan value clamping
		viewportWidth = cssWidth;
		viewportHeight = cssHeight;
		const viewportHeightWorld = viewportHeight / currentScale;
		maxPanY = Math.max(0, CANVAS_HEIGHT - viewportHeightWorld);
		
		// Clamp pan into world bounds
		panX = Math.max(MIN_PAN_X, Math.min(MAX_PAN_X, panX));
		panY = Math.max(MIN_PAN_Y, Math.min(maxPanY, panY));
		
		// Apply stage translation using scaled (renderer) units
		app.stage.x = -panX * currentScale;
		app.stage.y = -panY * currentScale;
	}
	
	/**
	 * Convert client (screen) coordinates to world coordinates
	 */
	function screenToWorld(clientX: number, clientY: number) {
		if (!canvasContainer) return { x: 0, y: 0 };
		const rect = canvasContainer.getBoundingClientRect();
		const xCss = clientX - rect.left;
		const yCss = clientY - rect.top;
		const xWorld = panX + xCss / currentScale;
		const yWorld = panY + yCss / currentScale;
		return { x: xWorld, y: yWorld };
	}
	
	/**
	 * Handle pointer or mouse movement for edge-scrolling and interactions
	 */
	function handlePointerMove(event: PointerEvent | MouseEvent): void {
		if (!canvasContainer) return;
		const rect = canvasContainer.getBoundingClientRect();
		mouseX = (event as PointerEvent).clientX - rect.left; // CSS px
		mouseY = (event as PointerEvent).clientY - rect.top; // CSS px
		
		// Compute world coordinates as well, helpful for interactions
		const world = screenToWorld((event as PointerEvent).clientX, (event as PointerEvent).clientY);
		mouseXWorld = world.x;
		mouseYWorld = world.y;
	}
	
	function handlePointerLeave(): void {
		mouseX = 0;
		mouseY = 0;
	}
	
	// Backwards-compatible mouse handlers
	function handleMouseMove(event: MouseEvent): void {
		handlePointerMove(event);
	}
	
	function handleMouseLeave(): void {
		handlePointerLeave();
	}
	
	/**
	 * Update pan based on mouse position (edge-scrolling)
	 * Disabled when menus are open
	 */
	function updatePan(): void {
		// Disable panning when menu is open
		if (!app || mouseX === 0 || mouseY === 0 || isMenuOpen) return;
		
		let panDeltaX = 0; // world units
		let panDeltaY = 0; // world units
		
		// Edge detection in CSS px; pan speed is expressed in world units
		// Left edge
		if (mouseX < EDGE_SCROLL_ZONE) {
			const intensity = 1 - (mouseX / EDGE_SCROLL_ZONE);
			panDeltaX = -intensity * MAX_SCROLL_SPEED;
		}
		// Right edge
		else if (mouseX > viewportWidth - EDGE_SCROLL_ZONE) {
			const intensity = (mouseX - (viewportWidth - EDGE_SCROLL_ZONE)) / EDGE_SCROLL_ZONE;
			panDeltaX = intensity * MAX_SCROLL_SPEED;
		}
		
		// Top edge
		if (mouseY < EDGE_SCROLL_ZONE) {
			const intensity = 1 - (mouseY / EDGE_SCROLL_ZONE);
			panDeltaY = -intensity * MAX_SCROLL_SPEED;
		}
		// Bottom edge
		else if (mouseY > viewportHeight - EDGE_SCROLL_ZONE) {
			const intensity = (mouseY - (viewportHeight - EDGE_SCROLL_ZONE)) / EDGE_SCROLL_ZONE;
			panDeltaY = intensity * MAX_SCROLL_SPEED;
		}
		
		// Apply pan with clamping (world units)
		panX = Math.max(MIN_PAN_X, Math.min(MAX_PAN_X, panX + panDeltaX));
		panY = Math.max(MIN_PAN_Y, Math.min(maxPanY, panY + panDeltaY));
		
		// Update stage position (scaled units)
		app.stage.x = -panX * currentScale;
		app.stage.y = -panY * currentScale;
		
		// Update store for debug panel
		updateViewport(panX, panY);
	}
	
	/**
	 * Draw the base at the bottom center
	 */
	function drawBase(): void {
		if (!app) return;
		
		baseGraphics = new Graphics();
		baseGraphics.rect(BASE_X - 40, BASE_Y - 30, 80, 30);
		baseGraphics.fill({ color: 0x45a29e }); // Lumina cyan
		baseGraphics.stroke({ width: 2, color: 0xc5c6c7 }); // Ethereal mist border
		
		staticLayer.addChild(baseGraphics);
		
		// Label
		const label = new Text({
			text: 'BASE',
			style: {
				fontFamily: 'monospace',
				fontSize: 12,
				fill: 0xffffff
			}
		});
		label.x = BASE_X;
		label.y = BASE_Y - 50;
		label.anchor.set(0.5);
		staticLayer.addChild(label);
	}
	
	/**
	 * Draw all mines from the store
	 */
	function drawMines(): void {
		if (!app) return;
		
		currentState.mines.forEach((mine) => {
			const graphic = new Graphics();
			graphic.circle(0, 0, 25);
			graphic.fill({ color: mine.color });
			graphic.stroke({ width: 2, color: 0xc5c6c7 });
			graphic.x = mine.x;
			graphic.y = mine.y;
			
			staticLayer.addChild(graphic);
			mineGraphics[mine.id] = graphic;
			
			// Label
			const label = new Text({
				text: mine.type.toUpperCase(),
				style: {
					fontFamily: 'monospace',
					fontSize: 10,
					fill: 0xffffff
				}
			});
			label.x = mine.x;
			label.y = mine.y + 35;
			label.anchor.set(0.5);
			staticLayer.addChild(label);
		});
	}
	
	/**
	 * Draw all drones from the store
	 */
	function drawDrones(): void {
		if (!app) return;
		
		currentState.drones.forEach((drone) => {
			if (!droneGraphics[drone.id]) {
				// Create new drone graphic
				const graphic = new Graphics();
				graphic.circle(0, 0, 8);
				graphic.fill({ color: 0xffffff });
				graphic.stroke({ width: 1, color: 0x45a29e });
				
				droneLayer.addChild(graphic);
				droneGraphics[drone.id] = graphic;
				
				// Debug label (shows state)
				const label = new Text({
					text: drone.state,
					style: {
						fontFamily: 'monospace',
						fontSize: 8,
						fill: 0xffffff
					}
				});
				label.anchor.set(0.5);
				droneLayer.addChild(label);
				droneLabels[drone.id] = label;
			}
			
			// Update position and label
			const graphic = droneGraphics[drone.id];
			graphic.x = drone.x;
			graphic.y = drone.y;
			
			const label = droneLabels[drone.id];
			label.text = drone.state;
			label.x = drone.x;
			label.y = drone.y - 15;
		});
		
		// Remove drones that no longer exist
		Object.keys(droneGraphics).forEach((droneId) => {
			if (!currentState.drones.find((d) => d.id === droneId)) {
				droneLayer.removeChild(droneGraphics[droneId]);
				droneLayer.removeChild(droneLabels[droneId]);
				delete droneGraphics[droneId];
				delete droneLabels[droneId];
				delete droneTimers[droneId];
			}
		});
	}
	
	/**
	 * Update drone FSM and movement
	 */
	function updateDroneStates(deltaTime: number): void {
		currentState.drones.forEach((drone) => {
			const speed = currentState.config.droneSpeed * (deltaTime / 16.67); // Normalize to 60 FPS
			
			switch (drone.state) {
				case 'idle':
					// Transition to moving_to_source if has target
					if (drone.targetMineId) {
						updateDrone(drone.id, { state: 'moving_to_source' });
					}
					break;
				
				case 'moving_to_source':
					// Move towards target mine
					if (drone.targetMineId) {
						const mine = getMineById(drone.targetMineId);
						if (mine) {
							const distance = calculateDistance(drone.x, drone.y, mine.x, mine.y);
							
							if (distance <= COLLECTION_DISTANCE) {
								// Arrived at mine, start collecting
								updateDrone(drone.id, { state: 'collecting' });
								droneTimers[drone.id] = Date.now();
							} else {
								// Move towards mine
								const delta = calculateMovementDelta(drone.x, drone.y, mine.x, mine.y, speed);
								updateDrone(drone.id, {
									x: drone.x + delta.x,
									y: drone.y + delta.y
								});
							}
						}
					}
					break;
				
				case 'collecting':
					// Wait for collection time, then transition to returning
					if (Date.now() - (droneTimers[drone.id] || 0) >= COLLECTION_TIME) {
						const mine = drone.targetMineId ? getMineById(drone.targetMineId) : null;
						if (mine) {
							updateDrone(drone.id, {
								state: 'returning',
								payload: currentState.config.droneCapacity,
								payloadType: mine.type
							});
						}
					}
					break;
				
				case 'returning':
					// Move towards base
					const distanceToBase = calculateDistance(drone.x, drone.y, BASE_X, BASE_Y);
					
					if (distanceToBase <= COLLECTION_DISTANCE) {
						// Arrived at base, start depositing
						updateDrone(drone.id, { state: 'depositing' });
						droneTimers[drone.id] = Date.now();
					} else {
						// Move towards base
						const delta = calculateMovementDelta(drone.x, drone.y, BASE_X, BASE_Y, speed);
						updateDrone(drone.id, {
							x: drone.x + delta.x,
							y: drone.y + delta.y
						});
					}
					break;
				
				case 'depositing':
					// Wait for deposit time, then deposit and return to moving_to_source
					if (Date.now() - (droneTimers[drone.id] || 0) >= DEPOSIT_TIME) {
						if (drone.payloadType && drone.payload > 0) {
							depositResource(drone.payloadType, drone.payload);
						}
						
						updateDrone(drone.id, {
							state: 'moving_to_source',
							payload: 0,
							payloadType: undefined
						});
					}
					break;
			}
		});
	}
	
	/**
	 * Game loop - runs at 60 FPS
	 */
	let lastTime = 0;
	function gameLoop(currentTime: number): void {
		if (!app) return;
		
		const deltaTime = lastTime ? currentTime - lastTime : 16.67;
		lastTime = currentTime;
		
		// Update panning based on mouse position
		updatePan();
		
		// Update drone states and movement
		updateDroneStates(deltaTime);
		
		// Redraw drones (positions updated by FSM)
		drawDrones();
		
		// Continue loop
		animationFrameId = requestAnimationFrame(gameLoop);
	}
	
	function startGameLoop(): void {
		lastTime = 0;
		animationFrameId = requestAnimationFrame(gameLoop);
	}
</script>

<div class="game-canvas-wrapper">
	<div 
		bind:this={canvasContainer} 
		class="canvas-container"
		onmousemove={handleMouseMove}
		onmouseleave={handleMouseLeave}
		onpointermove={handlePointerMove}
		onpointerleave={handlePointerLeave}
		role="img"
		aria-label="Game canvas with interactive elements"
	></div>
</div>

<style>
	.game-canvas-wrapper {
		position: relative;
		display: flex;
		justify-content: center;
		align-items: center;
	}
	
	.canvas-container {
		width: 100%;
		max-width: 900px;
		height: auto;
		margin: 0 auto;
		/* Height is computed dynamically in script to preserve aspect ratio */
		cursor: grab;
		/* Don't let the browser intercept touch drags */
		touch-action: none;
		user-select: none;
	}
	
	.canvas-container:active {
		cursor: grabbing;
	}
	
	.canvas-container :global(canvas) {
		display: block;
		width: 100%;
		height: 100%;
	}
</style>
