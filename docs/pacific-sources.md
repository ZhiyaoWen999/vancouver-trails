# Pacific trips · sources and model limits

The game includes the derived data it uses. A normal build only needs `node build.cjs index.html`. The scripts and [input index](pacific-inputs.json) below document how to regenerate the additional surveys and routes. No map tiles, aircraft feeds, images, keys or online game services are required at play time.

## How the trips fit together

The first 20 walks keep their IDs, order, camera paths and compressed survey samples. Coal Harbour and Canada Place share one origin and the same live Three.js scene. The two sections form a roughly 1.15 km walk. The cruise liner approaches its berth over 38 seconds. Boarding puts the liner alongside the pier. The upper-deck promenade and pool are modelled, with no access to the cabins.

The local floatplane circuit has a 5.4 km flying radius. For a longer journey, select the opposite harbour in **Trips**. The southbound plan is 115.50 km and the return plan is 117.02 km. Turns and touchdown change the distance flown. Both directions use the same controls, 90 Hz integration and a 120 m terrain grid across the Strait of Georgia. An optional flight director feeds control inputs through the same model. A short loading break swaps the detailed terminal near UTM northing 5,411,400 m and preserves the aircraft state. The course, stall behaviour, runway choices and landing tolerances are for play only.

The northbound road uses 120,876 m of projected route sampled every 4 m. The car and camper share this line and move laterally within the road corridor. Nine destinations follow the starting point. The stops are hand-picked transfer points along the highway, including access to parks reached by side roads in real life. **Space** advances to the next stop. Travel into a park and back uses a stored road marker. The Lions Bay short drive is a separate activity. A driver's dashboard shows the next turn and route progress.

The False Creek water taxi uses the same modelled waterway in both directions. The deck, lift, downhill and animal tours also follow bounded routes. Cycling carries the rider into the next place with a scene change. Other connections are explicit transfers. The map uses the current UTM vehicle position when available, the route through the destination and straight-line distance to other stops. These routes and attractions are intended for a game. Use official navigation, tide, trail, weather, wildlife and access information for actual trips.

## Geospatial data

| Stops or corridor | Inputs | How the data is used |
| --- | --- | --- |
| 21–22 · Vancouver harbour | LidarBC 092G025, 26 Aug 2025, DEM and DSM | Individual local survey views and a shared regional grid. The Canada Place crop straddles two files. A separate quay outline keeps water underneath the passenger facilities. |
| 23–25 · False Creek, Kitsilano, Queen Elizabeth Park | LidarBC 092G025, 2025, DEM and DSM | Local relief and surface views. The park source spans April and August. Modelled decks, the pool, the shoreline and garden paths provide playable surfaces. |
| 26 · Victoria | LidarBC 092B044 and 092B043, 2023 survey, some multi-date tiles extending into 2025 | DEM and DSM around the Inner Harbour, plus nine regional DEM tiles across the western approach and inner-city districts. |
| 27 · Lions Bay | LidarBC 092G044, 2019 DEM | Terrain at the lookout and the 4.46 km drive. The deck of the highway follows a filtered vertical profile. |
| 28 · Whistler | LidarBC 092J016 and 092J006, 2016 DEM, plus GLO-30 | The survey has gaps. Valid samples are blended into the regional terrain at the survey edge. The game grades narrow downhill corridors along mapped portions of Lower Olympic and A-Line. Tower sites follow mapped lift lines. Cable sag, clearance and operation are illustrative. |
| Coal Harbour to Whistler | 22 LidarBC tiles, 2016–2020, GLO-30 and OSM | 97.48% of the 4 m centreline sample locations had a 1 m elevation return in this bake. Short gaps and bridge spans are interpolated or modelled. Longer gaps use regional elevations. Approach grades are smoothed. The surroundings use 8, 32 and 128 m levels of detail. |
| Regional landscape and atlas | Copernicus DEM GLO-30 and 2024 Sentinel-2 L2A true colour | Reprojected elevation, land colour, derived relief and snow cues. The four atlas images cover 48.24–51° N and 125–121° W at different scales. |

Coordinates are UTM zone 10 north in metres. The regional resampling uses EPSG:32610. The road, structures and trees have their own geometry. The profile in a ride can differ from the terrain view at engineered surfaces, along water and across survey gaps. Water level, seasons, traffic, heights of some buildings, tree species, flight waypoints and marine wildlife are simulated.

