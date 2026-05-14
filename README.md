# 🍳 Mixit

> **Mix it, Match it, Meal it.** — L'art de cuisiner avec ce que vous avez.

PWA culinaire qui transforme vos ingrédients disponibles en recettes personnalisées. 100% auto-hébergée, zéro dépendance externe.

---

## Stack

| Couche | Technologie |
|--------|-------------|
| Frontend | Next.js 14 App Router + PWA |
| Backend | NestJS |
| ORM | Prisma |
| Base de données | PostgreSQL 16 |
| Cache / Queue | Redis 7 + BullMQ |
| Auth | JWT + Refresh Token (httpOnly cookie) |
| Notifications | Web Push VAPID |
| Reverse Proxy | Nginx |
| Mail (dev) | Mailpit |

---

## Démarrage rapide (dev)

### Prérequis
- Docker & Docker Compose
- Node.js 20+

### 1. Cloner et configurer

```bash
git clone https://github.com/your-org/mixit.git
cd mixit

# Copier les .env
cp api/.env.example api/.env
cp web/.env.example web/.env
```

### 2. Générer les clés VAPID (Web Push)

```bash
npx web-push generate-vapid-keys
```

Copiez les clés dans `api/.env` (`VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`) et la clé publique dans `web/.env` (`NEXT_PUBLIC_VAPID_PUBLIC_KEY`).

### 3. Démarrer les services

```bash
docker compose up -d
```

### 4. Initialiser la base de données

```bash
# Migrations Prisma
docker compose exec api npx prisma migrate dev --name init

# Seed (ingrédients + recettes + admin)
docker compose exec api npm run prisma:seed
```

### 5. Accéder à l'app

| Service | URL |
|---------|-----|
| Web (PWA) | http://localhost:4000 |
| API | http://localhost:3000/api |
| Mailpit (emails) | http://localhost:8025 |
| Prisma Studio | `docker compose exec api npm run prisma:studio` |

**Compte admin par défaut :** `admin@mixit.app` / `admin1234!`

---

## Structure du monorepo

```
mixit/
├── api/              # NestJS Backend
│   ├── src/
│   │   ├── auth/         # JWT + Passport
│   │   ├── users/        # Profil + préférences
│   │   ├── recipes/      # CRUD recettes
│   │   ├── ingredients/  # Recherche FTS
│   │   ├── pantry/       # Inventaire
│   │   ├── matching/     # Algorithme de scoring
│   │   ├── notifications/# Web Push VAPID
│   │   ├── storage/      # Upload local
│   │   └── mail/         # SMTP Nodemailer
│   └── prisma/
│       ├── schema.prisma
│       └── seed/
│
├── web/              # Next.js 14 PWA
│   ├── app/
│   │   ├── (auth)/       # Login / Register
│   │   └── (app)/        # Dashboard, Search, Recipe, Cook, Pantry, Profile
│   ├── components/
│   ├── lib/              # API client, Store Zustand, Push, Utils
│   └── public/           # manifest.json, icons
│
├── shared/           # Types TypeScript partagés
├── nginx/            # Config Nginx prod
├── docker-compose.yml       # Dev
└── docker-compose.prod.yml  # Prod
```

---

## API Endpoints

### Auth
| Méthode | Route | Description |
|---------|-------|-------------|
| POST | `/api/auth/register` | Inscription |
| POST | `/api/auth/login` | Connexion |
| POST | `/api/auth/refresh` | Refresh token |
| POST | `/api/auth/logout` | Déconnexion |
| GET  | `/api/auth/me` | Utilisateur connecté |

### Matching (cœur de l'app)
| Méthode | Route | Description |
|---------|-------|-------------|
| POST | `/api/matching` | Trouver des recettes par ingrédients |

**Body :**
```json
{
  "ingredientIds": ["id1", "id2"],
  "maxTime": 30,
  "difficulty": "EASY",
  "mealType": "DINNER",
  "servings": 2,
  "strict": false,
  "dietaryTags": ["vegan"]
}
```

### Ingrédients
| Méthode | Route | Description |
|---------|-------|-------------|
| GET | `/api/ingredients/search?q=tomate` | Autocomplétion FTS |
| GET | `/api/ingredients/categories` | Par catégorie |
| POST | `/api/ingredients/suggestions` | Suggestions contextuelles |

### Recettes
| Méthode | Route | Description |
|---------|-------|-------------|
| GET | `/api/recipes` | Liste paginée |
| GET | `/api/recipes/:slug` | Détail (avec `?servings=4`) |
| POST | `/api/recipes/:id/rate` | Noter une recette |

### Pantry
| Méthode | Route | Description |
|---------|-------|-------------|
| GET | `/api/pantry` | Liste des ingrédients |
| POST | `/api/pantry/items` | Ajouter / mettre à jour |
| DELETE | `/api/pantry/items/:ingredientId` | Supprimer |
| POST | `/api/pantry/decrement` | Décrémenter après cuisson |

### Users
| Méthode | Route | Description |
|---------|-------|-------------|
| GET | `/api/users/me` | Profil complet |
| PUT | `/api/users/me/preferences` | Mettre à jour les préférences |
| GET | `/api/users/me/saved-recipes` | Recettes sauvegardées |
| POST | `/api/users/me/saved-recipes/:id` | Sauvegarder une recette |
| DELETE | `/api/users/me/saved-recipes/:id` | Retirer des favoris |
| GET | `/api/users/me/cooking-history` | Historique |
| POST | `/api/users/me/cooking-history/:id` | Ajouter à l'historique |

---

## Déploiement production

### 1. Certificats SSL (Let's Encrypt)

```bash
# Sur le serveur
certbot certonly --standalone -d mixit.app
mkdir -p nginx/certs
cp /etc/letsencrypt/live/mixit.app/fullchain.pem nginx/certs/
cp /etc/letsencrypt/live/mixit.app/privkey.pem nginx/certs/
```

### 2. Configurer les .env prod

```bash
cp api/.env.example api/.env.prod
cp web/.env.example web/.env.prod
# Éditer avec les vraies valeurs (JWT secrets longs, VAPID keys, etc.)
```

### 3. Démarrer en production

```bash
docker compose -f docker-compose.prod.yml up -d --build

# Migrations + seed (première fois uniquement)
docker compose -f docker-compose.prod.yml exec api npx prisma migrate deploy
docker compose -f docker-compose.prod.yml exec api npm run prisma:seed
```

### 4. Renouvellement SSL automatique

```bash
# Crontab
0 0 1 * * certbot renew && docker compose -f /path/to/docker-compose.prod.yml restart nginx
```

---

## Algorithme de Matching

Le score (0-100) est calculé ainsi pour chaque recette :

```
score_base = (somme importance ingrédients disponibles / somme importance totale) × 80
+ bonus cuisine préférée                   (+5)
+ bonus difficulté adaptée au niveau       (+3)
+ bonus saisonnalité                       (+5)
- pénalité historique récent               (-10)
```

**Mode strict :** exclut les recettes avec des ingrédients importants (importance ≥ 3) manquants.
**Mode flexible :** tolère sel, poivre, huile, eau, sucre comme toujours disponibles.

---

## PWA Features

- ✅ Installable (iOS / Android / Desktop)
- ✅ Offline : recettes sauvegardées via Workbox + IndexedDB
- ✅ Web Push VAPID (alertes péremption à 8h chaque matin)
- ✅ Screen Wake Lock (mode cuisine)
- ✅ Share API

---

*Mixit — CreativeBrain © 2025*
