/**
 * Shared neighborhood-image targets and style prompt, used by the DALL-E and Gemini generators.
 * STYLE matches the watercolor prompt the existing illustrations were made with.
 * TARGETS maps neighborhood id -> [kebab filename, scene description].
 */
const STYLE = "A loose, painterly watercolor cityscape in a sophisticated gallery / coffee-table-book style — visible brushstrokes, layered washes and a little soft splatter, the painting fading naturally into the white paper toward the edges (a soft torn-edge vignette, NOT filled flat to the corners). Painted in BRIGHT, FRESH natural DAYLIGHT under a clear blue or softly clouded sky — luminous, sunny, airy and inviting; NEVER dark, dusk, night-time, grey, rainy or wintry. A rich but soft, BALANCED and varied palette of blues, greens, pinks and gentle warm accents — never a flat pastel, never a children's-book or anime flatness, and never an overall yellow, golden, amber, grey or sepia wash. Lead with the neighborhood's single most DISTINCTIVE landmark or feature, large and clear, so each image looks unique and recognizable — not a generic row of buildings. Detailed yet painterly architecture and fresh greenery, a focused establishing view with small figures, lively and alive. Square 1:1 format. No readable text, letters, numbers, words or signage anywhere — render all signs and awnings as loose blank shapes.";

