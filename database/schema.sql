-- Compra Clara - modelo relacional sugerido para backend em produção.

create table users (
  id uuid primary key,
  name text not null,
  email text unique not null,
  plan text not null default 'free',
  provider text not null default 'email',
  monthly_budget numeric(12, 2) default 0,
  notifications_enabled boolean default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table categories (
  id text primary key,
  name text not null,
  color text not null,
  sort_order integer not null default 0
);

create table shopping_lists (
  id uuid primary key,
  owner_id uuid not null references users(id) on delete cascade,
  title text not null,
  share_token text unique not null,
  recurring text not null default 'none',
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table list_members (
  list_id uuid not null references shopping_lists(id) on delete cascade,
  user_id uuid references users(id) on delete set null,
  invited_email text,
  role text not null default 'editor',
  accepted_at timestamptz,
  created_at timestamptz not null default now(),
  primary key (list_id, invited_email)
);

create table products (
  id uuid primary key,
  user_id uuid references users(id) on delete cascade,
  name text not null,
  default_unit text not null default 'un',
  category_id text references categories(id),
  barcode text,
  created_at timestamptz not null default now()
);

create table list_items (
  id uuid primary key,
  list_id uuid not null references shopping_lists(id) on delete cascade,
  product_id uuid references products(id) on delete set null,
  name text not null,
  quantity numeric(12, 3) not null default 1,
  unit text not null default 'un',
  estimated_price numeric(12, 2) not null default 0,
  category_id text references categories(id),
  bought boolean not null default false,
  added_by uuid references users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table purchases (
  id uuid primary key,
  user_id uuid not null references users(id) on delete cascade,
  list_id uuid references shopping_lists(id) on delete set null,
  title text not null,
  total numeric(12, 2) not null default 0,
  purchased_at timestamptz not null default now()
);

create table purchase_items (
  id uuid primary key,
  purchase_id uuid not null references purchases(id) on delete cascade,
  product_name text not null,
  quantity numeric(12, 3) not null,
  unit text not null,
  paid_price numeric(12, 2) not null,
  category_id text references categories(id)
);

create table price_history (
  id uuid primary key,
  user_id uuid not null references users(id) on delete cascade,
  product_name text not null,
  unit text not null,
  price numeric(12, 2) not null,
  captured_at timestamptz not null default now()
);

create table supermarket_sources (
  id text primary key,
  name text not null,
  store_url text not null,
  offers_url text,
  city text,
  state text,
  last_synced_at timestamptz,
  created_at timestamptz not null default now()
);

create table product_price_snapshots (
  id uuid primary key,
  source_id text not null references supermarket_sources(id) on delete cascade,
  product_name text not null,
  normalized_name text not null,
  search_keyword text,
  category_id text references categories(id),
  unit text not null,
  unit_price numeric(12, 2) not null,
  compatibility_score numeric(4, 3) not null default 0.75,
  confidence numeric(4, 3) not null default 0.75,
  source_url text,
  valid_from timestamptz,
  valid_until timestamptz,
  captured_at timestamptz not null default now()
);

create table push_subscriptions (
  id uuid primary key,
  user_id uuid not null references users(id) on delete cascade,
  endpoint text not null,
  auth_secret text not null,
  p256dh_key text not null,
  created_at timestamptz not null default now()
);

create index idx_list_items_list_id on list_items(list_id);
create index idx_purchases_user_date on purchases(user_id, purchased_at desc);
create index idx_price_history_user_product on price_history(user_id, product_name, captured_at desc);
create index idx_price_snapshots_source_product on product_price_snapshots(source_id, normalized_name, captured_at desc);
