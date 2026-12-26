FROM node:18-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
# Nucleo do emulador ja compilado pelo proprio projeto (evita compilar com emscripten na VPS).
RUN wget -qO src/Play.js https://playjs.purei.org/Play.js \
 && cp src/Play.js public/Play.js \
 && wget -qO public/Play.wasm https://playjs.purei.org/Play.wasm \
 && sed -i '1i /* eslint-disable */\n// @ts-nocheck' src/Play.js
RUN REACT_APP_VERSION=coolify GENERATE_SOURCEMAP=false npm run build

FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/build /usr/share/nginx/html
EXPOSE 80
