# Dependency security and upgrade notes

Verified locally on 2026-12-02. Package version remains 1.0.0. Version 2.0.0 and publication are pending maintainer approval.

## Scope and compatibility

Targeted dependency fixes and isolated build/development output. The additional Terser correction changes only the transitive Terser instance from 5.44.1 to 5.51.3 within its existing dependency range. No direct dependency or override was added.

GIS source, Origo core and the Ol-Cesium patch are unchanged. Cesium 1.141.0, OpenLayers 10.7.0 and Ol-Cesium 2.23.0 retain their baseline resolved versions.

Building/development requires Node.js >=22.15.0. Verification used Node.js 24.22.1 and npm 11.19.1. The minimum Node version was checked against package metadata, not tested in a separate installation.

Major tool migrations include Copy Webpack Plugin 14, Compression Webpack Plugin 12, Webpack CLI 7 and Webpack Dev Server 6. Development output defaults to build/dev/plugins/globe, served on 127.0.0.1:9009. External writes require both ORIGO_GLOBE_DEV_ROOT and ORIGO_GLOBE_ALLOW_EXTERNAL_WRITE=1. Native WebSocket replaces SockJS and HMR remains disabled.

## Security and source maps

Full npm audit and npm audit --omit=dev both report zero findings at the verification date.

[Terser GHSA-6jpm-p5cq-9q44](https://github.com/advisories/GHSA-6jpm-p5cq-9q44) was reproduced with synthetic input using the old version. With 5.51.3, the same test no longer carries input source content into an output map when source inclusion is disabled.

Available preserved production artifacts have no generated or inline JavaScript source maps. Their CSS maps have no embedded source text or absolute source paths. No such production source-map exposure was observed in the reviewed material; this is not a claim about unavailable historical deployments.

The separate vendored serializer limitation in Terser Webpack Plugin remains. Its reviewed use is local build workers/cache hashing, not HTML embedding. The separately installed serialize-javascript 7.1.4 does not replace that file. [Related advisory](https://github.com/advisories/GHSA-m5mm-p8h7-m29v).

## Reproducible browser bundles

Webpack originally embedded source-directory file URLs from two transitive modules. This made the bundle depend on the build directory and disclosed local build paths.

RuntimeImportMetaUrlPlugin replaces import.meta.url only in those two module entry files with the actual browser bundle URL. Webpack's public-path runtime provides the deployed script directory. Other modules and separately copied Cesium Workers retain their normal handling.

The change is in build tooling; no third-party package source, GIS source or Origo core was edited. Two build regression tests check byte-identical output across distinct directories, the runtime script URL and unchanged handling of unrelated modules. The existing six path/port tests remain.

Run npm run test:dev to execute all eight tests. The production/analysis configurations use the scoped URL plugin. Webpack remains pinned to the reviewed 5.x version; retain the build tests when changing that toolchain.

## Verification and release package

Both worktrees passed clean npm ci with successful patch-package, npm ls --all, both audit variants, eight tests, production build and static analysis build.

The complete 504-file production output is byte-identical across the two independent worktree builds. Compared with the previously tested package, 501 files are unchanged. The changed files are globe.min.js, cesiumassets/Workers/createGeometry.js and cesiumassets/Workers/chunk-U3YGOX3C.js. The main bundle changes through minification and the URL fix; the two Worker files change through minification.

JavaScript syntax, relative Worker imports and generated gzip files are checked. Production has no build warnings. Analysis retains three size-related performance warnings. The existing npm allowScripts warning for @parcel/watcher was recorded without changing the approval policy.

The official production artifact excludes development output, gzip analysis files and bundle-report.html.

## Manual status and known defects

Earlier manual testing reported no new functional regressions in the previous candidate. Its five existing camera/attribute/map-link defects remain classified as existing defects. They are not described as fixed.

Seven acceptance rows remain unverified in full: repeated switching, WMS projection/transparency comparison, opacity levels, visibility transitions, group/order controls, terrain and final Console/Network review. A focused manual plan is prepared for the new package. Earlier passes are not automatically treated as manual verification of the new bytes.

## Upgrade after approval

1. Verify the approved package and every SHA-256 entry before replacing an installation.
2. Back up the entire existing plugins/globe directory and verify its file list and hashes.
3. Stage the complete new package separately. Keep Workers, Widgets, Assets and ThirdParty resources from the same package.
4. Replace only the explicitly selected map's plugin directory. Leave map configuration and Origo core untouched, and preserve the old directory outside the active plugin path.
5. Check installed hashes, disable browser cache and run the focused 2D/3D, geometry/Worker and resource tests before final acceptance.

For a source build, use a separate clean checkout, npm ci, npm run test:dev and npm run build. Keep postinstall enabled for the Ol-Cesium patch. Do not copy stale analysis/development files or private configuration into a deployed package.

## Rollback

Restore the complete verified prior plugin directory, not only its JavaScript file. Preserve the replaced package separately, verify restored hashes, clear cache and repeat map-start/2D/3D checks. This dependency update does not require changing map configuration.

The Node requirement applies to building/development. A static web server serving a prebuilt package does not need Node for this update.
