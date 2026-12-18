# Changelog

Each package is versioned and released on its own, by git tag. Package-level changes are recorded in
[packages/suite/CHANGELOG.md](packages/suite/CHANGELOG.md) and
[packages/indesign/docs/CHANGELOG.md](packages/indesign/docs/CHANGELOG.md); the other packages are
described in [docs/handbook/status.md](docs/handbook/status.md).

## Unreleased

## Illustrator 0.9.2 (2026-12-12)

- Fixed startup from npm by pinning core 0.3.0, which exports `createCraftHarness` ([#447](https://github.com/zachshallbetter/adobe-mcp/issues/447)).
- The release workflow installs packed servers outside the workspace and checks MCP initialization and tool discovery before publishing.
