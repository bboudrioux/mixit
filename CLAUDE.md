# 🍳 MIXIT — Spécification Projet

> **Slogan :** *"Mix it, Match it, Meal it."*  
> **Tagline :** *L'art de cuisiner avec ce que vous avez.*

---

## 📌 Résumé Exécutif

Mixit est une **Progressive Web App (PWA)** culinaire intelligente qui répond à un problème universel : *"Qu'est-ce qu'on mange ce soir avec ce qu'on a ?"*

L'application transforme les ingrédients disponibles en recettes personnalisées, adaptées aux préférences alimentaires et aux contraintes de temps. Mixit est **100% auto-hébergée, sans dépendance à des APIs ou services tiers** : toute l'intelligence est embarquée.

---

## 🎯 Problème & Solution

### Problème
- Des ingrédients disponibles mais aucune idée de quoi en faire.
- Des produits qui périment faute d'utilisation.
- La fatigue décisionnelle : choisir un repas chaque soir est épuisant.
- Les recettes classiques imposent d'acheter des ingrédients spécifiques.

### Solution Mixit
- Saisir les ingrédients disponibles → obtenir des recettes faisables **maintenant**.
- Un **algorithme de matching maison** qui pondère les ingrédients, les préférences et les contraintes.
- Une **mémoire des goûts** affinée au fil des notations.
- Un **mode Pantry** pour gérer son inventaire et anticiper les péremptions.
- **Zéro dépendance externe** : données, intelligence et traitement sont 100% internes.

---

## ✨ Fonctionnalités MVP

### 1. Ingredient Input — *"Qu'est-ce que j'ai ?"*
- Saisie rapide par texte libre avec auto-complétion (PostgreSQL FTS + `pg_trgm`).
- Sélection par catégories : légumes, féculents, protéines, laitiers, épices, condiments…
- Suggestions contextuelles : *"vous avez des tomates, avez-vous aussi de l'ail ?"*
- Tags visuels (chips) pour les ingrédients sélectionnés.
- Historique des saisies récentes.

### 2. Recipe Matching Engine — *"Qu'est-ce que je peux faire ?"*
Algorithme de scoring **100% interne** :
- **Couverture** : % d'ingrédients de la recette couverts par l'utilisateur.
- **Pénalité manquants** : malus pondéré par l'importance de chaque ingrédient (1-5).
- **Affinité profil** : bonus si la recette correspond aux préférences déclarées.
- **Fraîcheur pantry** : priorité aux ingrédients proches de péremption.
- **Historique** : légère pénalité sur les recettes déjà cuisinées récemment.
- **Saisonnalité** : bonus sur les recettes de saison (base interne).

Mode **"Strict"** (ingrédients fournis uniquement) ou **"Flexible"** (tolère 1-3 basiques manquants : sel, huile, eau).

### 3. Profil & Préférences Alimentaires
- Régime : omnivore, végétarien, vegan, pescetarien.
- Allergies : gluten, lactose, noix, fruits de mer, œufs, soja, arachides, sésame.
- Niveau de piment (curseur 0-5).
- Cuisines préférées : française, italienne, asiatique, mexicaine, méditerranéenne…
- Niveau de compétence : débutant, intermédiaire, chef.
- Ingrédients blacklistés (exclus systématiquement).

### 4. Filtres Contextuels
- ⏱️ **Temps total** : < 15 min, < 30 min, < 1h, peu importe.
- 👥 **Portions** : 1, 2, 4, 6+ — quantités ajustées automatiquement.
- 🔥 **Difficulté** : facile, moyen, élaboré.
- 🥗 **Type de repas** : petit-déjeuner, déjeuner, dîner, snack, dessert.
- 🌿 **Tags diététiques** : vegan, sans gluten, sans lactose, high-protein, low-carb.

### 5. Fiche Recette Interactive
- Instructions pas-à-pas numérotées avec astuces par étape.
- Minuteurs intégrés par étape (Web API natif).
- Substitutions suggérées pour les ingrédients manquants (base interne).
- Valeurs nutritionnelles calculées localement (base nutritionnelle en base de données).
- Photos stockées en **volume Docker local persistant**.
- Export / impression PDF (`window.print()`).

