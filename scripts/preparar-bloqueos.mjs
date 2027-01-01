import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";

// Hasta que PreMiD actualice sus dos bloqueos, conservar la resolución probada con npm.
// Si cambia la revisión oficial, revisar los bloqueos antes de volver a aplicar el ajuste.
const bloqueos = [
  ["package-lock.json", "ba85b0de91aff0d0775a6189583e33687bef9675be05f6a3ee90c969ae148315"],
  ["cli/package-lock.json", "7ed7dde1456ddeb13d8b14e09316aba2da623ed462fcc4cb11cc395bfc79c668"],
];

// El inventario de Panel lee cada paquete y su integridad en una sola línea.
// prettier-ignore
const ajustes = [
  ['ws', '8.23.4', 'sha512-fCvBW950sCPQdxt9hnxMvBNfEuoVX+yoX47AfFV1lrNkH2UVa51ek9M44MbNYqJ8yL6akB3JNdzSYGjeDv3DMw=='],
  ['cross-spawn', '8.0.0', 'sha512-2/KkEzBTPqb9q9+cS43hbAmkAeD9WDSNAwXbwJz4bRbntJnMpFamzCCDfhzgGIp8HnZ8dkSmhPpcHGWTGlqd3g==', { 'path-key': '^4.0.0', 'shebang-command': '^2.0.0' }],
  ['path-key', '4.0.0', 'sha512-haREypq7xkM7ErfgIyA0z+Bj4AGKlMSdlQE2jvJo6huWD1EdkKYV+G/T4nq0YEF2vgTT8kqMFKo1uHn950r4SQ=='],
  ['hono', '5.0.8', 'sha512-aqbUkZnz3AJIBk7bjIOivW3rsoYTgU0lQkP7u9HoPLu3z773Qtiiz93mZ7sd4fhYv/s84uubDV9m29fkLy/LVg=='],
  ['minimatch', '11.0.33', 'sha512-c3tJtUdqWVMukGJK5Zuw5Ch4dWm3iUYV6+dnHEiAoXedMbXpXBJiP21ZOiUOlYQmsgvORlVZih5gVlDqGQ0ddw==', { 'brace-expansion': '^5.1.6', '@isaacs/nonrecursive-glob-match': '^1.1.15' }],
  ['brace-expansion', '5.1.6', 'sha512-5lEFQ+l0ycwynRkc7f9Cny32Pe2tmBvE2G7qtlXR+bFo270j9N0v5pUDuJQDzbzFPwVjEEijs70FMeAnv4bsSw==', { 'balanced-match': '^4.0.2' }],
  ['@isaacs/nonrecursive-glob-match', '1.1.15', 'sha512-k5L4bTNYePBv0vodIwXOLYyhJRHKI+V0imNgqVNZSAPf7m7Lsrt+4LwmiPAUAkFeNl/d5/V9c59S/IPSreedNg=='],
];

// Validar los dos archivos antes de escribir el primero.
const preparados = bloqueos.map(([ruta, huella]) => {
  const texto = readFileSync(ruta, "utf8").replaceAll("\r\n", "\n");
  if (createHash("sha256").update(texto).digest("hex") !== huella) {
    throw new Error(`Cambió ${ruta}. Revisá la revisión de PreMiD y sus dependencias.`);
  }

  const bloqueo = JSON.parse(texto);
  for (const [nombre, version, integrity, dependencias] of ajustes) {
    const paquete = bloqueo.packages[`node_modules/${nombre}`];
    paquete.version = version;
    paquete.resolved = `https://registry.npmjs.org/${nombre}/-/${nombre.split("/").at(-1)}-${version}.tgz`;
    paquete.integrity = integrity;
    if (dependencias) paquete.dependencies = dependencias;
  }
  // Usar la misma versión corregida en la CLI y en discord-rpc.
  delete bloqueo.packages["node_modules/discord-rpc/node_modules/ws"];
  if (bloqueo.packages[""].devDependencies.ws) bloqueo.packages[""].devDependencies.ws = "8.23.4";
  // Informar a npm de los cambios de versión mayor antes de validar el bloqueo.
  const archivo = ruta.replace("package-lock.json", "package.json");
  const manifiesto = JSON.parse(readFileSync(archivo, "utf8"));
  if (manifiesto.devDependencies.ws) manifiesto.devDependencies.ws = "8.23.4";
  manifiesto.overrides = {
    ...manifiesto.overrides,
    ...Object.fromEntries(ajustes.map(([nombre, version]) => [nombre, version])),
  };
  return [
    [archivo, manifiesto],
    [ruta, bloqueo],
  ];
});

for (const [ruta, datos] of preparados.flat())
  writeFileSync(ruta, JSON.stringify(datos, null, 2) + "\n");
