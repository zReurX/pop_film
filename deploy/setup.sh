#!/usr/bin/env bash
# First-time setup of the Raspberry (README.md, "Installazione sul Raspberry").
# Run from the unpacked archive: sudo ./deploy/setup.sh   (running it again is harmless)
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)

[ "$(id -u)" = 0 ] || { echo "Va lanciato con sudo:  sudo $0"; exit 1; }
[ "$(uname -m)" = aarch64 ] || { echo "Serve Raspberry Pi OS a 64 bit: reinstallalo scegliendo la versione 64-bit."; exit 1; }

echo "== Programmi necessari"
if [ "$(node -p 'process.versions.node.split(".")[0]' 2>/dev/null || echo 0)" -lt 20 ]; then
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
  apt-get install -y nodejs
fi
apt-get install -y jq curl nano

echo "== Cartelle e servizio"
id popfilm >/dev/null 2>&1 || useradd --system --home /opt/popfilm popfilm
mkdir -p /etc/popfilm /opt/popfilm/releases
install -m 755 "$here/update.sh" "$here/tv-install.sh" /opt/popfilm/
install -m 644 "$here/popfilm@.service" /etc/systemd/system/
systemctl daemon-reload

env=/etc/popfilm/popfilm.env
if [ ! -f "$env" ]; then
  cat >"$env" <<EOF
# Chiavi di PopFilm. Incolla il valore dopo l'uguale, senza spazi e senza virgolette.
# Salva con Ctrl+O e poi Invio, esci con Ctrl+X.
DATABASE_URL=
TMDB_API_TOKEN=
VIXSRC_PROXY_URL=
AUTH_GITHUB_ID=
AUTH_GITHUB_SECRET=
AUTH_GOOGLE_ID=
AUTH_GOOGLE_SECRET=

# Gia' pronte, non toccarle
AUTH_SECRET=$(openssl rand -base64 32)
AUTH_TRUST_HOST=true
HOSTNAME=0.0.0.0
PORT_web=3000
PORT_tv=3001
EOF
  chmod 600 "$env"
fi
if [ -t 0 ]; then
  echo "== Ora si apre il file delle chiavi: compilalo, poi Ctrl+O, Invio, Ctrl+X"
  sleep 3
  nano "$env"
else # no keyboard (run by a script): the keys are filled in later
  echo "== Ricordati di compilare le chiavi:  sudo nano $env"
fi

echo "== Scarico l'ultima versione e avvio"
/opt/popfilm/update.sh
systemctl enable popfilm@web popfilm@tv

ip=$(hostname -I | awk '{print $1}')
echo
echo "Fatto. Apri dal telefono o dal computer:  http://$ip:3000"
