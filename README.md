# PopFilm

PopFilm gira su un **Raspberry Pi** in casa e si usa da:

- **telefono e computer**, aprendo un indirizzo nel browser;
- **TV LG**, con un'app installata una volta sola che si aggiorna da sola insieme al Raspberry.

Questa guida spiega come installare tutto da zero. Non servono conoscenze tecniche: basta copiare e incollare i comandi esattamente come sono scritti.

---

## Cosa ti serve

- Un **Raspberry Pi 4 o 5** (meglio con almeno 4 GB di RAM), con alimentatore e una scheda microSD da almeno 16 GB.
- Un **computer** (Mac o Windows) collegato alla **stessa rete di casa** del Raspberry e della TV.
- Le **chiavi di PopFilm**: sono alcuni codici (database, catalogo film, ecc.) che ti dà chi gestisce il progetto. Tienile a portata di mano, servono al passo 3.
- Per la TV: una **TV LG** con webOS, collegata alla stessa rete.

> **Come si "incolla un comando"**: copi la riga dal riquadro grigio, la incolli nella finestra del Terminale e premi **Invio**. Aspetti che finisca, cioè che ricompaia la riga dove puoi scrivere, prima di passare al comando dopo.

---

## 1. Preparare il Raspberry

1. Sul computer scarica e apri **Raspberry Pi Imager** da <https://www.raspberrypi.com/software/>.
2. Inserisci la microSD nel computer e in Imager scegli:
   - **Dispositivo**: il tuo modello di Raspberry;
   - **Sistema operativo**: *Raspberry Pi OS Lite (64-bit)*. Deve essere quello **a 64 bit**;
   - **Archiviazione**: la microSD.
3. Quando Imager chiede se vuoi personalizzare le impostazioni, rispondi **Modifica impostazioni** e:
   - in **Generale** imposta il *nome host* `popfilm`, un *nome utente* (per esempio `pi`) e una *password* da ricordare. Se il Raspberry va in Wi-Fi, scrivi anche nome e password della rete;
   - in **Servizi** attiva **SSH** con "Usa password".
4. Scrivi la scheda, inseriscila nel Raspberry, collegalo alla corrente e aspetta un paio di minuti.

## 2. Collegarsi al Raspberry dal computer

Apri il **Terminale**: su Mac cerca "Terminale" in Spotlight, su Windows cerca "PowerShell". Poi scrivi (cambia `pi` se hai scelto un altro nome utente):

```bash
ssh pi@popfilm.local
```

- Alla domanda *"Are you sure you want to continue connecting?"* scrivi `yes` e premi Invio.
- Scrivi la password del Raspberry. Mentre la scrivi non compare nulla: è normale. Poi premi Invio.

Sei dentro quando la riga inizia con `pi@popfilm`. **Tutti i comandi dei passi successivi vanno scritti qui.**

> **Consiglio**: nelle impostazioni del router di casa, alla voce "DHCP" o "IP statico", **riserva un indirizzo fisso** al Raspberry e anche alla TV. Così l'indirizzo non cambia mai e la TV trova sempre PopFilm.

## 3. Installare PopFilm

Incolla questi tre comandi, uno alla volta:

```bash
mkdir -p ~/popfilm && cd ~/popfilm
```

```bash
curl -fsSL https://github.com/zReurX/pop_film/releases/latest/download/popfilm-linux-arm64.tar.gz | tar -xz deploy
```

```bash
sudo ./deploy/setup.sh
```

L'installazione dura qualche minuto. A un certo punto si apre un **file da compilare**, con righe come `DATABASE_URL=`:

1. Sposta il cursore con le frecce della tastiera fino alla riga da compilare.
2. Incolla la chiave subito dopo il segno `=`, senza spazi e senza virgolette.
3. Quando hai finito: premi **Ctrl+O**, poi **Invio** per salvare, poi **Ctrl+X** per uscire.

