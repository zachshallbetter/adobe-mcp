# Releasing

The procedure is in the root [CONTRIBUTING.md](../../CONTRIBUTING.md#releasing): bump
`version` in the package's `package.json` and `server.json` (both fields), update its
changelog and README tool count (and the root README's table), commit, then push an
**annotated** tag `<package>@<version>` (`git tag -a … -m …`; `tag.gpgsign` is on, so
lightweight tags fail). `release.yml` checks the versions, runs the tests and the
packed-server check, and publishes to npm and the MCP Registry through GitHub OIDC.

## What needs a person

- **The first npm publish of a package.** npm trusted publishing can only be set up
  for a package that exists, and publishing needs the owner's npm two-factor
  approval in a browser. Run it from a terminal (not from captured output), then set
  the trusted publisher on npmjs.com (repository `zachshallbetter/adobe-mcp`, workflow
  `release.yml`). After that, pushing the tag finishes the job: the workflow sees the
  version is already on npm, skips that step, and publishes to the MCP Registry.
- **Deprecations** on npm need the owner's browser approval too.
- Pushing the matching tag starts the release for packages with trusted publishing configured.

Trusted publishing works for `adobe-mcp-core`, `adobe-mcp-indesign`,
`adobe-mcp-illustrator` and `adobe-mcp-suite`, all for `release.yml` in
`zachshallbetter/adobe-mcp`. For `adobe-mcp-photoshop` and `adobe-mcp-aftereffects`,
the attempted 0.1.1 releases failed at `npm publish` with `E404`. Verify their
trusted publisher entries on npmjs.com before retrying. If the owner publishes
from a terminal, pack the release tag, run the startup check below, and publish
the checked tarball. On a retry, the workflow checks the published npm version
before registering it. The successful Premiere 0.2.0 run found the version
already on npm and published its MCP Registry entry.

## Core versions

In this repository, every app package and the Suite pin `adobe-mcp-core@0.3.0`.
npm links the local core when the pin matches its version. When an app needs a
newer core, release the core first, then move that app's pin.

## Order

A server that needs a newer core is released after the core. The suite pins exact
versions of every app, so it is released last, and only when every app it depends on
is on npm.

## Verify a packed server

Pack the workspace and use its tarball as a consumer would. From the repository
root, after installing the workspace dependencies:

```sh
output=$(mktemp -d)
npm pack --workspace packages/illustrator --pack-destination "$output"
npm run check:packed-server -- adobe-mcp-illustrator 0.9.2 "$output/adobe-mcp-illustrator-0.9.2.tgz"
```

The check resolves dependencies from npm in a fresh installation, then
initializes the executable over stdio and lists its tools. For the suite, the
check loads all supported apps. It closes the connection after discovery. To verify the published fix, use
`npm run check:packed-server -- adobe-mcp-illustrator 0.9.2 adobe-mcp-illustrator@0.9.2`.
The historic failure in [#447](https://github.com/zachshallbetter/adobe-mcp/issues/447)
is a negative control:

```sh
npm run check:packed-server -- adobe-mcp-illustrator 0.9.1 adobe-mcp-illustrator@0.9.1
```

That command should fail at startup because the published Illustrator package
pins core 0.2.0, which lacks `createCraftHarness`. Live Adobe application behavior
is verified separately.

## Release reconciliation

See [status.md](status.md) for the current npm and MCP Registry versions.

The [Homebrew formula](https://github.com/zachshallbetter/homebrew-tap/blob/main/Formula/adobe-mcp.rb)
installs suite 0.3.0 and exposes its app executables. That suite pins Illustrator
0.9.0. An updated suite and formula are needed to distribute 0.9.2 through Homebrew.

Standalone Illustrator 0.9.2 is available from npm and the MCP Registry.
The Suite on main is 0.2.1 and exposes direct app tools. Published Suite 0.3.0
exposes two workflows through the standalone InDesign and Illustrator servers.
A patch release should preserve the published coordinator and its tool names.

The 0.3.1 release branch pins Illustrator 0.9.1, Photoshop 0.1.1 and After Effects
0.1.1. A fresh install of the packed Suite from `17c7e94` fails with `ETARGET`
for the unpublished After Effects pin. Photoshop 0.1.1 is also unpublished,
and Illustrator 0.9.1 fails at startup. The app status fixes from that branch
are already on main via
[#432](https://github.com/zachshallbetter/adobe-mcp/pull/432). Track suite
reconciliation in [#433](https://github.com/zachshallbetter/adobe-mcp/issues/433).
Carry forward the coordinator changes and verify the packed suite before
preparing a Homebrew update.

An unpublished 0.3.2 proof using the published coordinator source from
`c3c3900` initialized and listed both workflows on Node 22 with all five apps
loaded. It used exact npm versions for all app dependencies, including
Illustrator 0.9.2 and Premiere 0.2.0, with no dependency overrides.
[Verification in #433](https://github.com/zachshallbetter/adobe-mcp/issues/433#issuecomment-7653717294).

## Retries

After confirming a release job failed on a transient error (for example
`TLOG_CREATE_ENTRY_ERROR` from the signing service), retry the failed job:
`gh run rerun <run id> --repo zachshallbetter/adobe-mcp --failed`.
