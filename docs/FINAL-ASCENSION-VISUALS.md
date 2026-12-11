# RC02 — Transcendent Visuals I
Base: RC01. Existing regional albedo, geometry, content and simulation retained.
- Twelve regional moisture/ground-bounce profiles; bounded ambient and key intensities.
- Cinematic and modern profiles use shared Phong materials with linear bump textures sourced from existing original procedural canvases, subtle stone/metal/timber specularity and moisture-dependent shininess. Not full physically based rendering.
- Low consumption and classic profiles retain Lambert materials. Live settings changes swap shared references in scene/hands; no scene rebuild. Four height textures shared between nine materials; GPU upload on use. No new geometry or draw passes.
- Torch intensity is slowly modulated with bounded amplitude; no extra lights. Existing flame animation unchanged.
- Region disposal deduplicates both material variants and their maps.
- Unit coverage for 12 regional profiles and live reference swaps; browser QA checks actual materials and captures low and premium profiles.
Pending: RC02 CI, visual comparison of screenshots across all regions, GPU profiling, manual readability and device checks. No quality rating or performance gain claimed.

## RC02 corrective iteration
CI 48786379347: content/build and 82/82 unit tests passed; Chromium timed out at the transition after region 7, portable skipped. SwiftShader sample at 1440x810 was 0.84 FPS and at 1920x1080 0.40 FPS; not physical GPU data. Restrict Phong/bump mapping to non-instanced props, actors and hands; retain baked Lambert on all static architecture batches at every quality. Avoid changing QA timeout. Regression coverage verifies isolation between static and dynamic geometry. Repeat full CI before merge.
