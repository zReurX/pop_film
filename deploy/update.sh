#!/usr/bin/env bash
# Installs a release built by .github/workflows/release.yml and restarts web + TV.
#   sudo ./update.sh          -> latest release
#   sudo ./update.sh v1.2.0   -> that release (also to go back to an older one)
# First-time setup: README.md, "Installazione sul Raspberry".
set -euo pipefail

REPO=zReurX/pop_film
DIR=/opt/popfilm
KEEP=3 # releases kept on disk, for going back

release=$(curl -fsSL -H "Accept: application/vnd.github+json" "https://api.github.com/repos/$REPO/releases/${1:+tags/}${1:-latest}")
tag=$(jq -r .tag_name <<<"$release")
asset=$(jq -r '.assets[] | select(.name == "popfilm-linux-arm64.tar.gz") | .url' <<<"$release")
[ -n "$asset" ] || { echo "no popfilm-linux-arm64.tar.gz in $tag" >&2; exit 1; }

target=$DIR/releases/$tag
if [ ! -d "$target" ]; then
  echo "downloading $tag"
  tmp=$(mktemp -d "$DIR/releases/.new.XXXX") # same disk: on Debian 13 /tmp is in RAM
  curl -fsSL -H "Accept: application/octet-stream" "$asset" | tar -xz -C "$tmp"
  chmod 755 "$tmp" && chown -R popfilm: "$tmp"   # Next writes its ISR cache inside .next
  mv "$tmp" "$target"
fi

ln -sfn "$target" "$DIR/current"
systemctl restart popfilm@web popfilm@tv
echo "running $tag"

# the newest KEEP releases stay, plus the one running
cd "$DIR/releases"
ls -1t | tail -n +$((KEEP + 1)) | grep -vxF "$tag" | xargs -r rm -rf
