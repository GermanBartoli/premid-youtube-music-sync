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
  ['hono', '4.13.28', 'sha512-LasKPaq2ZPkVTAOZj374th7lD1UXJx3Pl6dBmGzMi1KAoLd9JIiRABP8mlA3oKKF5JQmVD3EtBMUjVY6CtCwtw=='],
  ['minimatch', '11.0.22', 'sha512-1/hfIjxy9W/DwrhEJSixQiEok82IMlLFK8Wsov3AkQrDz4nYD2jkRhSApxw0enJAodDGUf6Z14aS0IFj5f9SxA==', { '@isaacs/nonrecursive-glob-match': '^1.1.10', 'brace-expansion': '^5.1.6' }],
  ['brace-expansion', '5.1.6', 'sha512-5lEFQ+l0ycwynRkc7f9Cny32Pe2tmBvE2G7qtlXR+bFo270j9N0v5pUDuJQDzbzFPwVjEEijs70FMeAnv4bsSw=='],
  ['@isaacs/nonrecursive-glob-match', '1.1.10', 'sha512-pQMvZGBgtTvvolXXMI9LP5wlvBWgSXYV9tsjn46E7oh6+LSm+xKCLwBEGblk6XUlyjcbKd1m4khoIwaiMCXs+w=='],
]

// Validar los dos archivos antes de escribir el primero.
const preparados = bloqueos.map(([ruta, huella]) => {
  const texto = readFileSync(ruta, 'utf8').replaceAll('\r\n', '\n')
  if (createHash('sha256').update(texto).digest('hex') !== huella) {
    throw new Error(`Cambió ${ruta}. Revisá la revisión de PreMiD y sus dependencias.`)
  }

  const bloqueo = JSON.parse(texto)
  for (const [nombre, version, integrity, dependencias] of ajustes) {
    const paquete = bloqueo.packages[`node_modules/${nombre}`]
    paquete.version = version
    paquete.resolved = `https://registry.npmjs.org/${nombre}/-/${nombre.split('/').at(-1)}-${version}.tgz`
    paquete.integrity = integrity
    if (dependencias) paquete.dependencies = dependencias
  }
  return [ruta, JSON.stringify(bloqueo, null, 2) + '\n']
})

for (const [ruta, contenido] of preparados) writeFileSync(ruta, contenido)
