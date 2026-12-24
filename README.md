<h1 align="center">YouTube Music Sync · PreMiD</h1>

<p align="center"><strong>Actividad para mantener el estado de Discord sincronizado con los cambios de canción de YouTube Music.</strong></p>

<p align="center">
  <a href="https://github.com/GermanBartoli/premid-youtube-music-sync/releases"><img src="https://img.shields.io/github/v/release/GermanBartoli/premid-youtube-music-sync?label=versi%C3%B3n&amp;style=flat-square&amp;color=6546aa" alt="Última versión publicada" /></a>
  <img src="https://img.shields.io/badge/Tecnolog%C3%ADa-TypeScript%20%2B%20PreMiD-6546aa?style=flat-square" alt="Tecnología · TypeScript + PreMiD" />
  <img src="https://img.shields.io/badge/Funci%C3%B3n-YouTube%20Music-6546aa?style=flat-square" alt="Función · YouTube Music" />
  <img src="https://img.shields.io/badge/Funci%C3%B3n-Presencia%20en%20Discord-6546aa?style=flat-square" alt="Función · Presencia en Discord" />
  <a href="https://github.com/GermanBartoli/premid-youtube-music-sync"><img src="https://img.shields.io/badge/GitHub-GermanBartoli-181717?logo=github" alt="Repositorio" /></a>
  <a href="https://github.com/GermanBartoli/premid-youtube-music-sync/actions/workflows/validar.yml"><img src="https://github.com/GermanBartoli/premid-youtube-music-sync/actions/workflows/validar.yml/badge.svg" alt="Verificaciones" /></a>
</p>

<p align="center">
  <a href="https://github.com/GermanBartoli/premid-youtube-music-sync/releases">Descargas</a> ·
  <a href="#primeros-pasos">Empezar</a> ·
  <a href="#mapa-del-repositorio">Mapa del repositorio</a> ·
  <a href="#autoría-de-esta-documentación">Autoría</a>
</p>

![YouTube Music Sync · PreMiD](docs/media/premid-actividad.png)

## Primeros pasos

1. Descargá el ZIP compilado indicado en Descarga e instalación.
2. Cargalo en **Activity Developer Mode → Load Compiled Activity** de PreMiD y desactivá la actividad oficial duplicada.
3. Reproducí una canción y probá el cambio de pista. Los cambios rápidos conservan la pista más reciente y pueden tardar unos segundos en reflejarse.

## Referencia y detalles

