import { defineConfig } from "tsdown";

const srvx = /^srvx(\/|$)/;

export default defineConfig({
  entry: ["src/index.ts", "src/preview.ts", "src/cli.ts"],
  format: ["esm", "cjs"],
  dts: true,
  sourcemap: true,
  clean: true,
  treeshake: true,
  fixedExtension: false,
  // Keep the CommonJS entry usable in loaders that cannot require ESM.
  deps: { alwaysBundle: [srvx], onlyBundle: [srvx] },
  copy: [{ from: "node_modules/srvx/LICENSE", to: "dist/licenses/srvx" }],
});
