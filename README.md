# Vancouver Trails

**[Play in your browser](https://zhiyaowen999.github.io/vancouver-trails/)** · [Watch the original 20 stops (1:51)](https://zhiyaowen999.github.io/vancouver-trails/Vancouver-Trails.mp4) · [Play offline](#play-offline) · [中文指南](NOTES.zh-CN.md)

Explore 28 places in coastal British Columbia. Fly a seaplane from Vancouver to Victoria, drive Highway 99 to Whistler or walk the waterfront from the floats at Coal Harbour to the white sails of Canada Place. Three.js renders the landscape from LiDAR and Copernicus elevation data.

> **[Start at Coal Harbour](https://zhiyaowen999.github.io/vancouver-trails/#coal)** and press **E** to board the floatplane. Open **Trips** (**N**) to choose a longer journey or to connect to another activity.

> **[Explore Downtown Vancouver](https://zhiyaowen999.github.io/vancouver-trails/#downtown)** on foot, [ride the trolley](https://zhiyaowen999.github.io/vancouver-trails/#downtown-ride) or [see Theatre Row in the rain](https://zhiyaowen999.github.io/vancouver-trails/#downtown-neon).

> **[Step inside Nikaido](https://zhiyaowen999.github.io/vancouver-trails/#nikaido)** to try a fountain pen and meet Billy, the shop’s brown dachshund.<br>
> Already in Steveston? In **Walk** mode, press <kbd>E</kbd> anywhere or open **Shops** and choose **Enter Nikaido**.

[![All 28 locations, from Lions Gate Bridge to Whistler Village](Vancouver-Trails.jpg)](#all-28-places)

[All 28 places](#all-28-places) · [Connected journeys](#connected-journeys) · [Downtown](#downtown-vancouver) · [Inside Nikaido](#inside-nikaido) · [Wildlife journal](#wildlife-journal) · [Golden Ears canoe](#paddling-at-golden-ears) · [Controls](#controls) · [Build from source](#build-from-source) · [Terrain and credits](#terrain-and-credits)

## Getting Started

Open **Places** (<kbd>M</kbd>) to pick a destination. In **Walk**, drag to look around and tap the play button to follow the trail. Drag the progress bar to skip ahead. The interface starts in English. Select **中文** at the top right to switch languages.

When you find a place you like, copy the address to share it. [Steveston](https://zhiyaowen999.github.io/vancouver-trails/#steveston) starts on Moncton Street. [Nikaido](https://zhiyaowen999.github.io/vancouver-trails/#nikaido) opens inside the shop. Both are part of stop 17.

### Connected journeys

Open **Trips** (**N**) while walking at any of the 28 stops. Choose a local activity, jump to a nearby stop, or connect directly to another experience. The check-in count lasts for the tab session. Open **Places** (**M**) during a flight, drive, crossing, whale trip or downhill run to see your position and route. Select **◎** to centre the map.

- **Waterfront walk** · Follow the path east from Coal Harbour onto the Canadian Trail at Canada Place. Cross back on foot without changing worlds. Choose **Cruise deck** to go aboard. On deck, **C** changes the view between the harbour, pools, whole ship and bow. **Space** enters the [observation lounge](https://zhiyaowen999.github.io/vancouver-trails/#canada-lounge). Walk along the aisle with **W/S**, use **C** for the Five Sails or the coffee bar and press **Space** to return to the same spot on deck.
- **Island flight** · [Depart for Victoria](https://zhiyaowen999.github.io/vancouver-trails/#coal-victoria) or [fly north to Vancouver](https://zhiyaowen999.github.io/vancouver-trails/#victoria-coal). Hold **W** to add power. At 42 kt hold **↑** to lift off. **A/D** bank, **S** reduces power, **↓** lowers the nose and **Shift** brakes. Follow the bearing and keep clear of land. Level out near the water. **G** engages the autopilot and **J** cycles cruise rates up to 96×. Manual input takes over. Cruise slows near the water. The aircraft, course and velocity carry across a short loading break over the strait. After touchdown, press **T** for the whale boat or the cruise deck.
- **Practice flight** · [Fly around Burrard Inlet](https://zhiyaowen999.github.io/vancouver-trails/#coal-flight) in a separate local circuit. Use **C** for the cockpit and two other outside views. **L** sets up a landing approach. Look for **Next** on a flyby to visit a nearby stop. When visiting a place from a flight via **T**, **Trips** or **Places**, choose **Trips** → **Resume flight** to return at the same position, altitude and heading. The cruise multiplier resets to 1×. Starting a new flight or reloading the game clears the paused flight.
- **False Creek and the seawall** · Take the [water taxi](https://zhiyaowen999.github.io/vancouver-trails/#science-taxi) to Granville Island, press **T** to step ashore, then use **Trips** to make the return trip. **Ride Mobi** links Stanley Park, English Bay, Kitsilano, Granville Island and Science World. The bike continues at the next route after a scene change.
- **Road trip** · Choose the [car](https://zhiyaowen999.github.io/vancouver-trails/#highway-road) or [camper](https://zhiyaowen999.github.io/vancouver-trails/#highway-camper) for the 121 km route from Coal Harbour. Use **W/S** to accelerate and brake, **A/D** to steer and **C** for the driver's view. **G** toggles cruise control and **J** cycles through speeds up to 20×. **Space** skips ahead to park at the next stop. Press **T** to visit, then **N** → **Resume the Whistler drive** to rejoin at that exit. The separate 4.46 km drive at Lions Bay has its own pullouts.
- **Whistler** · Ride the village gondola to the upper station. Use **T** to change to Peak 2 Peak. **W/S** fast-forward or reverse, **Space** pauses and **C** changes seats. Switch to skis or a mountain bike, steer through the flags with **A/D**, and use **Space** to jump.

On a ride, **Esc** returns to the walk and **R** starts the activity again. On touchscreens use the labelled controls and drag the view. **P** saves a clean picture. Routes outside the shared waterfront and vehicle corridors use point-to-point transfers. See [survey and modelling notes](docs/pacific-sources.md) for the coverage of each route.

### Start at a particular moment

| Place | Open in the game |
| --- | --- |
| Coal Harbour | [Start in the cockpit](https://zhiyaowen999.github.io/vancouver-trails/#coal-cockpit) or [practise a water landing](https://zhiyaowen999.github.io/vancouver-trails/#coal-landing) |
| Canada Place | [See the sails at night](https://zhiyaowen999.github.io/vancouver-trails/#canada-lights) or [go inside the ship](https://zhiyaowen999.github.io/vancouver-trails/#canada-lounge) |
| Science World | [Start a night ride](https://zhiyaowen999.github.io/vancouver-trails/#science-cycle) or [take the water taxi](https://zhiyaowen999.github.io/vancouver-trails/#science-taxi) |
| English Bay and Kitsilano | [Watch the fireworks](https://zhiyaowen999.github.io/vancouver-trails/#bay-fireworks) or [stop for sunset](https://zhiyaowen999.github.io/vancouver-trails/#kits-sunset) |
| Queen Elizabeth Park | [Look north over the city](https://zhiyaowen999.github.io/vancouver-trails/#queen-overlook) or [enter the conservatory](https://zhiyaowen999.github.io/vancouver-trails/#queen-dome) |
| Victoria | [Walk the illuminated harbour](https://zhiyaowen999.github.io/vancouver-trails/#victoria-lights) or [go whale watching](https://zhiyaowen999.github.io/vancouver-trails/#victoria-whales) |
| Sea to Sky and Whistler | [Stop at Howe Sound](https://zhiyaowen999.github.io/vancouver-trails/#highway-lookout) or [explore the village after dark](https://zhiyaowen999.github.io/vancouver-trails/#whistler-lights) |
| Deep Cove and Golden Ears | [Get in a kayak](https://zhiyaowen999.github.io/vancouver-trails/#cove-visit) or [start in a canoe](https://zhiyaowen999.github.io/vancouver-trails/#golden-canoe) |

Each link starts a particular view or activity. It carries no saved photos, player progress or previous vehicle position.

### Downtown Vancouver

<a href="https://zhiyaowen999.github.io/vancouver-trails/#downtown"><img src="docs/downtown-granville.jpg" alt="A Route 10 trolleybus near the Vancouver Block clock" width="32%"></a> <a href="https://zhiyaowen999.github.io/vancouver-trails/#downtown-robson"><img src="docs/downtown-robson.jpg" alt="Robson and Granville in daylight" width="32%"></a> <a href="https://zhiyaowen999.github.io/vancouver-trails/#downtown-neon"><img src="docs/downtown-orpheum.jpg" alt="The Orpheum lights reflected on Granville Street at night" width="32%"></a>

Choose **20 · Downtown Vancouver** in **Places**. The 410 m walk starts near Vancouver City Centre station and follows Granville Street across Robson and Smithe to Theatre Row. In **Walk**, open **City guide** or press **G**. Each landmark opens at street level in **Free walk**. Drag the distance slider to return to the main route.

| Stop | Look for |
| --- | --- |
| [Vancouver City Centre](https://zhiyaowen999.github.io/vancouver-trails/#downtown-station) | The Canada Line entrance, route diagram and bike racks at West Georgia. |
| [Vancouver Block](https://zhiyaowen999.github.io/vancouver-trails/#downtown-clock) | The clock hands follow the time you set with the sun button. |
| [Robson & Granville](https://zhiyaowen999.github.io/vancouver-trails/#downtown-robson) | Follow the overhead wires across the intersection. Watch the cross traffic change with the signals. |
| [Vancouver Art Gallery](https://zhiyaowen999.github.io/vancouver-trails/#downtown-gallery) | Look up at the former courthouse, then turn right for the green roof of Hotel Vancouver. |
| [Orpheum & Commodore](https://zhiyaowen999.github.io/vancouver-trails/#downtown-theatres) | Walk past the marquees or choose **Neon at night** for signs reflected on wet pavement. |
| [Vogue Theatre](https://zhiyaowen999.github.io/vancouver-trails/#downtown-vogue) | The tall red sign south of Smithe. |

**Ride the trolley** takes about a minute. Drag to look around from the front seat. **Esc** or **Back to trail** ends the ride early. Stay aboard to continue on foot at the end of the route. To compare the same view in sunshine and rain, choose **Neon at night**, reopen **City guide** and select **Back to daylight**.

### Inside Nikaido

<img src="docs/nikaido.jpg" alt="Nikaido’s glass door below the gold shop sign on Moncton Street" width="24%"> <img src="docs/nikaido-aisle.jpg" alt="The checkout and pen counter on the left as you enter from Moncton Street" width="24%"> <img src="docs/notebook.jpg" alt="The writing desk with a handwritten note and four stamps" width="24%"> <img src="docs/billy.jpg" alt="Billy walking over from the mat by the door" width="24%">

**Finding the entrance.** In [Steveston Fisherman’s Wharf](https://zhiyaowen999.github.io/vancouver-trails/#steveston), look for the gold **NIKAIDO** sign at 150–3580 Moncton Street. Tap the glass door or the yellow **Enter Nikaido** button. If you are down by the boats, open **Shops** (<kbd>G</kbd>). The green **Enter Nikaido** button takes you inside. Map pin **1** takes you to the sidewalk outside.

As you come in from Moncton Street, the checkout and fountain pens are on your left. Look right for the tall glass cases, cards and journals. The drawing supplies and loose tea are farther down the aisle. Open **Shop layout** with **L** and choose a numbered display, or walk between the counters with the touch arrows or **W A S D**. On smaller screens, the paw, pen nib and door icons stand for **Meet Billy**, **Try ink** and **Exit shop**.

| In the shop | What to do |
| --- | --- |
| Meet Billy | Tap the paw or press **H**. Tap Billy or press **H** again to watch him walk over and sniff. |
| Take a portrait | In Billy’s view, use **View** or **N** to switch among three angles. Pinch or scroll to zoom. The camera button or **P** saves a PNG without the controls. Resolution depends on your device. |
| Browse 12 displays | **Next display** or **Q** takes you past the pen trays, journals, pencils, washi tape, stamps, tea and more. |
| Browse the teaware | Choose **Teapots & cups** on the layout. **N** switches between the tea table and the infuser shelf. |
| Inspect a pen | Select a pen in the tray or choose **Inspect pen** on the writing page. Drag or use the arrow keys to rotate it. Choose **Nib close-up** to see the tip and feed. |
| Write and stamp | Tap the open notebook or press **I** to write in five ink colours. Choose a stamp from the **Pen** menu or press **J** in the shop. Stamp a paw print, maple leaf, mountain or fishing boat. |
| Keep your page | **View on desk** puts your writing in the 3D notebook. Use **Save PNG** for a 1656 × 1176 copy before you leave Steveston. |
| Try the tea drawer | Tap the Sencha drawer at the back or press **T** to open and close it. |
| Leave | Choose **Exit shop**, press **E** or **Esc**, or walk through the door. |

**Back on the waterfront.** Open **Shops** to find Timothy’s gelato at pin **7**, the fishing boats at **8** and Pajo’s Fish & Chips at **9**. Look between the boats for seals. In spring the vendors put spot prawns on ice. Choose **Free walk** on the sales float to explore another 50 m of dock.

### Wildlife journal

<img src="docs/camp-deer.jpg" alt="Black-tailed deer at the edge of the North Beach campsite" width="32%"> <img src="docs/camp-heron.jpg" alt="A great blue heron fishing in Howe Sound" width="32%"> <img src="docs/camp-marmot.jpg" alt="A hoary marmot standing on a boulder at Wedgemount Lake" width="32%">

Choose **Wildlife** or press **G** on the trail or at camp. Use the paw marker to investigate movement nearby. Wait quietly for the frame to turn green. A gold star marks a behaviour worth catching.

| Place | First sighting | Next sighting |
| --- | --- | --- |
| [Golden Ears](https://zhiyaowen999.github.io/vancouver-trails/#golden-wildlife) | Black-tailed deer grazing | Steller’s jay calling |
| [Porteau Cove](https://zhiyaowen999.github.io/vancouver-trails/#porteau-wildlife) | Raccoon foraging | Great blue heron fishing |
| [Wedgemount Lake](https://zhiyaowen999.github.io/vancouver-trails/#wedge-wildlife) | Hoary marmot standing guard | American pika gathering stems |

- Move with **W S** and change angles with **A D**. Crouch with **Z** and recenter with **R**. Step back and wait if an animal retreats. Tap it or press **E** to see it react to a sound.
- **P** adds a binocular photo to your journal. **Shift + P** saves a full-size picture. **B** lowers the binoculars for a wide photo. **Q** moves to the next animal.
- Open **Journal** with **J**. Select any species to visit its habitat, download individual photos or use **Save field card** for a printable collection. One picture per species stays in this browser. A starred picture is replaced only by another starred picture. If browser storage is unavailable, the journal lasts for the current session.
- **Esc** returns to the walk or the same camping step. An observation started after dark briefly uses daylight and restores your clock when you return.

The animals and viewing distances are simulated. In a real park, stay on the trail, give wildlife space and never feed it.

### Paddling at Golden Ears

[Start at Golden Ears](https://zhiyaowen999.github.io/vancouver-trails/#golden) and choose **Canoe** (<kbd>C</kbd>) from the trail. For a sunrise paddle, choose **Lakeside camp** first. Pitch the tent, light the lantern, secure the food and select **Dawn at the lake**.

| On the water | Keyboard | Touch |
| --- | --- | --- |
| Paddle forward | **W** | Tap **Paddle** for one stroke or hold it to keep going |
| Turn | **A** / **D** | **Left** / **Right** |
| Brake and reverse | **S** | **Reverse** |
| Switch camera | **Q** | **Chase view** / **First person** |
| Follow a loop | **Space** | **Auto paddle**. Steer to take control |
| Return to land | **C** or **Esc** | **Back to shore** |

## All 28 places

Each link opens the corresponding stop in the game. The numbers match the **Places** map.

| Place | Try this |
| --- | --- |
| [01 · Lions Gate Bridge](https://zhiyaowen999.github.io/vancouver-trails/#stanley) | Watch ships pass under the bridge from the Stanley Park Seawall. |
| [02 · Lynn Canyon](https://zhiyaowen999.github.io/vancouver-trails/#lynn) | Look down from the suspension bridge. |
| [03 · Deep Cove](https://zhiyaowen999.github.io/vancouver-trails/#cove) | Take in the view from Quarry Rock, then choose **Kayak**. |
| [04 · Grouse Mountain](https://zhiyaowen999.github.io/vancouver-trails/#grouse) | Ride the gondola up to the summit station. |
| [05 · Cypress Mountain](https://zhiyaowen999.github.io/vancouver-trails/#cypress) | See the city lights from Barrett’s View. |
| [06 · Lighthouse Park](https://zhiyaowen999.github.io/vancouver-trails/#light) | Watch the beacon at Point Atkinson. |
| [07 · English Bay](https://zhiyaowen999.github.io/vancouver-trails/#bay) | Set the time to **Night** for fireworks over the water. |
| [08 · Granville Island](https://zhiyaowen999.github.io/vancouver-trails/#market) | Look for the red Public Market sign and catch a ferry across False Creek. |
| [09 · Joffre Lakes](https://zhiyaowen999.github.io/vancouver-trails/#joffre) | Walk out on the boardwalk at Lower Lake. |
| [10 · Garibaldi Lake](https://zhiyaowen999.github.io/vancouver-trails/#lake) | Stargaze near the Battleship Islands. |
| [11 · Panorama Ridge](https://zhiyaowen999.github.io/vancouver-trails/#panorama) | Look across Garibaldi Lake from the ridge. |
| [12 · Porteau Cove](https://zhiyaowen999.github.io/vancouver-trails/#porteau) | Walk onto the transfer bridge, camp beside Howe Sound and watch a heron fish in the shallows. |
| [13 · Brandywine Falls](https://zhiyaowen999.github.io/vancouver-trails/#brandywine) | Watch the waterfall plunge into the basalt gorge. |
| [14 · Stawamus Chief](https://zhiyaowen999.github.io/vancouver-trails/#chief) | Look over Howe Sound from First Peak. |
| [15 · Wedgemount Lake](https://zhiyaowen999.github.io/vancouver-trails/#wedge) | Visit the A-frame hut and watch for a marmot and a pika near the alpine camp. |
| [16 · Train Wreck](https://zhiyaowen999.github.io/vancouver-trails/#wreck) | Explore the painted boxcars near the Cheakamus River. |
| [17 · Steveston Fisherman’s Wharf](https://zhiyaowen999.github.io/vancouver-trails/#steveston) | [Enter Nikaido](https://zhiyaowen999.github.io/vancouver-trails/#nikaido), then walk down to the fishing boats. |
| [18 · White Rock Pier](https://zhiyaowen999.github.io/vancouver-trails/#whiterock) | Choose **Lift crab trap** to see a Dungeness crab up close. |
| [19 · Golden Ears](https://zhiyaowen999.github.io/vancouver-trails/#golden) | Spot a deer and a Steller’s jay at North Beach, then paddle Alouette Lake at dawn. |
| [20 · Downtown Vancouver](https://zhiyaowen999.github.io/vancouver-trails/#downtown) | Walk Granville Street, take the trolley and see the neon reflected in the rain. |
| [21 · Coal Harbour](https://zhiyaowen999.github.io/vancouver-trails/#coal) | Taxi past the docks and bank over the waterfront in a floatplane. |
| [22 · Canada Place](https://zhiyaowen999.github.io/vancouver-trails/#canada) | Watch the liner berth, walk the upper deck and see the sails light up at night. |
| [23 · Science World](https://zhiyaowen999.github.io/vancouver-trails/#science) | Cycle beside the lit dome, run a pendulum wave or ride the water taxi. |
| [24 · Kitsilano Beach](https://zhiyaowen999.github.io/vancouver-trails/#kits) | Serve a volleyball, swim a lap of the saltwater pool or watch the sunset. |
| [25 · Queen Elizabeth Park](https://zhiyaowen999.github.io/vancouver-trails/#queen) | Photograph blossoms, find four birds in the conservatory and control the fountain. |
| [26 · Victoria Harbour](https://zhiyaowen999.github.io/vancouver-trails/#victoria) | Find sea lions, orcas and a breaching humpback from the whale boat. |
| [27 · Sea to Sky Highway](https://zhiyaowen999.github.io/vancouver-trails/#highway) | Pull over at Howe Sound or follow the whole northbound drive. |
| [28 · Whistler Village](https://zhiyaowen999.github.io/vancouver-trails/#whistler) | Cross the valley by gondola, ski Lower Olympic or ride part of A-Line. |

## Controls

| Action | How |
| --- | --- |
| Choose a place | **Places** or **M** |
| Find activities and connections | **Trips** or **N**. Take the suggested next leg with **T** when shown |
| Look around and zoom | Drag to turn, pinch or scroll to zoom, double-click to centre |
| Walk or pause | Play button or **Space**. Change pace with the speed selector |
| Change walking camera | **Third person** or **X** on any of the 28 walks. Drag to orbit the hiker. Shops, rides and close-up activities use their own cameras. |
| Leave the guided route | **Free walk** or **F**, then **W A S D** or the touch arrows |
| Explore Downtown | **City guide** or **G** to choose a stop or ride. **Esc** to leave the trolley |
| Ride a Mobi bike | **Ride Mobi** or **B** at Lions Gate Bridge, English Bay, Kitsilano, Granville Island or Science World |
| See the elevation model | **Terrain** or **4**. Return with **Walk** or **2** |
| Change time, season or weather | Select the sun button. Try rain for reflections on wet streets |
| Adjust sound | Select the speaker or press **V**, then drag the volume slider |
| Adjust graphics or test frame rate | Select **FPS** or open **? → Graphics & performance**. **Start test** measures the current location without moving your player. |
| Save a picture | Camera button or **P**. The game renders a fresh frame with a 2560 px long edge when the device allows, then restores the original viewport. |
| Return to the start | Reset button or **R** |

### Graphics and performance

**Auto** starts at full detail and steps down only when the frame rate stays low. The browser remembers your choice when local storage is available. Saved photos always use full detail.

| Mode | What changes |
| --- | --- |
| **Detail** | Keeps the original render resolution, multisampling and detailed reflections. |
| **Balanced** | Keeps the original render resolution and uses lighter edge smoothing and reflections. |
| **Smooth** | Caps the live 3D view at about 2.4 megapixels. Try this when flying or driving on a slower device. |

For a fair comparison, keep the same view and window size. Higher FPS means smoother motion. A lower P95 frame interval means fewer long waits between frames. The test at Lions Gate Bridge follows the seawall. At other stops it uses your current viewpoint.

### Play offline

Open [index.html on GitHub](https://github.com/ZhiyaoWen999/vancouver-trails/blob/master/index.html), choose **Download raw file**, then open the saved file in a recent version of Chrome or Edge with WebGL 2 enabled. The game includes all 28 locations and their assets in that one file. No installation or network connection is required to play.

## Build from source

From the repository root, run these commands with Node.js. These commands use the Node.js standard library.

```sh
node build.cjs index.html
node check-display.cjs
node check-experiences.cjs
node check-atlas.cjs
node check-flight.cjs
node check-roadtrip.cjs
```

The build bundles the game. The experience tests check the shop layout, doorways, Billy’s movement, pier access, canoe controls, Downtown street grades and trolley timing. The flight and drive tests cover the complete corridors, including arrival and manual override. The source modules, compressed elevations, maps and vendored Three.js files are in [dist](dist).

- Run `python validate.py` with NumPy and Pillow to check terrain data.
- With Playwright and Chromium installed, run `node verify.cjs` to test the interface. Set `TRAIL_SMOKE=1` to exercise all locations on demand, including both walking cameras, the wildlife journal, Nikaido, the Downtown guide and the trolley. Use `TRAIL_CHROME` to select an existing Chromium executable.
- Use `node check-pacific.cjs index.html` with Playwright to exercise the new controls and transfers in an offline browser. Set `TRAIL_LINKS=1` for direct entries from the gallery, `TRAIL_ISLAND=1` for both flight directions, `TRAIL_SHIP=1` for the observation lounge or `TRAIL_ROAD=1` for the long drive. Add a directory after the HTML filename to save screenshots. For Mesa on Linux use `TRAIL_SOFTWARE=1`.
- Set `TRAIL_GRAPHICS=balanced` or `TRAIL_GRAPHICS=smooth` when running `check-pacific.cjs` to test a saved graphics preference on trips.
- With Playwright, Sharp and FFmpeg installed, run `node film-all.cjs <work-directory> --pacific` for stops 21–28 at 24 fps. Add `--encode-only --web --resume` on a second pass to make a smaller file under `web/` from the saved game frames. Use `--all` for all 28 stops in the work directory, `--downtown` for Downtown alone or omit the flag for the original 20 stops. Use separate working folders for different builds.
- See the [Chinese technical notes](NOTES.zh-CN.md) for the build process and data sources.

### Tech Stack

| Component | Technology |
| --- | --- |
| Rendering | Three.js / WebGL 2 |
| Terrain | LidarBC / Copernicus DEM |
| Water and lighting | Custom GLSL shaders |
| Audio | Web Audio API |
| Data processing | Python / NumPy |

## Terrain and credits

The 28 walking paths add up to 6.242 km. Vehicle journeys are counted separately. Nineteen stops have local LidarBC coverage, with gaps in some surveys, and nine use Copernicus GLO-30 as their primary elevation source. Fifteen have a surface overlay in Terrain mode. See [Pacific trip sources](docs/pacific-sources.md) for regional terrain, map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) and photograph references. Trails, buildings, plants, activity, lighting and water are approximations. Some textures and backdrops use generated imagery. Ambient sounds and footsteps are synthesized in the browser. This is a simulation for exploration. Use official trail information for real trips.

- [Source tile list](sources.txt) · [LidarBC](https://lidar.gov.bc.ca/) · [Copernicus DEM](https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM)
- [Three.js license](dist/vendor/LICENSE)

Contains information licensed under the [Open Government License – British Columbia](https://pub.data.gov.bc.ca/license/OGL-vbc2.0.pdf). The Province of British Columbia does not endorse this demonstration.

produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA. All rights reserved.

Contains modified Copernicus Sentinel data (2024). Coast and mountain colour is derived from [Sentinel-2 L2A](https://registry.opendata.aws/sentinel-2-l2a-cogs/) imagery from 16 July, 4 September and 6 September. Seasonal lighting and snow are simulated. Six simplified rock scans, four terrain materials and the Kloofendal sky are from [Poly Haven](https://polyhaven.com/license) under CC0. Asset names and processing steps are in `bake_outcrops.py`, `bake_scenery.sh` and `bake_landcover.py`.

### Downtown data and references

The Downtown ground and surface grids cover 761 × 761 samples at 1 m spacing, from LidarBC tile `092g025_3_4_2` dated 26 August 2025. The streets use a smoothed grade fitted to the ground model. **Terrain** shows the survey grid, including gaps under buildings, and **Surface** adds elevated samples from the DSM.

The [neighbourhood data](dist/downtown-map.js) includes 840 simplified building and building-part outlines. Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), licensed under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). [The conversion script](bake_downtown.py) rotates the outlines into the Granville street grid and estimates roof elevations from the survey. Individual landmarks and storefronts were modelled separately. The route, vehicles, pedestrian movements and service timings are illustrative. The walk covers the Granville corridor and nearby streets. The station and theatres are exterior models.

Photo references include [Vancouver City Centre station](https://commons.wikimedia.org/wiki/File:Vancouver_City_Centre_Entrance_2025.jpg), [Vancouver Block](https://en.wikipedia.org/wiki/Vancouver_Block), [the Orpheum](https://vancouvercivictheatres.com/venues/orpheum/), [Commodore Ballroom](https://www.commodoreballroom.com/), [Vogue Theatre](https://voguetheatre.com/), [the gallery](https://en.wikipedia.org/wiki/Vancouver_Art_Gallery) and [Hotel Vancouver](https://commons.wikimedia.org/wiki/File:Hotel_vanc_2007.jpg). The street signs, route board and exhibition poster are drawn in the game.

### Golden Ears Park

The route descends about 38 m through the forest near the Gold Creek delta. [BC Parks photos](https://bcparks.ca/golden-ears-park/) and the [North Beach campground map](https://nrs.objectstore.gov.bc.ca/kuwyyf/golden_ears_campground_map_north_beach_f98db48604.pdf) informed the shoreline and camp. The trail, campsite and boats are illustrative. Check the park's current notices, maps and reservation rules before visiting.

`bake_golden.py` crops the 2016 LidarBC ground grid and combines two LAZ surface tiles at 1 m resolution. Each cell records the highest observed surface point. Missing observations remain unfilled in the source grids. Farther ridges use Copernicus DEM. The other routes have their own terrain grids.

### City, coast and alpine scenes

The skyline uses approximate building envelopes extracted from LidarBC ground and surface surveys. Rooflines, windows, balconies, traffic lights and waterfront reflections are modelled. Deep Cove uses terrain and canopy samples around Indian Arm. Photos of [Quarry Rock](https://www.vancouvertrails.com/images/photos/quarry-rock-5.jpg) and the [Wedgemount hut](https://www.vancouvertrails.com/images/photos/wedgemount-lake-6.jpg) informed the models. The Joffre lake boardwalk is a scenic reconstruction.

The [Grouse Mountain Skyride](https://www.grousemountain.com/skyride) informed the cabin silhouette, hanger and windows. The [Whistler Train Wreck](https://www.vancouvertrails.com/trails/whistler-train-wreck/) cars carry two original bird murals. The Squamish waterfront below [the Chief](https://www.vancouvertrails.com/trails/stawamus-chief/) uses the existing satellite colour map as a guide for the yards, wharves and loading cranes. Those structures are illustrative. The route elevations still come from the same source grids.

[Brandywine Falls](https://www.vancouvertrails.com/trails/brandywine-falls/), [Joffre Lakes](https://www.vancouvertrails.com/trails/joffre-lakes/), [Garibaldi Lake](https://www.vancouvertrails.com/trails/garibaldi-lake/) and [Panorama Ridge](https://www.vancouvertrails.com/trails/panorama-ridge/) informed the cascades, shorelines and alpine ground cover. At [English Bay Beach](https://en.wikipedia.org/wiki/English_Bay_Beach), watch the sky and the seated crowds as each shell bursts.

The steel gantry, landing and driftwood at [Porteau Cove](https://bcparks.ca/porteau-cove-park/) follow the park photographs. The [Granville Island Public Market](https://granvilleisland.com/) inspired the red lettering and glazed gable. The opposite seawall has an illustrative mix of terraces, shops and industrial buildings.

### Steveston reference notes

The 225 m walk starts on Moncton Street, turns onto Second Avenue, crosses Bayview Street and descends to the sales float. The 625 × 625 m crop uses the 17 February 2024 LidarBC DEM tiles 092G015 1_1_3 and 1_3_1. The original central 401 × 401 samples are unchanged. Walkable grades, decks, doorways and boat berths are modelled separately.

The [village data](dist/steveston-map.js) contains 18 shop locations, 93 building outlines and nearby street and pier lines. Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). To regenerate, save the [OSM extract](https://api.openstreetmap.org/api/0.6/map?bbox=-123.1902,49.1213,-123.1807,49.1273) and run `python bake_steveston.py steveston.osm`. OSM is updated over time. Viewpoints face each business from the walking area.

Nikaido occupies unit 150 at 3580 Moncton Street. The [storefront](https://nikaidotea.com/pages/contact), [interior and display photos](https://nikaidotea.com/pages/about-us) and [stationery selection](https://nikaidotea.com/pages/pen-stationery-brands) informed the reconstruction. [Glenn’s Pens](https://www.glennspens.com/storesofnote/nikaido-steveston.html) describes the counter by the door. [Visitor photos on Wanderlog](https://wanderlog.com/place/details/1511786/nikaido) show the entrance from inside, the glass cases, cards, notebooks and ceramic infusers. [Pentel Canada’s visit](https://pentel.ca/news/3680) shows the black tea tins and wooden drawers. The aisle dimensions and the positions of the tea and ceramics toward the rear are estimates. Fixtures, products and stock are artistic interpretations. The other businesses have exterior or counter views.

The dog is an animated 3D model. Nikaido’s [window photo](https://nikaidotea.com/cdn/shop/files/billy.jpg?v=1666564739) and [photo of Billy on the mat](https://www.instagram.com/p/B_iIru4hNXM/) guided his profile, colouring, collar and the entrance mat. The [Vancouver Pen Club](https://www.vancouverpenclub.com/2020/08/newest-acquisitions-virtual-show-tell.html) linked to the second photo. The portrait and movements are interpretations. The game contains no copies of those photographs.

Timothy’s features a gelato case, waffle cones and a flavour board based on [Tourism Richmond’s wharf photo](https://www.visitrichmondbc.com/blogs/food-drink/chill-out-with-richmonds-best-ice-cream-treats/).

Photo and business references include [Steveston Harbour Authority](https://stevestonharbour.com/fishermans-wharf/), [Pajo’s at the Wharf](https://www.pajos.com/pajos-at-the-wharf) and [Tourism Richmond’s village shop guide](https://www.visitrichmondbc.com/blogs/art-culture-history/10-cool-shops-in-steveston/). Signs and buildings are drawn locally.

Three vessels sell sockeye salmon, shrimp and octopus from their sterns. Spring represents the [commercial spot prawn season](https://www.bcprawns.ca/when-we-harvest), typically early May through mid to late June. Switch to summer, fall or winter to see humpback shrimp. The season changes the two signs, catch on ice and vendor’s tray together. The stock and vendors are illustrative. The models use [Steveston Spot Prawns](https://stevestonspotprawns.com/) and the Washington Department of Fish and Wildlife photos of [spot prawns](https://wdfw.wa.gov/species-habitats/species/pandalus-platyceros) and [coonstripe shrimp](https://wdfw.wa.gov/species-habitats/species/pandalus-danae-pandalus-hypsinotus-pandalus-goniurus) as visual references.

### White Rock Pier

The last 168 m of the walk use a 1 m LidarBC DEM and surface model from 24 November 2023. The deck profile follows samples of the pier surface. Fixtures, people and the far shore are modelled approximations. The [Explore White Rock pier photo](https://explorewhiterock.com/see-and-do/white-rock-pier/) informed the lamp posts and landing. [Views along the pier](https://en.wikipedia.org/wiki/White_Rock_Pier) guided the iron arches and scrollwork. Choose **Lift crab trap** for a simulated Dungeness crab inspection and return. The simulation makes no claim about current fishing access or regulations.

### Campsite wildlife

The six animals are original articulated models. Photographs of [black-tailed deer](https://en.wikipedia.org/wiki/Black-tailed_deer), [Steller’s jays](https://en.wikipedia.org/wiki/Steller%27s_jay), [raccoons](https://en.wikipedia.org/wiki/Raccoon), [great blue herons](https://en.wikipedia.org/wiki/Great_blue_heron), [hoary marmots](https://en.wikipedia.org/wiki/Hoary_marmot) and [American pikas](https://en.wikipedia.org/wiki/American_pika) informed their shapes and markings. The hiker shares the waterfront characters’ skeleton and face assets. Photographs from the reference pages are not embedded in the game.

### Waterfront characters and wildlife

The waterfront actors have articulated arms and hands, eye and mouth movement, and distance-dependent mesh detail. The three vendors support the catch with both hands. The six pier anglers move with the rod and reel. The characters are fictional. Four head meshes, expression targets and cropped facial textures are derived from [MakeHuman Community CC0 assets](https://static.makehumancommunity.org/about/license.html), including work by Data Collection AB, Joel Palmius, Jonas Hauquier, jartur69 and the MakeHuman contributors. The ready-to-use assets live in `dist/harbour-heads.js`. To rebuild just the heads, install NumPy and Pillow, then run `python bake_waterfront_heads.py mpfb-2.0.6-rc2.zip makehuman_system_assets_cc0.zip skins02_cc0.zip` with the [MPFB release](https://files.makehumancommunity.org/releases/mpfb-2.0.6-rc2.zip), [system assets](https://files.makehumancommunity.org/asset_packs/makehuman_system_assets/makehuman_system_assets_cc0.zip) and [skin pack](https://files.makehumancommunity.org/asset_packs/skins02/skins02_cc0.zip). The offline game includes only the head regions.

Waterfront wildlife is modelled in code. The seal's body, whiskers, flippers and surface wake follow the same movement. Gulls turn, preen, glide and flap. The Dungeness crab steps along the trap wires and raises its claws. Visual references include the [Marine Mammal Center](https://www.marinemammalcenter.org/animal-care/learn-about-marine-mammals/pinnipeds/pacific-harbor-seal), [Monterey Bay Aquarium](https://www.montereybayaquarium.org/animals/animals-a-to-z/harbor-seal), [Audubon](https://www.audubon.org/field-guide/bird/glaucous-winged-gull), [Oregon Department of Fish and Wildlife](https://myodfw.com/crabbing-clamming/species/dungeness-crab) and [BC Live Spot Prawns & Seafood](https://bclivespotprawns.com/pages/about-us). The reference photos are not included in the game.
