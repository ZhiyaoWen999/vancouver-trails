# Vancouver Trails

A little piece of Vancouver you can explore from anywhere.

Walk along the Stanley Park Seawall, cross the Lynn Canyon Suspension Bridge, kayak through Deep Cove, or watch the stars above Garibaldi Lake.

Built with Three.js and real-world elevation data.

**[Play in your browser](https://zhiyaowen999.github.io/vancouver-trails/)** · [Watch the 51-second video](https://zhiyaowen999.github.io/vancouver-trails/Vancouver-Trails.mp4) · [Download the offline game](https://raw.githubusercontent.com/ZhiyaoWen999/vancouver-trails/master/index.html)

[![All sixteen locations in Vancouver Trails](Vancouver-Trails.jpg)](https://zhiyaowen999.github.io/vancouver-trails/)

## Features

- 16 explorable locations across Vancouver and British Columbia
- Real-world terrain using LiDAR and Copernicus DEM
- Dynamic weather, seasons, wet rain reflections, and day-night cycles
- Mobi waterfront biking (**B** key), alpine and seaside camping, and English Bay night fireworks
- Interactive activities and spatial audio
- Free exploration and adjustable walking speed
- Default English interface with a Chinese language toggle
- Fully offline, no installation required

## Tech Stack

| Component | Technology |
| --- | --- |
| Rendering | Three.js / WebGL 2 |
| Terrain | LidarBC / Copernicus DEM |
| Water & Lighting | Custom GLSL shaders |
| Audio | Web Audio API |
| Data Processing | Python / NumPy |

## Getting Started

[Play online](https://zhiyaowen999.github.io/vancouver-trails/) or download [index.html](https://github.com/ZhiyaoWen999/vancouver-trails/blob/master/index.html) with GitHub's **Download raw file** button and open it in Chrome or Edge. All runtime assets are embedded. The interface opens in English by default; use the language button in the top-right corner to switch to Chinese.

Drag to look around. Press **Space** to walk, **B** to ride a Mobi bike on waterfront routes, **M** to change locations, **F** for free movement and **V** to toggle sound. The sun button controls weather, rain reflections, and time of day (try night at English Bay for fireworks). Try the yellow action button at each location, including alpine and seaside camping spots.

## Build from source

Run `node build.cjs index.html` from the repository root. No package installation is required for this step. The individual modules, compressed elevation samples, map images and vendored Three.js build are in [dist](dist). For the optional local checks and video tools, use `node build.cjs` first to generate `Vancouver-Explorer.html`, then see the [technical notes in Chinese](NOTES.zh-CN.md).

## Terrain and credits

The sixteen scenes cover separate, short trail segments with about 1.65 km of paths in total. The elevation grids come from LidarBC (seven locations) and Copernicus GLO-30 (nine locations). Trails, buildings, plants, activity, lighting and water are approximations. Some textures and backdrops use generated imagery. Ambient sounds and footsteps are synthesized in the browser. This is a simulation for exploration. Use official trail information for real trips.

- [Source tile list](sources.txt) · [LidarBC](https://lidar.gov.bc.ca/) · [Copernicus DEM](https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM)
- [Three.js license](dist/vendor/LICENSE)

Contains information licensed under the [Open Government License – British Columbia](https://pub.data.gov.bc.ca/license/OGL-vbc2.0.pdf). The Province of British Columbia does not endorse this demonstration.

produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA. All rights reserved.
