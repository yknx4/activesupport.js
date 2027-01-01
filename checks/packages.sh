#!/bin/sh
set -eu
root="$PWD"
consumer=$(mktemp -d)
trap 'rm -rf "$consumer"' EXIT
npm pack --workspaces --pack-destination "$consumer" --silent
cp checks/package.mts checks/pure/pure.mts "$consumer"
cd "$consumer"
npm init -y >/dev/null
# Load the distribution as a static CDN tree before installing any dependencies.
for package in base case date; do
  mkdir "$package"
  tar -xzf "activesupport.js-$package-"*.tgz --strip-components=1 -C "$package"
  node --input-type=module -e "await import('./$package/dist/pure.js'); await import('./$package/dist/index.js')"
done
npm install --ignore-scripts --no-audit --no-fund ./*.tgz
for file in pure.mts package.mts; do
  "$root/node_modules/.bin/tsc" --strict --noEmit --module nodenext --target es2023 --typeRoots "$root/node_modules/@types" --types node "$file"
done
node package.mts
node -e "require('@activesupport.js/base');require('@activesupport.js/case');require('@activesupport.js/date');require('node:assert/strict').equal(' people '.squish().classify(), 'Person')"
node -e "const {days} = require('@activesupport.js/date/number'); import('@activesupport.js/date/date').then(({advance}) => require('node:assert/strict').deepEqual(advance(new Date(2024, 1, 28), days(1)), new Date(2024, 1, 29)))"
