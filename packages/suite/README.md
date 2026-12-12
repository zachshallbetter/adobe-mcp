# Adobe MCP Suite

The published Suite coordinates two workflows between Adobe InDesign and
Illustrator. For direct app tools, install the standalone servers
([adobe-mcp-indesign](../indesign), [adobe-mcp-illustrator](../illustrator),
[adobe-mcp-photoshop](../photoshop), [adobe-mcp-aftereffects](../aftereffects),
[adobe-mcp-premiere](../premiere)).

Requires Node.js 18 or later, and InDesign, Illustrator, Photoshop and/or After
Effects 2023 or later, or Premiere Pro 25.6 or later with its plugin loaded (see
[adobe-mcp-premiere](../premiere)), on macOS or Windows.

## Install

Install the published suite with npm:

```bash
npm install --global adobe-mcp-suite
```

Or use the pinned Homebrew formula (macOS and Linux):

```bash
brew install zachshallbetter/tap/adobe-mcp
```

The curl installer installs the current npm release globally:

```bash
curl -fsSL https://raw.githubusercontent.com/zachshallbetter/adobe-mcp/main/scripts/install.sh | sh
```

The Suite runs locally with Node.js 18 or later and the Adobe apps you plan
to use. Homebrew installs the version pinned in the tap formula.

Claude Code:

```bash
claude mcp add adobe -- npx -y adobe-mcp-suite
```

Any client that reads an `mcpServers` block:

```json
{
  "mcpServers": {
    "adobe": { "command": "npx", "args": ["-y", "adobe-mcp-suite"] }
  }
}
```

The published Suite defaults to InDesign and Illustrator. Keep both selected
with `--apps` (or `ADOBE_MCP_APPS`) for the two workflows:

```json
{ "command": "npx", "args": ["-y", "adobe-mcp-suite", "--apps", "indesign,illustrator"] }
```

## Tools

The published Suite exposes the following tools when both apps are loaded:

| Tool | What it does |
|---|---|
| `place_illustrator_artwork_in_indesign` | Places an artboard of the active Illustrator document on an InDesign page, linked to the `.ai` file, so later edits in Illustrator reach the layout when the link is updated. Saves the Illustrator document first unless you say not to. |
| `copy_swatches_illustrator_to_indesign` | Copies colour swatches with their exact values: CMYK and RGB process colours, spot colours as spot inks, grays as CMYK black. Gradients and patterns are listed, not copied; InDesign's built-in swatches are never changed. |

## Configuration

Each application's variables apply as they do in its own server. The allowed-path
variables are `INDESIGN_ALLOWED_DIRS`, `ILLUSTRATOR_ALLOWED_DIRS`,
`PHOTOSHOP_ALLOWED_DIRS`, `AFTEREFFECTS_ALLOWED_DIRS` and
`PREMIERE_ALLOWED_DIRS`. App names, timeouts and backend variables are also
supported; see each app's README for their exact behavior. Premiere Pro additionally
needs its UXP plugin loaded and uses `PREMIERE_WS_PORT` and the optional
`BRIDGE_TOKEN`. `ADOBE_MCP_APPS` chooses the applications.

## Development

The Suite implementation in this repository also exposes direct app tools
with prefixes such as `indesign_create_text_frame`. See the
[release handbook](../../docs/handbook/releasing.md#release-reconciliation)
for the difference between source and published versions.

```bash
npm test -w packages/suite
```

The tests check tool naming, that each application's argument aliases stay
with its own tools, that each application's `help` accepts the suite's names,
and that the cross-application tools generate valid scripts for both
applications' object models, with both applications stubbed. Nothing here has
been run against InDesign or Illustrator.

## Licence

MIT. See [LICENSE](LICENSE).
