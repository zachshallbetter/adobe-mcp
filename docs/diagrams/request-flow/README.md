# How Adobe MCP reaches your app

The MCP client sends a tool call to the suite over stdio. The suite
[registers each application's handler](../../../packages/suite/src/server.js)
under an app-prefixed tool name. The animation follows the call as far as the
host app, using InDesign and Premiere Pro as examples of the two Adobe routes.

- **InDesign** runs ExtendScript through [AppleScript on macOS or COM on Windows](../../../packages/core/src/executor.js).
- **Premiere Pro** runs the script in the [MCP Bridge UXP panel](../../../packages/premiere/README.md#install). The panel connects to the server's local WebSocket.

![MCP client to Adobe MCP suite, with ExtendScript to InDesign and a local WebSocket to Premiere's UXP panel](routes-still-dark.png)

## Regenerate the images

Run this from the root of an isolated checkout with
[Projections v0.5.0](https://github.com/githubnext/projections/releases/tag/v0.5.0),
Node.js, jq, and FFmpeg on your path.

```sh
sh docs/diagrams/request-flow/render.sh
```

[The diagram source](route.mjs) describes the entry and the two app routes.
The animation uses Projections' comparison view to reveal the routes from the
source code. The render command uses the diagram data alone.
