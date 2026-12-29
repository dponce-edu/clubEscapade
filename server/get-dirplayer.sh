#!/bin/sh
# Downloads DirPlayer, the Shockwave player for games with `player: "shockwave"`
# in games.js, into vendor/dirplayer/. Like games/, vendor/ isn't kept in git
# (it's about 30 MB): run this once on your computer and once on the server,
# from the repo folder, and again after changing VERSION.
#
#   sh server/get-dirplayer.sh
#
# DirPlayer: https://github.com/igorlira/dirplayer-rs (GPL-3.0). Also copies in
# the stand-in Xtras from shockwave-xtras/. To update,
# change VERSION and SHA256 to a newer release's dirplayer-polyfill-*.zip
# (shasum -a 256 on the downloaded zip), then test the Shockwave games.
set -eu

VERSION=0.8.1
SHA256=6f5000412c50833345a630ade25fb70359dc4e1aae66352c80de7da77542162c

cd "$(dirname "$0")/.."
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

curl -fsSL -o "$tmp/dirplayer.zip" \
  "https://github.com/igorlira/dirplayer-rs/releases/download/v$VERSION/dirplayer-polyfill-$VERSION.zip"

got=$( (sha256sum "$tmp/dirplayer.zip" 2>/dev/null || shasum -a 256 "$tmp/dirplayer.zip") | cut -d' ' -f1)
if [ "$got" != "$SHA256" ]; then
  echo "Checksum doesn't match: expected $SHA256, got $got" >&2
  exit 1
fi

rm -rf vendor/dirplayer
mkdir -p vendor/dirplayer
unzip -q "$tmp/dirplayer.zip" -d vendor/dirplayer
echo "$VERSION" > vendor/dirplayer/VERSION
# Our own stand-in Xtras (shockwave-xtras/, e.g. joystick.wasm). DirPlayer
# looks for an Xtra a game asks for as <name>.wasm next to itself.
cp shockwave-xtras/*.wasm vendor/dirplayer/
chmod -R u=rwX,go=rX vendor/dirplayer
echo "DirPlayer $VERSION is in vendor/dirplayer/"
