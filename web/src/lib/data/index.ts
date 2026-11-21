// Server-side data access. Pages and API routes import from here only.
// With DATABASE_URL set, data comes from Postgres; otherwise from the
// built-in sample data, so the app runs with no setup.
import * as memory from "./memory";
import * as pg from "./postgres";

const source = process.env.DATABASE_URL ? pg : memory;

export const findWithinBudget = source.findWithinBudget;
export const getRestaurant = source.getRestaurant;
export const listFeaturedRestaurants = source.listFeaturedRestaurants;
