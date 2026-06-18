// lib/zones.js
// Single source of truth for the journey: copy (en/sw), HUD metadata, the
// floating hotspot chips, the hero photo shown as each zone scrolls into view,
// and the biome key the 3D engine reads (kept for reference). Both the DOM
// sections and the 3D scene read from here so the two never disagree about
// where one destination ends and the next begins.

export const ZONE_WIDTH = 240; // world units each Kenyan leg occupies
export const PORTAL_WIDTH = 360; // the international "portal" tunnel
export const WORLD_DEPTH = 560; // terrain extent across Z

// Stable Unsplash CDN URLs — free tier, no API key required.
// Replace with licensed photography before a commercial launch.
const CDN = (id) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1920&q=85`;

export const ZONES = [
  {
    id: "nairobi",
    code: "NBO",
    align: "left",
    biome: "urban",
    coords: "1.29°S, 36.82°E",
    alt: "1,795 m",
    time: "06:12",
    image: CDN("photo-1741991110666-88115e724741"),
    name: { en: "Nairobi", sw: "Nairobi" },
    kicker: { en: "Where the safari begins", sw: "Mahali safari inapoanzia" },
    copy: {
      en: "Skyscrapers give way to acacia within twenty minutes — Nairobi is the rare capital with a wild heart. Land at dawn, pass giraffes before breakfast, and let the rest of the country unfold from here.",
      sw: "Majéngo marefu hubadilika kuwa mwitu ndani ya dakika ishirini — Nairobi ni mji mkuu wenye moyo wa porini. Tua alfajiri, pita karibu na twiga kabla ya kifungua kinywa, safari yako inaanzia hapa.",
    },
    chips: [
      { en: "Dawn game drive, inside the city", sw: "Picha za asubuhi za wanyamapori, ndani ya jiji" },
      { en: "Maasai Market & craft trails", sw: "Soko la Maasai na sanaa za mikono" },
      { en: "Farm-to-table city dining", sw: "Chakula safi cha shambani jijini" },
      { en: "Dry season: Jun–Oct, clear skies", sw: "Kiangazi: Jun–Okt, anga safi" },
    ],
  },
  {
    id: "mara",
    code: "MAA",
    align: "right",
    biome: "savanna",
    coords: "1.50°S, 35.00°E",
    alt: "1,500 m",
    time: "08:40",
    image: CDN("photo-1623059192972-2046e54987aa"),
    name: { en: "Maasai Mara", sw: "Maasai Mara" },
    kicker: { en: "The plain that moves with the herds", sw: "Nyanda zinazosogea pamoja na makundi" },
    copy: {
      en: "Grass to the horizon, broken only by acacia and the dust of a million hooves. From July to October the Great Migration turns the Mara into the wildest stage on Earth.",
      sw: "Majani hadi mwisho wa upeo, yakikatizwa tu na mishita na vumbi la kwato za wanyama wengi. Kuanzia Julai hadi Oktoba, Uhamiaji Mkubwa unaifanya Mara kuwa eneo la kushangaza zaidi duniani.",
    },
    chips: [
      { en: "Witness the Great Migration", sw: "Shuhudia Uhamiaji Mkubwa" },
      { en: "Sunrise hot-air balloon safari", sw: "Safari ya puto angani alfajiri" },
      { en: "Maasai village cultural visit", sw: "Ziara ya kitamaduni kijiji cha Maasai" },
      { en: "Big Five sightings, year-round", sw: "Wanyama Wakuu Watano, mwaka mzima" },
    ],
  },
  {
    id: "amboseli",
    code: "AMB",
    align: "left",
    biome: "elephant",
    coords: "2.65°S, 37.26°E",
    alt: "1,150 m",
    time: "10:55",
    image: CDN("photo-1592670130129-4388cdb9d76e"),
    name: { en: "Amboseli", sw: "Amboseli" },
    kicker: { en: "Elephants beneath the roof of Africa", sw: "Tembo chini ya paa la Afrika" },
    copy: {
      en: "Across cracked plains, herds of elephants move in slow procession while Kilimanjaro hangs above the haze — Africa's most photographed backdrop, free of charge.",
      sw: "Katika nyanda zilizopasuka, makundi ya tembo hutembea kwa utaratibu huku Kilimanjaro ikiwa juu ya hewa nyepesi — mandhari maarufu zaidi Afrika, bila malipo.",
    },
    chips: [
      { en: "Elephant herds against Kilimanjaro", sw: "Makundi ya tembo na Kilimanjaro nyuma" },
      { en: "Golden-hour photography tours", sw: "Safari za kupiga picha jua likichwa" },
      { en: "Guided walking safaris", sw: "Safari za kutembea na kiongozi" },
      { en: "Best skies: Dec–Mar", sw: "Anga nzuri zaidi: Des–Mac" },
    ],
  },
  {
    id: "tsavo",
    code: "TSV",
    align: "right",
    biome: "redearth",
    coords: "3.15°S, 38.45°E",
    alt: "350 m",
    time: "12:30",
    image: CDN("photo-1592670130429-fa412d400f50"),
    name: { en: "Tsavo", sw: "Tsavo" },
    kicker: { en: "Red dust and the last of the giants", sw: "Vumbi jekundu na majitu ya mwisho" },
    copy: {
      en: "Kenya's largest park is stained ochre by ancient soil — and so are its famous red elephants. Wide open, wild, and far less crowded than the parks that share its borders.",
      sw: "Hifadhi kubwa zaidi Kenya imepakwa rangi nyekundu na udongo wa kale — vivyo hivyo tembo wake maarufu. Eneo kubwa, la porini, na lenye watu wachache kuliko hifadhi jirani.",
    },
    chips: [
      { en: "Red-elephant sightings", sw: "Tembo wenye rangi nyekundu" },
      { en: "Mzima Springs underwater hide", sw: "Chemchemi ya Mzima, kioo cha chini ya maji" },
      { en: "Big-tusker conservation tours", sw: "Ziara za uhifadhi wa tembo wakubwa" },
      { en: "Hottest months: Jan–Mar", sw: "Miezi yenye joto zaidi: Jan–Mac" },
    ],
  },
  {
    id: "mtkenya",
    code: "MTK",
    align: "center",
    biome: "mountain",
    coords: "0.15°S, 37.31°E",
    alt: "5,199 m peak",
    time: "14:10",
    image: CDN("photo-1613061445510-e296bfedb73e"),
    name: { en: "Mount Kenya", sw: "Mlima Kenya" },
    kicker: { en: "Africa's second roof, five climates in one climb", sw: "Paa la pili la Afrika, hali tano za hewa" },
    copy: {
      en: "Rainforest gives way to bamboo, moorland, alpine desert, then glacier — all on one mountain. You don't need to summit to feel the air change beneath your boots.",
      sw: "Msitu hubadilika kuwa mwanzi, kisha nyasi za milimani, jangwa la milimani, na barafu — yote katika mlima mmoja. Si lazima ufike kileleni kuhisi hewa ikibadilika.",
    },
    chips: [
      { en: "Multi-day summit treks", sw: "Safari za siku kadhaa kufikia kilele" },
      { en: "Rainforest day hikes", sw: "Matembezi ya siku msituni" },
      { en: "Rare alpine wildlife", sw: "Wanyama wa milimani walio nadra" },
      { en: "Pack layers: 4 seasons in a day", sw: "Beba nguo za joto: misimu minne siku moja" },
    ],
  },
  {
    id: "naivasha",
    code: "NVS",
    align: "left",
    biome: "lake",
    coords: "0.72°S, 36.35°E",
    alt: "1,884 m",
    time: "15:45",
    image: CDN("photo-1623745494461-c5afa6f6e507"),
    name: { en: "Lake Naivasha", sw: "Ziwa Naivasha" },
    kicker: { en: "A freshwater lake with a taste for drama", sw: "Ziwa la maji safi lenye mvuto wa pekee" },
    copy: {
      en: "Hippos graze the shoreline at dusk, fish eagles call overhead, and Crescent Island lets you walk among giraffe and zebra with no fence in sight.",
      sw: "Viboko hula ukingoni wakati wa jioni, tai wa samaki wakilia juu, na Kisiwa cha Crescent hukuruhusu kutembea karibu na twiga na punda milia bila uzio.",
    },
    chips: [
      { en: "Hippo-watching boat rides", sw: "Safari za boti kuona viboko" },
      { en: "Crescent Island walking safari", sw: "Safari ya kutembea Kisiwa cha Crescent" },
      { en: "Birding: 400+ recorded species", sw: "Uangalizi wa ndege: spishi 400+" },
      { en: "Coolest highland air in the valley", sw: "Hewa baridi zaidi ya bondeni" },
    ],
  },
  {
    id: "hellsgate",
    code: "HLG",
    align: "right",
    biome: "gorge",
    coords: "0.90°S, 36.32°E",
    alt: "1,900 m",
    time: "17:20",
    image: CDN("photo-1636636985438-4154b379aac5"),
    name: { en: "Hell's Gate", sw: "Hell's Gate" },
    kicker: { en: "The gorge that inspired the wild", sw: "Bonde lililoongoza msukumo wa porini" },
    copy: {
      en: "Towering cliffs, geothermal steam, and trails you cover by bike or on foot, side by side with zebra and buffalo — said to be part of the inspiration behind a famous animated savanna.",
      sw: "Miamba mirefu, mvuke wa joto la ardhini, na njia za kutembea au kuendesha baiskeli, bega kwa bega na punda milia na nyati.",
    },
    chips: [
      { en: "Cycling safari through the gorge", sw: "Baiskeli ndani ya bonde" },
      { en: "Rock climbing & gorge walks", sw: "Kupanda miamba na matembezi bondeni" },
      { en: "Geothermal spa springs", sw: "Chemchemi za maji ya moto" },
      { en: "Golden hour over the cliffs", sw: "Jua kuchwa juu ya miamba" },
    ],
  },
  {
    id: "watamu",
    code: "WTM",
    align: "left",
    biome: "reef",
    coords: "3.38°S, 40.02°E",
    alt: "Sea level",
    time: "18:40",
    image: CDN("photo-1651860282131-e3257674ccd1"),
    name: { en: "Watamu", sw: "Watamu" },
    kicker: { en: "A marine park that glows after dark", sw: "Hifadhi ya baharini inayong'aa usiku" },
    copy: {
      en: "Coral gardens in technicolor, turtles nesting on quiet shores, and one of East Africa's oldest marine parks — Watamu trades crowds for clear water.",
      sw: "Bustani za matumbawe za rangi nyingi, kasa wakitaga kwenye fukwe tulivu, na hifadhi ya baharini ya zamani — Watamu ina maji safi na watu wachache.",
    },
    chips: [
      { en: "Sea-turtle nesting encounters", sw: "Kuona kasa wakitaga mayai" },
      { en: "Coral reef snorkelling & diving", sw: "Kuogelea na kupiga mbizi matumbaweni" },
      { en: "Dolphin-watching excursions", sw: "Safari za kuona pomboo" },
      { en: "Calmest seas: Jan–Mar", sw: "Bahari tulivu zaidi: Jan–Mac" },
    ],
  },
  {
    id: "diani",
    code: "DNI",
    align: "right",
    biome: "beach",
    coords: "4.32°S, 39.58°E",
    alt: "Sea level",
    time: "19:05",
    image: CDN("photo-1633345778967-3760204a4c57"),
    name: { en: "Diani Beach", sw: "Diani" },
    kicker: { en: "Fourteen kilometres of white sand and palms", sw: "Kilomita kumi na nne za mchanga na minazi" },
    copy: {
      en: "Powder-white sand, a barrier reef calming the surf, and palms leaning into a sky that turns from gold to violet right on schedule, every single evening.",
      sw: "Mchanga mweupe kama unga, tuta la matumbawe linalotuliza mawimbi, na minazi ikiegemea kwenye anga inayobadilika kutoka dhahabu hadi zambarau kila jioni.",
    },
    chips: [
      { en: "Beachfront luxury retreats", sw: "Mapumziko ya kifahari ufukweni" },
      { en: "Kitesurfing & water sports", sw: "Kitesurfing na michezo ya majini" },
      { en: "Reef snorkelling day trips", sw: "Safari za siku kuogelea matumbaweni" },
      { en: "Best kite winds: Dec–Feb, Jun–Sep", sw: "Upepo mzuri zaidi: Des–Feb, Jun–Sep" },
    ],
  },
  {
    id: "lamu",
    code: "LAM",
    align: "center",
    biome: "dhow",
    coords: "2.27°S, 40.90°E",
    alt: "Sea level",
    time: "21:30",
    image: CDN("photo-1711802536786-149a0d0c5879"),
    name: { en: "Lamu", sw: "Lamu" },
    kicker: { en: "A thousand years of dhows and lantern light", sw: "Miaka elfu ya majahazi na mwanga wa taa" },
    copy: {
      en: "No cars, no rush — only narrow coral-stone alleys, the creak of a dhow sail, and a UNESCO old town that has kept its rhythm since the 14th century.",
      sw: "Hakuna magari, hakuna haraka — ni vichochoro vya mawe ya matumbawe, sauti ya tanga la jahazi, na mji wa kale wa UNESCO uliodumisha mwendo wake tangu karne ya 14.",
    },
    chips: [
      { en: "Sunset dhow sailing", sw: "Kusafiri kwa jahazi jua likichwa" },
      { en: "Old Town UNESCO heritage walk", sw: "Matembezi ya urithi wa Mji Mkongwe" },
      { en: "Lamu Cultural Festival & dhow races", sw: "Tamasha la Utamaduni la Lamu na mashindano ya majahazi" },
      { en: "Lantern-lit night markets", sw: "Masoko ya usiku yenye taa za kunara" },
    ],
  },
];

export const PORTALS = [
  {
    id: "zanzibar",
    name: "Zanzibar",
    image: CDN("photo-1634646350433-fe03ad698448"),
    tag: { en: "Spice Island, Tanzania", sw: "Kisiwa cha Viungo, Tanzania" },
    blurb: {
      en: "Stone Town alleys, clove plantations, and turquoise water a short flight from the mainland.",
      sw: "Vichochoro vya Mji wa Mawe, mashamba ya karafuu, na maji ya kijani karibu na bara.",
    },
  },
  {
    id: "dubai",
    name: "Dubai",
    image: CDN("flagged/photo-1559717201-fbb671ff56b7"),
    tag: { en: "Desert meets skyline, UAE", sw: "Jangwa likikutana na majengo, UAE" },
    blurb: {
      en: "Dune safaris by afternoon, the tallest skyline on Earth by night.",
      sw: "Safari za jangwani mchana, na jiji refu zaidi duniani usiku.",
    },
  },
  {
    id: "capetown",
    name: "Cape Town",
    image: CDN("photo-1576485375217-d6a95e34d043"),
    tag: { en: "Where two oceans meet, South Africa", sw: "Mahali bahari mbili zinakutana, Afrika Kusini" },
    blurb: {
      en: "Table Mountain at sunrise, vineyards by lunch, penguins before dinner.",
      sw: "Mlima Table alfajiri, mashamba ya mizabibu mchana, na pengwini kabla ya chakula cha jioni.",
    },
  },
];

export function worldLength() {
  return ZONES.length * ZONE_WIDTH + PORTAL_WIDTH;
}

// World-space X range for a zone, by index.
export function zoneRange(index) {
  const start = index * ZONE_WIDTH;
  return { start, end: start + ZONE_WIDTH, mid: start + ZONE_WIDTH / 2 };
}

export const PORTAL_RANGE = {
  start: ZONES.length * ZONE_WIDTH,
  end: ZONES.length * ZONE_WIDTH + PORTAL_WIDTH,
};
