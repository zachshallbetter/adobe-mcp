#!/bin/sh
set -eu

# Run from an isolated checkout of this repository.
source_dir=docs/diagrams/request-flow
output=$(mktemp -d)
definition=.github/projections/adobe-request-flow
mkdir -p .github/projections
mkdir "$definition"
trap 'rm -f "$definition/projection.json"; rmdir "$definition"; rmdir .github/projections 2>/dev/null || true; rm -r "$output"' EXIT

cp "$source_dir/projection.json" "$definition/projection.json"
node "$source_dir/route.mjs" entry > "$output/entry.json"
node "$source_dir/route.mjs" full > "$output/full.json"

projections compare -p adobe-request-flow --before-extraction "$output/entry.json" \
  --after-extraction "$output/full.json" --output "$output/comparison.json"
projections show -p adobe-request-flow --from "$output/full.json" --theme dark \
  --width 460 --png "$output/routes-still-dark.png"
projections show --from "$output/comparison.json" --theme dark \
  --width 460 --height 560 --focus all --fit --fps 8 --frames "$output/frames"
jq -r '.frames | (.[] | "file \(.file)\nduration \(.durationMs / 1000)"), ("file \(.[-1].file)")' \
  "$output/frames/frames.json" > "$output/frames/frames.txt"
ffmpeg -loglevel error -y -f concat -i "$output/frames/frames.txt" -vf format=rgba \
  -fps_mode vfr -plays 0 -f apng "$output/routes-dark.png"
install -m 644 "$output/routes-still-dark.png" "$output/routes-dark.png" "$source_dir"
