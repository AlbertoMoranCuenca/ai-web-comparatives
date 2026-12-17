# AI Web Comparatives

¿Qué cambia cuando distintos modelos reciben el mismo encargo de diseño y desarrollo web?

**[Descarga el repositorio en ZIP](https://github.com/AlbertoMoranCuenca/ai-web-comparatives/archive/refs/heads/main.zip)**, descomprímelo y abre `index.html` en el navegador. No necesitas instalar dependencias ni arrancar un servidor. GitHub muestra el código de los archivos HTML en su visor.

## 01 · Bancada

> quiero una web para una aplicacion de talleres

Los flujos de Software Factory convirtieron esta petición inicial en el [prompt común](projects/bancada/prompt.txt). Las 14 propuestas parten de ese encargo. El índice permite leerlo, copiarlo y comparar las páginas en escritorio y móvil.

| Propuestas | Tiempo por versión |
| --- | --- |
| GPT 6.3 Astra, 6.2 Astra, 6.2 Sol, 6.1 Terra, 6.1 Sol, 6 Astra, 6 Sol y 6 Luna | 1–5 min, estimación |
| Claude Fable, Opus y Sonnet | 1–5 min, estimación |
| Software Factory · Opus | 1 h 50 min, flujo completo |
| Software Factory v2 · GPT 6.3 Astra | 46 min, desde la preparación hasta la build verificada |
| Software Factory v2 · Haiku 5.5 | 1 h 00 min, desde la preparación hasta la build verificada |

Fíjate en cómo se entiende la oferta, qué muestra la animación antes del primer desplazamiento y qué dudas resuelve la página. El tiempo del flujo completo incluye trabajo adicional. No se midió la velocidad de los modelos en condiciones controladas.

Se conservan las versiones estáticas, con los recursos y las rutas adaptados para abrirlas sin servidor. Son demostraciones. Los datos de ejemplo y las altas no constituyen una oferta comercial. Las licencias de las fuentes están en [licenses](licenses/).

## Añadir otra comparativa

1. Crea `projects/<id>/` con un `prompt.txt` y un `project.json` siguiendo el [ejemplo](projects/bancada/project.json). Usa identificadores en minúsculas sin espacios.
2. Guarda cada web estática en `projects/<id>/<version>/index.html` con sus recursos locales y rutas relativas. Cada fila de `versions` contiene el identificador, nombre visible y tiempo opcional. Si falta, se muestra la estimación de 1–5 min.
3. Ejecuta `node build.mjs` para regenerar el índice y las páginas de proyecto. Incluye los HTML generados en el commit.

El primer proyecto se abre en `index.html`. Los demás tienen su propia página en la raíz y aparecen en la navegación. Edita el diseño en `index.template.html` y `assets/`.

## Actualizar las versiones de Software Factory

Ejecuta `node scripts/import-factory.mjs /ruta/a/apps/web/dist` sobre la build de Bancada. El importador incluye los recursos y calcula los hashes que autorizan el CSS y los scripts integrados. Para la nueva versión usa `node scripts/import-factory.mjs /ruta/a/dist software-factory-v2-astra` con la build independiente de Astro. Comprueba las seis páginas con `node tests/software-factory.test.mjs`.

## Publicar

Desde el repositorio local, con la cuenta propietaria conectada a GitHub CLI, ejecuta `bash scripts/publish.sh`. El script publica la rama `main` en GitHub Pages y compara el índice, su CSS y las dos portadas de Software Factory descargadas con sus copias locales.
