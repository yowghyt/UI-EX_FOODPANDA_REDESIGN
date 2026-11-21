// Recreates the tables and loads the sample data into Postgres.
// Usage: npm run db:setup   (reads DATABASE_URL from .env.local or the environment)
//
// WARNING: this DROPS the restaurants and menu_items tables and recreates them
// with the sample data.
import { readFile } from "node:fs/promises";
import postgres from "postgres";
import { SAMPLE_RESTAURANTS, sampleMenu } from "../src/lib/data/sample.ts";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set. Add it to .env.local (see .env.example).");
  process.exit(1);
}

const sql = postgres(url, { max: 1, onnotice: () => {} });

try {
  const schema = await readFile(new URL("../db/schema.sql", import.meta.url), "utf8");

  const restaurants = SAMPLE_RESTAURANTS.map((r) => ({
    id: r.id,
    name: r.name,
    brand: r.brand,
    cuisines: r.cuisines,
    delivery_fee: r.deliveryFee,
    eta_min: r.etaMin,
    eta_max: r.etaMax,
    rating: r.rating,
    rating_count: r.ratingCount,
    image: r.image,
    featured_rank: r.featuredRank,
  }));
  const menuItems = SAMPLE_RESTAURANTS.flatMap((r) =>
    sampleMenu(r).map((m) => ({
      id: m.id,
      restaurant_id: m.restaurantId,
      name: m.name,
      description: m.description,
      price: m.price,
      category: m.category,
      image: m.image,
      is_meal: m.isMeal,
      popular: m.popular,
    })),
  );

  await sql.begin(async (tx) => {
    await tx`drop table if exists menu_items, restaurants`;
    await tx.unsafe(schema);
    await tx`insert into restaurants ${tx(restaurants)}`;
    await tx`insert into menu_items ${tx(menuItems)}`;
  });

  console.log(`Loaded ${restaurants.length} restaurants and ${menuItems.length} menu items.`);
} finally {
  await sql.end();
}
