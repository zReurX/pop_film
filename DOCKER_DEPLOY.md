# Guida Deployment Docker - ZimaOS

## Prerequisiti
- Docker e Docker Compose installati su ZimaOS
- File `.env` configurato con le variabili d'ambiente

## Preparazione

### 1. Configura le variabili d'ambiente

Copia il file `.env.example` e configura:

```bash
cp .env.example .env
```

Modifica `.env` con i tuoi valori, almeno:
- `NEXTAUTH_SECRET` - Genera con: `openssl rand -base64 32`
- `NEXTAUTH_URL` - L'URL del tuo server (es: `https://tuodominio.com`)
- Eventuali API keys (TMDB, etc.)

### 2. Build dell'immagine

```bash
docker compose build
```

### 3. Avvio dell'applicazione

```bash
docker compose up -d
```

L'applicazione sarà disponibile su `http://localhost:3000`

### 4. Verifica dello stato

```bash
docker compose logs -f app
```

### 5. Primi utilizzi - Migrazioni del Database

```bash
docker compose exec app npx prisma migrate deploy
```

## Configurazione Reverse Proxy (per accesso esterno)

Se usi Nginx come reverse proxy su ZimaOS:

```nginx
server {
    listen 80;
    server_name tuodominio.com;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

## Comandi Utili

```bash
# Visualizza i log
docker compose logs -f app

# Arresta l'applicazione
docker compose down

# Ricrea i container
docker compose down && docker compose up -d

# Accedi al container
docker compose exec app sh

# Pulisci i volumi (ATTENZIONE: cancella il database!)
docker compose down -v
```

## Backup del Database

Il database SQLite è archiviato nel volume `./prisma/`. Esegui backup regolari:

```bash
cp prisma/dev.db prisma/dev.db.backup
```

## Troubleshooting

### L'app non si avvia
```bash
docker compose logs app
```

### Problemi di permessi
```bash
docker compose exec app chown -R node:node /app
```

### Reset del database
```bash
docker compose down -v
docker compose up -d
docker compose exec app npx prisma migrate deploy
```
