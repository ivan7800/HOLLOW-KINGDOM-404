# Referencia inicial · The Abyssal Edition

10 de diciembre de 2026. Base: [10d7f5d](https://github.com/ivan7800/HOLLOW-KINGDOM-404/commit/10d7f5dc5572181090c4242a2809ccc9b4bc5ad3), v0.9.0. Checks (48618673481) y Publish Vaelthar (48618673585): success según GitHub Actions. No se repitieron localmente.

Fuentes: AGENTS.md, README.md, PROJECT-STATE.md, QA-REPORT.md, package.json, src/input.js, src/ui.js, public/style.css y workflows. La inspección inicial confirma 12 regiones y 5 finales documentados, 36 pruebas históricas de lógica, 2–3 FPS históricos en SwiftShader, sin aceptación física. No equivale a auditoría exhaustiva de todos los subsistemas.

Hallazgos de entrada: no hay entrada táctil; teclado y mando comparten estado held; sensibilidad y zona muerta del mando fijas; los avisos del HUD solo conocen teclado o mando. El flujo de Pages actual se ejecuta en pushes a main, a diferencia del README antiguo.

Bloqueo local: el entorno no puede resolver github.com para git clone; Node local 22, proyecto requiere 24. Se usa conector GitHub para cambios y CI para validación. No hay hardware físico disponible.
