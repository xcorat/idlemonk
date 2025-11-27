That's an excellent next step. Focusing on the main interface ensures a solid foundation for the user experience.

Here is the **UI Main Interface Design Document** for **AetherMonk**, keeping the minimal HUD and the "Dark Ethereal" aesthetic central.

---

## 🌌 1. UI Design Philosophy: The Pilot's Visor

The interface must reinforce the "psyspace" isolation theme. It is not an integrated desktop UI; it is an augmented display projected onto the explorer's environment.

* **Aesthetic:** Glitching, Low-Opacity Glass (via `backdrop-filter`), High-Contrast Neon Text.
* **Color Use:** The primary UI color is **Lumina Cyan** (`#45a29e`), used for live data and interactive elements. Secondary data uses **Ethereal Mist** (`#c5c6c7`).
* **Font:** Monospace (`'Courier New', monospace`) to simulate a terminal or old-school tactical readout.
* **Layout:** All HUD elements are anchored to the edges, leaving the vast, cracked terrain (the game canvas) unobstructed.

---

## 2. Main Interface Layout & Coordinates

The design assumes a fixed viewport of **900px wide by 1600px tall** (mobile portrait orientation).

| Element | Position | Anchor | Size (Approx) | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| **A. Background** | Full Screen | N/A | 900x1600px | Sets atmosphere; fixed static image with CSS filter. |
| **B. Game Canvas** | Full Screen | N/A | 900x1600px | Dynamic layer for Drones, Mines, and Base sprites. Transparent. |
| **C. Resource Panel** | Top-Left | `top: 20px`, `left: 20px` | Adaptive Width | Displays accumulated resources. |
| **D. Control Panel** | Bottom-Center | `bottom: 20px`, `center` | 90% Width | Primary action buttons (Upgrades, Fabrication). |



---

## 3. Component Breakdown

### 3.1. 💫 Resource Panel (C)
This panel provides critical mission data at a glance.

* **Structure:** A horizontal arrangement of resource cards.
* **Style:** Dark background with high opacity (`rgba(11, 12, 16, 0.8)`). A 3px colored line accent on the left border matches the resource color.
* **Data Fields:**
    * **LUMINA Card:**
        * *Label:* `LUMINA` (Ethereal Mist text)
        * *Value:* `12,450` (Large, bold Lumina Cyan text)
        * *Accent:* Left border line is **Lumina Cyan**.
    * **NEBULA Card:** (Appears only once unlocked/deposited)
        * *Label:* `NEBULA`
        * *Value:* `5` (Large, bold Nebula Purple text)
        * *Accent:* Left border line is **Nebula Purple**.

### 3.2. 🛰️ Control Panel (D)
This is the primary user interaction area for investment and upgrades. It sits flush at the bottom edge.

* **Structure:** A flexible row of buttons, currently featuring two core actions.
* **Style:** Dark background, bordered in Lumina Cyan. Uses the `pointer-events: auto` override to ensure the buttons are clickable despite the Canvas overlay.
* **Elements:**
    * **"OVERCLOCK DRONES" Button:**
        * *Purpose:* Increases global drone speed.
        * *Display:* Two-line text (`OVERCLOCK DRONES` / `50 LUMINA`).
        * *State:* **Disabled** if `game.resources.lumina < 50`.
    * **"FABRICATE DRONE" Button:**
        * *Purpose:* Increases drone count.
        * *Display:* Two-line text (`FABRICATE DRONE` / `100 LUMINA`).
        * *State:* **Disabled** if `game.resources.lumina < 100`.

### 3.3. ✨ The Canvas Layer (B)
While not strictly UI, the objects drawn here are crucial to the main view and must adhere to the palette.

* **Base:** A muted, dark-gray square centered at the bottom, marked by a faint **Lumina Cyan** perimeter line.
* **Mines (Crystals):** Visually represented as subtle glowing hotspots. They use the resource color (Cyan or Purple) but with low alpha/blur to appear translucent and energetic.
* **Drones:** Small, bright white/cyan dots. When loaded, they feature a visible **payload ring** (Cyan or Purple) that indicates their current cargo and destination.

---

## 4. UX & Accessibility Notes (MVP)

* **Action Confirmation:** Since this is an idle game, button presses have immediate feedback (resource numbers update, button state changes). No confirmation dialogues are needed for the MVP upgrades.
* **Clickability:** The button padding is large enough for mobile use. The buttons are in the absolute bottom corner, minimizing the risk of accidentally clicking them while interacting with the map (though the map is currently not interactive).
* **Dark Mode Compliance:** The design is inherently dark mode. All foreground colors are designed to stand out against the deep charcoal background.

Would you like me to draft a simple **Interaction Flow Diagram** for the "Overclock Drones" action, detailing the state changes?