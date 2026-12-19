# `adobe-mcp`

**MCP servers for Adobe applications.** Install an individual server for direct app tools, or use the Suite for workflows that connect InDesign and Illustrator.

[![Release](https://img.shields.io/github/v/release/zachshallbetter/adobe-mcp?label=release&color=4da3ff)](https://github.com/zachshallbetter/adobe-mcp/releases/latest)
[![CI](https://github.com/zachshallbetter/adobe-mcp/actions/workflows/ci.yml/badge.svg)](https://github.com/zachshallbetter/adobe-mcp/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](#licence)
[![MCP: Specification 2024-11-05](https://img.shields.io/badge/MCP-2024--11--05-green.svg)](https://modelcontextprotocol.io)
[![Listed on mcpservers.org](https://mcpservers.org/badge.svg)](https://mcpservers.org/servers/zachshallbetter/adobe-mcp)

adobe-mcp is part of [Creative MCP](https://creativemcp.com), an independent,
open-source series of MCP servers for creative software. The
[Adobe MCP page](https://creativemcp.com/apps.html) shows setup for each
client, and the [Creative MCP repository](https://github.com/zachshallbetter/creative-mcp)
holds the installer, the registry and the website.

## How a tool call reaches Adobe

This diagram shows the Suite implementation in this repository. When you run
it from source, your MCP client sends the call to the Suite over stdio. The Suite
dispatches it by tool name. InDesign runs the script through ExtendScript.
Premiere Pro runs it in its MCP Bridge panel over a local WebSocket.

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="docs/diagrams/request-flow/routes-still-dark-fitted.png">
  <img alt="The suite sends an MCP request to InDesign via ExtendScript or Premiere Pro via the UXP bridge panel." src="docs/diagrams/request-flow/routes-dark-fitted.png">
</picture>

[Still image](docs/diagrams/request-flow/routes-still-dark.png) ·
[Source and replay](docs/diagrams/request-flow/README.md) ·
[Connection help](#connection-help) · [Tool contract changes](#how-tool-contracts-change) · [Workspace map](#how-the-repository-is-organised).
Rendered with [GitHub Next Projections](https://github.com/githubnext/projections).

## Packages

The InDesign server was published as `indesign-mcp-server` up to 2.3.0. It is
now `adobe-mcp-indesign`, with the same tools; replace the package name in your
client configuration.

| Package | What it drives | npm |
|---|---|---|
| [adobe-mcp-indesign](packages/indesign) | Adobe InDesign: documents, pages, text, styles, tables, books, PDF and EPUB export (423 tools) | [`adobe-mcp-indesign`](https://www.npmjs.com/package/adobe-mcp-indesign) |
| [adobe-mcp-illustrator](packages/illustrator) | Adobe Illustrator: documents, artboards, layers, shapes and paths, typography, colour and swatches, effects and 3D, symbols, patterns, Image Trace, images and links, variables and data sets, actions, export, prepress and printing (308 tools) | [`adobe-mcp-illustrator`](https://www.npmjs.com/package/adobe-mcp-illustrator) |
| [adobe-mcp-photoshop](packages/photoshop) | Adobe Photoshop: documents and formats, image and canvas, layers, masks, smart objects and layer styles, selections and channels, adjustments and fill layers, filters, painting and retouching, type and paths, video timeline, actions and batch, artboards, export, printing and preferences (207 tools) | [`adobe-mcp-photoshop`](https://www.npmjs.com/package/adobe-mcp-photoshop) |
| [adobe-mcp-aftereffects](packages/aftereffects) | Adobe After Effects: projects and footage, compositions, layers and time, keyframes and expressions, every effect and its controls, text animators, masks and shape layers, paint and roto, 3D, tracking, colour, render queue and Essential Graphics (164 tools) | [`adobe-mcp-aftereffects`](https://www.npmjs.com/package/adobe-mcp-aftereffects) |
| [adobe-mcp-premiere](packages/premiere) | Adobe Premiere Pro: projects and bins, sequences, timeline edits, markers, effects, keyframes and transitions, transcripts, metadata and export, through a UXP plugin (96 tools; plugin connection verified, tool coverage pending live validation) | [`adobe-mcp-premiere`](https://www.npmjs.com/package/adobe-mcp-premiere) |
| [adobe-mcp-suite](packages/suite) | Cross-application workflows for placing Illustrator artwork in InDesign layouts and copying swatches with exact values | [`adobe-mcp-suite`](https://www.npmjs.com/package/adobe-mcp-suite) |
| [adobe-mcp-core](packages/core) | The shared foundation: script escaping, the script runner, the server shell and the static script audit | [`adobe-mcp-core`](https://www.npmjs.com/package/adobe-mcp-core) |

Each server runs on the machine where the Adobe application is installed and
talks to it through ExtendScript, the scripting interface the applications ship
with. Premiere Pro has no outside scripting route, so its server talks to a
UXP plugin inside Premiere Pro instead. macOS and Windows are supported.

The servers also support corresponding ArtCraft applications:
- **PhotoCraft** for Photoshop (`PHOTOCRAFT_CONTROL_PORT`, default `7878`)
- **VectorCraft** for Illustrator (`VECTORCRAFT_CONTROL_PORT`, default `7979`)
- **DesignCraft** for InDesign (`DESIGNCRAFT_CONTROL_PORT`, default `7979`)
- **EffectCraft** for After Effects (`EFFECTCRAFT_CONTROL_PORT`, default `9877`)
- **FilmCraft** for Premiere Pro (`FILMCRAFT_CONTROL_PORT`, default `9876`)

When an ArtCraft application is running or explicitly configured via `TARGET=craft` or `<APP>_TARGET=craft` (e.g. `PHOTOSHOP_TARGET=craft`, `DESIGNCRAFT_TARGET=craft`), compatible tools route transparently to ArtCraft over its loopback JSON-lines control channel.

## Requirements

- **Node.js 18+** (LTS recommended). `npx` comes with it.
- The Adobe application(s) you want to drive, installed on the same machine:
  InDesign, Illustrator, Photoshop, and/or After Effects **2023 or later**, or
  Premiere Pro **25.6+** with its UXP plugin loaded (see
  [packages/premiere](packages/premiere)).
- An MCP client (Claude Code, Warp, Cursor, Claude Desktop, or any client that
  reads an `mcpServers` block).

Servers speak **MCP over stdio**. Your client starts the process; there is no
hosted endpoint and no API key for the package itself. Tool calls that touch
the application need that app open (or launchable) on the machine.

## Install from npm

### One application

Claude Code:

```bash
claude mcp add --scope user indesign -- npx -y adobe-mcp-indesign
claude mcp add --scope user illustrator -- npx -y adobe-mcp-illustrator
claude mcp add --scope user photoshop -- npx -y adobe-mcp-photoshop
claude mcp add --scope user aftereffects -- npx -y adobe-mcp-aftereffects
claude mcp add --scope user premiere -- npx -y adobe-mcp-premiere
```

Any client that reads an `mcpServers` block:

```json
{
  "mcpServers": {
    "indesign": { "command": "npx", "args": ["-y", "adobe-mcp-indesign"] },
    "illustrator": { "command": "npx", "args": ["-y", "adobe-mcp-illustrator"] },
    "photoshop": { "command": "npx", "args": ["-y", "adobe-mcp-photoshop"] },
    "aftereffects": { "command": "npx", "args": ["-y", "adobe-mcp-aftereffects"] },
    "premiere": { "command": "npx", "args": ["-y", "adobe-mcp-premiere"] }
  }
}
```

### Suite for cross-application workflows

The published Suite starts the InDesign and Illustrator servers and exposes
two cross-application workflows. Add the individual app servers above for
direct tools.

```bash
claude mcp add --scope user adobe -- npx -y adobe-mcp-suite
```

```json
{
  "mcpServers": {
    "adobe": {
      "command": "npx",
      "args": ["-y", "adobe-mcp-suite"]
    }
  }
}
```

Optional global install (puts `adobe-mcp-suite` on your `PATH`):

```bash
npm install -g adobe-mcp-suite
```

### Everything at once (macOS)

The [`creative-mcp`](https://creativemcp.com/docs/cli.html#installer) installer finds the Adobe apps
and MCP clients on your Mac, installs these servers with Homebrew, registers the ones that match
your apps with each client and checks they answer. It shows the plan first and is safe to rerun:

```bash
brew tap zachshallbetter/tap
brew trust zachshallbetter/tap
brew install zachshallbetter/tap/creative-mcp
creative-mcp setup
```

Later, `creative-mcp doctor` checks the servers, the running apps and each client's registrations.

### Homebrew or curl

On macOS or Linux, install with Homebrew from the Creative MCP tap. It installs the
suite and links every app server (`adobe-mcp-indesign`, `adobe-mcp-illustrator`,
`adobe-mcp-photoshop`, `adobe-mcp-premiere`, `adobe-mcp-aftereffects`) onto your `PATH`:

```bash
brew tap zachshallbetter/tap
brew trust zachshallbetter/tap   # Homebrew 7+ asks you to trust third-party taps
brew install zachshallbetter/tap/adobe-mcp
```

`Formula/adobe-mcp-suite.rb` in this repository is deprecated. If you installed it, switch with
`brew uninstall adobe-mcp-suite && brew install zachshallbetter/tap/adobe-mcp`.

Or use the installer script, which installs the latest npm release globally:

```bash
curl -fsSL https://raw.githubusercontent.com/zachshallbetter/adobe-mcp/main/scripts/install.sh | sh
```

Both methods require Node.js 18 or later. The curl installer supports macOS and
Linux shells; Windows users can use `npm install -g adobe-mcp-suite`. The
Homebrew formula and the Suite npm package both currently bundle Illustrator
0.9.0. Use the standalone npm server to get Illustrator 0.9.2.

Then point the client at the binary instead of `npx`:

```json
{
  "mcpServers": {
    "adobe": {
      "command": "adobe-mcp-suite",
      "args": ["--apps", "indesign,illustrator"]
    }
  }
}
```

Marketplace listing: [mcprush.com/zachshallbetter/adobe-mcp-suite](https://mcprush.com/zachshallbetter/adobe-mcp-suite).

Each package's README covers its tools, conventions and per-app configuration.

### Connection help

| What you see | Where to check |
| --- | --- |
| The published Suite only shows two tools | Those are its cross-application workflows. Add individual servers for direct app tools. |
| Illustrator 0.9.1 exits with a missing `createCraftHarness` export | Replace the pinned version with `adobe-mcp-illustrator@0.9.2` in the client's `npx` arguments and reconnect. See [#447](https://github.com/zachshallbetter/adobe-mcp/issues/447). |
| InDesign, Illustrator, Photoshop, or After Effects is unreachable | Open the target app and check the platform setup in its package README. |
| Premiere tools appear but calls time out | Open Premiere Pro and its MCP Bridge panel. Confirm the panel is connected and uses the port and any token configured on the server. See the [Premiere connection setup](packages/premiere/README.md). |

## How tool contracts change

The Premiere export update added four tools and gave `premiere_export_sequence`
two optional inputs for importing the exported file back into the project.

<a href="docs/diagrams/tool-contract/premiere-tools-dark.png"><img width="720" src="docs/diagrams/tool-contract/premiere-tools-compact-dark.png" alt="Premiere MCP tool changes showing four new tools and the two optional export inputs"></a>

[Exact schema changes](docs/diagrams/tool-contract/report.json) ·
[Replay the comparison](docs/diagrams/tool-contract/README.md).
Rendered with [GitHub Next Projections](https://github.com/githubnext/projections).

## Usage

### Choosing applications (suite only)

The published Suite loads InDesign and Illustrator by default. Set `--apps` or
`ADOBE_MCP_APPS` to a comma-separated list. Both apps must be selected for the
current cross-application workflows.

```bash
npx -y adobe-mcp-suite --apps indesign,illustrator
# equivalent
ADOBE_MCP_APPS=indesign,illustrator npx -y adobe-mcp-suite
```

Client config:

```json
{
  "mcpServers": {
    "adobe": {
      "command": "npx",
      "args": ["-y", "adobe-mcp-suite", "--apps", "indesign,illustrator"],
      "env": {
        "INDESIGN_ALLOWED_DIRS": "/Users/you/Work:/Users/you/Desktop",
        "ILLUSTRATOR_ALLOWED_DIRS": "/Users/you/Work:/Users/you/Desktop"
      }
    }
  }
}
```

On Windows, separate allowed directories with `;` instead of `:`.

### What the model sees

- **Single-app servers** expose that app's tools under their original names
  (for example `create_text_frame`, `export_pdf`).
- **The published Suite** exposes two cross-application tools.
- **The Suite built from this repository** also exposes prefixed direct app
  tools such as `indesign_create_text_frame` and `illustrator_create_rectangle`.
- **Cross-application tools** (suite, when both apps are loaded):
  - `place_illustrator_artwork_in_indesign` — place an artboard of the active
    Illustrator document on an InDesign page, linked to the `.ai` file.
  - `copy_swatches_illustrator_to_indesign` — copy colour swatches with exact
    process/spot values.

Reconnect or start a new client session after changing MCP config so the tool
list refreshes.

### Environment variables

Common knobs (see each package README for the full set):

| Variable | Purpose |
|---|---|
| `ADOBE_MCP_APPS` | Suite only: which apps to load (`indesign,illustrator,…`) |
| `INDESIGN_ALLOWED_DIRS` | Extra directories InDesign tools may read/write |
| `ILLUSTRATOR_ALLOWED_DIRS` | Extra directories Illustrator tools may read/write |
| `INDESIGN_APP_NAME` / `ILLUSTRATOR_APP_NAME` | Override the target application name |
| `INDESIGN_SCRIPT_TIMEOUT_MS` / `ILLUSTRATOR_SCRIPT_TIMEOUT_MS` | Per-script timeout |
| `INDESIGN_ACTIVATE`, `ILLUSTRATOR_ACTIVATE`, `PHOTOSHOP_ACTIVATE`, `AFTEREFFECTS_ACTIVATE` | macOS: `false` runs every script with the app left in the background. Default `true` (brought to the front first) |
| `PREMIERE_WS_PORT`, `BRIDGE_TOKEN`, `PREMIERE_ALLOWED_DIRS` | Premiere UXP bridge |

### Smoke-check without an MCP client

The process waits on stdin for MCP JSON-RPC; it is not a conventional CLI with
`--help` output. To confirm a binary starts and lists tools, send an
`initialize` request then `tools/list` over stdio, or run the package tests
(they stub the Adobe apps and do not need them installed):

```bash
npm test -w packages/suite
```

Real layout/work calls need the target Adobe application running on this
machine.

## Install and run from this repository

Use this when developing the servers or when you want the monorepo versions
before they are published.

```bash
git clone https://github.com/zachshallbetter/adobe-mcp.git
cd adobe-mcp
npm install
```

Run a server from source (stdio; suitable as a client `command`):

```bash
# suite (optionally limit apps)
node packages/suite/src/index.js --apps indesign,illustrator

# one application
node packages/indesign/src/index.js
node packages/illustrator/src/index.js
```

Point a client at the monorepo entry instead of `npx`:

```json
{
  "mcpServers": {
    "adobe": {
      "command": "node",
      "args": [
        "/absolute/path/to/adobe-mcp/packages/suite/src/index.js",
        "--apps",
        "indesign,illustrator"
      ]
    }
  }
}
```

## How the repository is organised

<a href="docs/diagrams/workspace/workspace-dark.png"><img width="720" src="docs/diagrams/workspace/workspace-dark.png" alt="Adobe MCP workspace showing the suite, five app packages, and shared core"></a>

See the [source revision and refresh command](docs/diagrams/workspace/README.md).
Rendered with [GitHub Next Projections](https://github.com/githubnext/projections).
The separate [Effect bridge field trial](https://github.com/githubnext/projections/discussions/901) is experimental.

```
packages/
  core/          adobe-mcp-core           shared by every server
  indesign/      adobe-mcp-indesign
  illustrator/   adobe-mcp-illustrator
  photoshop/     adobe-mcp-photoshop
  aftereffects/  adobe-mcp-aftereffects
  premiere/      adobe-mcp-premiere       with its UXP plugin in uxp/plugin
  suite/         adobe-mcp-suite          every application in one server
```

The servers share their infrastructure through `adobe-mcp-core`, so a fix to
escaping, path checks, result handling or the script runner reaches every
server. What differs between applications stays in each package: its tools,
its instructions, and how the application is told to run a script. Each
application package exports a module (its tools, handlers, instructions and
script runner); its own server and the suite are both built from it, so a tool
is written once.

## Workspace change

Premiere Pro joins the workspace and connects to the shared MCP core.

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="docs/diagrams/animated/still-dark.png">
  <img width="720" alt="Premiere Pro joins the workspace and connects to the shared MCP core." src="docs/diagrams/animated/change-dark.png">
</picture>

[Still image](docs/diagrams/animated/still-dark.png) · [Source comparison and replay](docs/diagrams/animated/README.md) · [GitHub Next’s Projections](https://github.com/githubnext/projections)

## Development

```bash
npm install      # installs every package and links them together
npm run check    # syntax check, every package
npm test         # every package's tests, including each server's static script audit
```

Run one package's tests with `npm test -w packages/illustrator`. The static
audits run every tool against a stubbed application and check each generated
script against the application's scripting object model; they do not need
the applications installed.

See [CONTRIBUTING.md](CONTRIBUTING.md) for releasing and for each package's guide,
and [docs/handbook/](docs/handbook/README.md) for the full handbook: architecture, per-application
rules for writing tools, how work is planned from the capability atlas and landed,
current status, and lessons learned.

## Status and limitations

[docs/handbook/status.md](docs/handbook/status.md) records what is published, what is on `main`
and how much of each application's scripting surface the tools cover. The Premiere Pro server has
not yet been tested against Premiere Pro. The static audits do not prove a tool works in the real
application.

## Licence

MIT. See each package's LICENSE.

[![M8ven Score](https://m8ven.ai/badge/mcp/zachshallbetter-adobe-mcp-1q0hh6)](https://m8ven.ai/mcp/zachshallbetter-adobe-mcp-1q0hh6?s=readme)
