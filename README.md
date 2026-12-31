# Lights Out
A realistic third-person cockroach game that runs in the browser: 142 missions in ten places.

- `index.html`, `js/`: the game. `assets/`: models, people, motion capture and baked light.
- `js/missions.js` holds the 142 missions and the upgrades, `js/rooms.js` the ten places (food, hiding places, where people stand). Both are plain data and easy to change. Progress is saved by a mission's position in the list, so add new ones at the end.
- `js/human.js` and `js/motion.js` move the people, `js/hazards.js` holds the robot vacuum, mousetraps, bug spray and special goals.
- `js/war.js` runs the 42 revenge missions and `js/props.js` makes their objects. Each place lists its plots in `extra` (objects) and `war.jobs` in `js/rooms.js`; a mission picks some of them with `war: { need, jobs }` in `js/missions.js`. `need` is how many scares make the human run, and `any: 1` means each plot counts once. Kinds of plot: put something into something, leave something on the floor, chew, push off an edge, scratch, ring, write, lead the family, and get something smashed.
- `js/audio.js`: sound. Steps, scrapes and hums are made in code; voices are real recordings in `assets/sound`.
- `js/phone.js`: phones. Turns the page to landscape, asks for full screen, reads finger positions and shrinks the pictures to fit a phone's memory.
- `source/`: Blender scripts. `room.py` builds a place, bakes its light and exports it (each `room_<name>.py` holds what is inside); `human.py` converts the people; `motion.py` packs the motion capture and `motion_merge.py` joins two packs; `fall.py` adds the falls from the CMU motion capture files; `pack.py` packs the light.

To run it on your computer: open a terminal in this folder, run `python3 -m http.server 8000`, then visit http://localhost:8000. It needs an internet connection for three.js and fonts.

Credits
- Furniture, objects and surface textures: Poly Haven (CC0).
- People and motion capture: Microsoft Rocketbox Avatar Library, Copyright (c) Microsoft Corporation, MIT License (full text in `assets/people/LICENSE.txt`).
- Libraries: three.js and three-mesh-bvh (MIT). Fonts: Oswald and Figtree (OFL).
- Falls, getting up, swatting and hopping: the data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217. BVH conversion by Bruce Hahne.
- Voices, breaking glass, thuds and similar sounds: real recordings from Freesound through the FSD50K dataset, CC0 or CC BY 3.0. Every recording and its author is listed in `assets/sound/CREDITS.md`; keep that file with the game.
- The cockroach, places, lighting and the other sounds were made for this game.
