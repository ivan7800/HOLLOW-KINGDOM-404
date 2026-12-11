# FINAL ASCENSION — RC01 · auditoría inicial
Base inmutable: c00b1a32a7c7b22cf5b5a424d60912799465d228 · 11 diciembre 2026.
[Checks](https://github.com/ivan7800/HOLLOW-KINGDOM-404/actions/runs/48772373259): 78/78, validate, build, portable y Chromium; [Pages](https://github.com/ivan7800/HOLLOW-KINGDOM-404/actions/runs/48772373165): success. No se repitieron localmente.
## Hallazgos de código
- P0: save.js aceptaba mediante encode estados válidos con campos adicionales que, serializados, superaban 800000 caracteres; decode los rechazaba. Guardar podía reemplazar el registro principal por uno ilegible. RC01 aplica el mismo límite antes de acceder al almacenamiento y rechaza envoltorios malformados. Conserva claves, formato v2, migración v1 y backup.
- P1: world.js genera todas las regiones a partir de S/H/G/B, cuatro patios, alas y rutas comunes; la repetición está corroborada por QA-REPORT.md. Mantener IDs de objetos y conexiones al variar la topología.
- P1: models.js concentra criaturas en familias de figuras; no se ha verificado individualmente la apariencia de las 40 especies ni de los 20 jefes.
- P1: render.js usa cuatro luces puntuales, luz direccional y hemisférica, niebla y render separado de manos; la arquitectura documenta sombras de contacto y reflejo aproximado. No hay evidencia de sombras proyectadas generales. Evitar coste indiscriminado.
- P1: rendimiento físico sin datos; qa/browser.json contiene referencias antiguas de CPU SwiftShader (274/414/414 draws, 47648/79144/79144 triángulos). No representan el commit actual ni una GPU física. La CI conserva evidencia fresca; inspección visual y métricas repetidas pendientes.
- P1: controles móviles y mandos tienen cobertura sintética, no aceptación física. Firefox 3D pendiente según informe original.
- P2: el informe de QA y qa/logic.txt versionados tienen 36 pruebas, anteriores a las 78 verificadas en la CI actual; no usar como cifra vigente.
## Protección de contenido
tools/validate.mjs valida 12 regiones, 195 objetos, 40 especies, 12 custodios + 8 opcionales, 25 misiones, 100 vestigios, 5 finales, rito y cámara en cada región e IDs de persistencia. No se alteran datos ni topología en RC01.
## Alcance no auditado completamente
Audio, narrativa editorial, economía, seguridad de dependencias, accesibilidad completa y equilibrio humano necesitan revisión específica. Capturas actuales todavía no inspeccionadas; no se emite nota visual ni nota GOLD.
