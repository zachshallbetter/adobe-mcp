# Adobe MCP Suite

The published Suite coordinates two workflows between Adobe InDesign and
Illustrator. For direct app tools, install the standalone servers
([adobe-mcp-indesign](../indesign), [adobe-mcp-illustrator](../illustrator),
[adobe-mcp-photoshop](../photoshop), [adobe-mcp-aftereffects](../aftereffects),
[adobe-mcp-premiere](../premiere)).

The two workflows require Node.js 18 or later and InDesign and Illustrator
2023 or later on macOS or Windows.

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

Homebrew installs the version pinned in the tap formula. Suite 0.3.0
bundles Illustrator 0.9.0. For Illustrator 0.9.2, install the
[standalone package](https://www.npmjs.com/package/adobe-mcp-illustrator).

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

The published coordinator passes app-specific settings to each standalone
server. Use `INDESIGN_ALLOWED_DIRS` and `ILLUSTRATOR_ALLOWED_DIRS` for the two
workflows, and see the app READMEs for their other settings. `ADOBE_MCP_APPS`
chooses the applications.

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
