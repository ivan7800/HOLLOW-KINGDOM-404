# Visual Ascension — material pass 1
Independent branch based on main 857a624 (Universal Controls). Keep merge behind Performance Engine validation.

Original deterministic art profiles for all twelve existing region themes; masonry size, mortar, surface staining, moisture, mineral deposits, roots, veins, salt, frost and banner motifs. Shared 128px neutral wood/metal/fabric maps replace flat surface colors while preserving the original lighting model and palette. Existing assets, geometry, collision, map topology, story and saves untouched. No new mesh draw calls from this pass; additional maps may increase texture sampling and memory. Compare actual screenshots and GPU/CPU measurements before claiming improvement. No external assets or new licensing obligations. New tests ensure all canonical themes have valid distinct profiles. Full visual QA and physical performance pending.

Remaining: architecture silhouette and level design, richer enemy/weapon models, animation, lighting and atmosphere, actual artistic review and performance budgets. This is not a finished Visual Ascension phase.

CI will retain fresh region and UI screenshots plus browser and portable reports as an Actions artifact after successful checks (7 days). Do not use committed historical screenshots as evidence of this pass.

## Pass 2 — weapons and flame silhouette
Reviewed 12 fresh actual screenshots from run 48653594888 (artifact 16459509750). Strong region tint, but similar masonry silhouette, angular flames and simplified weapons. Merged Performance Engine base into the branch; new shared low-poly curved flame meshes, animated sway, forged diamond-section blade, curved axe head and rounded wooden shield. No gameplay or collision change; no new per-torch mesh draw calls, weapon parts reduced. Additional geometry vertices require real QA. Captures for this pass pending.

## Pass 3 — silhouette, architecture and telegraphs
Eight cosmetic rig profiles tied to the existing anatomy IDs: changed mesh proportions, selective jaws/haunches, shoulders, ritual head ornaments and wings; no changes to simulation, hitboxes or content catalog. Animation follows the real wind-up and recovery timers, with ranged, lunge and sweep silhouettes. Regional arch heights and light colors now vary across all twelve themes; unchanged passage bases, no extra lights. Added blade UVs for the existing material maps. New unit tests and fresh visual QA pending. Added limited creature meshes; performance and artistic acceptance remain open. No claim of forty individually modeled species.
