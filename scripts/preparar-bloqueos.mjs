import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'

// Hasta que PreMiD actualice sus dos bloqueos, conservar la resolución probada con npm.
// Si cambia la revisión oficial, revisar los bloqueos antes de volver a aplicar el ajuste.
const bloqueos = [
  ['package-lock.json', 'ba85b0de91aff0d0775a6189583e33687bef9675be05f6a3ee90c969ae148315'],
  ['cli/package-lock.json', '7ed7dde1456ddeb13d8b14e09316aba2da623ed462fcc4cb11cc395bfc79c668'],
]

const ajustes = [
  ['cross-spawn', '7.1.2', 'sha512-8BPK2r+sKWC8sDinRwLwrFMq2lXTBBwzYYEB9LiCznfMurOi4FOvQflq3XOLGG+HPdMSVpe+k/s96+AtDEOgPg=='],
  ['minimatch', '11.0.12', 'sha512-dGyog28vhmnAFXZovYZ1g2HRZoWBXiVSkNSttBGkPU/1u33JN7ZX/iY+xsXbrDcTkkFfeG9kLrJ89IuHZvoxRg=='],
]

// Validar los dos archivos antes de escribir el primero.
const preparados = bloqueos.map(([ruta, huella]) => {
  const texto = readFileSync(ruta, 'utf8').replaceAll('\r\n', '\n')
  if (createHash('sha256').update(texto).digest('hex') !== huella) {
    throw new Error(`Cambió ${ruta}. Revisá la revisión de PreMiD y sus dependencias.`)
  }

  const bloqueo = JSON.parse(texto)
  for (const [nombre, version, integrity] of ajustes) {
    const paquete = bloqueo.packages[`node_modules/${nombre}`]
    paquete.version = version
    paquete.resolved = `https://registry.npmjs.org/${nombre}/-/${nombre}-${version}.tgz`
    paquete.integrity = integrity
  }
  return [ruta, JSON.stringify(bloqueo, null, 2) + '\n']
})

for (const [ruta, contenido] of preparados) writeFileSync(ruta, contenido)
