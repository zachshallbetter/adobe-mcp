# Adobe MCP tool contracts

A tool contract is what an MCP client sees in `tools/list`. The snapshot records each public tool name, title, description, input and output schemas, and annotations. The Projections view uses a short parameter summary for each tool. The [JSON diff](report.json) carries the exact fields that changed.

`readOnlyHint` is an annotation declared by the server. The report counts true, false, and absent hints separately.

## Premiere export update

The Premiere profile grew from 78 to 82 tools. Four tools were added, none were
removed, and one existing contract changed. `premiere_export_sequence` gained
optional `importIntoProject` and `importBin` inputs. Importing defaults to off.
The required inputs stayed the same.

`premiere_wait_for_event` is the one new tool that declares a true
`readOnlyHint`. The profile went from 19 to 20 tools with that annotation.

![Premiere MCP tool contract comparison](premiere-tools-dark.png)

## Review a pull request

The **MCP tool contracts** check compares the suite's `tools/list` response at
the PR's merge commit and its first parent. It runs when the suite's source,
dependencies or comparison scripts change. The job summary lists added,
removed and modified tools and shows changes to the four standard annotation
hints, including transitions to or from an unspecified value. The
`mcp-tool-contracts` artifact contains both snapshots and the exact JSON diff.

The check reports changes for review. It lists tools without invoking them or
starting an Adobe app.

## Replay a comparison

Use [Projections v0.5.0](https://github.com/githubnext/projections/releases/tag/v0.5.0) and the Node version supported by the checkouts. Run these commands from an Adobe MCP checkout containing this directory. This uses the same explicit Adobe app profile at both revisions, and each capture opens a fresh MCP stdio client, calls `tools/list` through all pages, and closes the connection. It does not call a tool or launch Premiere Pro.

```sh
source_dir="$PWD/docs/diagrams/tool-contract"
output=$(mktemp -d)
git worktree add --detach "$output/before" c24b025cdb373e89aa42507dc87288426e878f32
git worktree add --detach "$output/after" c7944b35058a710d8eaaa5483d29f12bf78385dd

for side in before after; do
  (cd "$output/$side" && npm ci --ignore-scripts)
  node "$source_dir/capture.mjs" "$output/$side" premiere > "$output/$side.json"
done
node "$source_dir/report.mjs" "$output/before.json" "$output/after.json" > "$output/report.json"
```

For the projection image, copy the definition into an isolated checkout of this repository and run from that checkout's root with the same `$source_dir` and `$output`.

```sh
mkdir -p .github/projections/mcp-tool-contract
cp "$source_dir/projection.json" .github/projections/mcp-tool-contract/projection.json
projections compare --before-extraction "$output/before.json" --after-extraction "$output/after.json" \
  -p mcp-tool-contract --output "$output/comparison.json"
projections show --from "$output/comparison.json" --theme dark --focus changes \
  --png "$output/premiere-tools-dark.png"
```

The README card focuses on tool signatures. Render it with `jq` and the
same Projections definition.

```sh
for side in before after; do
  jq '.entities[].data |= {signature, annotations}' "$output/$side.json" > "$output/$side-compact.json"
done
projections compare --before-extraction "$output/before-compact.json" --after-extraction "$output/after-compact.json" \
  -p mcp-tool-contract --output "$output/compact.json"
projections show --from "$output/compact.json" --theme dark --focus changes --width 720 \
  --png "$output/premiere-tools-compact-dark.png"
```

The two source checkouts can be removed with `git worktree remove "$output/before"` and `git worktree remove "$output/after"` after the capture finishes.

## Use a comparison in release notes

Capture the previous and new release revisions with the same app profile. When
the public catalog changes, summarize additions, removals, and new required
inputs. Link the exact JSON diff and include the compact diagram when the
signatures help explain the change.
