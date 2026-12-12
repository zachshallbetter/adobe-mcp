# Premiere Pro joins the Adobe MCP workspace

Premiere Pro joins the workspace and connects to the shared MCP core. The [source comparison](https://github.com/zachshallbetter/adobe-mcp/compare/b04a18734fd2e4a2c75a3e8658d93c56a5a853a3...bd57f3bfa3d340e00f39f82ee8db02e76c717181) is pinned to the revisions recorded in [comparison.json](comparison.json).

## Replay

With [Projections v0.5.0](https://github.com/githubnext/projections/releases/tag/v0.5.0), jq, and FFmpeg installed, run from this directory. The same saved comparison drives the still and the animation.

```sh
output=$(mktemp -d)
projections show --from comparison.json --theme dark --frames "$output/frames" --fps 8 --width 960 --height 600
jq -r '.frames | (.[] | "file \(.file)\nduration \(.durationMs / 1000)"), ("file \(.[-1].file)")' \
  "$output/frames/frames.json" > "$output/frames/frames.txt"
ffmpeg -loglevel error -f concat -i "$output/frames/frames.txt" -vf format=rgba \
  -fps_mode vfr -plays 0 -f apng "$output/change-dark.png"
```

For a new change, copy [the definition](projection.json) to `.github/projections/workspace-map/projection.json` in a disposable checkout. From that checkout, run `projections compare BEFORE..AFTER -p workspace-map --definition-revision working-tree --output comparison.json` and replay the new comparison with the commands above.
