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
		depositResource
	} from '$lib/store/gameStore';
	
	// Canvas configuration
	const CANVAS_WIDTH = 900;
	const CANVAS_HEIGHT = 1600;
	const BASE_X = 450;
	const BASE_Y = 1400;
	const COLLECTION_DISTANCE = 5; // Distance threshold for state transitions
	const COLLECTION_TIME = 1000; // Time to collect resources (ms)
	const DEPOSIT_TIME = 500; // Time to deposit resources (ms)
	
	let canvasContainer: HTMLDivElement;
	let app: Application | null = null;
	let animationFrameId: number | null = null;
	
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
	
	onMount(async () => {
		// Initialize Pixi Application
		app = new Application();
		await app.init({
			width: CANVAS_WIDTH,
			height: CANVAS_HEIGHT,
			backgroundAlpha: 0, // Transparent background
			antialias: true,
			resolution: window.devicePixelRatio || 1,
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
		
		// Start game loop
		startGameLoop();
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
	});
	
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
	<div bind:this={canvasContainer} class="canvas-container"></div>
</div>

<style>
	.game-canvas-wrapper {
		position: relative;
		width: 100%;
		height: 100%;
		display: flex;
		justify-content: center;
		align-items: center;
	}
	
	.canvas-container {
		width: 900px;
		height: 1600px;
		max-width: 100%;
		max-height: 100%;
	}
	
	.canvas-container :global(canvas) {
		display: block;
		width: 100%;
		height: 100%;
	}
</style>
