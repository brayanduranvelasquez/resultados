FROM node:22.12.0 as build-stage
RUN mkdir /app
WORKDIR /app
#COPY package*.json ./
RUN npm config set legacy-peer-deps true
RUN npm install -g npm@10.2.0
COPY . .
RUN npm i
RUN npm run build
# Stage 1, based on Nginx, to have only the compiled app, ready for production with Nginx
# Bundle static assets with nginx
FROM nginx:1.21.0-alpine as production
RUN apk update && apk upgrade
ENV NODE_ENV production
# Copy built assets from `builder` image
COPY --from=build-stage /app/dist/ /usr/share/nginx/html
# Add your nginx.conf
COPY nginx.conf /etc/nginx/conf.d/default.conf
# Expose port
EXPOSE 80
# Start nginx
CMD ["nginx", "-g", "daemon off;"]
