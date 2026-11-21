// Sample data matching the Figma prototype. Used directly when DATABASE_URL is
// not set, and loaded into Postgres by `npm run db:setup`. Prices, ratings and
// menus are sample data for a student concept, not real restaurant data.
import type { MenuItem, Restaurant } from "../types";

type SampleItem = Omit<MenuItem, "restaurantId" | "image" | "isMeal" | "popular"> & {
  image?: string;
  /** Defaults to true. */
  isMeal?: boolean;
  popular?: boolean;
};
type SampleRestaurant = Restaurant & { menu: SampleItem[] };

const IMG = {
  minuteBurger: "/restaurants/minute-burger.png",
  chowking: "/meals/pancit-canton-solo.png",
  silog: "/home/cuisine-filipino.png",
  mcdonalds: "/restaurants/mcdonalds.png",
  chicken: "/home/cuisine-chicken.png",
  uncleJohns: "/restaurants/uncle-johns.png",
  jollibee: "/restaurants/jollibee.png",
  maki: "/home/cuisine-japanese.png",
  whopper: "/meals/whopper-jr-meal.png",
};

export const SAMPLE_RESTAURANTS: SampleRestaurant[] = [
  {
    id: "minute-burger-osmena",
    name: "Minute Burger - Osmena Lucena",
    brand: "Minute Burger",
    cuisines: ["Burgers"],
    deliveryFee: 0,
    etaMin: 15,
    etaMax: 25,
    rating: 4.6,
    ratingCount: "500+",
    image: IMG.minuteBurger,
    featuredRank: 3,
    menu: [
      { id: "mb-bacon-cheese", name: "Bacon Cheese Burger", description: "Beef patty, bacon, cheese and Minute sauce", price: 99, category: "Burgers", image: IMG.minuteBurger, popular: true },
      { id: "mb-black-pepper", name: "Black Pepper Burger", description: "Beef patty with black pepper sauce", price: 109, category: "Burgers" },
      { id: "mb-chicken-time", name: "Chicken Time Sandwich", description: "Crispy chicken fillet, lettuce, mayo", price: 119, category: "Chicken" },
      { id: "mb-combo", name: "Burger & Fries Combo", description: "Bacon Cheese Burger, regular fries and drink", price: 149, category: "Combos", popular: true },
      { id: "mb-double", name: "Double Patty Bacon Burger", description: "Two beef patties, bacon and cheese", price: 179, category: "Burgers" },
      { id: "mb-fries", name: "Regular Fries", description: "Salted fries", price: 49, category: "Sides", isMeal: false },
      { id: "mb-barkada", name: "Barkada Bundle", description: "4 burgers, 2 large fries and 4 drinks", price: 389, category: "Combos" },
    ],
  },
  {
    id: "chowking-grand-terminal",
    name: "Chowking - Grand Terminal Lucena",
    brand: "Chowking",
    cuisines: ["Chinese", "Rice meals"],
    deliveryFee: 19,
    etaMin: 20,
    etaMax: 30,
    rating: 4.5,
    ratingCount: "1000+",
    image: IMG.chowking,
    featuredRank: null,
    menu: [
      { id: "ck-siopao", name: "Siopao Asado", description: "Fluffy steamed bun with sweet pork asado filling", price: 69, category: "Dim sum", isMeal: false, popular: true },
      { id: "ck-halo-halo", name: "Halo-Halo", description: "Shaved ice with leche flan, ube, sweet beans and milk", price: 89, category: "Desserts", isMeal: false, popular: true },
      { id: "ck-pancit-canton", name: "Pancit Canton Solo", description: "Stir-fried egg noodles with pork, shrimp and vegetables", price: 109, category: "Noodles", popular: true },
      { id: "ck-chao-fan-siomai", name: "Chao Fan & 2-pc Siomai", description: "Classic pork chao fan with two pieces of pork siomai", price: 119, category: "Rice meals", image: IMG.chowking },
      { id: "ck-wonton-mami", name: "Wonton Mami", description: "Egg noodle soup with pork wontons", price: 129, category: "Noodles" },
      { id: "ck-chicken-chao-fan", name: "Fried Chicken w/ Chao Fan", description: "1-pc Chinese-style fried chicken with pork chao fan", price: 159, category: "Chicken", image: IMG.chicken, popular: true },
      { id: "ck-lauriat", name: "Sweet & Sour Pork Lauriat", description: "Sweet & sour pork, chao fan, siomai and buchi", price: 199, category: "Rice meals" },
      { id: "ck-chicken-lauriat", name: "Chinese-Style Fried Chicken Lauriat", description: "2-pc chicken, chao fan, siomai and buchi", price: 239, category: "Chicken" },
    ],
  },
  {
    id: "isaiahs-food-hub-madrid",
    name: "Isaiah's Food Hub - Madrid Street Lucena",
    brand: "Isaiah's Food Hub",
    cuisines: ["Silog"],
    deliveryFee: 19,
    etaMin: 20,
    etaMax: 35,
    rating: 4.4,
    ratingCount: "97",
    image: IMG.silog,
    featuredRank: null,
    menu: [
      { id: "ifh-longsilog", name: "Longsilog", description: "Longganisa, garlic rice and fried egg", price: 110, category: "Silog", image: IMG.silog, popular: true },
      { id: "ifh-hotsilog", name: "Hotsilog", description: "Hotdog, garlic rice and fried egg", price: 110, category: "Silog" },
      { id: "ifh-tocilog", name: "Tocilog", description: "Sweet pork tocino, garlic rice and fried egg", price: 115, category: "Silog" },
      { id: "ifh-tapsilog", name: "Tapsilog", description: "Beef tapa, garlic rice and fried egg", price: 125, category: "Silog", popular: true },
      { id: "ifh-bangsilog", name: "Bangsilog", description: "Fried bangus, garlic rice and fried egg", price: 135, category: "Silog" },
      { id: "ifh-iced-tea", name: "House Iced Tea", description: "16 oz", price: 35, category: "Drinks", isMeal: false },
    ],
  },
  {
    id: "mcdonalds-maharlika",
    name: "McDonald's - Maharlika Highway Pagbilao",
    brand: "McDonald's",
    cuisines: ["Fast Food"],
    deliveryFee: 39,
    etaMin: 25,
    etaMax: 40,
    rating: 4.7,
    ratingCount: "5000+",
    image: IMG.mcdonalds,
    featuredRank: null,
    menu: [
      { id: "mcd-chicken-rice", name: "1-pc Chicken McDo w/ Rice", description: "Crispy fried chicken with rice", price: 119, category: "Chicken", image: IMG.chicken, popular: true },
      { id: "mcd-spaghetti-meal", name: "McSpaghetti Meal", description: "McSpaghetti with a drink", price: 129, category: "Pasta" },
      { id: "mcd-burger-meal", name: "Burger McDo Meal", description: "Burger McDo, fries and drink", price: 139, category: "Burgers" },
      { id: "mcd-2pc-chicken", name: "2-pc Chicken McDo w/ Rice", description: "Two pieces of chicken with rice", price: 199, category: "Chicken", popular: true },
      { id: "mcd-big-mac-meal", name: "Big Mac Meal", description: "Big Mac, medium fries and drink", price: 249, category: "Burgers" },
      { id: "mcd-fries", name: "Medium Fries", description: "World Famous Fries", price: 69, category: "Sides", isMeal: false },
    ],
  },
  {
    id: "uncle-johns-q-ave",
    name: "Uncle John's - Lucena Q Ave 3",
    brand: "Uncle John's",
    cuisines: ["Fried Chicken"],
    deliveryFee: 29,
    etaMin: 20,
    etaMax: 35,
    rating: 4.7,
    ratingCount: "100+",
    image: IMG.uncleJohns,
    featuredRank: 1,
    menu: [
      { id: "uj-1pc-rice", name: "1-pc Fried Chicken w/ Rice", description: "Big Hot fried chicken with rice", price: 119, category: "Chicken", image: IMG.uncleJohns, popular: true },
      { id: "uj-spicy-rice", name: "Spicy Chicken Rice", description: "Spicy fried chicken with rice", price: 129, category: "Chicken" },
      { id: "uj-2pc-rice", name: "2-pc Fried Chicken w/ Rice", description: "Two pieces with rice", price: 179, category: "Chicken", popular: true },
      { id: "uj-bucket", name: "6-pc Chicken Bucket", description: "Six pieces, good for sharing", price: 399, category: "Buckets" },
      { id: "uj-coleslaw", name: "Coleslaw", description: "Regular cup", price: 39, category: "Sides", isMeal: false },
    ],
  },
  {
    id: "jollibee-lucena-gct",
    name: "Jollibee - Lucena GCT",
    brand: "Jollibee",
    cuisines: ["Fast Food"],
    deliveryFee: 39,
    etaMin: 15,
    etaMax: 30,
    rating: 4.8,
    ratingCount: "4000+",
    image: IMG.jollibee,
    featuredRank: 2,
    menu: [
      { id: "jb-spaghetti-burger", name: "Jolly Spaghetti & Burger", description: "Jolly Spaghetti with Yumburger", price: 125, category: "Combos", image: IMG.jollibee, popular: true },
      { id: "jb-chickenjoy-rice", name: "1-pc Chickenjoy w/ Rice", description: "Crispylicious Chickenjoy with rice", price: 135, category: "Chicken", popular: true },
      { id: "jb-burger-steak", name: "2-pc Burger Steak", description: "Burger steak with mushroom gravy and rice", price: 139, category: "Rice meals" },
      { id: "jb-2pc-chickenjoy", name: "2-pc Chickenjoy w/ Rice", description: "Two pieces with rice", price: 229, category: "Chicken" },
      { id: "jb-peach-mango-pie", name: "Peach Mango Pie", description: "Crispy pie with peach mango filling", price: 45, category: "Desserts", isMeal: false },
    ],
  },
  {
    id: "kentouka-gulang-gulang",
    name: "Kentouka express - Puregold Gulang Gulang",
    brand: "Kentouka express",
    cuisines: ["Japanese"],
    deliveryFee: 25,
    etaMin: 30,
    etaMax: 45,
    rating: 4.6,
    ratingCount: "500+",
    image: IMG.maki,
    featuredRank: null,
    menu: [
      { id: "ke-california-maki", name: "California Maki (8 pcs)", description: "Crabstick, mango and cucumber", price: 159, category: "Maki", image: IMG.maki, popular: true },
      { id: "ke-katsudon", name: "Katsudon", description: "Pork katsu and egg over rice", price: 189, category: "Rice bowls" },
      { id: "ke-shoyu-ramen", name: "Shoyu Ramen", description: "Soy broth, chashu and egg", price: 219, category: "Ramen" },
      { id: "ke-gyoza", name: "Gyoza (5 pcs)", description: "Pan-fried pork dumplings", price: 99, category: "Sides", isMeal: false },
    ],
  },
  {
    id: "burger-king-sm-lucena",
    name: "Burger King - SM Lucena",
    brand: "Burger King",
    cuisines: ["Burgers"],
    deliveryFee: 29,
    etaMin: 25,
    etaMax: 35,
    rating: 4.5,
    ratingCount: "5000+",
    image: IMG.whopper,
    featuredRank: null,
    menu: [
      { id: "bk-whopper-jr-meal", name: "Whopper Jr. Meal", description: "Whopper Jr., fries and drink", price: 169, category: "Meals", image: IMG.whopper, popular: true },
      { id: "bk-chicken-royale", name: "Chicken Royale Meal", description: "Chicken Royale, fries and drink", price: 199, category: "Meals" },
      { id: "bk-whopper-meal", name: "Whopper Meal", description: "Whopper, fries and drink", price: 239, category: "Meals", popular: true },
      { id: "bk-sundae", name: "Chocolate Sundae", description: "Soft serve with chocolate", price: 49, category: "Desserts", isMeal: false },
    ],
  },
];

/** Fills in item defaults and the restaurant id. */
export function sampleMenu(r: SampleRestaurant): MenuItem[] {
  return r.menu.map((m) => ({
    ...m,
    restaurantId: r.id,
    image: m.image ?? null,
    isMeal: m.isMeal ?? true,
    popular: m.popular ?? false,
  }));
}
