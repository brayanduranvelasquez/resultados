FROM node:22.12.0 as build-stage
RUN mkdir /app
WORKDIR /app
#COPY package*.json ./
RUN npm config set legacy-peer-deps true
RUN npm install -g npm@10.2.0
COPY . .
RUN npm i
CMD ["npm","run","dev"]