- Contains information licensed under the [Open Government Licence – British Columbia](https://www2.gov.bc.ca/gov/content/data/open-data/open-government-licence-bc) via [LidarBC](https://lidar.gov.bc.ca/). The Province of British Columbia does not endorse this demonstration.
- Copernicus DEM GLO-30, [Open Data on AWS](https://registry.opendata.aws/copernicus-dem/). Produced using Copernicus WorldDEM-30 © DLR e.V. 2010–2014 and © Airbus Defence and Space GmbH 2014–2018 provided under COPERNICUS by the European Union and ESA. See the [terrain credits](../README.md#terrain-and-credits) for the full notice.
- Contains modified Copernicus Sentinel data (2024). Sentinel-2 L2A TCI tiles were accessed through [Sentinel COGs](https://registry.opendata.aws/sentinel-2-l2a-cogs/). The July mosaic uses tiles 10UDA and 10UDV, the September mosaic uses 10UEA, 10UDU, 10UDV, 10UEU and 10UEV.
- Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). OSM-derived road, building, rail, dock, route and lift databases are available under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The long driving line was routed with [OSRM](https://project-osrm.org/). Reusable derived data is in [dist](../dist), including `pacific-streets.js`, `pacific-docks.js`, `pacific-inlet.js`, `pacific-ogden.js`, `pacific-lifts.js`, `pacific-runs.js`, `sea-highway.js` and `roadtrip-grid.js`. The bake scripts expose the data transformations.

## Visual references

Photographs informed the proportions, colours, materials and staging of the models. The photographs from these pages are not distributed with this expansion. The aircraft uses an original livery. The ship, building details, shops, birds, animals and exhibits are interpretations. This is not a surveyed interior, contemporary shop directory or representation of a specific sailing or flight.

| Area | Public references | Details studied |
| --- | --- | --- |
| Coal Harbour | [Harbour Air](https://harbourair.com/), [Vancouver Harbour Flight Centre](https://www.vhfc.ca/), [Vancouver Convention Centre](https://www.vancouverconventioncentre.com/) | Pontoon shape and step, wing struts, docking fingers, green roof and glazing |
| Canada Place | [Canada Place](https://www.canadaplace.ca/), [Port of Vancouver](https://www.portvancouver.com/about/cruise), [TransLink SeaBus](https://www.translink.ca/schedules-and-maps/seabus) | Five peaked sails, waterfront railing, berthed liner, ferry, cranes and harbour traffic |
| Cruise deck and lounge | [Holland America · Crow's Nest](https://www.hollandamerica.com/en/us/onboard-experiences/bars-and-lounges/crows-nest), [Oceania · Vista](https://www.oceaniacruises.com/ships/vista/life-on-board), [Princess · Crown Princess](https://www.princess.com/en-us/ships-and-experience/ships/kp-crown-princess) | Angled windows, armchair groups, bar lighting, recliners, teak trim and pool access ladders. The ship and the arrangement of its public spaces are fictional. |
| Science World | [Science World](https://www.scienceworld.ca/), [Vancouver's Best Places](https://vancouversbestplaces.com/top-attractions/science-world-vancouver/), [Aquabus](https://theaquabus.com/) | Dome grid, lighting, entry massing and colourful ferry cabins. The pendulum wave is an original interactive exhibit. |
| Kitsilano | [Destination Vancouver](https://www.destinationvancouver.com/neighbourhoods/kitsilano), [Kitsilano Pool](https://vancouver.ca/parks-recreation-culture/kitsilano-pool.aspx) | Beach setting, long pool, deck, markings and shade umbrellas |
| Queen Elizabeth Park | [City of Vancouver](https://vancouver.ca/parks-recreation-culture/queen-elizabeth-park-what-to-see.aspx), [Bloedel Conservatory](https://vancouver.ca/parks-recreation-culture/bloedel-conservatory.aspx), [Vancouver Cherry Blossom Festival](https://vcbf.ca/) | Quarry garden planting, dome framing, tropical plants, birds and spring bloom |
| Victoria | [Destination Greater Victoria](https://www.tourismvictoria.com/things-to-do/attractions/inner-harbour), [BC Legislature](https://www.leg.bc.ca/visit), [Greater Victoria Harbour Authority](https://gvha.ca/), [Prince of Whales](https://princeofwhales.com/victoria-whale-watching/) | Parliament dome, harbour promenade, breakwater and the high-visibility tour boat with life jackets and twin outboards |
| Wildlife | NOAA Fisheries on [Steller sea lions](https://www.fisheries.noaa.gov/species/steller-sea-lion), [orcas](https://www.fisheries.noaa.gov/species/killer-whale) and [humpbacks](https://www.fisheries.noaa.gov/species/humpback-whale) | Posture, saddle patches, dorsal fins, flukes, long flippers and pleated throat. The camera can frame animals tightly without steering into them. |
| Sea to Sky and Whistler | [Destination BC drive](https://www.hellobc.com/road-trips/sea-to-sky-highway-route/), [Whistler](https://www.hellobc.com/places-to-go/whistler/), [Whistler Blackcomb](https://www.whistlerblackcomb.com/) | Howe Sound, roadside rock cuts, timber arcades, red gondola cabins, winter runs and summer trails |

## Reproduction

The [input index](pacific-inputs.json) lists the local filenames, source URLs, byte counts and SHA-256 digests of the source data used here. Live OSM extracts and OSRM responses can change. Use archived files for exact stationing. The bounds and request URLs are included for provenance. Obtain large or repeated extracts from a local database or a bulk provider that permits the workload.

Run in the repository root. Use Python 3 with NumPy, Pillow, SciPy and Shapely 2, GDAL with `gdalwarp` on the path, Node.js and Sharp for the atlas. Use a fresh writable cache containing the source files when changing source imagery or projection settings. Regional GeoTIFF intermediates are cached there.

```sh
python bake_pacific.py "$CACHE"
python bake_roadtrip.py "$CACHE"
LIDAR_ROOT="$CACHE" python atlas.py
node render-atlas.cjs
python terrain.py
python validate.py
node build.cjs index.html
node check-atlas.cjs
node check-flight.cjs
node check-roadtrip.cjs
```

The first command also accepts a single stage after the directory, chosen from `survey`, `regions`, `urban`, `lifts`, `runs`, `shipping`, `creek`, `channel` and `ogden`. Rebuilding the road uses the complete chain of surveys listed in `SHEETS`. Save UI checks and comparison frames outside the repository. The original high-resolution reference photographs are unnecessary for regeneration.