### 6. Mode Cuisine
- Interface plein écran, navigation swipe entre les étapes.
- **Screen Wake Lock API** : écran toujours allumé.
- Minuteurs multiples simultanés.
- Checkboxes pour cocher les étapes réalisées.

### 7. Mode Pantry
- Inventaire persistant avec quantités et dates de péremption.
- Vue triée par urgence (code couleur vert / orange / rouge).
- Mise à jour automatique après validation d'une recette cuisinée.
- Alertes péremption via **Web Push VAPID** auto-hébergé (sans Firebase).

### 8. Auth
- Inscription / connexion email + mot de passe.
- JWT access token (15 min) + refresh token rotation en httpOnly cookie.
- Mot de passe oublié par email (SMTP interne).

---

## 🏗️ Architecture Technique

### Stack

| Couche | Technologie |
|--------|-------------|
| Frontend | Next.js 14+ App Router |
| PWA | next-pwa + Workbox |
| Backend | NestJS |
| ORM | Prisma |
| Base de données | PostgreSQL 16 |
| Cache | Redis 7 |
| Auth | Passport.js local + JWT |
| Notifications | Web Push VAPID (auto-hébergé) |
| Storage | Volume Docker local persistant |
| Search | PostgreSQL FTS + `pg_trgm` |
| Queue / Jobs | BullMQ (Redis) |
| Mail | Nodemailer + SMTP (Mailpit en dev) |
| Reverse Proxy | Nginx |
| Monitoring | Logs Docker (JSON file driver) |

### Zéro dépendance externe
- ❌ OVH Object Storage → volume Docker local monté
- ❌ Traefik → Nginx (config simple, pas de discovery dynamique)
- ❌ Firebase / FCM → Web Push VAPID auto-hébergé
- ❌ Google / Apple OAuth → auth locale uniquement
- ❌ OpenAI / Anthropic → matching + reco algorithmique interne
- ❌ Mailgun / Sendgrid → SMTP interne
- ❌ Open Food Facts → base ingrédients seedée en base

---

### Architecture

```
Internet
    │ HTTPS :443 / HTTP :80
    ▼
┌─────────────────────────────────┐
│              Nginx              │
│  /        → web  :4000          │
│  /api/*   → api  :3000          │
│  /uploads → volume local statiq │
└──────┬──────────────┬───────────┘
       │              │
  ┌────▼────┐    ┌────▼────┐
  │ NestJS  │    │Next.js  │
  │  :3000  │    │  :4000  │
  └────┬────┘    └─────────┘
       │
┌──────┴───────────────────────┐
│  ┌────────────┐  ┌─────────┐ │
│  │ PostgreSQL │  │  Redis  │ │
│  └────────────┘  └─────────┘ │
│  ┌─────────────────────────┐ │
│  │   Volume local /uploads  │ │
│  └─────────────────────────┘ │
└──────────────────────────────┘
```

---

### Structure du Monorepo

