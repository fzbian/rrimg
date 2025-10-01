FROM node:20-alpine

WORKDIR /app
ENV NODE_ENV=production

# Instalar dependencias de prod
COPY package*.json ./
RUN npm ci --omit=dev

# Copiar el resto del código
COPY . .

# Crear carpeta de subidas si no existe
RUN mkdir -p public/uploads

# Puerto de la app (coincidirá con PORT si se usa)
ENV PORT=8004
EXPOSE 8004

# Arranque
CMD ["node", "src/server.js"]
