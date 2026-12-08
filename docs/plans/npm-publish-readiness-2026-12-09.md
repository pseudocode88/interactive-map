---
Name: Npm Publish Readiness
Type: Enhancement
Created On: 2026-12-09
Modified On: 2026-12-09
Status: Implemented; release gates pending
Branch: codex/enhancement-npm-publish-readiness
---

# Brief

Prepare `packages/interactive-map` for public npm distribution as
`@sektorlabs/interactive-map`. Keep the existing pnpm workspace and private demo.
Consumers receive compiled JavaScript and TypeScript declarations without needing
to transpile the library's TypeScript source.

This plan prepares and verifies a release. Uploading to npm is a separate action
after the package and release decisions have been reviewed.

# Proposed Decisions

- Publish an ESM-only package for modern React bundlers initially. CommonJS is
  outside this change unless a concrete consumer requires it.
- Preserve all current public exports from `src/index.ts`.
- Use a library build that bundles internal source modules, emits declarations,
  and leaves third-party runtime dependencies external. Select and pin the build
  tool during implementation; verify ESM output and declaration compatibility.
- Preserve Next.js client boundaries. For a single bundled public entry containing
  React hooks and components, emit `"use client"` at the beginning of that entry.
  Type-only imports must remain usable without runtime imports.
- Keep React and React DOM as peer dependencies. Prefer Three.js, Fiber, and Drei
  as peers with development copies for local builds, so the host controls the
  rendering stack. Document the resulting installation command.
- Choose dependency ranges from the installed versions and upstream compatibility
  requirements, then test them. Do not carry forward `latest` as published ranges.
- Treat React 18 and React 19 support as unverified until checked against the
  selected Fiber/Drei versions. If both need different dependency majors, either
  test both combinations or narrow the initial compatibility promise.

# Current Findings

- The root workspace is private and should remain private.
- The library is also private; `main` and `types` point to `src/index.ts`.
- TypeScript already emits declarations and targets ES2020, but there is no
  release build script or package export map.
- The demo dependency, imports, Next.js configuration, and README use the old
  package name `@interactive-map/core`.
- There is an existing user edit renaming the package in its manifest. Preserve it.
- No license file was found. License choice requires the owner's decision.
- Source exports include components, hooks, shader helpers, and particle helpers;
  validate the full API, not only `InteractiveMap`.

# Plan & Instruction

## Step 1: Establish release metadata and compatibility

1. Confirm the final package name and access to the `@sektorlabs` npm scope.
2. Confirm initial version (`1.0.0` currently) and license before final release.
   Do not invent a license or author identity.
3. Inspect the lockfile and installed rendering stack. Select compatible version
   ranges and document the supported React and rendering dependency combinations.
4. Record repository, homepage, issue tracker, description, and useful keywords
   from verified project information.

## Step 2: Build distributable JavaScript and types

Files: library manifest and TypeScript/build configuration; workspace scripts and
lockfile as needed.

1. Add a reproducible clean build that outputs `dist/index.js` and
   `dist/index.d.ts`, including any declaration files referenced by that entry.
2. Add `build` and `typecheck` scripts, plus `prepublishOnly` to run validation and
   the build before publishing. Provide root scripts for normal workspace use.
3. Emit ESM with a valid client directive, resolving internal imports correctly.
   Externalize React, React DOM, JSX runtimes, Three.js, Fiber, and Drei, including
   dependency subpaths. Avoid accidental dependency bundling.
4. Decide whether to ship source maps. If enabled, include embedded sources or
   matching source files so published maps do not point to missing files.
5. Verify output contains no workspace-only paths or imports of TypeScript source.

## Step 3: Define the package contract

File: `packages/interactive-map/package.json`.

1. Remove the library's `private` flag, keeping root and demo private.
2. Set `type: module`, `main: ./dist/index.js`, and
   `types: ./dist/index.d.ts`.
3. Add an explicit root `exports` entry with `types` before `import` and paths
   pointing to the generated files. Only expose supported public entry points.
4. Add `files: ["dist"]` and `publishConfig.access: public`.
   Include the package README and chosen license in the packed artifact.
5. Replace `latest` dependency ranges and ensure declaration consumers can resolve
   any required external types. Audit whether `@types/three` must be available to
   consumers through a dependency or documented type peer.
6. Only add `sideEffects: false` after checking source modules for initialization
   effects that a consumer bundler must preserve.

## Step 4: Update the demo and documentation

1. Rename workspace references, demo imports, Next.js configuration, and README
   examples to `@sektorlabs/interactive-map` consistently.
2. Build the library before running/building the demo; document a workable local
   development rebuild/watch workflow now that exports target `dist`.
