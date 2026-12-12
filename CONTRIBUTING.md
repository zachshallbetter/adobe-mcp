# Contributing

The handbook in [docs/handbook/](docs/handbook/README.md) covers everything below in more depth:
the architecture, per-application briefs for writing tools, planning work from the
capability atlas, landing changes, releasing, current status and known pitfalls.

Each package has its own guide for adding tools:

- [InDesign](packages/indesign/CONTRIBUTING.md); new tools go in module areas,
  `packages/indesign/src/tools/<area>.js` ([brief](docs/handbook/briefs/indesign.md))
- Illustrator: tools live in `packages/illustrator/src/tools/<area>.js`. Each
  tool has a definition, a handler, and the atlas feature ids it performs
  (`features`). A tool can declare its annotations with `hints`
  (`{ readOnly, destructive, idempotent, openWorld }`) and the arguments the
  static audit should call it with (`auditArgs`); new areas are registered in
  `src/server.js`. Tests for an area can go in their own `tests/<area>.test.js`,
  using `tests/helpers.js`. `npm test -w packages/illustrator` checks the
  definitions, the feature ids and every generated script.
- Premiere Pro: tools live in `packages/premiere/src/tools/<area>.js` with the
  same fields. Their scripts are UXP JavaScript (async, `ppro` and `transact`
  in scope), not ExtendScript; edits go through `transact` so they are built
  inside the project lock. A tool that needs a Premiere Pro newer than 25.6
  declares it (`since`), or checks for the member first and lists it in
  `guarded`; the audit enforces this against
  `tests/fixtures/premiere-uxp-api.json`.

## Adding an application

A new application gets its own package, `packages/<app>`, published as
`adobe-mcp-<app>` (for example `adobe-mcp-photoshop`), with the core as its only
runtime dependency. Premiere Pro is the exception: it also needs `ws`, because
its scripts reach Premiere Pro through a UXP plugin that connects to the server
over a WebSocket. The InDesign server was published as `indesign-mcp-server` up
to 2.3.0; that package is deprecated in favour of `adobe-mcp-indesign`.

## The suite

`packages/suite` loads application modules (`src/module.js` in each package) and
prefixes their tools. To add an application to it, register its loader in
`packages/suite/src/apps.js`. Cross-application tools live in
`packages/suite/src/cross/`: each declares the applications it `requires`, runs
its scripts through each application's `runStructured`, and is tested with both
applications stubbed.

## Setup

```bash
npm install      # installs every package and links them together (Node 18 or later; CI uses 22)
npm run check    # syntax check, every package
npm test         # every package's tests
```

Run one package's tests with `npm test -w packages/illustrator`.

## Conventions

- Commit subjects are short and imperative, for example `Release adobe-mcp-core 0.3.0 and
  adobe-mcp-premiere 0.2.0`. The repository does not enforce a format.
- Keep a change to one concern, and keep each package's changelog current when it ships.

## Before a pull request

- `npm run check && npm test` pass at the repository root. CI runs both.
- Say whether you ran the change against the real application, which one and
  which version. The static audits check scripts against the object model; they
  do not prove a tool works in the application.

## Releasing

Packages are released one at a time by tag. For a package:

1. Bump `version` in its `package.json`, and in its `server.json` (both the
   top-level `version` and `packages[0].version`) if it has one.
2. Update its changelog.
3. Commit, then tag and push:

   ```bash
   git tag -a adobe-mcp-illustrator@0.1.0 -m "adobe-mcp-illustrator 0.1.0"
   git push origin adobe-mcp-illustrator@0.1.0
   ```

The release workflow checks the tag and package versions, then runs the repository
checks and tests. For an MCP server, it installs the package outside the workspace
and verifies the installed versions, MCP initialization, and tool discovery. It
publishes the tested tarball to npm and publishes its `server.json` to the MCP
Registry. When the version is already on npm, the workflow checks that published
version before publishing its registry entry. Only a missing-version response
selects a new tarball for publication. Registry errors stop the release and
appear in the job log. Both services use GitHub OIDC.

When a server needs a new `adobe-mcp-core`, release the core first, then the
server with its dependency updated.

To deprecate, delete or restore a server in the MCP Registry (for example after
a rename), run the Registry status workflow:

```bash
gh workflow run registry-status.yml -f server=io.github.zachshallbetter/<name> \
  -f status=deprecated -f message="Renamed to ..."
```
