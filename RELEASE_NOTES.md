# Origo Globe 2.0.0 – release notes

## For existing users

This is a security release without new GIS features. It updates dependencies and build tools, fixes Terser source-map handling and makes resource URLs independent of build-machine paths. Replace the complete plugin package and keep the existing map configuration. GIS enhancements developed separately are not included.

Cesium **1.141.0**, OpenLayers **10.7.0**, Ol-Cesium **2.23.0** and the existing Ol-Cesium patch are retained. Origo core and the plugin's GIS source are unchanged.

## Security and verification

- Targeted dependency and build-tool security updates, including Terser **5.51.3** for GHSA-6jpm-p5cq-9q44 / CVE-2026-140012.
- Both `npm audit` and `npm audit --omit=dev` report **zero vulnerabilities on 7 December 2026** for the verified lockfile.
- Clean `npm ci`, the Ol-Cesium patch, `npm ls --all` and all eight automated regression tests are verified.
- Ordinary manual acceptance of the previous candidate is complete. The 2.0.0 production files are byte-identical to that candidate; final preparation changes only version metadata and documentation.
- Production output is reproduced with Node.js 22.15.0/npm 10.9.2 and Node.js 24.22.1/npm 11.19.1.
- No JavaScript source maps, embedded local build paths or local credentials were found in the checked package. The CSS map has no embedded source text or absolute source paths.

Zero audit findings are not a guarantee covering all vendored code or future security findings. Terser Webpack Plugin retains a separate documented limitation in its vendored serializer when embedding controllable function objects in HTML. That use is outside the intended build workflow, which uses trusted local configuration and Node workers/cache. This limitation is distinct from the fixed Terser vulnerability.

## Requirements and development changes

Serving the prebuilt plugin **does not require Node.js or npm**. A compatible Origo host with existing shared OpenLayers/Ol-Cesium integration, a WebGL2-capable browser and correctly served matching resources are required.

Development and custom builds require **Node.js 22.15.0 or later**. The minimum version is verified in a separate portable environment. Use a maintained Node version with current security fixes for ongoing work and `npm ci` for locked installation. Keep `postinstall` enabled so patch-package applies the Ol-Cesium patch.

Version 2.0.0 marks breaking changes to the development environment:

- The updated toolchain includes Copy Webpack Plugin 14, Compression Webpack Plugin 12, Webpack CLI 7 and Webpack Dev Server 6.
- Production output stays in the project's `build` directory. Development output defaults to `build/dev/plugins/globe`.
- The development server binds to `127.0.0.1:9009`. Live reload uses native WebSocket; HMR is disabled.
- External Origo integration requires both `ORIGO_GLOBE_DEV_ROOT` and `ORIGO_GLOBE_ALLOW_EXTERNAL_WRITE=1`. Existing startup and copying procedures need review.

See [README.md](README.md) for commands and configuration. Replacing the plugin in an existing compatible Origo installation requires no core changes.

## Installation, upgrade and rollback

1. Download the complete `origo-globe-2.0.0.zip` and its separate SHA-256 checksum. Verify the archive before extraction.
2. Back up the entire existing `plugins/globe` directory outside the active plugin root. Record file hashes and preserve the map configuration.
3. Verify the distribution's `SHA256SUMS.txt` and `production-manifest.json`. The manifest lists all **504 plugin files**, their sizes and SHA-256 hashes; `build-info.json` contains sanitized build provenance.
4. Replace the complete plugin directory with the distribution's `plugins/globe`, including matching Cesium Workers, Widgets, Assets and ThirdParty/WASM. Do not mix generations or retain stale files. Serve WASM as `application/wasm`.
5. Keep map configuration and existing plugin URLs, clear relevant caches and check served files, map startup and representative layers.

To roll back, remove the replacement package directory and restore the complete verified backup. Verify restored hashes and clear relevant caches. Do not change host application core or map configuration as part of the package replacement.

## Known remaining limitations

The following are existing limitations or ongoing investigations and are **not fixed** by this security release:

- Attribute clicks can move the camera, WMS attribute information may be unavailable, and some styles or symbols differ between 2D and 3D.
- The DXF EPSG:4326 option can produce projected coordinates and incorrect units. Do not use that option. GeoJSON EPSG:4326 is a separate export; validate other DXF projections and units for the intended use.
- Drawing-area labels are spherical approximations and can differ from ellipsoidal or projected calculations.
- Model masks can activate too late during loading and can remain active after some layer-switching sequences.
- Viewshed works in normal use. Visual artifacts during extended interaction and possible shadow-resource/shader issues remain under investigation. Their cause, scope and relationship are not established.
- Origo's ordinary map sharing needs a working host map-state service. Globe sharing and reopening of drawn 3D objects are a separate, verified function.

No new functional security regressions were observed in the completed acceptance testing. The known limitations and remaining uncertainty are accepted for this release.
