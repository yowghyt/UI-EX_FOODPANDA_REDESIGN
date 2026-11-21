-- Money is stored as whole pesos (integer).
-- npm run db:setup drops and recreates these tables with the sample data.

create table if not exists restaurants (
  id            text primary key,
  name          text    not null,
  brand         text    not null,
  cuisines      text[]  not null,
  delivery_fee  integer not null check (delivery_fee >= 0),
  eta_min       integer not null check (eta_min > 0),
  eta_max       integer not null check (eta_max >= eta_min),
  rating        real    not null,
  rating_count  text    not null,
  image         text    not null,
  featured_rank integer
);

create table if not exists menu_items (
  id            text primary key,
  restaurant_id text    not null references restaurants (id) on delete cascade,
  name          text    not null,
  description   text    not null default '',
  price         integer not null check (price > 0),
  category      text    not null,
  image         text,
  -- Full meals count in Budget Finder; sides, drinks and desserts only show on the menu.
  is_meal       boolean not null default true,
  popular       boolean not null default false
);

-- Budget Finder filters meals by price.
create index if not exists menu_items_meal_price_idx on menu_items (price) where is_meal;
create index if not exists menu_items_restaurant_price_idx on menu_items (restaurant_id, price);
