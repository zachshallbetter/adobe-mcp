#!/bin/sh
set -eu

if [ "$#" -ne 2 ]; then
  echo "Usage: $0 <before> <after>" >&2
  exit 2
fi

cd "$(git rev-parse --show-toplevel)"
before=$(git rev-parse --verify --end-of-options "$1^{commit}")
after=$(git rev-parse --verify --end-of-options "$2^{commit}")
tmp=$(mktemp -d docs/diagrams/.animate.XXXXXX)
trap 'rm -rf "$tmp"' EXIT HUP INT TERM

runner=${PROJECTIONS_BIN:-projections}
"$runner" compare "$before..$after" -p workspace-map --definition-revision working-tree --output "$tmp/comparison.json"
"$runner" show --from "$tmp/comparison.json" --theme dark --frames "$tmp/frames" --fps 8 --width 1100 --height 720
python3 - "$tmp" <<'PYTHON'
import json
from pathlib import Path
import sys

directory = Path(sys.argv[1])
frames = json.loads((directory / "frames/frames.json").read_text())["frames"]
lines = []
for frame in frames:
    lines.extend((f"file frames/{frame['file']}", f"duration {frame['durationMs'] / 1000}"))
lines.append(f"file frames/{frames[-1]['file']}")
(directory / "frames.txt").write_text("\n".join(lines) + "\n")
PYTHON
ffmpeg -loglevel error -f concat -i "$tmp/frames.txt" -vf format=rgba -fps_mode vfr -plays 0 -f apng "$tmp/change.png"
mv "$tmp/change.png" "docs/diagrams/workspace-map-change-dark.png"
