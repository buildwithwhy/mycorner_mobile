/**
 * Shared neighborhood-image targets and style prompt, used by the DALL-E and Gemini generators.
 * STYLE matches the watercolor prompt the existing illustrations were made with.
 * TARGETS maps neighborhood id -> [kebab filename, scene description].
 */
const STYLE = "A loose, painterly watercolor cityscape in a sophisticated gallery / coffee-table-book style — visible brushstrokes, layered color washes and a little soft splatter, the painting fading naturally into the white paper toward the edges (a soft torn-edge vignette, NOT filled flat to the corners). Atmospheric depth with warm glowing window light set against cooler surroundings; a rich but soft BALANCED palette of blues, teals, pinks and gentle warm accents — never a flat pastel, never a children's-book or anime flatness, and never an overall yellow, golden, amber or sepia wash. Detailed yet painterly architecture (fire escapes, windows, awnings, lampposts, trees). A focused establishing view of the neighborhood with small figures, inviting and alive. Square 1:1 format. No readable text, letters, numbers, words or signage anywhere — render all signs and awnings as loose blank shapes.";

const TARGETS = {
  // Old-batch images regenerated to drop misspelled text (the style the user liked)
  "ny-8": ["lower-east-side", "A row of classic Lower East Side tenement buildings with iron fire escapes and warm glowing windows, sidewalk cafe awnings and string lights, a few small figures strolling at dusk, brick facades in pink, cream and teal, a parked vintage car."],
  "ny-24": ["jackson-heights", "A vibrant, diverse Queens neighborhood of historic garden-apartment buildings with leafy courtyards, a lively street with colorful awnings, hanging string lights and lanterns, small figures of many cultures strolling, warm and bustling at dusk."],
  // New York — older sub-neighborhoods missing images
  "ny-31": ["lincoln-square", "Lincoln Center's grand plaza at dusk with its round fountain lit up, elegant modern white concert-hall facades, ballet and opera goers strolling, warm glowing lights."],
  "ny-32": ["morningside-heights", "A leafy university quarter with a neoclassical university library and wide stone steps, students with books, a great gothic cathedral nearby, autumn trees."],
  "ny-33": ["yorkville", "A quiet Upper East Side residential street by the East River, a riverside park promenade, classic brownstones and old-world cafes, calm and tidy."],
  "ny-34": ["lenox-hill", "Elegant Upper East Side blocks with Park Avenue greenery, refined doorman apartment buildings, boutique storefronts, well-dressed pedestrians, polished and upscale."],
  "ny-35": ["west-village", "Charming winding tree-lined Village streets with red-brick townhouses, a cozy corner storefront with striped awning and outdoor seating, flower boxes and lampposts, bohemian and romantic."],
  "ny-36": ["noho", "Stately cast-iron loft buildings with tall arched windows, chic boutiques on a cobblestone street, artful and fashionable."],
  "ny-37": ["alphabet-city", "An East Village edge with lush community gardens, colorful wall murals, string-lit dive bars, a leafy square, gritty and creative."],
  "ny-39": ["east-harlem", "Vibrant El Barrio street life with bright Puerto Rican murals, a bustling covered market with tropical produce, salsa energy, festive and warm."],
  "ny-40": ["sugar-hill", "Elegant Harlem Renaissance rowhouses on a hill, jazz-age charm, a green hillside park, dignified historic brownstones in soft daylight."],
  "ny-41": ["south-williamsburg", "A tight-knit Brooklyn neighborhood of low brick rowhouses and modest storefronts beneath the great steel Williamsburg Bridge, people walking on quiet sidewalks, warm evening light."],
  "ny-42": ["east-williamsburg", "A creative industrial Brooklyn pocket of converted brick warehouses covered in bold colorful murals, string lights and lampposts, a couple of small figures, edgy and lively at dusk."],
  "ny-43": ["gowanus", "A creative-industrial canal scene with old brick warehouses turned breweries and maker spaces, a quiet canal reflecting the sky, gritty and evolving."],
  "ny-44": ["south-slope", "Relaxed leafy Brooklyn blocks of brownstones, neighborhood coffee shops, the green edge of a vast historic cemetery, calm community feel."],
  "ny-45": ["prospect-heights", "A cultural corner with a grand museum and lush botanic garden, a tree-lined restaurant avenue, a big arena glowing at dusk, lively and green."],
  "ny-47": ["ditmars", "Astoria's crown: a leafy riverside park with a great steel bridge arching over the water, outdoor restaurant terraces with blue-and-white umbrellas, breezy and bright."],
  "ny-48": ["steinway", "A lively Astoria corridor of storefronts with hanging lanterns and outdoor seating, ornate Middle Eastern lamps glowing warmly, small figures strolling in the evening."],
  "ny-49": ["hunters-point", "A Long Island City waterfront park with old gantry cranes, a stunning Manhattan skyline across the river, sleek modern towers, soft blue-hour daylight."],
  // New York — five new neighborhoods
  "ny-51": ["jamaica", "A lively southeast Queens street with a historic white Federal-era manor house set on a green rise behind low brick buildings, a fruit-and-vegetable market stall, diverse people strolling, a city bus passing, leafy trees, busy and welcoming."],
  "ny-52": ["rockaway-beach", "A breezy surf town with a wide sandy Atlantic beach and boardwalk, surfers carrying boards, beachfront taco stands, sunny and laid-back."],
  "ny-53": ["sunset-park", "A hilltop park with sweeping skyline-and-harbor views, a lively Brooklyn Chinatown and Mexican taquerias below, a revitalized waterfront industrial complex, diverse and warm."],
  "ny-54": ["flatbush", "Leafy streets of grand Victorian houses, a beautifully restored 1920s movie-palace marquee, a Caribbean dining strip with cafes, charming and lively."],
  "ny-55": ["washington-heights", "Hilly upper Manhattan with a medieval cloisters museum in a clifftop park, the great George Washington Bridge over the Hudson, Dominican rotisserie spots, vibrant and green."],
};

module.exports = { STYLE, TARGETS };
