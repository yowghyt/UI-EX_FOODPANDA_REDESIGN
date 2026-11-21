# foodpanda Budget Finder — UI/UX Concept

A high-fidelity redesign concept for the foodpanda app that adds **Budget Finder**: type how much you want to spend and instantly see the meals and restaurants you can afford, delivery fee included. The budget then follows you through the menu, cart, vouchers, checkout and delivery tracking.

> Student UI/UX project. Not affiliated with or endorsed by foodpanda or Delivery Hero.

**🎨 [Figma design file](https://www.figma.com/design/auQIIEbECEIbcCS6qoGn8r/FOODPANDA-HIGHFIDELITY?node-id=1-4)** · **▶️ [Interactive prototype](https://www.figma.com/proto/auQIIEbECEIbcCS6qoGn8r/FOODPANDA-HIGHFIDELITY?node-id=2037-2&starting-point-node-id=2037-2)**

---

## The problem

People ordering on a budget, like students or workers buying lunch, usually browse menus and fill a cart first, then find out at checkout that the delivery fee pushes them over what they wanted to spend. Most food apps only offer rough price levels (₱, ₱₱, ₱₱₱), not a filter for an actual amount.

## The solution: Budget Finder

- **Type a budget, get results right away.** The results update as you type, and quick-pick amounts (₱100–₱500) let you skip typing.
- **Delivery fee included.** A toggle makes the budget cover food + delivery, so the number you set is the number you pay.
- **Every meal shows what's left.** Meals show tags like "₱151 left", and restaurants show "Meals from ₱99" and "18 meals under ₱250".
- **The budget follows the whole order.** The menu, cart and checkout all show a budget meter that updates as items are added.
- **Vouchers stretch the budget.** Applying a voucher lowers the total and gives back budget, for example "₱172 left".

## User flow

```mermaid
flowchart LR
    A["Home"] -->|"₱ Budget"| B["Budget finder"]
    B -->|"See all"| C["Meals within budget"]
    B -->|"See all"| D["Restaurants within budget"]
    B --> E["Restaurant menu (budget mode)"]
    C --> E
    D --> E
    E -->|"View cart"| F["Cart"]
    F -->|"Review payment"| G["Checkout"]
    G -->|"Apply a voucher"| H["Vouchers"]
    H -->|"Apply PASKONA"| I["Checkout (voucher applied)"]
    G -->|"Place order"| J["Delivery status"]
    I -->|"Place order"| K["Delivery status (voucher applied)"]
```

## Screens

| # | Screen | What it does |
|---|--------|--------------|
| 1 | **Home** | foodpanda-style home with service tiles (Food delivery, pandamart, Pick-up, Shops) and a **₱ Budget** button next to search |
| 2 | **Budget finder** | Budget input, quick picks, delivery-fee toggle, and live results: "24 matches under ₱250" |
| 3 | **Meals within budget** | Every meal that fits, cheapest first, each with how much budget is left |
| 4 | **Restaurants within budget** | Restaurants with "From ₱99" and "18 meals under ₱250" tags |
| 5 | **Restaurant menu (budget mode)** | "Within budget" tab, items that fit first, over-budget items dimmed with "₱37 over", sticky budget meter |
| 6 | **Cart** | Budget meter, quantity stepper with budget hint, suggestions that still fit, Pick-up saving, voucher preview |
| 7 | **Checkout** | Address, delivery options, budget check, add-ons that still fit, voucher, payment, tip, summary |
| 8 | **Vouchers** | Code entry, available vouchers, and vouchers not available yet, with the reason (minimum order, new users, pick-up only) |
| 9 | **Checkout (voucher applied)** | −₱50 discount reflected in the total and the budget meter |
| 10 | **Delivery status** | Live map, ETA, progress timeline, rider card, and a "You stayed within budget" recap |

## Key design decisions

- **Delivery fee counts toward the budget by default.** People care about what they actually pay, not just the menu price.
- **Show what fits first, but don't hide the rest.** In budget mode, the menu opens filtered to items that fit. Over-budget items stay visible but dimmed, so the restaurant never looks like it's missing food.
- **The budget tracks the whole order, not single items.** Two ₱150 meals are each under ₱250 but go over together, so the meter follows the cart total.
- **Every number answers "what's left?"** Tags like "₱53 left" and "₱37 over" do the math for the user.
- **Vouchers are applied in one place.** The cart previews the saving, and checkout applies it. Vouchers with a minimum order explain what's needed: "Add ₱90 more · still fits your budget".
- **Pick-up is framed as a budget saving.** The Pick-up option says "Saves ₱19 of your budget".

## Design system

**Colors**

| Role | Hex |
|------|-----|
| Primary (foodpanda pink) | `#E21B70` |
| Budget surfaces | `#FDF0F5` |
| Text | `#333333` |
| Secondary text | `#707070` |
| Placeholder / disabled | `#B1B1B1` |
| Borders | `#EBEBEB` |
| Page background | `#F7F7F7` |

**Typography**

- **Inter** for headings, prices, buttons and any text with the ₱ sign
- **Open Sans** for supporting and meta text

**Reusable patterns:** pill chips, "₱ left" / "₱ over" tags, budget meter, ticket-style voucher cards, 12px-radius cards, and a sticky bottom bar.

## How to view the prototype

1. Open the **[interactive prototype](https://www.figma.com/proto/auQIIEbECEIbcCS6qoGn8r/FOODPANDA-HIGHFIDELITY?node-id=2037-2&starting-point-node-id=2037-2)**, or open the Figma file, switch to **Prototype** mode and play **"Budget finder flow"**.
2. Suggested path: **₱ Budget** → **See all** or **Chowking** → **View cart** → **Review payment and address** → **Apply a voucher** → **Apply PASKONA** → **Place order**.

## Built with

- **Figma**: auto layout, prototyping and interactive flows
- **Web app ([`web/`](web/))**: Next.js + TypeScript + Tailwind, Postgres, deployed as a Docker container on Google Cloud Run. See [web/README.md](web/README.md) to run it.

## Disclaimer

foodpanda, its logo and the restaurant names, brands and photos used in this concept belong to their respective owners and are used for educational purposes only. All prices, ratings, delivery times, riders, order numbers and vouchers are sample data.

## Author

**yowghyt**: UI/UX design
