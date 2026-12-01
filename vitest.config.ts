import path from "path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  test: {
    environment: "node",
    // Los patrones van con `**/` delante y NO con `tests/`: el script corre
    // `vitest run --dir tests` —obligatorio para no recoger las copias de
    // `.claude/worktrees/`— y con `--dir` las rutas dejan de casar contra un
    // prefijo `tests/`, así que las exclusiones se colaban y el emulador y
    // Playwright acababan dentro de la suite normal.
    exclude: [
      // Playwright E2E — correr con `npx playwright test`, no con vitest
      "**/*.spec.ts",
      // Este archivo usa @playwright/test pero tiene extensión .test.ts
      "**/visitor-invitation-flow.test.ts",
      // Requieren Firebase Emulator — ver el apartado del emulador en CLAUDE.md
      "**/firestore.rules.test.ts",
      "**/demo-solo-lectura.rules.test.ts",
      "**/storage.rules.test.ts",
      "**/push-tokens.rules.test.ts",
      "**/puerta-de-buzones.rules.test.ts",
      // `PRD-V-FLOW-007`. **Faltaba, y por eso `npm test` enrojecía sin emulador.**
      // Añadir un banco de reglas a `vitest.rules.config.ts` y NO a esta lista es
      // el mismo descuido que ya tuvo `push-tokens.rules.test.ts`: el banco entero
      // se pone rojo por el ENTORNO, y un rojo que no es del código enseña a
      // ignorar el color. Los dos ficheros van siempre juntos.
      "**/informe-mensual.rules.test.ts",
      "**/egresos-en-cuotas.rules.test.ts",
      // `PRD-V-PLAT-004`. Volvió a pasar el 9 de septiembre de 2026 y **lo cazó
      // el CONTEO, no leer este comentario**: `npm test` saltó de 1789 a 1804 sin
      // que se hubiera añadido ni una prueba a la app. Los 15 eran este banco de
      // reglas, en verde solo porque el emulador estaba levantado.
      "**/rol-consejo.rules.test.ts",
      "**/medicion-de-consumos.rules.test.ts",
      "**/presupuesto.rules.test.ts",
      "**/tesoreria-traspasos.rules.test.ts",
      "**/tesoreria-caja-chica.rules.test.ts",
      "**/cf9-conjunto-de-antes.rules.test.ts",
      // Lote «Análisis de la plataforma» (15 sep 2026): `D-2b` y `L-08a`. En las DOS listas.
      "**/comunicados-audiencia.rules.test.ts",
      "**/visitante-frecuente.rules.test.ts",
      "**/autor-de-la-puerta.rules.test.ts",
      "**/lectura-del-comunicado.rules.test.ts",
      // Fase 7 (18 sep 2026): `L-08b`, el frecuente del residente. En las DOS listas.
      "**/frecuente-del-residente.rules.test.ts",
      // `L-14` (20 sep 2026): el comunicado se archiva, no se borra. En las DOS listas.
      "**/comunicado-no-se-borra.rules.test.ts",
      // Copias de un worktree de Claude. `--dir tests` ya las deja fuera de
      // `npm test`, pero **una ruta suelta se salta el `--dir`**: `npx vitest run
      // tests/x.test.ts` recogía el fichero del worktree ADEMÁS del de verdad, y
      // corría una copia de otro commit sin decirlo. Aquí no depende del `--dir`.
      "**/.claude/worktrees/**",
      // Exclusiones estándar de vitest
      "**/node_modules/**",
      "**/dist/**",
    ],
  },
});
