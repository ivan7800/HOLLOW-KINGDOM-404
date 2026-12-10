# Punto de reanudación · HOLLOW KINGDOM-404

**10 de diciembre de 2026 · 0.9.0 · distribución privada de desarrollo.** La campaña llega al cierre. La revisión de aceptación de la fase 9 mantiene la publicación en espera. El juego se entrega en release y dist. El origen editable está en src, data y public.

## Estado de las fases

| Fase | Evidencia disponible | Pendiente para aceptación |
|---|---|---|
| 0 · Diseño | GAME-DESIGN.md, ARCHITECTURE.md, docs/INVENTARIO.md | Contrastar duración y dificultad con jugadores |
| 1 · Base | Controles, WebGL 2, colisiones, cámara, audio y guardado | Equipos físicos y prueba larga de memoria |
| 2 · Umbral | Ruta con llave, piedra, cofre, primer encargo, cripta y custodio | Primera sesión de quince minutos sin ayuda externa |
| 3 · Sistemas | Economía, mejoras, equilibrio de atributos, combate y corrupción implementados | Pase humano de balance, variedad y accesibilidad |
| 4 · Mundo | Doce cargas regionales, enlaces, ascensores y rutas probadas | Diferenciar más la topología entre regiones y minucias de colisión de los decorados |
| 5 · Contenido | Catálogo enlazado, 25 encargos, 100 vestigios y 5 cierres comprobados en lógica | Más animaciones, rompecabezas y encuentros exclusivos |
| 6 · Arte y audio | Dos ilustraciones, modelos y materiales en código, WAV y motivo histórico adaptado | Mayor variedad de timbres y ambiente, escucha física, revisión de iluminación y siluetas |
| 7 · Pruebas | 36 pruebas de Node, Chromium, WebKit parcial y resultados de Firefox documentados | Firefox con WebGL 2, matriz física y prueba manual de extremo a extremo |
| 8 · Distribución | Cliente estático, portátil, compilador, pruebas, instrucciones y flujos preparados | Ejecución en GitHub Actions y alojamiento real por autorizar |
| 9 · Dictamen | QA-REPORT.md con evaluación y decisión | No etiquetar 1.0 mientras no se cumpla la matriz |

## Siguiente ciclo concreto

1. Partir de este ZIP y ejecutar npm ci, npm run verify, npm run qa y npm run test:portable, con los motores de Playwright disponibles. Revisar la matriz del informe. Conservar schema 2, id de objetos y orden de los enemigos. La dirección propuesta del repositorio no ha recibido cambios.
2. Medir la compilación sin instrumentación en Windows 11 con GPU física y navegador acelerado. Registrar modelo, controlador, resolución real, escena, FPS mediana, percentil 1 % y estabilidad tras 45 minutos. Repetir en Linux Mint y Steam Deck. La nube midió aproximadamente 2 FPS a 1080p con ejecución por CPU. Optimizar a partir del perfil físico y comprobar el objetivo de 60.
3. Comprobar con Firefox acelerado. Aquí, en sesión sin pantalla, la creación del contexto WebGL 2 devolvió false. El menú funcionó. Firefox queda pendiente de juego 3D. Hacer una partida humana con mando Xbox y otra con DualSense, comprobando gatillos, pérdida de foco, reconexión y menús largos. Verificar la exposición y mezcla a bajo volumen.
4. Probar la reacción de un jugador nuevo ante el primer atril. Revisar el abuso de ataques desde distancia, los consumibles y el coste de atributos. Ampliar la diversidad de la estructura de sellos, los ataques en segunda fase y las señales de ruta ocultas. Reemplazar progresivamente las anatomías compartidas y comprobar todo cambio con la prueba de peregrinaje.
5. Probar guardados locales de la edición actual después de una actualización en la misma URL. El guardado conserva objetivos permanentes, no el estado transitorio exacto de una pelea interrumpida. Verificar el sitio real, flujos y políticas de distribución pública antes de cualquier lanzamiento autorizado.

## Incidencias corregidas que tienen regresión

- Acceso a sellos sin cruzar un velo. El trazado de Minas obligaba a tener corrupción. También se cerraron desvíos que permitían sortear muros.
- Atascos junto a columnas. La ruta ahora incluye radio, conexiones entre celdas y aproximación a muros cerrados.
- Las fuentes locales tenían un sufijo erróneo. El navegador comprueba fallos de recursos.
- La recaptura del puntero podía girar la cámara. Se descartan desplazamientos iniciales y saltos anómalos. La prueba portátil vuelve a leer los ángulos exportados.
- Importación de identificadores imposibles, configuración dañada y recuperación de la copia anterior.
