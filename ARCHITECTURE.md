# Decisiones técnicas

El cliente usa módulos ES de JavaScript, datos externos, Three.js sobre WebGL 2 y un empaquetado IIFE con esbuild. TypeScript ofrece tipos estáticos, pero el prototipo de datos necesita validar también JSON de usuario en tiempo de ejecución. Se mantienen validadores y pruebas Node independientes de la vista. Vite aportaría servidor de desarrollo y recarga, innecesarios para servir un solo paquete con rutas relativas. WebGPU se pospone por cobertura de dispositivos. La cuadrícula de navegación, radios y alturas controladas no precisan un solucionador de cuerpos rígidos como Rapier.

El reloj de simulación es independiente del render. Cada región constituye la unidad de carga. La capa de sonido usa Web Audio tras un gesto del usuario. El estado persistido es pequeño y síncrono, localStorage con copias y transferencia JSON. IndexedDB interesaría para mundos editables o ficheros grandes. La PWA conserva la distribución estática en un espacio separado de las partidas. Pruebas con node:test en lugar de añadir Vitest y Playwright para el navegador.

GAME-STUDIO-404 podría consumir las tablas de contenido una vez estabilizado su esquema. Una migración de la simulación a Rust/WASM requeriría perfiles que demostrasen coste de CPU y pruebas de paridad. Ninguno es requisito del cliente web.

## Contratos del código 0.9.0

La distribución consta de dos formas del mismo cliente. El servidor sirve dist con URLs relativas. El portátil incrusta el código, estilos, licencias, fuentes e imagen de menú y desactiva el registro de la PWA. Las rutas se calculan desde el directorio de instalación. El constructor borra y regenera exclusivamente dist cuando se invoca desde la raíz.

| Módulos | Responsabilidad |
|---|---|
| main, ui, input | Ciclo de presentación, navegación, teclado, puntero y Gamepad API |
| game, physics, world, math | Reloj, transiciones, cuadrícula, escalones, radio, barreras y navegación |
| ai, combat, hazards | Decisiones por estados, señales anticipadas, proyectiles, áreas y peligros |
| rpg, quests, discovery, economy | Atributos, progresión, inventario, encargos, registros y precios |
| render, materials, models, env, landmarks | Escena regional, primera persona, mallas compartidas, instancias, efectos |
| audio, save | Grafo sonoro y persistencia local |
| data | Regiones, personas, vestigios, enemigos y objetos ES/EN |

El paso en pantalla es de 1/60 s con acumulador. Se limita la deuda de tiempo tras un fotograma lento. Un equipo saturado puede mostrar ralentización. El recorrido automatizado usa la lógica a 1/30 s para acelerar la prueba. La escena se sustituye por región, conserva el renderizador y libera geometrías, materiales, texturas e instancias de la anterior. La cámara del equipo se dibuja aparte. El cielo y el agua utilizan sombreadores. Las luces puntuales siguen los focos cercanos. Las sombras de contacto y el reflejo en el agua son aproximaciones, sin reflejo completo del escenario ni sombras proyectadas dinámicas para todos los objetos.

Las partidas almacenan posición, equipo, progresión y marcas permanentes. Se reconstruyen los enemigos vivos al entrar o cargar. Los proyectiles, las partículas y las acciones en curso son transitorios. Una actualización debe mantener la correspondencia de los índices de objetos y entidades, o transformar los registros antes de leerlos.