Actividad comunitaria para mostrar en Discord la canción que estás escuchando en [YouTube Music](https://music.youtube.com/) mediante [PreMiD](https://premid.app/). Este repositorio adapta la actividad oficial **YouTube Music** de PreMiD para corregir problemas de sincronización observados en la versión 3.4.1.

> Proyecto independiente. No es una publicación oficial de PreMiD, YouTube, Google ni Discord.

## Vista de la actividad

Las siguientes capturas muestran la interfaz de configuración de PreMiD usada como referencia. Fueron tomadas antes de cargar esta versión; el resultado en Discord depende de tu sesión y de tus ajustes.

| Actividad | Ajustes |
| --- | --- |
| ![Actividad YouTube Music en PreMiD](docs/media/premid-actividad.png) | ![Ajustes de YouTube Music en PreMiD](docs/media/premid-ajustes.png) |

## Qué corrige

- Lee el título, artista y enlace del tema actual en cada actualización del reproductor.
- Recalcula los tiempos en cada actualización, incluso cuando una playlist pasa sola a la siguiente canción.
- Actualiza la actividad al cargar o empezar el siguiente video, sin esperar al próximo ciclo de PreMiD.
- Detecta los cambios de título y portada al seleccionar **Play** en la playlist o al avanzar automáticamente.
- Usa el tiempo visible si el video todavía conserva datos del tema anterior durante la transición.
- Reconoce la pausa a partir del reproductor y obtiene el video actual en cada actualización aunque YouTube Music lo reemplace.
- Ignora las imágenes transparentes del reproductor y usa la miniatura real del video.
- Prefiere la carátula grande de cada canción y solicita 544 × 544 píxeles cuando YouTube Music entrega una variante pequeña.
- Lee título, artista y carátula de la interfaz actual de YouTube Music, con compatibilidad con selectores anteriores.
- Limpia la actividad cuando no hay reproducción y el ajuste **Show Browsing** está desactivado.

Se conservan los ajustes de PreMiD para privacidad, carátula, botones, navegación, pausa y enlaces.

## Cambios rápidos y Discord

[Discord documenta un máximo de 5 actualizaciones de actividad en 20 segundos para `UpdateActivity` del Game SDK](https://github.com/discord/discord-api-docs/blob/main/developers/developer-tools/game-sdk.mdx); también indica [5 cambios de estado de juego cada 20 segundos](https://github.com/discord/discord-api-docs/blob/main/developers/events/gateway-events.mdx). La [documentación de `SET_ACTIVITY`](https://github.com/discord/discord-api-docs/blob/main/developers/topics/rpc.mdx) no publica un cupo específico para el recorrido de PreMiD. Por eso, **5 cada 20 segundos es una referencia de Discord, no una medición confirmada del límite exacto de PreMiD**.

La versión **v0.0.3** separa los envíos de `setActivity` al menos **4,1 segundos** y evita reenviar el mismo estado. Si cambiás varias canciones en ese intervalo, conserva la más reciente para el próximo envío: algunas canciones intermedias pueden no aparecer en Discord. YouTube Music puede cambiar de pista inmediatamente mientras el estado tarda unos segundos en reflejarlo.

## Descarga e instalación

Descargá el ZIP **`YouTube.Music.zip`** desde el [último release](https://github.com/GermanBartoli/premid-youtube-music-sync/releases/latest). El ZIP contiene la actividad **compilada**; no hay que descomprimirlo.

1. Abrí la extensión de PreMiD y activá **Activity Developer Mode** en **Settings → Developer**.
2. En **Developer**, elegí **Load Compiled Activity** y seleccioná el ZIP.
3. Desactivá la actividad oficial de YouTube Music si ambas aparecen activas para el mismo sitio.
4. Abrí o recargá [music.youtube.com](https://music.youtube.com/), reproducí una canción y comprobá el estado en Discord.

La [guía de carga de PreMiD](https://docs.premid.app/v1/guide/loading-activities.html) explica este flujo. Necesitás la extensión de PreMiD y Discord de escritorio. **v0.0.14** contiene la actividad **3.4.8**.

## Estructura

```text
activity/          Código TypeScript, metadatos y traducciones de la actividad
dist/              Archivos compilados que usa PreMiD
docs/media/        Capturas de la interfaz de referencia
docs/              Arquitectura y verificaciones
tests/             Pruebas del cambio automático de canción
.github/workflows/ Validación con la herramienta oficial de PreMiD
LICENSE            Mozilla Public License 2.0
```

## Desarrollo

El código se compila con la [CLI oficial de PreMiD](https://docs.premid.app/v1/guide/installation.html) dentro del repositorio [PreMiD/Activities](https://github.com/PreMiD/Activities):

1. Prepará dos carpetas hermanas. En `proyecto` colocá este repositorio y en `upstream` una copia limpia de [PreMiD/Activities](https://github.com/PreMiD/Activities/tree/6a581acae68c57315584afd16674fbb14d302f82) en la revisión indicada. Copiá el contenido de `proyecto/activity/` a `upstream/websites/Y/YouTube Music/`.
2. Desde `upstream`, ejecutá `node ../proyecto/scripts/preparar-bloqueos.mjs`, luego `npm ci --prefix cli`, `npm run build --prefix cli` y `npm ci --ignore-scripts`.
3. Ejecutá `node cli/dist/index.js build "YouTube Music" --zip` desde la raíz de esa copia.
4. El resultado aparece en `websites/Y/YouTube Music/dist/`.

El script del segundo paso revisa los dos archivos de bloqueo de la copia oficial antes de actualizar las dependencias de desarrollo `cross-spawn`, `hono`, `minimatch`, `brace-expansion` y `@isaacs/nonrecursive-glob-match`. Al actualizar PreMiD, comprobá si ya se pueden retirar los ajustes. Para reproducir la compilación usá una copia nueva por cada ejecución.

El flujo automatizado en [`.github/workflows/validar.yml`](.github/workflows/validar.yml) ejecuta las pruebas, repite la compilación y comprueba que el ZIP contenga los tres archivos requeridos. Ver [arquitectura](docs/arquitectura.md) y [verificaciones](docs/verificacion.md).

## Límites y privacidad

La actividad depende del DOM y del reproductor de YouTube Music; un cambio de su interfaz puede requerir otra actualización. Se verificó la URL de 544 × 544 píxeles de una canción real y se probaron los casos de miniaturas. La nitidez también depende de la calidad de la imagen original. **Todavía no se verificó el estado final en Discord con el ZIP v0.0.14 cargado en PreMiD.**

El código de la actividad lee información de la pestaña de YouTube Music para que PreMiD muestre el estado en Discord. No incluye servidor propio, telemetría ni credenciales. Los botones y enlaces llevan a YouTube Music cuando están habilitados.

## Licencia y créditos

Basado en la [actividad YouTube Music de PreMiD](https://github.com/PreMiD/Activities/tree/main/websites/Y/YouTube%20Music), cuyo autor original figura en `activity/metadata.json`. Se conserva la licencia [Mozilla Public License 2.0](LICENSE) y se detallan los cambios y créditos en [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## Mapa del repositorio

- [CONTRIBUTING.md](<CONTRIBUTING.md>)
- [LICENSE](<LICENSE>)
- [docs/arquitectura.md](<docs/arquitectura.md>)
- [docs/verificacion.md](<docs/verificacion.md>)

## Autoría de esta documentación

Repositorio mantenido por [Germán Bartoli](https://github.com/GermanBartoli). Guía revisada y actualizada con **Codex**, coautor de esta actualización documental. Los autores, colaboradores, licencias y recursos de terceros conservan sus créditos originales.

Los commits de esta revisión incluyen `Co-authored-by: Codex <noreply@openai.com>`; esta atribución no modifica la autoría del historial anterior.

<!-- firma-german-bartoli -->
<p align="center">
  <a href="https://germanbartoli.pages.dev/">
    <img src="docs/autor/german-bartoli.webp" alt="German Bartoli — Developer" width="96" height="96" /><br />
    Hecho por Germán Bartoli · Ver portfolio
  </a>
</p>

## Guías y comunidad

[Guía de uso](GUIA_DE_USO.md) · [Preguntas frecuentes](PREGUNTAS_FRECUENTES.md) · [Cómo colaborar](CONTRIBUTING.md) · [Código de conducta](CODE_OF_CONDUCT.md)
