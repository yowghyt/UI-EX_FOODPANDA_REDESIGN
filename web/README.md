# Budget Finder: web app

Next.js 16 (App Router) + TypeScript + Tailwind CSS v4, packaged as one Docker container for Google Cloud Run.

## Run it locally

```bash
npm install
npm run dev        # http://localhost:3000
```

No database needed to start. Without `DATABASE_URL`, the app uses the sample data in `src/lib/data/sample.ts`.

### Use a real Postgres database

1. Create a free database on [Neon](https://neon.tech) or [Supabase](https://supabase.com) and copy its connection URL.
2. `cp .env.example .env.local` and paste the URL into `DATABASE_URL`.
3. `npm run db:setup` creates the tables (`db/schema.sql`) and loads the sample data. **It drops and recreates the `restaurants` and `menu_items` tables.**
4. `npm run dev`. Data now comes from Postgres.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Production build (`.next/standalone`) |
| `npm test` | Unit tests for the budget, voucher and order math, checked against the prototype's numbers (`node --test`) |
| `npm run typecheck` | TypeScript check (run `build` or `dev` once first so route types exist) |
| `npm run lint` | ESLint |
| `npm run db:setup` | Create tables and load sample data into `DATABASE_URL` |

## How it's organized

The screens follow the [Figma prototype](https://www.figma.com/design/auQIIEbECEIbcCS6qoGn8r/FOODPANDA-HIGHFIDELITY?node-id=1-4) (suggested path: ₱ Budget → Chowking → View cart → Review payment and address → Apply a voucher → Apply PASKONA → Place order).

```
src/
  app/
    page.tsx                    Home: services, deals, cuisines, top restaurants, ₱ Budget button
    budget/                     Budget finder: input, quick picks, delivery toggle, filters, live results
    budget/meals/               See all: meals within budget (grid, add to cart)
    budget/restaurants/         See all: restaurants within budget
    restaurants/[id]/           Menu in budget mode: what fits first, the rest dimmed, sticky budget meter
    cart/                       Delivery/Pick-up, budget meter, voucher hint, suggestions that still fit
    checkout/                   Address, delivery speed, budget check, add-ons, voucher, payment, tip
    checkout/vouchers/          Choose or type a voucher; unavailable ones explain why
    order/                      Delivery status with "You stayed within budget" recap
    api/budget/route.ts         GET /api/budget?amount=250&includeFee=1
    api/restaurants/[id]/       GET a restaurant and its menu
  components/                   Shared UI: TopBar, MealCard, restaurant cards, CartBar, LeftTag ("₱53 left"), ...
  lib/
    order.ts                    computeOrder(): totals, voucher, what counts toward the budget (+ tests)
    vouchers.ts                 Sample vouchers and when they apply
    budget.ts                   Small helpers: parse a budget, format pesos
    store.ts                    Client state: budget, cart, checkout choices, last order (localStorage)
    data/index.ts               Data access: picks Postgres or sample data
    data/postgres.ts            SQL queries
    data/memory.ts              Same queries over the sample data
    data/sample.ts              Restaurants and menus from the prototype
public/                         Images and icons exported from the Figma file
db/schema.sql                   Tables: restaurants, menu_items
scripts/db-setup.ts             Loads the schema and sample data
Dockerfile                      Production image (standalone output, port 8080)
```

**Where state lives:** the budget, cart and checkout choices live in the browser so every "₱ left" tag updates instantly. The server answers "what fits this budget?" and serves menus. "Place order" saves the order in the browser for the delivery screen; a real backend would `POST` it to an orders API instead.

**One source of truth for money:** every screen calls `computeOrder()` in `lib/order.ts`, so the menu tags, cart, checkout, vouchers and delivery recap always agree. Budget Finder counts full meals only (`is_meal`); sides, drinks and desserts appear on the menu but not in "meals within budget".

**Cache Components is on** (`cacheComponents: true`). Anything that reads request-time data, such as route `params`, `searchParams`, cookies or database queries, must be inside `<Suspense>`, as in `restaurants/[id]/page.tsx`. Otherwise the build fails. Use `'use cache'` on a data function if you want to cache it.

Money is whole pesos (`integer`) everywhere.

## Deploy to Google Cloud Run

One-time setup ([install the gcloud CLI](https://cloud.google.com/sdk/docs/install) first):

```bash
gcloud auth login
gcloud config set project YOUR_PROJECT_ID
gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com secretmanager.googleapis.com

# Store the database URL as a secret instead of a plain env var
printf '%s' 'postgres://...' | gcloud secrets create database-url --data-file=-
# Let Cloud Run read it (replace PROJECT_NUMBER, shown by: gcloud projects describe YOUR_PROJECT_ID)
gcloud secrets add-iam-policy-binding database-url \
  --member=serviceAccount:PROJECT_NUMBER-compute@developer.gserviceaccount.com \
  --role=roles/secretmanager.secretAccessor
```

Deploy (run from this `web/` folder). Cloud Build builds the `Dockerfile` for you, so Docker doesn't need to be installed locally:

```bash
gcloud run deploy budget-finder \
  --source . \
  --region asia-southeast1 \
  --allow-unauthenticated \
  --set-secrets DATABASE_URL=database-url:latest
```

Leave out `--set-secrets` to deploy with the sample data. Cloud Run scales to zero when idle, so a demo usually stays within the free tier.

### Build the image yourself (optional, needs Docker)

```bash
docker build -t budget-finder .
docker run -p 8080:8080 -e DATABASE_URL=postgres://... budget-finder
```

## Next steps

Everything in the prototype is built. These parts are still placeholders:

- **Orders**: save them server-side (`orders` + `order_items` tables and a `POST /api/orders` route) instead of in the browser. The delivery screen always shows the "on the way" stage.
- **Vouchers**: move them from `lib/vouchers.ts` into a `vouchers` table, and check them on the server when the order is placed.
- **Accounts**: there is no login; the sample account is treated as a returning customer (so NEWPANDA doesn't apply).
- **Not wired up**: Home search, "See all" on Home, favorites, address editing, payment method, rider chat/call and Help.
- PWA icons in `public/` (see `src/app/manifest.ts`)
