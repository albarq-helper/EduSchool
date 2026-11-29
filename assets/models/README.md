# 3D body model: source and licence

`adult_male.glb` is generated from the **MakeHuman** project's base mesh and body-shape targets
(https://github.com/makehumancommunity/makehuman, folder `makehuman/data`). The MakeHuman system assets
(base mesh, targets, eye mesh and eye texture) were released by their authors under **CC0 1.0** (public domain),
see `LICENSE.ASSETS.md` in that repository. CC0 permits use on a website, modification and delivery to users' browsers
with no attribution requirement. Credit is given here anyway.

What was done: male macro target (young adult) applied to the base mesh; four morph targets built as exact differences
(muscle_max, muscle_min, weight_max, weight_min); normals recomputed per target; helper "tights" layer kept for shorts;
high-poly eyes fitted with the MakeHuman proxy data. Not included: hair, eyebrows, skin textures, teeth, organs, breast targets.

Viewer code uses three.js (MIT), in `js/vendor/three`.

## v2 (professional-visual pass)
Same CC0 MakeHuman base mesh and targets. Added: relaxed standing pose (arms lowered ~17 degrees, baked into base and all morph targets), four compound morph targets (muscle_min, muscle_max, weight_min, weight_max: macro + regional chest, back, arm, thigh, calf, fat targets), procedurally painted skin albedo and fine normal map, painted lips and eyebrows, a short scalp-hair shell, beard and body-hair overlay layers (opacity driven by androgen level), a fabric texture for the shorts. No third-party textures are used.
Not included: male-breast shape keys, female model, modelled hair strands, skin-condition textures, internal organs.

## v3
Shorts are now built from the body surface itself (same vertices, 6 mm offset), so they follow every shape change without poke-through. Hair is drawn as individual strokes in UV space with a growth direction per region (scalp, eyebrows, beard, chest, abdomen midline, forearms, legs). Four correction targets (fix_m*_w*) give the exact MakeHuman shape for combined muscle and weight changes. region_muscle.jpg and region_fat.jpg mark where each target moves the surface (used for the highlight).

## v4
Beard and body-hair textures now hold three nested sets of hairs in the R, G and B channels; the viewer fades the sets in one after another, so a higher level means more hairs instead of a more opaque layer. Skin albedo re-toned for neutral tone mapping.

## v5 (MakeHuman system assets)
Skin texture, hair, eyebrows, eyelashes now come from the official "MakeHuman system assets" pack (makehuman_system_assets_cc0.zip, CC0, https://static.makehumancommunity.org/assets/assetpacks/index.html): skins/young_caucasian_male, hair/short04, eyebrows/eyebrow001, eyelashes/eyelashes01. They are fitted with their .mhclo files to the base mesh and to every morph target, so they follow body-shape changes. Beard, body hair and shorts are still generated for this page.

## v6
Ambient occlusion baked in Blender 5.3 (Cycles, headless) from the posed body and multiplied into the skin texture. Beard and body-hair strand maps drawn at 4096 px with a soft under-shade for fuller growth. Hair rendered in two passes (solid cut-out plus soft blended tips). Shorts get waistband and hem trim.

## v7
Beard is now a fitted mesh: grinsegold_beard_sigmund from the MakeHuman community asset pack "Bodyparts 05" (bodyparts05_cc0.zip, CC0, https://static.makehumancommunity.org/assets/assetpacks/bodyparts05.html). The generated beard strokes were removed.

## v8
Beard styles are a grooming choice separate from growth density: shaved, stubble (fine strand layer drawn only on face triangles), short and full (the fitted beard mesh at two lengths, with border vertices kept close to the skin and a vertex-alpha fade so the edges are soft). The beard texture's alpha is a growth field, so lower density opens strand-shaped gaps. The hormone scenario does not change beard or visible body hair.

## v9
Two soft-tissue morph targets for the defined scenario "sustained estrogen exposure with suppressed testosterone": breast_dev (from MakeHuman breast cup/firmness targets) and fat_gynoid (buttocks volume, upper-leg fat, a hip/thigh band of the weight target, cheek volume). No scale, pelvis or shoulder targets are used, so the skeleton is unchanged. Hormone values never change the beard or body hair; the earlier automatic beard thinning was removed.

## v10
No model change. The viewer accepts a separate beard style for the saved baseline, so "hormones plus facial hair removal" can be compared with the bearded baseline.
