FROM node:22-alpine

WORKDIR /app

# Copio primero los manifiestos para aprovechar la cache de capas de Docker
COPY package*.json ./

# Instalo solo dependencias de produccion para mantener liviana la imagen
RUN npm ci --omit=dev

COPY . .

EXPOSE 8080

CMD ["npm", "start"]
