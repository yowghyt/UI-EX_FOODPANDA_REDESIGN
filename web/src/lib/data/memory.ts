// In-memory data source over the sample data, used when DATABASE_URL is not set.
// Mirrors the SQL in postgres.ts so both return the same shapes and order.
import { mealCost } from "../budget";
import type { BudgetQuery, BudgetResults, MealMatch, Restaurant, RestaurantMatch, RestaurantWithMenu } from "../types";
import { SAMPLE_RESTAURANTS, sampleMenu } from "./sample";

const byPriceThenName = (a: { price: number; name: string }, b: { price: number; name: string }) =>
  a.price - b.price || a.name.localeCompare(b.name);

const RESTAURANTS: RestaurantWithMenu[] = SAMPLE_RESTAURANTS.map((r) => ({
  ...r,
  menu: sampleMenu(r).sort(byPriceThenName),
}));

function withoutMenu({ menu, ...r }: RestaurantWithMenu): Restaurant {
  void menu;
  return r;
}

export async function findWithinBudget({ budget, includeDeliveryFee }: BudgetQuery): Promise<BudgetResults> {
  const meals: MealMatch[] = [];
  const restaurants: RestaurantMatch[] = [];

  for (const { menu, ...r } of RESTAURANTS) {
    const fits = menu.filter(
      (m) => (m.isMeal || m.category === "Drinks") && mealCost(m.price, r.deliveryFee, includeDeliveryFee) <= budget,
    );
    if (fits.length === 0) continue;
    restaurants.push({ ...r, minPrice: fits[0].price, mealsWithinBudget: fits.length });
    meals.push(
      ...fits.map((m) => ({
        ...m,
        displayImage: m.image ?? r.image,
        restaurantName: r.name,
        brand: r.brand,
        deliveryFee: r.deliveryFee,
        etaMin: r.etaMin,
        etaMax: r.etaMax,
        rating: r.rating,
        ratingCount: r.ratingCount,
        cuisine: r.cuisines[0],
      })),
    );
  }

  meals.sort(byPriceThenName);
  restaurants.sort((a, b) => a.minPrice - b.minPrice || a.name.localeCompare(b.name));
  return { meals, restaurants };
}

export async function getRestaurant(id: string): Promise<RestaurantWithMenu | null> {
  return RESTAURANTS.find((r) => r.id === id) ?? null;
}

export async function listFeaturedRestaurants(): Promise<Restaurant[]> {
  return RESTAURANTS.filter((r) => r.featuredRank !== null)
    .sort((a, b) => a.featuredRank! - b.featuredRank!)
    .map(withoutMenu);
}
