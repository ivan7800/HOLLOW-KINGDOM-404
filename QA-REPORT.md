# HOLLOW KINGDOM-404 · Informe de auditoría
**Versión 0.9.0 · 10 de diciembre de 2026 · I. Roig**

## Dictamen

La versión de desarrollo dispone de una campaña recorrible en la simulación. Se entrega para jugar y evaluar en privado. **La aceptación de 1.0 sigue abierta.** Los riesgos principales son el rendimiento real, la repetición de la estructura de las zonas y la falta de una partida humana completa con mandos físicos.

Las comprobaciones de lógica, la compilación y la prueba principal de Chromium pasaron. En la prueba cruzada, WebKit ejecutó el arranque 3D y Firefox solo llegó al menú. El proceso de pruebas cruzadas terminó con código 1 y se conserva ese resultado. No se publicó en GitHub ni se ejecutaron los flujos remotos.

## Evidencia reproducible

| Área | Resultado observado | Evidencia incluida en el ZIP |
|---|---|---|
| Lógica | 36 de 36 pruebas aprobadas, sin omisiones | qa/logic.txt |
| Contenido | 12 regiones, 4.121 celdas, 195 entradas de equipo y suministros, 40 tipos de enemigo, 12 custodios, 8 opcionales, 20 NPC, 25 encargos, 100 vestigios y 5 finales | qa/content.txt, docs/INVENTARIO.md |
| Campaña directa | El agente resolvió los sellos y venció a los 12 custodios. Guardó y cargó entre zonas. Sin muertes en esa traza | tests/campaign.test.js, tests/route.js |
| Recorrido de exploración | 8 criptas, 100 vestigios, 25 entregas y los 5 finales registrados en una partida de prueba | tests/pilgrim.test.js |
| Accesos | Doce pruebas de conectividad, circuito del ascensor, seis pares de espejos y barreras de corrupción | tests/world.test.js, tests/edge.test.js |
| Combate y economía | Acciones con resistencia, paradas, daño, cobertura, arco, magia, señales de segunda fase, compra, venta y mejoras | tests/intro.test.js, tests/skills.test.js, tests/economy.test.js |
| Integridad | Rechazo de entradas inválidas, validación de versión, migración y copia anterior | tests/state.test.js, tests/edge.test.js |
| Chromium 141.0.7390.0 | Nueve grupos de comprobaciones. Sin errores de ejecución o recursos observados durante ese recorrido | qa/browser.json |
| Mando | Simulación de la asignación estándar para bajar, confirmar, retroceder, pausa y mapa | tests/browser.mjs |
| Pantalla | Redimensionado a 1280×800, 1920×1080, 2560×1440 y 1024×576. Se verificaron aspecto y anchura | tests/browser.mjs |
| PWA | Registro, caché, recarga sin red y Continuar bajo el prefijo local /HOLLOW-KINGDOM-404/ | qa/browser.json |
| Portátil | Sin solicitudes externas. Inicio offline, diario, ranura, exportación e importación JSON, continuación, arco, cambio de magia y cámara estable al recapturar ratón | qa/portable.json |
| WebKit 26.0 | Menú, arranque WebGL 2, entrada de avance y apertura de inventario | qa/compat.json y captura webkit.jpg |
| Firefox 142.0.1 | Menú cargado. El contexto WebGL 2 no se pudo crear en este entorno sin pantalla. Juego 3D pendiente | qa/compat.json |
| Construcción limpia | npm ci y npm run verify en una carpeta nueva. Mismo código compilado, service worker y HTML portátil, comparados byte a byte | qa/rebuild.txt |
| Publicación | Sintaxis YAML analizada localmente. El despliegue manual permanece sin ejecutar | .github/workflows |
| Equipo físico | Pendiente en Windows 11, Linux Mint, Steam Deck, Xbox y PlayStation | docs/PRUEBA-MANUAL.md |

### Cómo interpretar los recorridos

El agente de lógica calcula la orientación desde la cuadrícula, usa el movimiento, las colisiones, las interacciones y las reglas de daño. Puede consultar directamente la solución, aplicar puntos y comprar mediante las funciones de dominio. El segundo recorrido vuelve a entrar en zonas ya visitadas con la función de transición y llama directamente a las condiciones de encargo y cierre. La cobertura de lógica **no equivale a una partida humana de extremo a extremo**. Los 891 segundos de simulación de la ruta rápida corresponden a ese agente que conoce el mapa y no miden la duración para un jugador.

Las 21 imágenes de qa/screens son capturas de navegador. La galería qa/index.html se abre en local. La automatización sitúa la cámara en zonas concretas para inspeccionar las mallas y fuerza los estados de jefe, muerte y desenlace. Los escenarios son fotogramas del cliente. La ilustración en el menú es arte promocional. Los cambios de cámara para pruebas solo están disponibles en la compilación instrumentada.

