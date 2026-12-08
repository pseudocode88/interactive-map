import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const packageDirectory = fileURLToPath(new URL("../packages/interactive-map/", import.meta.url));

function readPackageFile(path) {
  return readFileSync(new URL(path, new URL("../packages/interactive-map/", import.meta.url)), "utf8");
}

function checkManifest() {
  const manifest = JSON.parse(readPackageFile("package.json"));
  assert.equal(manifest.private, undefined);
  assert.equal(manifest.type, "module");
  assert.equal(manifest.publishConfig.access, "public");
  assert.equal(manifest.license, "MIT");
  assert.equal(manifest.exports["."].types, "./dist/index.d.ts");
  assert.equal(manifest.exports["."].import, "./dist/index.js");
  for (const range of Object.values(manifest.peerDependencies)) {
    assert.notEqual(range, "latest");
    assert.notEqual(range, "*");
  }
}

function checkJavaScript() {
  const javascript = readPackageFile("dist/index.js");
  assert.match(javascript, /^"use client";/);
  const imports = [...javascript.matchAll(/from ["']([^"']+)["']/g)].map((match) => match[1]);
  assert.ok(imports.includes("react/jsx-runtime"));
  for (const dependency of ["react", "three", "@react-three/fiber"]) {
    assert.ok(imports.includes(dependency), `${dependency} must remain external`);
  }
  assert.ok(imports.every((specifier) => !specifier.startsWith(".")), "Internal modules must be bundled");
}

function checkSourceMap() {
  const map = JSON.parse(readPackageFile("dist/index.js.map"));
  assert.equal(map.sources.length, map.sourcesContent.length);
  assert.ok(map.sourcesContent.every((source) => typeof source === "string" && source.length > 0));
  assert.ok(map.sources.every((source) => !source.includes("node_modules")), "Dependencies must not be bundled");
}

function checkTarballContents() {
  const output = execFileSync("npm", ["pack", "--dry-run", "--json", "--ignore-scripts"], {
    cwd: packageDirectory,
    encoding: "utf8",
  });
  const [pack] = JSON.parse(output);
  assert.deepEqual(pack.files.map((file) => file.path).sort(), [
    "LICENSE", "README.md", "dist/index.d.ts", "dist/index.js", "dist/index.js.map", "package.json",
  ]);
  assert.equal(pack.bundled.length, 0);
  console.log(`Package contents verified: ${pack.entryCount} files, ${pack.size} bytes compressed.`);
}

checkManifest();
checkJavaScript();
checkSourceMap();
checkTarballContents();