Le righe sotto "Già pronte" non vanno toccate. Le chiavi GitHub e Google servono solo per il login e si possono lasciare vuote (vedi [Login](#login)).

Alla fine compare un indirizzo, per esempio:

```
Fatto. Apri dal telefono o dal computer:  http://192.168.1.50:3000
```

Aprilo dal browser del telefono o del computer: PopFilm è pronto. Il Raspberry lo fa ripartire da solo a ogni riaccensione.

## 4. Installare PopFilm sulla TV LG

Questa parte si fa **una volta sola**. Dopo, la TV riceve gli aggiornamenti da sola.

### 4a. Attivare la modalità sviluppatore sulla TV

1. Dal computer crea un account gratuito su <https://webostv.developer.lge.com>, con il pulsante "Sign in" e poi "Create account".
2. Sulla TV apri l'**LG Content Store**, cerca l'app **Developer Mode** e installala.
3. Apri **Developer Mode** sulla TV e accedi con l'account appena creato.
4. Attiva **Dev Mode Status**. La TV si riavvia.
5. Riapri **Developer Mode** e attiva **Key Server**.
6. Lascia l'app aperta: ti servono i due valori che mostra, **IP** (per esempio `192.168.1.40`) e **Passphrase**.

### 4b. Installare l'app

Nel Terminale collegato al Raspberry, scrivi questo comando mettendo al posto di `192.168.1.40` l'**IP della TV**:

```bash
/opt/popfilm/tv-install.sh 192.168.1.40
```

- Se ti chiede una password, è quella del Raspberry.
- Quando ti chiede la **passphrase**, scrivi quella che vedi sulla TV, rispettando maiuscole e minuscole.

Alla fine PopFilm si apre sulla TV e da quel momento la trovi tra le app.

### 4c. Non far scadere la modalità sviluppatore

La modalità sviluppatore ha una **scadenza**: l'app Developer Mode sulla TV mostra il tempo che resta. **Se scade, LG cancella PopFilm dalla TV** e devi rifare il passo 4b.

Per evitarlo, ogni tanto apri **Developer Mode** sulla TV e premi **Extend**, prima che il contatore arrivi a zero.

---

## Aggiornare PopFilm

Quando esce una nuova versione, collegati al Raspberry (passo 2) e scrivi:

```bash
sudo /opt/popfilm/update.sh
```

Si aggiornano insieme la versione per telefono e computer e quella della TV. Sulla TV basta chiudere e riaprire l'app.

**Tornare a una versione precedente**: le versioni sono elencate in <https://github.com/zReurX/pop_film/releases>. Scrivi il nome di quella che vuoi, per esempio:

```bash
sudo /opt/popfilm/update.sh v1.0.0
```

## Cambiare le chiavi

```bash
sudo nano /etc/popfilm/popfilm.env
```

Modifica, salva (Ctrl+O, Invio, Ctrl+X) e poi riavvia:

```bash
sudo systemctl restart popfilm@web popfilm@tv
```

## Login

PopFilm funziona anche **senza login**. Il login (con GitHub o Google) serve solo a ricordare dove eri arrivato con "Continua a guardare".

Per usarlo, PopFilm deve essere raggiungibile da un **indirizzo internet pubblico** (un dominio con HTTPS). Questa parte non è ancora coperta da questa guida.

## Se qualcosa non va

**PopFilm non si apre.** Controlla che sia acceso:

```bash
systemctl status popfilm@web popfilm@tv
```

Se accanto a *Active* non c'è scritto **active (running)** in verde, guarda gli ultimi messaggi di errore e mandali a chi gestisce il progetto:

```bash
sudo journalctl -u popfilm@web -u popfilm@tv -n 50 --no-pager
```

**Riavviare PopFilm**:

```bash
sudo systemctl restart popfilm@web popfilm@tv
```

**`ssh pi@popfilm.local` non trova il Raspberry.** Cerca l'indirizzo del Raspberry nella pagina del router, tra i dispositivi collegati, e usa quello: `ssh pi@192.168.1.50`.

**La TV mostra una pagina bianca o un errore.** Il Raspberry è acceso? L'indirizzo del Raspberry è cambiato? Se è cambiato, riservagli un indirizzo fisso nel router (vedi passo 2) e rifai il passo 4b.

---

## Per chi sviluppa

### Pubblicare una nuova versione

Una sola volta: su GitHub, in **Settings → Secrets and variables → Actions**, aggiungi i secret `DATABASE_URL` (quello `prisma+postgres://`) e `TMDB_API_TOKEN`.

Poi, per ogni versione:

```bash
git tag v1.0.0 && git push origin v1.0.0
```

Il workflow [release.yml](.github/workflows/release.yml) fa queste cose:

- esegue le migrazioni del database;
- compila la versione web e la versione TV (`NEXT_PUBLIC_TV=1`) su un runner arm64, lo stesso tipo di processore del Raspberry;
- pubblica una Release con `popfilm-linux-arm64.tar.gz`.

Sul Raspberry la si installa con `update.sh`.

Sul Raspberry ogni build gira come processo separato (`popfilm@web` sulla porta 3000, `popfilm@tv` sulla 3001), con la unit [deploy/popfilm@.service](deploy/popfilm@.service). Le variabili sono tutte in `/etc/popfilm/popfilm.env`.

### Sviluppo in locale

```bash
npm install
```

```bash
npm run dev
```

Per provare la versione TV su una TV LG in modalità sviluppatore:

- `NEXT_PUBLIC_TV=1 npm run build && npm start`
- poi `npm run tv:package` e `npm run tv:install`.

L'indirizzo che la TV apre è `APP_URL` in [webos/index.html](webos/index.html).
