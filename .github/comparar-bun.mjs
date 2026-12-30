import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const scripts = JSON.parse(readFileSync("package.json", "utf8")).scripts;
const archivos = (scripts["test:bun"] || scripts.test)
  .split(/\s+/)
  .filter((p) => p.startsWith("./"));
const rutas = spawnSync("git", ["ls-files", "-z"], { encoding: "utf8" }).stdout.split("\0");
const casos = rutas
  .filter(
    (r) =>
      /\.test\.[cm]?[jt]s$/.test(r) &&
      archivos.some((a) => a.slice(2) === r || (a.endsWith("/") && r.startsWith(a.slice(2)))),
  )
  .map((r) => "./" + r);
const temporal = mkdtempSync(join(tmpdir(), "pruebas-bun-"));
const informe = { ok: false, etapa: "Preparación" };
const opciones = ["test", "--isolate", "--no-env-file", "--no-install"];
function ejecutar(comando, args) {
  const inicio = performance.now();
  const p = spawnSync(comando, args, {
    encoding: "utf8",
    windowsHide: true,
    timeout: 180000,
    maxBuffer: 12 * 1024 * 1024,
    env: { ...process.env, NO_COLOR: "1" },
  });
  const ms = Math.max(1, Math.round(performance.now() - inicio));
  if (p.status !== 0) throw Error(informe.etapa);
  return { ms, salida: p.stdout + "\n" + p.stderr };
}
try {
  if (!casos.length) throw Error("No hay casos compatibles");
  // Mismos archivos, sin instrumentación. Alternar el orden y tomar la mediana.
  const node = [],
    bun = [];
  for (let i = 0; i < 3; i++) {
    for (const motor of i % 2 ? ["bun", "node"] : ["node", "bun"]) {
      informe.etapa = motor === "bun" ? "Bun Test" : "Node";
      if (motor === "bun") {
        const r = ejecutar("bun", [...opciones, ...casos]);
        bun.push(r.ms);
        informe.bun = Number(r.salida.match(/Ran (\d+) tests? across/)?.[1]);
      } else {
        const r = ejecutar(process.execPath, ["--test", "--test-reporter=spec", ...casos]);
        node.push(r.ms);
        informe.node = Number(r.salida.match(/ℹ pass (\d+)/)?.[1]);
        informe.casos = [...r.salida.matchAll(/^\s*✔ (.+?) \([\d.]+ms\)\s*$/gm)].map((m) =>
          m[1].slice(0, 220),
        );
        if (informe.node !== Number(r.salida.match(/ℹ tests (\d+)/)?.[1]))
          throw Error("Casos omitidos");
      }
    }
  }
  informe.msNode = node.sort((a, b) => a - b)[1];
  informe.msBun = bun.sort((a, b) => a - b)[1];
  informe.etapa = "Cobertura";
  ejecutar("bun", [
    ...opciones,
    "--coverage",
    "--coverage-reporter=lcov",
    "--coverage-dir=" + temporal,
    ...casos,
  ]);
  const lcov = join(temporal, "lcov.info");
  informe.modulos = (existsSync(lcov) ? readFileSync(lcov, "utf8") : "")
    .replaceAll("\r", "")
    .split("end_of_record")
    .flatMap((b) => {
      const nombre = b.match(/^SF:(.+)$/m)?.[1].replaceAll("\\", "/");
      if (
        !nombre ||
        nombre.startsWith("data:") ||
        nombre.length > 300 ||
        nombre.includes("node_modules/") ||
        nombre.startsWith("/") ||
        nombre.includes(":/")
      )
        return [];
      const n = (k) => Number(b.match(new RegExp("^" + k + ":(\\d+)", "m"))?.[1] || 0);
      return [
        {
          nombre,
          lineas: n("LH"),
          totalLineas: n("LF"),
          funciones: n("FNH"),
          totalFunciones: n("FNF"),
        },
      ];
    });
  if (!informe.bun || !informe.node || informe.casos.length !== informe.node)
    throw Error("Recuento incompleto");
  informe.ok = true;
} catch {
  console.error("Falló la etapa de " + informe.etapa);
  process.exitCode = 1;
} finally {
  rmSync(temporal, { recursive: true, force: true });
  writeFileSync(
    process.argv[2],
    JSON.stringify(informe.ok ? informe : { ok: false, etapa: informe.etapa }),
  );
  console.log(
    informe.ok
      ? informe.node + " casos · Node " + informe.msNode + " ms · Bun " + informe.msBun + " ms"
      : "Revisar pruebas",
  );
}
