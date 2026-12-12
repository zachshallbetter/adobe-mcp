#!/bin/sh
set -eu

if [ "$#" -ne 1 ]; then
    echo "Usage: $0 <git-revision>" >&2
    exit 2
fi

cd "$(git rev-parse --show-toplevel)"
revision=$(git rev-parse --verify --end-of-options "$1^{commit}")
source_dir=docs/diagrams/workspace
definition=.github/projections/workspace-map
mkdir -p .github/projections
mkdir "$definition"
output=$(mktemp -d)
trap 'rm -f "$definition/projection.json"; rmdir "$definition"; rmdir .github/projections 2>/dev/null || true; rm -r "$output"' EXIT
cp "$source_dir/projection.json" "$definition/projection.json"

projections show "$revision" -p workspace-map --definition-revision working-tree \
    --theme dark --png "$output/workspace-dark.png" --output "$output/workspace.json"
install -m 644 "$output/workspace-dark.png" "$source_dir"
printf 'Rendered workspace-map at %s\n' "$revision"
