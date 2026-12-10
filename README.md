# HOLLOW KINGDOM-404
## The Gods Beneath the Stone · 0.9.0

![Vaelthar](qa/screens/00-menu.jpg)

Un reino compró tiempo pagando con recuerdos. Mientras la ciudad se hundía, alguien dejó un quinto plato en una mesa para cuatro. Despiertas bajo la última de sus puertas.

Esta edición de desarrollo contiene un RPG 3D en primera persona que se puede recorrer hasta sus cinco desenlaces. La aceptación en equipos físicos sigue abierta. El juego se ofrece en español e inglés.

### Abrir ahora

1. Extrae el ZIP en una carpeta local.
2. Abre **release/HOLLOW-KINGDOM-404-v0.9.0.html** con Chrome o Edge actualizados y aceleración gráfica activa. También puedes abrir **dist/index.html** manteniendo la carpeta completa.
3. Elige **Nueva partida**. Si el ratón aún está libre, pulsa sobre la escena. Con Esc o P puedes pausar.
4. Habla con Ona a la derecha. A la izquierda tienes el altar que restaura salud y lágrimas. Cruza el arco central y lee el atril. El primer sello está al oeste, la llave al este. Al norte, activa la palanca y abre la puerta.
5. Ante una actualización o un cambio de ruta, usa **Pausa → Guardar partida → Exportar JSON**. Después elige **Cargar partida → Importar JSON** en la nueva versión.

No hacen falta Node, una cuenta ni conexión para jugar al archivo portátil. Se requiere WebGL 2. Lo más estable para conservar el progreso entre versiones es mantener la misma dirección web. La persistencia de los archivos locales depende del navegador. Un enlace de descarga o previsualización puede impedir la captura del ratón. Guarda el fichero y ábrelo directamente en el navegador.

### Controles esenciales

| Acción | Teclado y ratón | Mando estándar Xbox / PlayStation |
|---|---|---|
| Andar y mirar | WASD y ratón o flechas | Palancas izquierda y derecha |
| Interactuar | E | A / ✕ |
| Ataque ligero o arco | Clic izquierdo o X | RB / R1 |
| Ataque fuerte y carga | Mantener R o botón central y soltar | RT / R2 o Y / △ |
| Bloquear o parar | Clic derecho o C | LB / L1 |
| Esquiva | Espacio | B / ○ |
| Correr | Mayúsculas | L3 |
| Conjuro y cambio | F y V | LT / L2 y R3 |
| Usar provisión | Q | X / □ |
| Equipo, diario y mapa | I, J y M | Cruceta abajo, izquierda y View / Create |
| Guía y ayuda | G y H | Cruceta arriba y derecha |
| Pausa | P, Esc o Tab | Menú / Options |
| Moverse en los menús | Flechas, Intro y Esc | Cruceta, A / ✕ y B / ○ |

En el navegador, el mando requiere asignación estándar de Gamepad API. Prueba con el mando conectado antes del arranque y pulsa un botón. La selección de archivos para importar usa el cuadro de diálogo del sistema. En Steam Deck, prueba primero el perfil de bajo consumo con la escala al 80 %. Se han simulado botones en pruebas. La compatibilidad física queda pendiente.

### Entrada táctil (candidata de desarrollo)

En dispositivos de puntero táctil, la interfaz se activa automáticamente durante la partida. En Configuración se puede forzar o desactivar, cambiar tamaño, opacidad, sensibilidad y modo zurdo. Arrastra en la zona de cámara y usa el joystick y los botones simultáneamente. El ataque fuerte se mantiene y suelta; el bloqueo se mantiene. Los menús normales se manejan tocando sus botones. También se puede ajustar la zona muerta y sensibilidad de mando.

Esta primera implementación requiere aceptación física en iPhone/iPad y mandos. La simulación y las pruebas de lógica no certifican Safari móvil real.

### Rendimiento (desarrollo)

Configuración permite activar resolución adaptativa y seleccionar un objetivo de 30, 40, 50 o 60 FPS. El ajuste modifica únicamente la resolución interna, dentro de un factor de 55–100 % de la escala configurada; no garantiza la tasa objetivo. Por defecto está desactivado. En móvil comienza con Bajo consumo y prueba el objetivo 30 FPS. Consulta docs/PERFORMANCE-REPORT.md para las limitaciones de medición.

