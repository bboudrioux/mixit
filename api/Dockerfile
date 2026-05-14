FROM node:20-alpine AS base
WORKDIR /app
RUN apk add --no-cache openssl

# ── Dépendances prod ──────────────────────────────────────────────────────────
FROM base AS deps
COPY package*.json ./
RUN npm ci --only=production

# ── Build ─────────────────────────────────────────────────────────────────────
FROM base AS build
COPY package*.json ./
RUN npm ci
COPY . .
RUN npx prisma generate
RUN npm run build

# ── Image finale ──────────────────────────────────────────────────────────────
FROM base AS runner
ENV NODE_ENV=production

COPY --from=deps /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=build /app/prisma ./prisma
RUN npx prisma generate

RUN mkdir -p /uploads/recipes /uploads/avatars

EXPOSE 3000
CMD ["node", "dist/main.js"]
