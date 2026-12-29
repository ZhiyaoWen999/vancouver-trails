# Vancouver Trails

A little piece of Vancouver you can explore from anywhere.

Walk the Stanley Park Seawall, kayak through Deep Cove, visit the fishing boats in Steveston or spend a night camping beside Alouette Lake in Golden Ears Park.

Built with Three.js and real-world elevation data.

**[Play in your browser](https://zhiyaowen999.github.io/vancouver-trails/)** · [Watch the 19-stop tour (1:36)](https://zhiyaowen999.github.io/vancouver-trails/Vancouver-Trails.mp4) · [Download the offline game](https://raw.githubusercontent.com/ZhiyaoWen999/vancouver-trails/master/index.html)

[![All 19 locations in Vancouver Trails](Vancouver-Trails.jpg)](https://zhiyaowen999.github.io/vancouver-trails/)

## Features

- 19 explorable locations across Vancouver and British Columbia
- Real-world terrain using LiDAR and Copernicus DEM
- Dynamic weather, seasons, wet rain reflections, and day-night cycles
- Mobi waterfront biking (**B** key), three interactive campsites, and English Bay night fireworks
- A walkable stationery and tea shop in Steveston, with a writing desk and a tea sample drawer
- Manual canoeing on Alouette Lake with first-person and chase views, paddle strokes and positional sound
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

[Play online](https://zhiyaowen999.github.io/vancouver-trails/) or download [index.html](https://github.com/ZhiyaoWen999/vancouver-trails/blob/master/index.html) with GitHub's **Download raw file** button and open it in Chrome or Edge. All runtime assets are embedded. The interface opens in English by default. Use the language button in the top-right corner to switch to Chinese.

Drag to look around. Press **Space** to walk, **B** to ride a Mobi bike on waterfront routes, **M** to change locations, **F** for free movement and **V** to toggle sound. The sun button controls weather, rain reflections, and time of day (try night at English Bay for fireworks). Try the yellow action button at each location, including three interactive campsites.

When you select a place online, the address updates. Copy the URL to send someone straight to that location.

### Three new stops

- **[17 · Steveston Fisherman’s Wharf](https://zhiyaowen999.github.io/vancouver-trails/#steveston)** — Start on Moncton Street at Nikaido. Open **Shops** (**G**) to find the village businesses, the fishing boats or Pajo’s separate floating restaurant. Choose **Free walk** on the sales float to go about 50 m farther along the outer dock. Look for seals between the boats. Switch to spring to see spot prawns on ice.
- **[18 · White Rock Pier](https://zhiyaowen999.github.io/vancouver-trails/#whiterock)** — Walk the pier, watch the anglers and try **Lift crab trap** to see a Dungeness crab up close.
- **[19 · Golden Ears](https://zhiyaowen999.github.io/vancouver-trails/#golden)** — Follow the 286 m forest path to Alouette Lake or choose **Lakeside camp**. Pitch a tent at North Beach, light the lantern, stow food and watch dawn break by the canoe. **Back to trail** restores your earlier position and time.

### Inside Nikaido

Select the shop door, choose **Enter Nikaido** or press **E** near the entrance. You can also use **F** and walk forward through the door. Inside, drag to look around and use **W A S D** or the touch arrows to move.

- Use **Next display** (**Q**) to visit 12 displays. Look for fountain pens, a sample book, cards and journals, craft supplies, pencils, washi tape, cutting tools, stamps, loose leaf tea, teaware, the counter and the drawer cabinet.
- Pick a pen from the trays or select **Inspect pen** on the writing page. Drag to turn it or use the arrow keys. **Nib close-up** shows the split tip and the feed underneath.
- Click the open notebook or press **I**. Draw with a mouse, finger or stylus in five ink colours. **Save PNG** downloads your page at 1656 × 1176. **View on desk** transfers the marks to the 3D notebook. They last until you leave the Steveston scene.
- Pick a stamp at the display or use **J**. Choose a paw print, maple leaf, mountain or fishing boat, then tap the page to stamp it. You can switch back to the pen on the same page.
- Select **Meet Billy** or press **H** to look at the brown dachshund by the door. Use **N** to switch between the window, the mat and a portrait. Scroll or pinch to zoom. Tap Billy or press **H** again to watch him get up, walk over and sniff. Use the camera or press **P** to save a PNG without controls. Photo resolution depends on the device.
- At the back, select the Sencha sample drawer or use **T** to open and close it. Walk back onto the street or choose **Exit shop** (**E** or **Escape**).

### Paddling at Golden Ears

Choose **Canoe** or press **C** from the trail or the dawn campsite. Use **W** to paddle, **S** to brake and reverse and **A/D** to steer. The on-screen controls also work by touch. **Q** changes the camera and **Space** follows a loop. Steering takes back control. **C** or **Escape** returns you to land.

## Build from source

Run `node build.cjs index.html` from the repository root. No package installation is required for this step. The individual modules, compressed elevation samples, map images and vendored Three.js build are in [dist](dist). Run `node check-experiences.cjs` for map, doorway, furniture, pier and canoe checks. For an optional check of the terrain, run `python validate.py` with NumPy and Pillow. With Playwright and Chromium installed, `node verify.cjs` exercises the interface. Set `TRAIL_SMOKE=1` for an on-demand WebGL pass through all locations and `TRAIL_CHROME` to use an existing Chromium executable. See the [technical notes in Chinese](NOTES.zh-CN.md).

## Terrain and credits

The 19 scenes contain 2.332 km of separate, illustrative routes. Ten locations use LidarBC and nine use Copernicus GLO-30. Eight have an optional surface overlay in Terrain mode. Trails, buildings, plants, activity, lighting and water are approximations. Some textures and backdrops use generated imagery. Ambient sounds and footsteps are synthesized in the browser. This is a simulation for exploration. Use official trail information for real trips.

- [Source tile list](sources.txt) · [LidarBC](https://lidar.gov.bc.ca/) · [Copernicus DEM](https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM)
- [Three.js license](dist/vendor/LICENSE)

Contains information licensed under the [Open Government License – British Columbia](https://pub.data.gov.bc.ca/license/OGL-vbc2.0.pdf). The Province of British Columbia does not endorse this demonstration.

produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA. All rights reserved.

Contains modified Copernicus Sentinel data (2024). Coast and mountain colour is derived from [Sentinel-2 L2A](https://registry.opendata.aws/sentinel-2-l2a-cogs/) imagery from 16 July, 4 September and 6 September. Seasonal lighting and snow are simulated. Six simplified rock scans, four terrain materials and the Kloofendal sky are from [Poly Haven](https://polyhaven.com/license) under CC0. Asset names and processing steps are in `bake_outcrops.py`, `bake_scenery.sh` and `bake_landcover.py`.

### Golden Ears Park

The route descends about 38 m through the forest near the Gold Creek delta. [BC Parks photos](https://bcparks.ca/golden-ears-park/) and the [North Beach campground map](https://nrs.objectstore.gov.bc.ca/kuwyyf/golden_ears_campground_map_north_beach_f98db48604.pdf) informed the shoreline and camp. The trail, campsite and boats are illustrative. Check the park's current notices, maps and reservation rules before visiting.

`bake_golden.py` crops the 2016 LidarBC ground grid and combines two LAZ surface tiles at 1 m resolution. Each cell records the highest observed surface point. Missing observations remain unfilled in the source grids. Farther ridges use Copernicus DEM. The packed terrain for the other 18 routes is independent of these crops.

### City, coast and alpine scenes

The skyline uses approximate building envelopes extracted from LidarBC ground and surface surveys. Rooflines, windows, balconies, traffic lights and waterfront reflections are modelled. Deep Cove uses terrain and canopy samples around Indian Arm. Photos of [Quarry Rock](https://www.vancouvertrails.com/images/photos/quarry-rock-5.jpg) and the [Wedgemount hut](https://www.vancouvertrails.com/images/photos/wedgemount-lake-6.jpg) informed the models. The Joffre lake boardwalk is a scenic reconstruction.

### Steveston reference notes

The 225 m walk starts on Moncton Street, turns onto Second Avenue, crosses Bayview Street and descends to the sales float. The 625 × 625 m crop uses the 17 February 2024 LidarBC DEM tiles 092G015 1_1_3 and 1_3_1. The original central 401 × 401 samples are unchanged. Walkable grades, decks, doorways and boat berths are modelled separately.

The [village data](dist/steveston-map.js) contains 18 shop locations, 93 building outlines and nearby street and pier lines. Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). To regenerate, save the [OSM extract](https://api.openstreetmap.org/api/0.6/map?bbox=-123.1902,49.1213,-123.1807,49.1273) and run `python bake_steveston.py steveston.osm`. OSM is updated over time. Viewpoints face each business from the walking area.

Nikaido occupies unit 150 at 3580 Moncton Street. The [storefront](https://nikaidotea.com/pages/contact), [interior and display photos](https://nikaidotea.com/pages/about-us) and [stationery selection](https://nikaidotea.com/pages/pen-stationery-brands) informed the reconstruction. The floor plan, fixtures, sample pen, product designs and stock are an interpretation. The other businesses have exterior or counter views.

The dog is an animated 3D model. Nikaido’s [window photo](https://nikaidotea.com/cdn/shop/files/billy.jpg?v=1666564739) and [photo of Billy on the mat](https://www.instagram.com/p/B_iIru4hNXM/) guided his profile, colouring, collar and the entrance mat. The [Vancouver Pen Club](https://www.vancouverpenclub.com/2020/08/newest-acquisitions-virtual-show-tell.html) linked to the second photo. The portrait and movements are interpretations. The game contains no copies of those photographs.

Timothy’s features a gelato case, waffle cones and a flavour board based on [Tourism Richmond’s wharf photo](https://www.visitrichmondbc.com/blogs/food-drink/chill-out-with-richmonds-best-ice-cream-treats/).

Photo and business references include [Steveston Harbour Authority](https://stevestonharbour.com/fishermans-wharf/), [Pajo’s at the Wharf](https://www.pajos.com/pajos-at-the-wharf) and [Tourism Richmond’s village shop guide](https://www.visitrichmondbc.com/blogs/art-culture-history/10-cool-shops-in-steveston/). Signs and buildings are drawn locally.

Three vessels sell sockeye salmon, shrimp and octopus from their sterns. Spring represents the [commercial spot prawn season](https://www.bcprawns.ca/when-we-harvest), typically early May through mid to late June. Switch to summer, fall or winter to see humpback shrimp. The season changes the two signs, catch on ice and vendor’s tray together. The stock and vendors are illustrative. The models use [Steveston Spot Prawns](https://stevestonspotprawns.com/) and the Washington Department of Fish and Wildlife photos of [spot prawns](https://wdfw.wa.gov/species-habitats/species/pandalus-platyceros) and [coonstripe shrimp](https://wdfw.wa.gov/species-habitats/species/pandalus-danae-pandalus-hypsinotus-pandalus-goniurus) as visual references.

### White Rock Pier

The last 168 m of the walk use a 1 m LidarBC DEM and surface model from 24 November 2023. The deck profile follows samples of the pier surface. Fixtures, people and the far shore are modelled approximations. The [Explore White Rock pier photo](https://explorewhiterock.com/see-and-do/white-rock-pier/) informed the lamp posts and landing. Choose **Lift crab trap** for a simulated Dungeness crab inspection and return. The simulation makes no claim about current fishing access or regulations.

### Waterfront characters and wildlife

The waterfront actors have articulated arms and hands, eye and mouth movement, and distance-dependent mesh detail. The three vendors support the catch with both hands. The six pier anglers move with the rod and reel. The characters are fictional. Four head meshes, expression targets and cropped facial textures are derived from [MakeHuman Community CC0 assets](https://static.makehumancommunity.org/about/license.html), including work by Data Collection AB, Joel Palmius, Jonas Hauquier, jartur69 and the MakeHuman contributors. The ready-to-use assets live in `dist/harbour-heads.js`. To rebuild just the heads, install NumPy and Pillow, then run `python bake_waterfront_heads.py mpfb-2.0.6-rc2.zip makehuman_system_assets_cc0.zip skins02_cc0.zip` with the [MPFB release](https://files.makehumancommunity.org/releases/mpfb-2.0.6-rc2.zip), [system assets](https://files.makehumancommunity.org/asset_packs/makehuman_system_assets/makehuman_system_assets_cc0.zip) and [skin pack](https://files.makehumancommunity.org/asset_packs/skins02/skins02_cc0.zip). The offline game includes only the head regions.

Waterfront wildlife is modelled in code. The seal's body, whiskers, flippers and surface wake follow the same movement. Gulls turn, preen, glide and flap. The Dungeness crab steps along the trap wires and raises its claws. Visual references include the [Marine Mammal Center](https://www.marinemammalcenter.org/animal-care/learn-about-marine-mammals/pinnipeds/pacific-harbor-seal), [Monterey Bay Aquarium](https://www.montereybayaquarium.org/animals/animals-a-to-z/harbor-seal), [Audubon](https://www.audubon.org/field-guide/bird/glaucous-winged-gull), [Oregon Department of Fish and Wildlife](https://myodfw.com/crabbing-clamming/species/dungeness-crab) and [BC Live Spot Prawns & Seafood](https://bclivespotprawns.com/pages/about-us). The reference photos are not included in the game.
