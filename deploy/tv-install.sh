#!/usr/bin/env bash
# Installs the PopFilm app on the LG TV, from the Raspberry (README.md, "Installazione sulla TV").
#   /opt/popfilm/tv-install.sh <TV IP address>      (no sudo: it asks for it itself when needed)
# The app is only a shell that opens the Raspberry's TV server: install it once, updates come from update.sh.
set -euo pipefail
tv=${1:?"Scrivi l'indirizzo IP della TV, per esempio: /opt/popfilm/tv-install.sh 192.168.1.40"}
pi=$(hostname -I | awk '{print $1}')
port=$(sudo sed -n 's/^PORT_tv=//p' /etc/popfilm/popfilm.env)

command -v ares-install >/dev/null || sudo npm install -g @webos-tools/cli

work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
cp -r /opt/popfilm/current/webos "$work/app"
sed -i "s|var APP_URL = .*|var APP_URL = \"http://$pi:${port:-3001}\";|" "$work/app/index.html"

ares-setup-device -r tv >/dev/null 2>&1 || true
ares-setup-device -a tv -i "host=$tv" -i "port=9922" -i "username=prisoner"
echo "== Scrivi la Passphrase che vedi nell'app Developer Mode sulla TV"
ares-novacom --device tv --getkey

ares-package "$work/app" -o "$work"
ares-install -d tv "$work"/*.ipk
ares-launch -d tv com.popfilm.tv
echo "Fatto: PopFilm e' sulla TV e punta a http://$pi:${port:-3001}"
