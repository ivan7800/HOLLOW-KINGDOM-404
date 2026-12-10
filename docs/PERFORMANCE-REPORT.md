# Performance Engine · primera iteración

Referencia anterior: PR #1, [Checks 48644898208](https://github.com/ivan7800/HOLLOW-KINGDOM-404/actions/runs/48644898208), éxito. Tres muestras por software (bajo consumo/cinemático/moderno): 263/398/398 llamadas, 47186/78258/78258 triángulos, 1.15/1.21/0.72 FPS. Son muestras breves, no comparables directamente con hardware físico. No se atribuye mejora cuantitativa todavía.

Cambios: resolución adaptativa opcional (factor 0.55–1, histéresis y recuperación lenta, objetivo 30/40/50/60), reducción de partículas y octavas de cielo en perfiles modestos, selección de luces sin ordenar cada frame, omisión de animación de llamas lejanas, creación diferida de modelos de enemigos, reducción de asignaciones de proyectiles y liberación deduplicada de recursos compartidos entre mundo y manos.

La simulación de 60 pasos/s no se altera. El modo adaptativo permanece desactivado por defecto para conservar la presentación y comparabilidad de perfiles. Pruebas unitarias añadidas. Pendientes: nueva CI, mediciones comparativas repetidas con adaptativo desactivado y activado, percentiles, pruebas de memoria prolongada y dispositivos físicos. No declarar objetivos FPS alcanzados.
