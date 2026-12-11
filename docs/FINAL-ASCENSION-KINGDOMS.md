# RC04 — The Twelve Kingdoms I
Base: 8247dc7, RC02 and RC03 merged after full CI (82/82 and 84/84).
## Implemented
Twelve optional annex plans with one isolated entrance off an existing court. Authored layout preferences differ by region; deterministic fallback searches a shorter branch only when the preferred shape cannot fit. Never replace existing cells or attach to another old cell. Generate only after existing encounters, rites and secret chamber are placed. Existing IDs, spawns, solid objects and progression remain unchanged.
Twelve distinct elevated landmarks: watchtower, ossuary, root shrine, flooded lock, oratory, ore seam, grafting chapel, scriptorium, mirror gallery, tide beacon, inverted belfry and rib sanctuary. Shared geometry and materials, baked into existing instancing; no interactable IDs or additional lights.
## Verification
Tests compare all twelve layouts to the original (annexes disabled), check isolated entrances, reachability, locked gate and secrets, determinism and save marker limit; construct actual Three.js landmark meshes. Browser test captures three representative annexes in addition to the twelve mandatory regional images.
Pending: candidate CI, individual visual inspection and player exploration. Annexes are small optional spaces, not a full architectural or gameplay redesign of every region. No GOLD rating.
