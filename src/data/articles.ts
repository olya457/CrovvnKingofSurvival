
export type Article = {
  id: string;
  title: string;
  image: any;  
  video: string; 
  body: string;
};

export const ARTICLES: Article[] = [
  {
    id: 'fire_wet',
    title: 'Fire in Wet Conditions',
    image: require('../assets/fire_wet.png'),
    video: 'fire_wet.mp4',
    body:
      "Starting a fire in rain is about dry fuel, airflow, and patience. Work under a natural cover (evergreen branches, rock overhang) or pitch a small tarp if you have one. Clear to mineral soil to avoid ground fire spread.\n\n" +
      "Harvest dry material from the inside of things: scrape the inner bark, split damp sticks to expose the dry core, and shave feather sticks. Birch bark, fatwood, cotton pads with petroleum jelly, or a ferro rod dramatically increase success.\n\n" +
      "Build a platform from wrist-thick wood to keep your fire off wet ground. Create a knee-high windbreak with packs or logs to protect the flame without smothering it.\n\n" +
      "Use a small teepee or lean-to of pencil-thin pieces, then add finger-thick sticks only after steady flame appears. Keep new fuel warming beside the fire so it dries before use.\n\n" +
      "Never leave a fire unattended. When you’re done, drown, stir, and feel for heat. A cold, scattered ash bed is your proof of safety.",
  },
  {
    id: 'water_safe',
    title: 'Water: Finding & Making It Safe',
    image: require('../assets/water_safe.png'),
    video: 'water_safe.mp4',
    body:
      "Prioritize water early—dehydration drains judgment. Look for terrain clues: converging gullies, lush vegetation, animal trails, and bird activity at dawn/dusk. Collect from flowing sources above human activity if you can.\n\n" +
      "Treat everything. Boiling is the gold standard: a rolling boil for 1 minute (3 minutes above 2,000 m/6,500 ft). Chemical tablets work if you follow contact times; filters remove most microbes and sediment.\n\n" +
      "If sources are scarce, trap morning condensation with a bandana or set a clean container to catch rain. Avoid drinking directly from unknown sources; “clear” doesn’t mean “safe.”\n\n" +
      "Reduce water need by staying cool: travel in cooler hours, rest in shade, and loosen layers for airflow. Sip steadily instead of gulping to avoid stomach upset.\n\n" +
      "Plan to carry backup treatment (tabs + filter) and a metal cup for boiling. Redundancy keeps you in control when one method fails.",
  },
  {
    id: 'fast_shelter',
    title: 'Fast Shelter: Field or Forest',
    image: require('../assets/fast_shelter.png'),
    video: 'fast_shelter.mp4',
    body:
      "A quick shelter preserves heat and morale. Pick a safe site first: above flood lines, away from dead branches (“widow-makers”), with natural wind protection.\n\n" +
      "For a field bivy, pitch a simple lean-to: tie a ridgeline between two anchors, drape a tarp or poncho, and stake the windward side low. Add a ground pad of leaves, pine needles, or clothing to insulate from the earth.\n\n" +
      "In a forest, a debris shelter works without a tarp. Build a low ridge pole, lean sticks to form a frame, then heap on a thick thatch of leaves/needles—think forearm-deep or more. Smaller shelters trap body heat better.\n\n" +
      "Ventilation matters. Leave a small opening and keep combustible materials clear of any stove or flame. Test your fit: you should barely shuffle inside; extra space costs warmth.\n\n" +
      "Mark the shelter visibly for partners and rescuers. A bright bandana or reflective cord prevents accidental separation at night.",
  },
  {
    id: 'nav_no_compass',
    title: 'Navigation Without a Compass',
    image: require('../assets/nav_no_compass.png'),
    video: 'nav_no_compass.mp4',
    body:
      "First, slow down. Getting truly lost often begins with rushing. Before moving, note your last known point, landmarks, sun position, and wind direction.\n\n" +
      "Use the sun’s path: in the northern hemisphere it arcs through the south; in the southern, through the north. At midday, shadows are shortest. Track a consistent bearing by picking a far landmark and walking to it, then choosing the next one.\n\n" +
      "At night, orient by the sky if visible. In the north, find Polaris using the “pointer” stars of the Big Dipper. In the south, use the Southern Cross and its long axis to estimate south. Cloudy? Follow a handrail like a stream or ridge.\n\n" +
      "Leave breadcrumb marks: small rock stacks, flagging tape, or notches (only where allowed). Record time and direction changes; even a phone in airplane mode can log steps.\n\n" +
      "If disoriented, STOP: Sit, Think, Observe, Plan. Conserve energy, reassess, and decide whether to backtrack to your last solid reference.",
  },
  {
    id: 'signaling',
    title: 'Signaling for Rescue',
    image: require('../assets/signaling.png'),
    video: 'signaling.mp4',
    body:
      "Rescuers look for contrast, motion, and pattern. Three of anything means distress: three blasts, three flashes, three marks.\n\n" +
      "For day signals, create movement and contrast—wave a bright cloth, lay large ground symbols (SOS or an arrow) with rocks or branches, or use a signal mirror. Angle the flash across the horizon to sweep search aircraft.\n\n" +
      "At night, light rules. Use a flashlight to send SOS (…–––…) or a steady strobe. Keep spare batteries warm in a pocket; cold drains power.\n\n" +
      "Sound carries through trees and terrain. A whistle beats shouting—three short blasts, repeat every minute. Pause so listeners can reply.\n\n" +
      "Once you’ve signaled, stay put unless moving increases safety. A fixed target is easier to find than a wandering one.",
  },
  {
    id: 'first_aid',
    title: 'First Aid Basics: Bleeding & Burns',
    image: require('../assets/first_aid.png'),
    video: 'first_aid.mp4',
    body:
      "This is not medical training, but a few basics help until professionals arrive. Protect yourself first: scene safety, then gloves or a barrier if possible.\n\n" +
      "For bleeding, apply firm, direct pressure with clean cloth or gauze. Elevation can help extremities; if severe and not controlled, use a tourniquet above the wound following proper guidelines. Do not remove embedded objects—stabilize them.\n\n" +
      "For minor burns, cool with clean, cool (not ice-cold) water for 10–20 minutes, then cover loosely with sterile, non-stick dressing. Do not pop blisters or smear oils.\n\n" +
      "Watch for shock: pale, clammy skin; rapid pulse; confusion. Lay the person flat, elevate legs if no injury prevents it, keep warm, and seek help.\n\n" +
      "Know your limits. Serious wounds, head/neck injuries, deep burns, and allergic reactions need urgent medical care.",
  },
  {
    id: 'clothing_heat',
    title: 'Clothing & Heat Management',
    image: require('../assets/clothing_heat.png'),
    video: 'clothing_heat.mp4',
    body:
      "Your clothing is your first shelter. Use layers: a moisture-wicking base, insulating mid-layer, and wind/water-resistant shell. Avoid cotton next to skin; it holds water and steals heat.\n\n" +
      "Keep extremities warm: hat, neck gaiter, gloves, and dry socks. In wet conditions, prioritize staying dry over being hot—once soaked, you chill fast.\n\n" +
      "Manage sweat like a resource. Vent zippers, slow your pace on climbs, and add insulation the moment you stop. A warm rest is a safe rest.\n\n" +
      "At night, insulate beneath you—most heat loss is to the ground. Even a pile of vegetation, a foam pad, or spare clothing makes a big difference.\n\n" +
      "In heat, reverse the logic: cover skin lightly, create shade, drink steadily, and rest during peak sun. Salt and food help retain water.",
  },
  {
    id: 'food_smart',
    title: 'Food: Caution First, Energy Smart',
    image: require('../assets/food_smart.png'),
    video: 'food_smart.mp4',
    body:
      "You can function far longer without food than without water. Conserve energy before you gamble on risky calories.\n\n" +
      "Avoid unknown plants and fungi—misidentification can be fatal. Do not rely on folk “tests.” If you haven’t been trained locally, leave it. Safer bets are sealed, known foods you carry and simple traps only if you’re skilled and permitted.\n\n" +
      "Choose energy-dense, low-effort foods: nuts, jerky, energy bars, oatmeal. Small, regular snacks keep mood and decision-making steady.\n\n" +
      "Cook thoroughly when you can. Boiling reduces pathogens in meats and questionable water used for cooking.\n\n" +
      "Think logistics: ration fairly, track intake, and pair eating with rest windows. Well-timed calories are as important as the calories themselves.",
  },
];

export const getArticleById = (id: string) =>
  ARTICLES.find(a => a.id === id);