### Servir el juego y reproducir las pruebas

Para jugar mediante HTTP con Node.js 24, desde la carpeta raíz ejecuta lo siguiente. El servidor se limita al equipo local.

```sh
node tools/serve.mjs
```

Abre [la versión local](http://127.0.0.1:8080/HOLLOW-KINGDOM-404/). Tras la primera carga puedes probar la recarga sin conexión. El cliente PWA se registra sobre HTTP local o HTTPS. En la versión portátil todos los recursos están embebidos.

Para instalar las herramientas de desarrollo, validar contenido, ejecutar las pruebas de lógica y reconstruir las dos distribuciones, usa Node.js 24 y npm.

```sh
npm ci
npm run verify
```

La automatización del navegador se ejecuta aparte. En Linux puedes añadir la opción de instalación de dependencias de Playwright si faltan bibliotecas del sistema. Los comandos generan nuevas evidencias en qa. Conserva una copia de las anteriores si quieres comparar resultados.

```sh
node node_modules/playwright-core/cli.js install chromium firefox webkit
npm run qa
npm run test:portable
npm run cross
npm run sfx
```

La variable opcional HK_BROWSER selecciona un binario local de Chromium. La prueba cruzada devuelve un error si algún motor carece de WebGL 2. La prueba principal recompila con instrumentación de diagnóstico antes de regenerar la versión de distribución sin ella. No ejecutes compilaciones a la vez sobre dist.

### Publicar en GitHub Pages

El destino previsto es **ivan7800/HOLLOW-KINGDOM-404**. Este paquete no crea repositorios ni publica cambios.

1. Crea el futuro repositorio vacío y revisa la política de uso de LICENSE antes de compartir el contenido. Si ya existe, integra los archivos sobre una rama del estado actual y revisa el cambio mediante una solicitud de incorporación.
2. En un repositorio vacío, abre una terminal en la raíz extraída, donde está package.json. Si quieres usar Git desde cero, ejecuta los comandos de abajo.
3. En GitHub, abre **Settings → Pages → Build and deployment** y selecciona **GitHub Actions** como origen.
4. Revisa el resultado de **Checks**. En **Actions → Publish Vaelthar → Run workflow**, elige main. El despliegue es manual y vuelve a comprobar el juego antes de enviar únicamente dist.
5. Sigue el enlace producido por la acción. La dirección prevista es [ivan7800.github.io/HOLLOW-KINGDOM-404](https://ivan7800.github.io/HOLLOW-KINGDOM-404/). Es un destino previsto, sin despliegue verificado.
6. Prueba Nueva partida, Continuar, recarga offline, fuentes e iconos desde esa dirección. Una partida guardada en localhost se traspasa mediante JSON.

```sh
git init -b main
git add .
git status
git commit -m "Hollow Kingdom 404 v0.9.0"
git remote add origin https://github.com/ivan7800/HOLLOW-KINGDOM-404.git
git push -u origin main
```

El flujo sigue la [documentación oficial de GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages). Para actualizar, conserva la ruta, verifica el esquema de guardado y lanza de nuevo el flujo. No borres el almacenamiento del sitio para renovar la caché.

### Guía de archivos

| Ruta | Contenido |
|---|---|
| release/ y dist/ | Portátil en un archivo y cliente PWA desplegable |
| src/ y data/ | Lógica, presentación, modelos y tablas bilingües |
| public/ y assets/sfx/ | Portada, fuentes, iconos y 16 muestras de efectos |
| docs/ | Carátula, guía de progresión e inventario |
| tests/ y tools/ | Validación, construcción, servidor y pruebas |
| qa/ | Capturas reales, medidas y registros de pruebas |
| PROJECT-STATE.md | Punto de reanudación y pendientes |
| QA-REPORT.md | Matriz, puntuaciones y límites de aceptación |
| GAME-DESIGN.md y ARCHITECTURE.md | Diseño y decisiones del cliente |
| THIRD-PARTY-NOTICES.md | Procedencia del arte, audio y dependencias |
