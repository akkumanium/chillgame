# Endless Summer

Double-click `dist/index.html` to play offline in a WebGL 2 browser. The world opens on the waterfront. Walk ahead to the pier, or turn around and follow the promenade to the beach. There are no goals or timers.

- Click the scene once to capture the mouse. Move the mouse to look and press Esc to release it. Browsers that block capture can still turn using the free cursor over the scene.
- WASD moves on land or in water. Hold Shift to go faster. The arrow keys also move and turn.
- Press E near Miso, the bucket of fish food, a bench or an indoor chair. You can also click the prompt. Press E again to stand. Miso walks between the seawall, village and pier, pausing for pets.
- All nine doors start closed. Face a door and press E to open or close it, then walk through normally. Leave a little space at the threshold.
- R cycles through sunny, cloudy and rainy weather. Use the weather icon at the top left or the menu in Settings to switch modes. Your choice is saved locally. Rain sounds softer indoors, especially with the door closed.
- Click in the scene or move to begin playback. M toggles sound. The radio buttons pause or skip a track. In Settings, adjust **General sounds** for the environment and interactions, and **Music** for the radio. Expand **More volume controls** to adjust Master, Waves and Rain. Press + or − to change the master volume. Levels are saved locally when browser storage is available.
- F toggles the pixel filter. Choose Fine, Classic or Chunky in Settings. The game remembers your choice. Filtered photos save as PNG to preserve the pixel edges.
- H hides the interface. P opens photo mode, Space saves a photo, and Esc returns to the game.
- On touchscreens use the left stick, drag elsewhere to look, and tap the prompts.

## Exploring the bay

Follow the promenade past the umbrella to the boardwalk for the southern beach, its pastel cottages and the hill at the far end. Walk into the water from any sloping beach or through the opening by the pier ladder. Swimming and floating are automatic. You can wade ashore or approach the ladder to return to the pier.

Swim toward the lighthouse and follow the flower-lined trail to its lookout. The rock arch leads to a second small island with palms. The red and white buoys mark the outer swimming limits. Explore four waterfront homes, four cottages across the boardwalk and the keeper’s cottage beside the lighthouse. The tower and distant hillside houses remain exterior scenery. Use **Settings → Back to start** to return to the waterfront.

## Development

Use Node 22.12 or later and run `npm ci`, then `npm run dev`. Run `npm run build` to package the whole game in one HTML file.

Three.js renders the scene, including procedurally modeled buildings, foliage, animals, and boats. The radio plays the supplied recordings in order and loops from With memories back to フィジーSunburst. The build embeds all three original audio streams, including two WebM/Opus tracks and one MP3. Web Audio mixes them with synthesized surf and effects. Playback needs no network connection or Blender installation.

The generated maps are checked into `assets`. To regenerate them, run `python tools/textures.py` with NumPy, SciPy and Pillow installed. For a local Edge smoke test after building, run `node tools/walk.mjs`. It exercises mouse capture and fallback, walking, swimming, island and pier access, interactions, the radio and photo downloads, and writes inspection screenshots to the project folder. Run `node tools/audio.mjs` to verify playback, automatic track changes, volume shortcuts and persisted levels. Run `node tools/shelter.mjs` to check weather, doors, all nine interiors and the roaming cat. Run `node tools/pixels.mjs` to check the filter and photo output.