3. Remove the demo's `transpilePackages` workaround if verification confirms it
   is unnecessary for the compiled package.
4. Document required peers, compatible versions, a minimal typed example, client
   component usage in Next.js, browser/WebGL requirements, and asset URL handling.
5. Explain that application map images and textures are supplied by the consumer;
   do not include demo assets in the npm artifact.

## Step 5: Verify the actual npm artifact

1. Install using the lockfile, typecheck, build the library, and build the demo.
2. Run `npm pack --dry-run` from the library folder after building. Review the file
   list and size; exclude demo files, secrets, node_modules, and workspace content.
   A pack dry run does not replace the explicit build/prepublish checks.
3. Create a real tarball with `npm pack` and install it into isolated temporary
   consumer projects outside the pnpm workspace. This avoids workspace symlinks
   hiding missing files or dependencies.
4. Verify TypeScript imports for the component, representative helpers, and public
   types; check both bundler and NodeNext module resolution where applicable.
5. Build a Next.js App Router consumer using the tarball and declared peers.
   Verify the client boundary and absence of server-side browser-global failures.
6. Build a minimal Vite React consumer to verify general ESM bundler consumption.
7. Perform a browser smoke check for map rendering, assets, pan/zoom, and markers.
8. Test each advertised React/rendering dependency combination. Narrow unsupported
   ranges rather than shipping an unverified compatibility claim.

## Step 6: Document the release procedure

1. Record install, typecheck, build, pack inspection, and tarball smoke-test commands.
2. Check registry name/version availability and authenticated scope permissions
   immediately before a real release.
3. After release approval, publish from `packages/interactive-map` using
   `npm publish --access public` and the required npm authentication flow.
4. Verify published metadata and install the released version in a clean consumer.
5. Require a new version for subsequent releases. Automated publishing, trusted
   publishing, release tagging, and changelog tooling can be added separately.

# Acceptance Criteria

- [x] Package name is consistent across library, demo, and documentation.
- [x] Root and demo remain private; only the library is publishable.
- [x] A clean build produces usable ESM and complete TypeScript declarations.
- [x] Published entry points resolve to `dist`, with Next.js client boundaries intact.
- [x] Runtime dependencies remain external with tested, explicit version ranges.
- [ ] License, initial version, and scope ownership are confirmed before release.
- [x] The tarball contains only intended distributable files and documentation.
- [x] Packed-package consumers typecheck and build in Next.js and Vite.
- [x] Advertised React compatibility combinations pass verification.
- [x] Browser smoke check confirms core map interactions work.
- [x] Release steps are documented; this preparation does not publish to npm.

# Log

- **2026-12-09:** Created publish-readiness plan after inspecting the workspace,
  library entry point, package metadata, TypeScript configuration, and demo setup.

## Implementation Results (2026-12-09)

- Added tsup 8.5.1 ESM/declaration build, explicit exports, embedded source map,
  public publish configuration, and prepublish typecheck/build hook.
- Added MIT license with SektorLabs as copyright holder, as authorized by owner.
- Preserved version 1.0.0; final version approval and npm scope permissions remain
  release-time checks. Registry lookup returned E404, which does not prove scope access.
- Removed unused Drei after inspecting all library imports. Peers are limited to
  React/React DOM ~19.2.4, Three.js ~0.182.0, and Fiber ~9.5.0. Development versions
  are pinned to the tested baseline. React 18 is no longer advertised.
- Kept @types/three as a package dependency because generated declarations expose
  Three.js types. Left sideEffects unspecified to avoid an unneeded optimization promise.
- Updated demo imports, removed transpilePackages, and added build/watch workflow.
- Added `pnpm check:package` for manifest, client directive, externals, embedded
  sources, and the exact six-file tarball allowlist.
- Verified frozen-lockfile install, library typecheck, demo production build,
  prepublish hook, package checks, and real tarball creation (~102 KB compressed).
- Installed the final tarball outside the workspace, with a single deduplicated
  React runtime and no Drei. Strict declaration checks passed under TypeScript
  5.9.3 with both bundler and NodeNext resolution and skipLibCheck disabled.
- Isolated Vite 6.1.0 and Next.js 16.1.6 production builds passed. Vite emitted
  expected client-directive and large-bundle warnings; Next.js required its normal
  skipLibCheck setting for framework-internal declarations, while standalone
  library declaration checks remained strict.
- Headless Chrome rendered an app-owned texture and marker, fired the marker
  callback, increased map zoom from ~1.575 to ~2.999, and changed camera position
  during drag. No page errors were reported.
- Next.js production browser hydration and marker callback also passed with no
  page errors, using the tarball and a server page importing the client entry.
- No npm publish was performed. Release instructions are in `docs/publishing.md`.
