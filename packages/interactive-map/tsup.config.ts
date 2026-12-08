import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm"],
  target: "es2020",
  platform: "browser",
  dts: true,
  clean: true,
  splitting: false,
  sourcemap: true,
  banner: { js: '"use client";' },
  external: ["react", "react-dom", "three", "@react-three/fiber"],
});
