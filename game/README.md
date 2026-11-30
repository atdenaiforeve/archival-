# Browser 3D Game — House Prototype

This directory contains the initial design package for a separate browser-based 3D game project.

**Isolation rule:** this project is intentionally not linked from the existing ARCHIVAL records website. Do not modify the root website, its navigation, service worker, document system, or existing Cloudflare integration as part of this prototype.

## First environment: single-storey house

- One ground floor, approximately 14 m × 11 m.
- Two bedrooms.
- Living and dining area.
- Kitchen.
- Bathroom with shower and basin.
- Separate toilet.
- Laundry and central hallway.
- Basic furniture and fixtures are positioned in the layout data.
- An optional basement is reserved as a future design only. It is not included in the playable/loaded scene.

## Files

- `design/house-layout.json` — coordinate-based room, opening, and furniture specification.
- `design/house-floorplan.svg` — static top-down concept plan for review.

## Technical direction

The intended target is a browser game using Three.js. The first 3D build should be procedural: generate floors, walls, openings, doors, windows, and simple furniture from the layout data. Blender is optional for later custom models, not a requirement for the first blockout.

No game code is loaded by the existing ARCHIVAL website. No deployment or integration is configured yet.

## Build order

1. Review and approve the floor plan.
2. Convert the layout data into procedural Three.js geometry.
3. Add collision and first-person movement.
4. Replace placeholder furniture with improved geometry/materials.
5. Add sound, lighting, and interactions.
6. Consider a separate basement scene only after the ground floor is stable.
