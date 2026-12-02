import path from "path";
import { defineConfig } from "vitest/config";

/**
 * Config aparte para las pruebas de REGLAS (Firestore y Storage).
 *
 * La suite normal las excluye a propósito: necesitan el emulador levantado y no
 * deben tumbar `npm test` en una máquina que no lo tiene. El problema es que esa
 * exclusión **no se puede deshacer desde la línea de comandos** — `--exclude`
 * SUMA patrones, no los sustituye —, así que `vitest run tests/storage.rules.test.ts`
 * salía con «No test files found» y en verde. Las pruebas de reglas no fallaban:
 * es que no existían para el corredor.
 *
 * El `include` va con rutas explícitas para no recoger las copias de
 * `.claude/worktrees/`, que comparten emulador y chocan con los mismos ids.
 */
export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  test: {
    environment: "node",
    include: [
      "tests/firestore.rules.test.ts",
      "tests/storage.rules.test.ts",
      "tests/push-tokens.rules.test.ts",
      "tests/puerta-de-buzones.rules.test.ts",
      "tests/informe-mensual.rules.test.ts",
      "tests/rol-consejo.rules.test.ts",
      "tests/demo-solo-lectura.rules.test.ts",
      "tests/medicion-de-consumos.rules.test.ts",
      "tests/presupuesto.rules.test.ts",
      "tests/tesoreria-traspasos.rules.test.ts",
      "tests/tesoreria-caja-chica.rules.test.ts",
      "tests/egresos-en-cuotas.rules.test.ts",
      "tests/cf9-conjunto-de-antes.rules.test.ts",
      // Lote «Análisis de la plataforma» (15 sep 2026): reproducciones de `D-2b` y `L-08a`.
      "tests/comunicados-audiencia.rules.test.ts",
      "tests/visitante-frecuente.rules.test.ts",
      "tests/autor-de-la-puerta.rules.test.ts",
      "tests/lectura-del-comunicado.rules.test.ts",
      // Fase 7 (18 sep 2026): `L-08b`, el frecuente del residente.
      "tests/frecuente-del-residente.rules.test.ts",
      // `L-14` (20 sep 2026): el comunicado se archiva, no se borra.
      "tests/comunicado-no-se-borra.rules.test.ts",
    ],
    exclude: ["**/node_modules/**", "**/dist/**", "**/.claude/**"],
    // Comparten emulador: en paralelo se pisan los mismos documentos.
    fileParallelism: false,
    testTimeout: 20000,
    hookTimeout: 30000,
  },
});
