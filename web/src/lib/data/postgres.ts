import postgres from "postgres";
import type { BudgetQuery, BudgetResults, MealMatch, MenuItem, Restaurant, RestaurantMatch, RestaurantWithMenu } from "../types";

// Reuse one connection pool across hot reloads in development.
const globalForDb = globalThis as unknown as { sql?: postgres.Sql };

function db(): postgres.Sql {
  globalForDb.sql ??= postgres(process.env.DATABASE_URL!, {
    max: 5,
    // snake_case columns <-> camelCase fields
    transform: postgres.camel,
  });
  return globalForDb.sql;
}

export async function findWithinBudget({ budget, includeDeliveryFee }: BudgetQuery): Promise<BudgetResults> {
  const sql = db();
  const fits = sql`
    (m.is_meal or m.category = 'Drinks')
    and m.price + 5 + round(m.price * 0.12)::int
      + case when ${includeDeliveryFee}::boolean then r.delivery_fee else 0 end <= ${budget}::int
  `;

  const [meals, restaurants] = await Promise.all([
    sql<MealMatch[]>`
      select m.*,
             coalesce(m.image, r.image) as display_image,
             r.name as restaurant_name, r.brand, r.delivery_fee, r.eta_min, r.eta_max, r.rating,
             r.rating_count, r.cuisines[1] as cuisine
      from menu_items m
      join restaurants r on r.id = m.restaurant_id
      where ${fits}
      order by m.price, m.name
      limit 200
    `,
    sql<RestaurantMatch[]>`
      select r.*, min(m.price)::int as min_price, count(*)::int as meals_within_budget
      from restaurants r
      join menu_items m on m.restaurant_id = r.id
      where ${fits}
      group by r.id
      order by min_price, r.name
    `,
  ]);

  return { meals: [...meals], restaurants: [...restaurants] };
}

export async function getRestaurant(id: string): Promise<RestaurantWithMenu | null> {
  const sql = db();
  const [restaurant] = await sql<Restaurant[]>`select * from restaurants where id = ${id}`;
  if (!restaurant) return null;
  const menu = await sql<MenuItem[]>`
    select * from menu_items where restaurant_id = ${id} order by price, name
  `;
  return { ...restaurant, menu: [...menu] };
}

export async function listFeaturedRestaurants(): Promise<Restaurant[]> {
  const sql = db();
  const rows = await sql<Restaurant[]>`
    select * from restaurants where featured_rank is not null order by featured_rank
  `;
  return [...rows];
}