const TARGETS = {
  // Old-batch images regenerated to drop misspelled text (the style the user liked)
  "ny-8": ["lower-east-side", "A row of classic Lower East Side tenement buildings with iron fire escapes and sunlit facades, sidewalk awnings, outdoor seating and leafy trees, a few small figures strolling in bright daylight, brick facades in pink, cream and teal, a parked vintage car."],
  "ny-24": ["jackson-heights", "A vibrant, diverse Queens neighborhood of historic garden-apartment buildings with leafy courtyards, a lively street with colorful awnings and fresh leafy greenery, small figures of many cultures strolling, bright and bustling in bright daylight."],
  "ny-9": ["harlem", "A vibrant Harlem street of historic brownstones with front stoops, a grand old theatre with a tall vertical marquee sign (blank), a church spire, leafy trees, lively small figures, warm and characterful in bright daylight."],
  "ny-10": ["hells-kitchen", "A lively Midtown West street of brick tenements with fire escapes and sunlit windows, theatre lights, food carts, a glimpse of tall skyscrapers beyond, crowds of small figures in bright daylight."],
  // New York — older sub-neighborhoods missing images
  "ny-31": ["lincoln-square", "Lincoln Center's grand plaza in bright daylight with its round central fountain, elegant modern white concert-hall facades and arches, ballet and opera goers strolling, fresh and airy."],
  "ny-32": ["morningside-heights", "A leafy university quarter with a neoclassical university library and wide stone steps, students with books, a great gothic cathedral nearby, autumn trees."],
  "ny-33": ["yorkville", "A quiet Upper East Side residential street by the East River, a riverside park promenade, classic brownstones and old-world storefronts with striped awnings, calm and tidy."],
  "ny-34": ["lenox-hill", "Elegant Upper East Side blocks with Park Avenue greenery, refined doorman apartment buildings, boutique storefronts, well-dressed pedestrians, polished and upscale."],
  "ny-35": ["west-village", "Charming winding tree-lined Village streets with red-brick townhouses, a cozy corner storefront with striped awning and outdoor seating, flower boxes and lampposts, bohemian and romantic."],
  "ny-36": ["noho", "Stately cast-iron loft buildings with tall arched windows, chic boutiques on a cobblestone street, artful and fashionable."],
  "ny-37": ["alphabet-city", "An East Village edge with lush community gardens, colorful wall murals, string-lit dive bars, a leafy square, gritty and creative."],
  "ny-39": ["east-harlem", "Vibrant El Barrio street life with bright Puerto Rican murals, a bustling covered market with tropical produce, salsa energy, festive and warm."],
  "ny-40": ["sugar-hill", "Elegant Harlem Renaissance rowhouses on a hill, jazz-age charm, a green hillside park, dignified historic brownstones in soft daylight."],
  "ny-41": ["south-williamsburg", "A tight-knit Brooklyn neighborhood of low brick rowhouses and modest storefronts beneath the great steel Williamsburg Bridge, people walking on quiet sidewalks, bright midday sun."],
  "ny-42": ["east-williamsburg", "A creative industrial Brooklyn pocket of converted brick warehouses covered in bold colorful murals, leafy trees and lampposts, a couple of small figures, edgy and lively in bright daylight."],
  "ny-43": ["gowanus", "A creative-industrial canal scene with old brick warehouses and artist studios, a quiet canal reflecting the sky, gritty and evolving."],
  "ny-44": ["south-slope", "Relaxed leafy Brooklyn blocks of brownstones, leafy corner storefronts with awnings, the green edge of a vast historic cemetery, calm community feel."],
  "ny-45": ["prospect-heights", "A cultural corner with a grand museum and lush botanic garden in bloom, a tree-lined avenue, a big modern arena, lively and green under a bright sky."],
  "ny-47": ["ditmars", "Astoria's crown: a leafy riverside park with a great steel bridge arching over the water, outdoor terraces with blue-and-white umbrellas, breezy and bright."],
  "ny-48": ["steinway", "A lively Astoria corridor of storefronts with hanging lanterns and outdoor seating, colourful ornate Middle Eastern lamps and bright awnings, small figures strolling on a bright sunny day."],
  "ny-49": ["hunters-point", "A Long Island City waterfront park with old gantry cranes, a stunning Manhattan skyline across the river, sleek modern towers, soft blue-hour daylight."],
  // New York — five new neighborhoods
  "ny-51": ["jamaica", "A lively southeast Queens street with a historic white Federal-era manor house set on a green rise behind low brick buildings, a fruit-and-vegetable market stall, diverse people strolling, a city bus passing, leafy trees, busy and welcoming."],
  "ny-52": ["rockaway-beach", "A breezy surf town with a wide sandy Atlantic beach and boardwalk, surfers carrying boards, beachfront taco stands, sunny and laid-back."],
  "ny-53": ["sunset-park", "A hilltop park with sweeping skyline-and-harbor views, a lively low-rise commercial street with colourful awnings and market stalls below, a revitalized waterfront industrial complex, diverse and warm."],
  "ny-54": ["flatbush", "Leafy streets of grand Victorian houses, a beautifully restored 1920s movie-palace marquee, a lively high street with colourful awnings and outdoor seating, charming and lively."],
  "ny-55": ["washington-heights", "Hilly upper Manhattan with a medieval cloisters museum in a clifftop park, the great George Washington Bridge over the Hudson, lively brick storefronts with colourful awnings, vibrant and green."],

  // London — neighborhoods missing images
  "41": ["canada-water", "A modern Docklands waterside with a large dock basin reflecting glass apartment buildings, a striking curved library pavilion, waterfront boardwalks, small figures, calm and contemporary."],
  "43": ["rotherhithe", "A historic Thames-side village of old warehouse conversions and weathered old riverside buildings, cobbled lanes, sailing-ship masts on the water, small figures in bright daylight."],
  "44": ["chalk-farm", "A leafy north London street near a famous round domed performance hall, brick terraces, a railway bridge, market stalls with awnings, small figures, sunny, lively and arty."],
  "45": ["primrose-hill", "A grassy hilltop park with a sweeping view of the distant London skyline, couples and dogs on the green slope, pastel townhouses below, soft pink sky."],
  "46": ["blackheath", "A vast open green heath with a village edge of Georgian houses and a slender church spire, kites in the sky, small figures crossing the grass, breezy and open."],
  "48": ["highbury", "A leafy north London square of Victorian terraces around a green garden, a grand football stadium hinted beyond the rooftops, small figures, calm and residential."],
  "49": ["barnsbury", "Quiet Islington streets of elegant Georgian townhouses around a leafy garden square, iron railings and lampposts, small figures strolling, refined and green."],
  "50": ["london-fields", "A lively east London park with people on the grass beside a lido pool, tall plane trees, brick warehouses and terraces along the edge, bicycles, sunny and social."],
  "51": ["victoria-park-village", "A charming village street beside a grand Victorian park with ornate gates and a boating lake, brick terraces with striped awnings, small figures, leafy and relaxed."],
  "52": ["olympic-park", "A modern parkland with a sweeping stadium and a twisting red sculpture tower, waterways and footbridges, contemporary architecture, small figures cycling, bright and open."],
  "54": ["southfields", "A quiet leafy southwest London street of Edwardian houses near a famous tennis ground, blossoming trees, small figures, calm and suburban."],
  "55": ["east-putney", "A riverside southwest London scene by the Thames with rowing boats on the water, brick mansion blocks, a bridge, leafy trees, small figures."],
  "56": ["east-dulwich", "A leafy village high street of Victorian shopfronts with striped awnings, tall plane trees, prams and cyclists, brick terraces, warm and family-friendly."],
  "57": ["herne-hill", "A leafy south London corner beside a grand park, a railway bridge, a little market square with awnings, plane trees, small figures, relaxed."],
  "58": ["blackhorse-road", "An up-and-coming east London area of converted brick warehouses beside a marshland reservoir with reeds and open water, modern blocks, small figures, fresh and open."],
  "59": ["wood-street", "A quiet Walthamstow street of Victorian terraces with a little independent shopping arcade, plane trees, a railway bridge, small figures, neighbourly."],
  "60": ["soho-london", "A buzzing central London district of narrow streets with colourful Georgian facades, sunlit windows, awnings and lanterns, lively crowds of small figures in bright daylight."],
  "61": ["covent-garden", "A grand glass-and-iron market hall and piazza with street performers, cobblestones, a classical portico church, flower stalls, crowds of small figures, festive."],
  "62": ["fitzrovia", "Elegant central streets around a tall slender communications tower, Georgian terraces and a leafy square, cafe awnings, small figures, refined and creative."],
  "63": ["bloomsbury", "Stately Georgian garden squares with tall plane trees and a grand neoclassical museum portico, iron railings, students and small figures, scholarly and green."],
  "64": ["clerkenwell", "A historic district of converted warehouses and design studios, a medieval priory gate, cobbled lanes, outdoor cafe seating, small figures, creative and characterful."],
  "65": ["mayfair", "Elegant streets of grand Georgian townhouses around a leafy garden square, luxury storefronts with blank awnings, a vintage car, well-dressed small figures, refined."],
  "66": ["westminster", "A grand riverside view with a great gothic clock tower and abbey beside the Thames, a bridge, red double-decker buses, crowds of small figures, iconic and stately."],
  "67": ["city-of-london", "A skyline of striking modern glass towers beside a great domed cathedral, old churches among the new, a bridge over the Thames, small figures, dynamic."],
  "68": ["south-bank", "A lively riverside walk along the Thames with a giant observation wheel, a concrete arts centre, street performers and a book market, small figures, buzzing."],
  "69": ["paddington", "A canal basin with painted narrowboats and waterside terraces beside a grand Victorian railway station roof, modern offices, small figures, lively waterside."],
  "70": ["pimlico", "Elegant white-stuccoed Regency terraces around leafy garden squares near the river, lampposts and iron railings, small figures, calm and refined."],
  "71": ["chelsea-london", "Pretty streets of pastel Georgian townhouses and a leafy riverside embankment, flower-filled balconies, a bridge over the Thames, small figures, elegant."],
  "72": ["wapping", "A historic Thames-side street of tall brick warehouse conversions and old riverside buildings, cobbled lanes, ship masts and the river, small figures in bright daylight."],
  "73": ["hammersmith", "A riverside west London scene with a grand green suspension bridge over the Thames, riverside pubs and rowing boats, a leafy towpath, small figures, lively."],
  "74": ["shepherds-bush", "A bustling west London green with a huge curved modern shopping centre hinted beyond, a market with colourful awnings, plane trees, small figures, energetic."],
  "75": ["camberwell", "A south London corner with a leafy green and Georgian terraces, an art college, a busy junction with market stalls, small figures, characterful."],
  "76": ["borough", "A bustling covered food market under brick railway arches with stalls of produce and flowers, an old cathedral nearby, cobbles, crowds of small figures, atmospheric."],
  "77": ["whitechapel", "A vibrant East End street with a modern art gallery and a historic foundry, colourful market stalls, brick terraces, diverse small figures, lively."],
  "78": ["vauxhall", "A riverside scene with a distinctive cream-and-green ziggurat-shaped building, brick railway arches, a bridge over the Thames, small figures, urban and energetic."],
  "79": ["kings-cross", "A regenerated district behind two grand Victorian railway stations, a fountain square with dancing water jets, canalside steps and modern buildings, crowds of small figures, vibrant."],
};

// Wire generated images into the REAL asset map the app uses
// (src/assets/neighborhood-images/index.ts — getNeighborhoodImage). Adds an inline
// require() per new id before the map's closing brace. NOTE: src/utils/neighborhoodImages.ts
// is NOT used by the app — don't write there.
function updateImageMap(done) {
  const fs = require("fs"), path = require("path");
  const f = path.join(__dirname, "..", "src", "assets", "neighborhood-images", "index.ts");
  let src = fs.readFileSync(f, "utf8");
  const lines = done.filter(([id]) => !new RegExp(`'${id}':`).test(src)).map(([id, file]) => `  '${id}': require('./${file}.webp'),`);
  if (!lines.length) return 0;
  src = src.replace(/\n};\n\nexport const getNeighborhoodImage/, "\n" + lines.join("\n") + "\n};\n\nexport const getNeighborhoodImage");
  fs.writeFileSync(f, src);
  return lines.length;
}

module.exports = { STYLE, TARGETS, updateImageMap };
