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
