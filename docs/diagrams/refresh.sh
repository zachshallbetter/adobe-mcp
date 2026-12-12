#!/bin/sh
set -eu

if [ "$#" -ne 1 ]; then
  echo "Usage: $0 <git-revision>" >&2
  exit 2
fi

cd "$(git rev-parse --show-toplevel)"
rev=$(git rev-parse --verify --end-of-options "$1^{commit}")
tmp=$(mktemp -d docs/diagrams/.refresh.XXXXXX)
trap 'rm -rf "$tmp"' EXIT HUP INT TERM

"${PROJECTIONS_BIN:-projections}" show "$rev" -p workspace-map --definition-revision working-tree --theme dark --png "$tmp/workspace-map-dark.png"
mv "$tmp/workspace-map-dark.png" "docs/diagrams/workspace-map-dark.png"
printf 'Rendered %s at %s\n' 'workspace-map' "$rev"
