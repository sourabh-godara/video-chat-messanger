FROM node:20-alpine AS prune
WORKDIR /app
RUN npm install -g turbo@2
COPY . .
RUN turbo prune --scope=@repo/user-service --docker

FROM node:20-alpine AS installer
WORKDIR /app
COPY --from=prune /app/out/json/ .
RUN npm ci
COPY --from=prune /app/out/full/ .

FROM installer AS builder
WORKDIR /app
RUN npx turbo run build --filter=@repo/user-service

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/apps/user-service/dist ./dist
COPY --from=builder /app/apps/user-service/package.json ./package.json

EXPOSE 3001

RUN addgroup -S appgroup && adduser -S appuser -G appgroup
USER appuser

CMD ["node", "dist/index.js"]