## Rendimiento

Medido en Chromium con ANGLE y SwiftShader por CPU. El área del navegador es de 1920×1080. Cada muestra cuenta 14 fotogramas tras tres de preparación y sincroniza el contexto. Las escenas se midieron al principio del juego. Los datos son demasiado breves para determinar percentiles o comparar tarjetas. El entorno compartido introduce variación. La fila de bajo consumo dibujó menos geometría, aunque su FPS observado quedó ligeramente por debajo de Cinemático.

| Modo | Resolución interna | Triángulos | Llamadas de dibujo | Tiempo de 14 fotogramas | FPS |
|---|---|---|---|---|---|
| Bajo consumo | 765×430 | 47.648 | 274 | 5.102 ms | 2,74 |
| Cinemático | 1440×810 | 79.144 | 414 | 4.827,5 ms | 2,90 |
| Nítido moderno | 1920×1080 | 79.144 | 414 | 7.131,8 ms | 1,96 |

El objetivo de 60 FPS a 1080p no se alcanzó en este entorno. La tasa medida en CPU impide valorar la sensación de los controles en tiempo real. Se desconoce la tasa real en GPU física. No se han medido sesiones prolongadas, memoria máxima tras varias vueltas ni rendimiento con hardware de Steam Deck.

## Evaluación de calidad

Escala interna de 0 a 10. Una puntuación de 5 indica que existe la función con limitaciones visibles. Un 7 requiere evidencia de uso coherente. Un 9 exigiría pulido, validación amplia y una experiencia sostenida. Las quince categorías pesan lo mismo. **Media provisional de 6,5/10**, redondeada desde 6,47. Es una valoración técnica y editorial razonada. La parte objetiva son los resultados reproducibles anteriores.

| Categoría | Nota | Justificación |
|---|---:|---|
| Dirección artística | 7,0 | Iconografía, piedra, fuego y siluetas coherentes. Proporciones y acabados de modelos todavía sencillos. |
| Atmósfera | 7,5 | Eclipse, agua, niebla y paletas distintas. Hay escenas con iluminación repetida. |
| Exploración | 6,5 | Pasadizos, corrupción, regreso y relatos funcionan. Los vestigios reutilizan tipos de ubicación. |
| Combate | 6,0 | Hay ventanas de respuesta, alcance y coste. Falta una prueba humana de ritmo y dificultad. |
| Diseño de niveles | 5,5 | Todas las zonas tienen ruta comprobada. Se repite el circuito de alas, sellos y custodio. |
| Inteligencia artificial | 6,0 | Estados, persecución, búsqueda, coordinación y retirada. Los comportamientos se combinan en familias. |
| Narrativa | 7,5 | Relatos de hogares, decisiones y estados finales entrelazados. Conversaciones y epílogos breves. |
| Audio | 6,0 | Síntesis, ambiente y adaptación dinámica. Se repite el mismo motivo. Pendiente audición en hardware. |
| Interfaz | 7,5 | Menús bilingües, guía, mapa, acceso directo y configuración. Faltan pruebas prolongadas de mando. |
| Rendimiento | 3,0 | Hay medidas reales de CPU, muy por debajo de la meta. La GPU sigue sin verificar. |
| Estabilidad | 7,0 | Circuitos automatizados, guardados y compilación repetibles. Falta resistencia prolongada y Firefox 3D. |
| Accesibilidad | 6,5 | FOV, sensibilidad, oscilación, texto, avisos y guía. Falta personalización completa de teclas y lectura asistida. |
| Originalidad | 7,0 | Memoria física, trama del censo y recuperación de voces propias de Vaelthar. Varias soluciones jugables se reiteran. |
| Rejugabilidad | 6,5 | Cinco finales y estados de corrupción. El recorrido de base es compartido. |
| Mantenibilidad | 7,5 | Módulos y validadores, pruebas y compilación reproducible. La capa de interfaz sigue siendo extensa. |

## Alcance real y pendientes

Se implementaron los recuentos del catálogo. Las 40 especies combinan ocho familias anatómicas, conductas y ataques. Las 40 armas parten de cinco estilos y los 30 hechizos de seis modos. Los conjuntos de armadura se equipan como una unidad. Los cien secretos son vestigios coleccionables distribuidos entre cámaras, arenas y rincones, con doce relatos recuperables. El sistema de sellos tiene secuencias y peligros distintos, con una estructura común. Las zonas cargan por tramos al cruzar portales.

Las sombras son principalmente de contacto. El agua usa una aproximación de reflejo. La música adapta un fragmento de Dies irae de la edición vaticana de 1908 mediante Web Audio. Los efectos son propios. Faltan mayor diversidad de temas y timbres, más interacción de los jefes con el entorno, revisión de contacto con elementos decorativos y validación humana del conjunto. PROJECT-STATE.md detalla las acciones concretas pendientes.
