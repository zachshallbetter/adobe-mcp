# Releasing

The procedure is in the root [CONTRIBUTING.md](../../CONTRIBUTING.md#releasing): bump
`version` in the package's `package.json` and `server.json` (both fields), update its
changelog and README tool count (and the root README's table), commit, then push an
**annotated** tag `<package>@<version>` (`git tag -a … -m …`; `tag.gpgsign` is on, so
lightweight tags fail). `release.yml` checks the versions, runs every test, publishes
to npm and publishes `server.json` to the MCP Registry, both through GitHub OIDC.

## What needs a person

- **The first npm publish of a package.** npm trusted publishing can only be set up
  for a package that exists, and publishing needs the owner's npm two-factor
  approval in a browser. Run it from a terminal (not from captured output), then set
  the trusted publisher on npmjs.com (repository `zachshallbetter/adobe-mcp`, workflow
  `release.yml`). After that, pushing the tag finishes the job: the workflow sees the
  version is already on npm, skips that step, and publishes to the MCP Registry.
- **Deprecations** on npm need the owner's browser approval too.
- Releases of packages with trusted publishing set need nobody: just the tag.

Trusted publishing works for `adobe-mcp-core`, `adobe-mcp-indesign`,
`adobe-mcp-illustrator` and `adobe-mcp-suite`, all for `release.yml` in
`zachshallbetter/adobe-mcp`. For `adobe-mcp-photoshop` and `adobe-mcp-aftereffects`,
the attempted 0.1.1 releases failed at `npm publish` with `E404`. Verify their
trusted publisher entries on npmjs.com before retrying. If the owner publishes
from a terminal, pack the release tag, run the startup check below, and publish
the checked tarball. On a retry, the workflow checks the published npm version
before registering it.

## Core versions

Every app package and the suite pin `adobe-mcp-core@0.3.0`. In the workspace, npm
links the local core because the pin matches its version. When an app needs a newer
core, release the core first, then move that app's pin.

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
check loads all supported apps. It closes the connection after discovery. The historic failure in [#447](https://github.com/zachshallbetter/adobe-mcp/issues/447)
is a negative control:

```sh
npm run check:packed-server -- adobe-mcp-illustrator 0.9.1 adobe-mcp-illustrator@0.9.1
```

That command should fail at startup because the published Illustrator package
pins core 0.2.0, which lacks `createCraftHarness`. Live Adobe application behavior
is verified separately.

## Release reconciliation

As of 12 December 2026, the published versions are:

| Package | npm | MCP Registry |
| --- | --- | --- |
| Core | 0.3.0 | Library |
| InDesign | 2.5.0 | 2.5.0 |
| Illustrator | 0.9.1 | 0.9.1 |
| Photoshop | 0.1.0 | 0.1.0 |
| After Effects | 0.1.0 | 0.1.0 |
| Premiere | 0.2.0 | 0.2.0 |
| Suite | 0.3.0 | 0.3.0 |

The [Homebrew formula](https://github.com/zachshallbetter/homebrew-tap/blob/main/Formula/adobe-mcp.rb)
installs suite 0.3.0 and exposes its app executables. That suite pins Illustrator
0.9.0. An updated suite and formula are needed to distribute 0.9.2 through Homebrew.

Illustrator 0.9.2 is the candidate based on main. It retains the published
Illustrator source and pins core 0.3.0. The suite on main is 0.2.1 and exposes the direct app tools. Published 0.3.0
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

A local 0.3.2 compatibility check used the published coordinator source from
`c3c3900` with core 0.3.0, InDesign 2.5.0, Photoshop 0.1.0,
After Effects 0.1.0, and Premiere 0.2.0. On Node 22, clean installs initialized
and listed both workflows with npm Illustrator 0.9.0 and again with the local
Illustrator 0.9.2 tarball. The latter used a temporary local dependency override.
After Illustrator 0.9.2 ships, repeat the check with the exact npm version
and no override before releasing the suite.

Premiere 0.2.0 has since published to both npm and the MCP Registry. The
Photoshop and After Effects trusted-publish failures remain recorded in #433.

## Retries

A release job that fails on a transient error (for example
`TLOG_CREATE_ENTRY_ERROR` from the signing service) succeeds when re-run:
`gh run rerun <run id> --repo zachshallbetter/adobe-mcp --failed`.
