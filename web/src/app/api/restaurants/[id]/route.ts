import { getRestaurant } from "@/lib/data";

// GET /api/restaurants/:id — a restaurant and its menu (used for cart/checkout suggestions).
export async function GET(_request: Request, ctx: RouteContext<"/api/restaurants/[id]">) {
  const { id } = await ctx.params;
  const restaurant = await getRestaurant(id);
  if (!restaurant) return Response.json({ error: "Restaurant not found" }, { status: 404 });
  return Response.json(restaurant);
}