```
mixit/
├── api/
│   ├── src/
│   │   ├── auth/
│   │   ├── users/
│   │   ├── recipes/
│   │   ├── ingredients/
│   │   ├── pantry/
│   │   ├── matching/
│   │   ├── notifications/
│   │   ├── queue/
│   │   ├── storage/          # Service upload → volume local
│   │   └── mail/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   ├── migrations/
│   │   └── seed/
│   │       ├── ingredients.ts
│   │       └── recipes.ts
│   ├── Dockerfile
│   ├── Dockerfile.dev
│   ├── .env.example
│   ├── nest-cli.json
│   ├── tsconfig.json
│   └── package.json
│
├── web/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/
│   │   │   └── register/
│   │   └── (app)/
│   │       ├── dashboard/
│   │       ├── search/
│   │       ├── recipe/[id]/
│   │       ├── cook/[id]/
│   │       ├── pantry/
│   │       └── profile/
│   ├── components/
│   │   ├── ui/
│   │   ├── recipe/
│   │   ├── ingredient/
│   │   ├── pantry/
│   │   └── cooking/
│   ├── lib/
│   │   ├── api.ts
│   │   ├── sw-register.ts
│   │   └── push.ts
│   ├── public/
│   │   ├── manifest.json
│   │   └── icons/
│   ├── Dockerfile
│   ├── Dockerfile.dev
│   ├── .env.example
│   ├── next.config.ts
│   ├── tsconfig.json
│   └── package.json
│
├── shared/
│   ├── types/
│   │   ├── recipe.ts
│   │   ├── ingredient.ts
│   │   ├── user.ts
│   │   └── pantry.ts
│   └── constants/
│       ├── dietary.ts
│       └── categories.ts
│
├── nginx/
│   ├── nginx.conf            # Config prod
│   └── nginx.dev.conf        # Config dev (optionnel)
│
├── docker-compose.yml        # Dev
├── docker-compose.prod.yml   # Prod
├── .env.example
├── .gitignore
└── README.md
```

---

### Schéma Prisma

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id                String             @id @default(cuid())
  email             String             @unique
  name              String?
  avatar            String?
  passwordHash      String
  role              Role               @default(USER)
  preferences       UserPreferences?
  pantryItems       PantryItem[]
  savedRecipes      SavedRecipe[]
  ratings           Rating[]
  cookingHistory    CookingHistory[]
  pushSubscriptions PushSubscription[]
  createdAt         DateTime           @default(now())
  updatedAt         DateTime           @updatedAt
}

model UserPreferences {
  id              String      @id @default(cuid())
  userId          String      @unique
  user            User        @relation(fields: [userId], references: [id], onDelete: Cascade)
  dietaryType     DietaryType @default(OMNIVORE)
  allergies       Allergy[]
  spiceLevel      Int         @default(2)
  cuisines        String[]
  skillLevel      SkillLevel  @default(INTERMEDIATE)
  defaultServings Int         @default(2)
  maxCookTime     Int?
  blacklisted     String[]    // ingredient IDs exclus
}

model Ingredient {
  id                String                 @id @default(cuid())
  name              String                 @unique
  aliases           String[]
  category          IngredientCategory
  defaultUnit       String
  caloriesPer100g   Float?
  proteinPer100g    Float?
  carbsPer100g      Float?
  fatPer100g        Float?
  seasons           Season[]
  pantryItems       PantryItem[]
  recipeIngredients RecipeIngredient[]
  substitutes       IngredientSubstitute[] @relation("IngredientFrom")
  substitutedBy     IngredientSubstitute[] @relation("IngredientTo")
}

model IngredientSubstitute {
  id     String     @id @default(cuid())
  fromId String
  from   Ingredient @relation("IngredientFrom", fields: [fromId], references: [id])
  toId   String
  to     Ingredient @relation("IngredientTo", fields: [toId], references: [id])
  ratio  Float      @default(1.0)
  note   String?
}

model PantryItem {
  id           String     @id @default(cuid())
  userId       String
  user         User       @relation(fields: [userId], references: [id], onDelete: Cascade)
  ingredientId String
  ingredient   Ingredient @relation(fields: [ingredientId], references: [id])
  quantity     Float?
  unit         String?
  expiresAt    DateTime?
  notified     Boolean    @default(false)
  addedAt      DateTime   @default(now())
  updatedAt    DateTime   @updatedAt

  @@unique([userId, ingredientId])
  @@index([expiresAt])
}

model Recipe {
  id                 String             @id @default(cuid())
  title              String
  slug               String             @unique
  description        String?
  imageUrl           String?            // chemin relatif vers /uploads/recipes/
  servings           Int                @default(4)
  prepTime           Int                // minutes
  cookTime           Int                // minutes
  difficulty         Difficulty
  dietaryTags        String[]
  cuisineType        String?
  mealType           MealType
  seasons            Season[]
  caloriesPerServing Float?
  ingredients        RecipeIngredient[]
  steps              RecipeStep[]
  ratings            Rating[]
  savedBy            SavedRecipe[]
  cookingHistory     CookingHistory[]
  status             RecipeStatus       @default(PUBLISHED)
  viewCount          Int                @default(0)
  createdAt          DateTime           @default(now())
  updatedAt          DateTime           @updatedAt

  @@index([status, mealType, difficulty])
}

