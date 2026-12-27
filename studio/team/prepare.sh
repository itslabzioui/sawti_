set -eu
mkdir -p build
cp -R ../public/studio build/
cp shared/* contracts.txt build/studio/
rm -f build/studio/local.js
