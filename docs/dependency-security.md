# Dependency security and upgrade notes

## Origo Globe 2.0.0

This document describes the security release prepared on 7 December 2026. Version 2.0.0 is approved; network publication is a separate maintainer decision. See [English release notes](../RELEASE_NOTES.md), [Swedish release notes](../RELEASE_NOTES_SV.md) and the installation instructions in the README files.

## Scope and compatibility

Targeted dependency fixes and isolated build/development output are retained from the reviewed candidate. Terser is 5.51.3 within its existing transitive range. No direct dependency or override was added for that correction. Final 2.0.0 preparation changes root version metadata and documentation only, with no dependency-tree changes.

GIS source, Origo core and the Ol-Cesium patch are unchanged. Cesium 1.141.0, OpenLayers 10.7.0 and Ol-Cesium 2.23.0 retain their baseline resolved versions. Separately developed GIS enhancements are excluded.

## Requirements and verification

Development and building require Node.js >=22.15.0. Clean installation, patch-package, npm ls --all, all eight regression tests, full and production audits and production builds are verified with Node.js 22.15.0/npm 10.9.2 and Node.js 24.22.1/npm 11.19.1. The minimum was tested using a checksum-verified portable runtime without replacing the ordinary installation.

Both npm audit and npm audit --omit=dev report zero findings on 7 December 2026. Production output is byte-identical across the two runtimes, repeated clean production builds and the manually accepted candidate. All 504 plugin files are included, together with a SHA-256 manifest and sanitized provenance.

npm 11 records an allowScripts warning for @parcel/watcher. Its reviewed install hook only starts a source build when explicitly configured to do so. The existing approval policy is unchanged; the warning is not suppressed or treated as an audit finding.

Major tool migrations already included in this release are Copy Webpack Plugin 14, Compression Webpack Plugin 12, Webpack CLI 7 and Webpack Dev Server 6. Output defaults to the project. External development writes require both ORIGO_GLOBE_DEV_ROOT and ORIGO_GLOBE_ALLOW_EXTERNAL_WRITE=1. The development server uses localhost, native WebSocket and no HMR. Serving the prebuilt static plugin does not itself need Node.js.

## Source maps and Terser

[Terser GHSA-6jpm-p5cq-9q44](https://github.com/advisories/GHSA-6jpm-p5cq-9q44) was reproduced with synthetic input using the former version. With 5.51.3 the same test no longer carries input source content into an output map when source inclusion is disabled.

Preserved and final production artifacts have no generated or inline JavaScript source maps. Their CSS map has no embedded source text or absolute source paths. No such production source-map exposure was observed in the reviewed material; this is not a claim about unavailable historical deployments.

## Separate vendored serializer limitation

Terser Webpack Plugin 5.5.0 contains its own serialize-javascript implementation. The separately installed serialize-javascript 7.1.4 does not replace that file.

The documented HTML-embedding limitation for controllable function objects remains. The plugin's intended flow serializes trusted local minimizer settings and source strings to Node workers/cache; the receiving code reconstructs options in Node, not an HTML parser. No HTML embedding or runtime map-service data input to those settings is part of the reviewed flow. Use trusted build inputs. This scope assessment does not assert that every vendored-code path is free of defects. [Related advisory](https://github.com/advisories/GHSA-m5mm-p8h7-m29v).

This limitation is separate from the corrected Terser source-map vulnerability and is not hidden by the zero-audit result.

## Browser resource URLs

The scoped build plugin replaces import.meta.url only in the two affected transitive module entry files with the deployed browser bundle URL. Other modules and separately copied Cesium Workers retain their normal handling.

Two regression tests cover byte-identical output across distinct directories, runtime script URLs and unchanged handling of unrelated modules. The six existing path/port tests are retained. Run npm run test:dev for all eight.

## Acceptance and remaining limitations

Ordinary manual acceptance of the byte-identical candidate is complete, including home/reset view, mode-specific controls, and Globe drawing-link sharing and reopening. Existing functional limitations and the unresolved cause of extended-interaction viewshed artifacts are accepted for this security release. They are documented in both release-note files and are not claimed to be fixed.

No mandatory ordinary manual acceptance cases remain. Standard Origo map sharing requires its own working map-state service and is distinct from Globe drawing-link sharing.

## Distribution and rollback

The distribution contains the complete production plugin, documentation, production-manifest.json, SHA256SUMS.txt and sanitized build-info.json. It excludes development/analysis output, private reports and local map configuration.

Verify the ZIP checksum and individual files, back up the complete installed plugin outside its active directory, and replace the entire plugin directory. Keep matching Workers, Widgets, Assets and WASM together. Preserve host Origo and map configuration.

Restore the complete verified former plugin directory to roll back, verify hashes and clear relevant caches. See the README files for detailed instructions.
