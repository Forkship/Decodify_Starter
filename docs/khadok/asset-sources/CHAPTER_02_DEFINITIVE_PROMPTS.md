# Chapter 2 definitive asset provenance

28 December 2026. Built-in image generation, followed by local browser Canvas WebP export through `scripts/export-khadok-definitive-art.mjs`. No private location/cast photograph was uploaded. The two existing fictional keeper/Ifti sprite illustrations were the only image-generation inputs. Private corridor and marble panels were inspected locally; the panorama prompt below uses written material/color observations and requests an invented layout.

## Expression master

Archived master: `lobby-definitive-expressions.png`. Runtime exports: `src/khadok/art/lobby-{keeper,ifti}-{welcome,thinking,proud}.webp`, each 256 × 256. The returned master has a painted backdrop and is used as framed portraits, not an alpha gameplay-body atlas. Original full-body sprites remain in use with small controller-independent idle/nod animation. These are fictional designs, not newly approved real-person likenesses.

Exact built-in prompt:

> Use case: stylized-concept. Game production portrait expression atlas. Reference images are two EXISTING FICTIONAL game character illustrations, not real people. Refine their painted detail while keeping each fictional face, costume and silhouette consistent. Exactly six equal square cells arranged THREE COLUMNS by TWO ROWS, no borders, no lettering. Each cell an isolated waist-up portrait, complete hair and shoulders, head occupying upper middle, neutral transparent padding at edges. Top row same middle-aged Bengali caretaker from image 1, olive work shirt, greying moustache, short salt and pepper hair, thin paper ledger: col1 attentive welcome, col2 raised eyebrow thinking, col3 warm proud smile. Bottom row same fictional young adult Bengali inspector from image2, curly dark hair, thick rectangular glasses, navy/cream checked overshirt plain grey tee: col1 considering paperwork, col2 amused raised eyebrow, col3 delighted approval with plain wooden rubber stamp held near chest. Dignified natural anatomy, nuanced expressions, realistic hand-painted 2.5D adventure concept, tactile cloth, amber key light upper left and gentle pistachio bounce. All six matching scale, frontal three-quarter gaze toward center. Uniform grid, no overlap between cells, genuine alpha background, no badges IDs logos watermarks or text. Preserve design continuity with the supplied fictional illustrations.

## Panorama master

Archived master: `lobby-definitive-panorama.png`. Runtime: `src/khadok/art/lobby-definitive.webp`, 1620 × 540. Former `lobby-panorama.webp` is preserved. New art is a fictional independent side elevation; collision continues to come from the JSON level.

Exact built-in prompt:

> Use case: illustration-story. Asset type: panoramic 3:1 background plate for a side-scrolling 2.5D Bangladeshi cat adventure. Original FICTIONAL apartment caretaker lobby, continuous flat floor at 88 percent down the image. Orthographic straight-on side elevation, not perspective vanishing-point corridor. Rich tactile cinematic hand-painted realism, warm amber sun from upper left, pistachio lime green walls, cream structural columns, diamond/checkered offwhite and brown floor tiles with subtle wear, dark chocolate brown veined marble around a decorative closed silver lift at far LEFT, no controls or identifying signs. Long low honey-colored wooden parcel cubbies along middle, plain paper ledger and small brass desk lamp behind a reception counter, potted leafy plants, modest domestic fittings, ceiling fan, empty notice board with texture only no lettering. Right third is a sunlit safe practice alcove with a woven jute floor runner, open low seating, springy cat cushions, curved terracotta planters, decorative high green stair motif in background; continuous safe flat floor. Foreground floor baseline always consistent straight horizontal, no holes or actual obstacles, no people cats or boxes on the walking strip. Intricate believable materials and depth from shallow door recesses and grounded contact shadows, lively afternoon reflections. Match existing amber/olive Bangladeshi market game art. No text letters signage logos addresses ID badges watermarks or recognizable private floor plan. Image fills frame edge to edge, no border, landscape 3:1.

## Code-native surfaces and audio

`lobbyArt.ts` draws a small original checker tile using the locally observed cream/brown palette. The collision surface remains level tile row 14. Dust motes, contact shadows and ring outlines are bounded Phaser shapes. No raw photo pixels were added for these surfaces.

`lobbyScore.ts` is a new original quiet motif for the established procedural score workflow; `StreetAudio('lobby')` adds an indoor fan hum, quieter room noise, ledger ticks, paper/parcel/stamp feedback and Pounce/ring cues through the existing shared context and mix channels. Dialogue delivery is captioned, portrait-led and untimed. No cloned or recorded human voice is claimed.
