# RC02 — Transcendent Visuals I
Base: RC01. Existing regional albedo, geometry, content and simulation retained.
- Twelve regional moisture/ground-bounce profiles; bounded ambient and key intensities.
- Cinematic and modern profiles use shared Phong materials with linear bump textures sourced from existing original procedural canvases, subtle stone/metal/timber specularity and moisture-dependent shininess. Not full physically based rendering.
- Low consumption and classic profiles retain Lambert materials. Live settings changes swap shared references in scene/hands; no scene rebuild. Four height textures shared between nine materials; GPU upload on use. No new geometry or draw passes.
- Torch intensity is slowly modulated with bounded amplitude; no extra lights. Existing flame animation unchanged.
- Region disposal deduplicates both material variants and their maps.
- Unit coverage for 12 regional profiles and live reference swaps; browser QA checks actual materials and captures low and premium profiles.
Pending: RC02 CI, visual comparison of screenshots across all regions, GPU profiling, manual readability and device checks. No quality rating or performance gain claimed.
