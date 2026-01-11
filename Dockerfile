# Stage 1: Build
FROM node:22-alpine AS builder

WORKDIR /app

# Copia package.json e package-lock.json
COPY package*.json ./

# Installa le dipendenze
RUN npm ci

# Copia il codice sorgente
COPY . .

# Build dell'applicazione Next.js
CMD [ "ls" ]
RUN npm run build:prisma
RUN npm run build:docker

# Stage 2: Runtime
FROM node:22-alpine

WORKDIR /app

# Installa dumb-init per una corretta gestione dei segnali
RUN apk add --no-cache dumb-init

# Copia solo le dipendenze di runtime dal builder
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/package*.json ./

# Espone la porta 3000
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=40s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000', (r) => {if (r.statusCode !== 200) throw new Error(r.statusCode)})"

# Usa dumb-init per avviare il processo
ENTRYPOINT ["dumb-init", "--"]

# Comando di avvio
CMD ["npm", "start"]
