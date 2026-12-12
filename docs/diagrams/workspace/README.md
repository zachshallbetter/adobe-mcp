# Adobe MCP workspace dependencies

This map shows the suite, five application packages, and the shared core.
Projections reads [package.json](https://github.com/zachshallbetter/adobe-mcp/blob/22ecf4d59a148d3cdbdb263f251543fdad60ceea/package.json)
and [package-lock.json](https://github.com/zachshallbetter/adobe-mcp/blob/22ecf4d59a148d3cdbdb263f251543fdad60ceea/package-lock.json)
at `22ecf4d59a148d3cdbdb263f251543fdad60ceea`.

From the root of an isolated Adobe MCP checkout, use
[Projections v0.5.0](https://github.com/githubnext/projections/releases/tag/v0.5.0)
to regenerate the dark image.

```sh
sh docs/diagrams/workspace/render.sh 22ecf4d59a148d3cdbdb263f251543fdad60ceea
```

When workspace dependencies change, render the new revision and update the
source links. The [field trial](https://github.com/githubnext/projections/discussions/901)
covers the separate experimental Effect bridge.