model RecipeIngredient {
  id           String     @id @default(cuid())
  recipeId     String
  recipe       Recipe     @relation(fields: [recipeId], references: [id], onDelete: Cascade)
  ingredientId String
  ingredient   Ingredient @relation(fields: [ingredientId], references: [id])
  quantity     Float
  unit         String
  isOptional   Boolean    @default(false)
  importance   Int        @default(3)   // 1-5
  note         String?

  @@unique([recipeId, ingredientId])
}

model RecipeStep {
  id          String  @id @default(cuid())
  recipeId    String
  recipe      Recipe  @relation(fields: [recipeId], references: [id], onDelete: Cascade)
  order       Int
  instruction String
  duration    Int?    // secondes
  tip         String?

  @@unique([recipeId, order])
}

model Rating {
  id        String   @id @default(cuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  recipeId  String
  recipe    Recipe   @relation(fields: [recipeId], references: [id], onDelete: Cascade)
  score     Int      // 1-5
  comment   String?
  createdAt DateTime @default(now())

  @@unique([userId, recipeId])
}

model SavedRecipe {
  id       String   @id @default(cuid())
  userId   String
  user     User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  recipeId String
  recipe   Recipe   @relation(fields: [recipeId], references: [id], onDelete: Cascade)
  savedAt  DateTime @default(now())

  @@unique([userId, recipeId])
}

model CookingHistory {
  id       String   @id @default(cuid())
  userId   String
  user     User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  recipeId String
  recipe   Recipe   @relation(fields: [recipeId], references: [id])
  cookedAt DateTime @default(now())

  @@index([userId, cookedAt])
}

model PushSubscription {
  id        String   @id @default(cuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  endpoint  String   @unique
  p256dh    String
  auth      String
  createdAt DateTime @default(now())
}

enum Role               { USER ADMIN }
enum DietaryType        { OMNIVORE VEGETARIAN VEGAN PESCETARIAN }
enum Difficulty         { EASY MEDIUM HARD }
enum MealType           { BREAKFAST LUNCH DINNER SNACK DESSERT }
enum SkillLevel         { BEGINNER INTERMEDIATE ADVANCED CHEF }
enum RecipeStatus       { PUBLISHED DRAFT }
enum Season             { SPRING SUMMER AUTUMN WINTER }
enum IngredientCategory {
  VEGETABLES FRUITS MEAT FISH SEAFOOD DAIRY EGGS
  GRAINS LEGUMES HERBS SPICES CONDIMENTS FATS OTHERS
}
enum Allergy {
  GLUTEN LACTOSE NUTS EGGS SHELLFISH SOY FISH SESAME PEANUTS
}
```

---

### Docker Compose — Dev (racine)

```yaml
# docker-compose.yml
version: '3.9'

services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: mixit
      POSTGRES_USER: mixit
      POSTGRES_PASSWORD: mixit_dev
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U mixit"]
      interval: 5s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7-alpine
    command: redis-server --appendonly yes
    volumes:
      - redis_data:/data
    ports:
      - "6379:6379"
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      timeout: 3s
      retries: 5

  api:
    build:
      context: ./api
      dockerfile: Dockerfile.dev
    volumes:
      - ./api:/app
      - ./shared:/shared
      - /app/node_modules
      - uploads_data:/uploads
    ports:
      - "3000:3000"
    env_file: ./api/.env
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_healthy

  web:
    build:
      context: ./web
      dockerfile: Dockerfile.dev
    volumes:
      - ./web:/app
      - ./shared:/shared
      - /app/node_modules
    ports:
      - "4000:4000"
    env_file: ./web/.env
    depends_on:
      - api

  mailpit:
    image: axllent/mailpit:latest
    ports:
      - "1025:1025"
      - "8025:8025"

volumes:
  postgres_data:
  redis_data:
  uploads_data:
```

---

### Docker Compose — Prod (racine)

```yaml
# docker-compose.prod.yml
version: '3.9'

services:
  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/nginx.conf:ro
      - uploads_data:/var/www/uploads:ro
      - ./nginx/certs:/etc/nginx/certs:ro
    depends_on:
      - api
      - web
    restart: unless-stopped

  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: ${POSTGRES_DB}
      POSTGRES_USER: ${POSTGRES_USER}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    restart: unless-stopped
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${POSTGRES_USER}"]
      interval: 10s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7-alpine
    command: redis-server --appendonly yes --requirepass ${REDIS_PASSWORD}
    volumes:
      - redis_data:/data
    restart: unless-stopped

  api:
    build:
      context: ./api
      dockerfile: Dockerfile
    volumes:
      - uploads_data:/uploads
    env_file: ./api/.env.prod
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_healthy
    restart: unless-stopped

  web:
    build:
      context: ./web
      dockerfile: Dockerfile
    env_file: ./web/.env.prod
    depends_on:
      - api
    restart: unless-stopped

volumes:
  postgres_data:
  redis_data:
  uploads_data:
```

---

### Nginx Config Prod

```nginx
# nginx/nginx.conf
events {
  worker_connections 1024;
}

http {
  include       /etc/nginx/mime.types;
  default_type  application/octet-stream;
  sendfile      on;
  gzip          on;
  gzip_types    text/plain text/css application/json application/javascript;

  upstream api  { server api:3000; }
  upstream web  { server web:4000; }

  server {
    listen 80;
    server_name _;
    return 301 https://$host$request_uri;
  }

  server {
    listen 443 ssl;
    server_name mixit.app;

    ssl_certificate     /etc/nginx/certs/fullchain.pem;
    ssl_certificate_key /etc/nginx/certs/privkey.pem;
    ssl_protocols       TLSv1.2 TLSv1.3;

    client_max_body_size 10M;

    # Fichiers uploadés — servis directement par Nginx
    location /uploads/ {
      alias /var/www/uploads/;
      expires 30d;
      add_header Cache-Control "public, immutable";
    }

    # API NestJS
    location /api/ {
      proxy_pass         http://api;
      proxy_http_version 1.1;
      proxy_set_header   Host              $host;
      proxy_set_header   X-Real-IP         $remote_addr;
      proxy_set_header   X-Forwarded-For   $proxy_add_x_forwarded_for;
      proxy_set_header   X-Forwarded-Proto $scheme;
    }

    # Next.js SSR
    location / {
      proxy_pass         http://web;
      proxy_http_version 1.1;
      proxy_set_header   Upgrade           $http_upgrade;
      proxy_set_header   Connection        "upgrade";
      proxy_set_header   Host              $host;
      proxy_set_header   X-Real-IP         $remote_addr;
      proxy_set_header   X-Forwarded-For   $proxy_add_x_forwarded_for;
      proxy_set_header   X-Forwarded-Proto $scheme;
    }
  }
}
```

---

### Dockerfiles Production

**`api/Dockerfile`**
```dockerfile
FROM node:20-alpine AS base
WORKDIR /app

FROM base AS deps
COPY package*.json ./
RUN npm ci --only=production

FROM base AS build
COPY package*.json ./
RUN npm ci
COPY . .
RUN npx prisma generate
RUN npm run build

FROM base AS runner
ENV NODE_ENV=production
COPY --from=deps /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=build /app/prisma ./prisma
RUN npx prisma generate
RUN mkdir -p /uploads
EXPOSE 3000
CMD ["node", "dist/main.js"]
```

**`web/Dockerfile`**
```dockerfile
FROM node:20-alpine AS base
WORKDIR /app

FROM base AS deps
COPY package*.json ./
RUN npm ci --only=production

FROM base AS build
COPY package*.json ./
RUN npm ci
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

FROM base AS runner
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs
COPY --from=build /app/public ./public
COPY --from=build --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=build --chown=nextjs:nodejs /app/.next/static ./.next/static
USER nextjs
EXPOSE 4000
ENV PORT=4000
CMD ["node", "server.js"]
```

---

## 📱 PWA

```
✅ Installable iOS / Android / Desktop (manifest.json)
✅ Offline : recettes sauvegardées via Workbox + IndexedDB
✅ Background Sync : MAJ pantry différée sans réseau
✅ Push Notifications : alertes péremption VAPID (sans Firebase)
✅ Screen Wake Lock : écran allumé en mode cuisine
✅ Share API : partage natif OS
```

---

## 🎨 Design & UX

- **Couleurs** : vert `#2ECC71`, orange `#E67E22`, crème `#FAFAF5`, ardoise `#2C3E50`
- **Typo** : Outfit (titres, self-hosted), Inter (corps)
- **Icônes** : Lucide Icons (bundlé)
- **Composants** : shadcn/ui + Radix UI

### Parcours Principal
```
Saisie ingrédients → Résultats matchés → Filtres
  → Fiche recette → Mode cuisine → Notation → MAJ pantry
```

### Écrans
1. **Dashboard** : résumé pantry, recettes du jour, alertes péremption
2. **Search** : chips ingrédients, catégories, auto-complétion
3. **Results** : cards score / temps / difficulté / ingrédients manquants
4. **Recipe** : photos, ingrédients ✅/❌, substitutions, valeurs nutri
5. **Cook** : plein écran, swipe étapes, minuteurs multiples
6. **Pantry** : inventaire trié par péremption, code couleur, quick-add
7. **Profil** : préférences, historique, favoris

---

## 🚀 Roadmap MVP (3 mois)

- [ ] Setup monorepo + Docker Compose dev + Dockerfiles prod + Nginx
- [ ] Auth locale email/password (JWT + refresh token httpOnly)
- [ ] Seed : 500+ ingrédients avec données nutritionnelles
- [ ] Seed : 300+ recettes
- [ ] Saisie ingrédients + auto-complétion PostgreSQL FTS
- [ ] Algorithme de matching (scoring multi-critères)
- [ ] Fiche recette + mode cuisine + minuteurs
- [ ] Profil utilisateur + préférences alimentaires
- [ ] Mode Pantry (inventaire + péremptions + alertes push VAPID)
- [ ] Favoris + historique de cuisine
- [ ] PWA : manifest + Service Worker + offline + push

---

## 🔒 Sécurité

- **Auth** : JWT access (15 min) + refresh token rotation en httpOnly cookie
- **Passwords** : bcrypt cost 12
- **Rate Limiting** : NestJS Throttler + Redis (100 req/min, 10/min auth)
- **Validation** : class-validator (NestJS) + Zod (Next.js)
- **HTTPS** : certificats gérés manuellement (Let's Encrypt Certbot hors Docker)
- **Headers** : Helmet.js (CSP, HSTS, X-Frame-Options)
- **CORS** : origines whitelistées
- **Uploads** : validation type MIME + taille max 10 MB + stockage hors webroot

---

## 📦 Variables d'Environnement

```env
# api/.env
NODE_ENV=development
PORT=3000
DATABASE_URL=postgresql://mixit:mixit_dev@postgres:5432/mixit
REDIS_URL=redis://redis:6379

JWT_SECRET=changeme
JWT_REFRESH_SECRET=changeme_refresh
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

UPLOAD_PATH=/uploads

VAPID_PUBLIC_KEY=
VAPID_PRIVATE_KEY=
VAPID_SUBJECT=mailto:contact@mixit.app

SMTP_HOST=mailpit
SMTP_PORT=1025
SMTP_FROM=noreply@mixit.app

# web/.env
NEXT_PUBLIC_API_URL=http://api:3000
NEXT_PUBLIC_VAPID_PUBLIC_KEY=
```

---

*Spécification Mixit v3 — MVP — CreativeBrain*  
*Mai 2025*
