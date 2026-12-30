# ─── Prune ───────────────────────────────────────
FROM node:20-alpine AS prune
WORKDIR /app

RUN npm install -g turbo@2

COPY . .

RUN turbo prune --scope=@repo/web-vite --docker

# ─── Installer ───────────────────────────────────
FROM node:20-alpine AS installer
WORKDIR /app

COPY --from=prune /app/out/json/ .
RUN npm ci
COPY --from=prune /app/out/full/ .

# ─── Build ───────────────────────────────────────
FROM installer AS builder
WORKDIR /app

ARG VITE_SOCKET_SERVER=/
ENV VITE_SOCKET_SERVER=$VITE_SOCKET_SERVER

RUN npx turbo run build --filter=@repo/web-vite

# ─── Production ──────────────────────────────────
FROM nginx:1.25-alpine

RUN rm /etc/nginx/conf.d/default.conf
COPY apps/web/nginx.conf /etc/nginx/conf.d/default.conf

COPY --from=builder /app/apps/web/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]