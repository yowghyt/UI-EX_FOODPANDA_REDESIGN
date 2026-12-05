// All money values are whole pesos (₱).

export type Restaurant = {
  id: string;
  /** Full branch name, e.g. "Chowking - Grand Terminal Lucena". */
  name: string;
  /** Short brand name shown under meal names, e.g. "Chowking". */
  brand: string;
  /** First entry is the main cuisine; the rest show on the menu page. */
  cuisines: string[];
  deliveryFee: number;
  etaMin: number;
  etaMax: number;
  rating: number;
  /** Display string such as "1000+". */
  ratingCount: string;
  image: string;
  /** Position in Home's "Top restaurants"; null when not featured. */
  featuredRank: number | null;
};

export type MenuItem = {
  id: string;
  restaurantId: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string | null;
  /** Full meals and drinks count in Budget Finder; sides and desserts only show on the menu. */
  isMeal: boolean;
  popular: boolean;
};

export type RestaurantWithMenu = Restaurant & { menu: MenuItem[] };

/** What the cart keeps about a restaurant. */
export type CartRestaurant = Pick<Restaurant, "id" | "name" | "deliveryFee" | "etaMin" | "etaMax">;

/** A meal that fits the budget, with the restaurant info needed to show and add it. */
export type MealMatch = MenuItem & {
  /** item.image, or the restaurant photo when the item has none */
  displayImage: string;
  restaurantName: string;
  brand: string;
  deliveryFee: number;
  etaMin: number;
  etaMax: number;
  rating: number;
  ratingCount: string;
  cuisine: string;
};

/** A restaurant with at least one meal that fits the budget. */
export type RestaurantMatch = Restaurant & {
  minPrice: number;
  mealsWithinBudget: number;
};

export type BudgetQuery = {
  budget: number;
  includeDeliveryFee: boolean;
};

export type BudgetResults = {
  meals: MealMatch[];
  restaurants: RestaurantMatch[];
};
