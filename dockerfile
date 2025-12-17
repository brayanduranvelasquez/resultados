FROM node:22.12.0-alpine AS build-stage

# Crear directorio de trabajo
WORKDIR /app

# Actualizar npm a la versión que solicitas
RUN npm install -g npm@10.2.0

# Copiar archivos de dependencias primero (aprovecha el cache de Docker)
COPY package*.json ./

# Configurar legacy-peer-deps e instalar
RUN npm config set legacy-peer-deps true
RUN npm install

# Copiar el resto del código
COPY . .

# Exponer el puerto que usa Next.js
EXPOSE 3000

# Forzar a Next.js a escuchar en todas las interfaces de red (0.0.0.0)
ENV HOSTNAME="0.0.0.0"

CMD ["npm", "run", "dev"]
