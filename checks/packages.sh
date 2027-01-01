#!/bin/sh
set -eu
root="$PWD"
consumer=$(mktemp -d)
trap 'rm -rf "$consumer"' EXIT
npm pack --workspaces --pack-destination "$consumer" --silent
cp checks/*.mts "$consumer"
cd "$consumer"
npm init -y >/dev/null
npm install --ignore-scripts --no-audit --no-fund ./*.tgz
for file in pure.mts package.mts; do
  "$root/node_modules/.bin/tsc" --strict --noEmit --module nodenext --target es2023 --typeRoots "$root/node_modules/@types" --types node "$file"
done
node package.mts
node -e "require('@activesupport.js/base');require('@activesupport.js/case');require('@activesupport.js/date');require('node:assert/strict').equal(' people '.squish().classify(), 'Person')"
