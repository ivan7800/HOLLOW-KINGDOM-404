# Procedencia y licencias

## Cliente distribuido

| Componente | Origen y versión | Condiciones |
|---|---|---|
| Three.js | three 0.180.0 de npm | MIT, texto íntegro en public/THREE-LICENSE.txt y dist |
| Cinzel 500 | @fontsource/cinzel 5.3.1, subconjunto latino | OFL 1.1, public/fonts/cinzel-LICENSE.txt |
| EB Garamond 500 | @fontsource/eb-garamond 5.3.1, subconjunto latino | OFL 1.1, public/fonts/eb-garamond-LICENSE.txt |
| Inter 400 | @fontsource/inter 5.3.1, subconjunto latino | OFL 1.1, public/fonts/inter-LICENSE.txt |

El portátil incluye estos textos de licencia en su documento. La distribución web sirve las fuentes desde el mismo origen. Los paquetes de construcción y pruebas se fijan en package-lock.json. Esbuild, Playwright Core y Prettier se instalan para desarrollar y no se incorporan como servicios al juego. Los binarios de los navegadores de prueba quedan fuera de los archivos entregados.

## Música y efectos

El motivo musical es una adaptación instrumental del inicio de la secuencia gregoriana **Dies irae**, conforme al **Graduale Romanum**, edición vaticana de 1908, página 83*. Referencias para identificar la fuente histórica, [ficha de la edición](https://gregobase.selapa.net/chant.php?id=3441) y [facsímil de la página](https://gregobase.selapa.net/sources/1/866.png).

La melodía y esa edición histórica proceden del dominio público. El cliente aplica transposición, ritmo, duplicación de voces, cambios de timbre y pausas mediante Web Audio. No se utiliza una grabación moderna, un archivo de audio ajeno ni una composición original encargada para el título. El motivo histórico se reserva para el título. El cliente contiene además 24 motivos procedurales originales (12 regionales, seis de combate y seis de custodios), definidos en src/score.js; no son grabaciones orquestales. El ambiente, el combate y la corrupción cambian su reproducción.

Los efectos proceden de síntesis de ruido y filtros en src/audio.js. La carpeta assets/sfx contiene 16 ejemplos PCM mono a 44,1 kHz exportados con el propio sintetizador, sin la capa musical. La variante espacial y los ecos se calculan durante la partida.

## Arte y texto

La pintura panorámica de public/art/cover.png y la carátula vertical docs/BOX-ART.png se generaron para este proyecto mediante ImageGen de OpenAI. El material promocional representa una interpretación pictórica de Vaelthar. Las imágenes de qa/screens proceden de la aplicación real ejecutada en navegador. Los avatares, escenarios, materiales, icono vectorial, partículas y cielo se definen en código. Las 33 familias de miniaturas SVG de inventario se definen originalmente en src/item-art.js. Los iconos PNG son rasterizaciones de public/icon.svg.

Los datos, nombres, relatos y reglas se desarrollaron para este proyecto a partir del encargo de I. Roig, con asistencia de Codex. No se han importado activos de los juegos de referencia.
