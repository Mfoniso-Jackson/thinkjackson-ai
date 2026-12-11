"""Core schema (PRD section 13.3) plus Sprint 0/1 operational tables.

Deviations from the PRD draft SQL, all deliberate:
  * users.auth_subject links platform users to the auth provider's user id.
  * generations carry request parameters (style, aspect ratio, variation count)
    so a failed generation can be retried exactly.
  * designs.generation_id / deleted_at support provenance and soft deletion.
  * orders split payment_status and fulfilment_status from the commercial
    status (PRD section 14: never one generic status).
  * earnings_ledger is append-only, enforced by trigger (PRD section 13.4).
  * jobs: Postgres-backed queue (SELECT ... FOR UPDATE SKIP LOCKED) with a
    dead-letter state, so the MVP needs no separate Redis service.
  * ai_usage and audit_logs are created now rather than before release.

Revision ID: 0001
"""

from alembic import op

revision = "0001"
down_revision = None
branch_labels = None
depends_on = None

SCHEMA = r"""
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    auth_subject TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    display_name TEXT,
    role TEXT NOT NULL DEFAULT 'customer'
        CHECK (role IN ('customer', 'creator', 'admin')),
    status TEXT NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'suspended')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE creator_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID UNIQUE NOT NULL REFERENCES users(id),
    display_name TEXT NOT NULL,
    bio TEXT,
    avatar_url TEXT,
    status TEXT NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'suspended')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE storefronts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    creator_id UUID UNIQUE NOT NULL REFERENCES creator_profiles(id),
    slug TEXT UNIQUE NOT NULL CHECK (slug ~ '^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])$'),
    title TEXT NOT NULL,
    description TEXT,
    status TEXT NOT NULL DEFAULT 'draft'
        CHECK (status IN ('draft', 'published', 'suspended')),
    theme JSONB NOT NULL DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE assets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id UUID NOT NULL REFERENCES users(id),
    storage_key TEXT UNIQUE NOT NULL,
    file_type TEXT NOT NULL,
    mime_type TEXT NOT NULL,
    width INTEGER,
    height INTEGER,
    size_bytes BIGINT,
    sha256 TEXT,
    metadata JSONB NOT NULL DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX assets_owner_idx ON assets(owner_id);

CREATE TABLE generations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),
    provider TEXT NOT NULL,
    model TEXT,
    prompt TEXT NOT NULL,
    style TEXT,
    aspect_ratio TEXT NOT NULL DEFAULT '1:1',
    variation_count INTEGER NOT NULL DEFAULT 1 CHECK (variation_count BETWEEN 1 AND 8),
    status TEXT NOT NULL DEFAULT 'queued'
        CHECK (status IN ('queued', 'processing', 'completed', 'failed', 'cancelled')),
    attempts INTEGER NOT NULL DEFAULT 0,
    usage_cost_minor BIGINT NOT NULL DEFAULT 0,
    error_message TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    completed_at TIMESTAMPTZ
);
CREATE INDEX generations_user_created_idx ON generations(user_id, created_at DESC);

CREATE TABLE designs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id UUID NOT NULL REFERENCES users(id),
    generation_id UUID REFERENCES generations(id),
    source TEXT NOT NULL CHECK (source IN ('generated', 'uploaded')),
    title TEXT,
    prompt TEXT,
    status TEXT NOT NULL DEFAULT 'draft'
        CHECK (status IN ('draft', 'saved', 'rejected', 'deleted')),
    original_asset_id UUID REFERENCES assets(id),
    moderation JSONB NOT NULL DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);
CREATE INDEX designs_owner_idx ON designs(owner_id, created_at DESC) WHERE deleted_at IS NULL;

CREATE TABLE design_versions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    design_id UUID NOT NULL REFERENCES designs(id),
    asset_id UUID NOT NULL REFERENCES assets(id),
    version_number INTEGER NOT NULL,
    editor_state JSONB NOT NULL DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(design_id, version_number)
);

CREATE TABLE catalog_products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    supplier TEXT NOT NULL,
    supplier_blueprint_id TEXT NOT NULL,
    title TEXT NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('tshirt', 'hoodie', 'mug', 'tote')),
    status TEXT NOT NULL DEFAULT 'active',
    metadata JSONB NOT NULL DEFAULT '{}',
    UNIQUE(supplier, supplier_blueprint_id)
);

CREATE TABLE print_providers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    supplier TEXT NOT NULL,
    supplier_provider_id TEXT NOT NULL,
    name TEXT NOT NULL,
    country_code TEXT,
    metadata JSONB NOT NULL DEFAULT '{}',
    UNIQUE(supplier, supplier_provider_id)
);

CREATE TABLE catalog_variants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    catalog_product_id UUID NOT NULL REFERENCES catalog_products(id),
    provider_id UUID NOT NULL REFERENCES print_providers(id),
    supplier_variant_id TEXT NOT NULL,
    options JSONB NOT NULL DEFAULT '{}',
    supplier_cost_minor BIGINT NOT NULL CHECK (supplier_cost_minor >= 0),
    currency CHAR(3) NOT NULL DEFAULT 'GBP',
    is_available BOOLEAN NOT NULL DEFAULT TRUE,
    UNIQUE(provider_id, supplier_variant_id)
);

CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    creator_id UUID NOT NULL REFERENCES creator_profiles(id),
    storefront_id UUID NOT NULL REFERENCES storefronts(id),
    design_id UUID NOT NULL REFERENCES designs(id),
    design_version_id UUID REFERENCES design_versions(id),
    catalog_product_id UUID NOT NULL REFERENCES catalog_products(id),
    print_provider_id UUID REFERENCES print_providers(id),
    title TEXT NOT NULL,
    description TEXT,
    status TEXT NOT NULL DEFAULT 'draft'
        CHECK (status IN ('draft', 'pending_review', 'published', 'archived', 'suspended')),
    print_placements JSONB NOT NULL DEFAULT '[]',
    currency CHAR(3) NOT NULL DEFAULT 'GBP',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE product_variants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES products(id),
    catalog_variant_id UUID NOT NULL REFERENCES catalog_variants(id),
    supplier_product_id TEXT,
    retail_price_minor BIGINT NOT NULL CHECK (retail_price_minor > 0),
    cost_snapshot JSONB NOT NULL,
    is_available BOOLEAN NOT NULL DEFAULT TRUE,
    UNIQUE(product_id, catalog_variant_id)
);

CREATE TABLE product_mockups (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES products(id),
    asset_id UUID NOT NULL REFERENCES assets(id),
    variant_id UUID REFERENCES product_variants(id),
    placement TEXT,
    is_primary BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE collections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    storefront_id UUID NOT NULL REFERENCES storefronts(id),
    title TEXT NOT NULL,
    description TEXT,
    sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE collection_products (
    collection_id UUID NOT NULL REFERENCES collections(id),
    product_id UUID NOT NULL REFERENCES products(id),
    sort_order INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY(collection_id, product_id)
);

CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID REFERENCES users(id),
    order_number TEXT UNIQUE NOT NULL,
    idempotency_key TEXT UNIQUE NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending_payment'
        CHECK (status IN ('pending_payment', 'payment_confirmed', 'fulfilment_queued',
                          'submitted_to_printify', 'in_production', 'shipped', 'delivered',
                          'payment_failed', 'fulfilment_failed', 'cancelled',
                          'refunded', 'partially_refunded')),
    payment_status TEXT NOT NULL DEFAULT 'pending'
        CHECK (payment_status IN ('pending', 'succeeded', 'failed', 'expired',
                                  'refunded', 'partially_refunded')),
    fulfilment_status TEXT NOT NULL DEFAULT 'not_started'
        CHECK (fulfilment_status IN ('not_started', 'queued', 'submitted', 'in_production',
                                     'shipped', 'delivered', 'failed', 'cancelled')),
    currency CHAR(3) NOT NULL DEFAULT 'GBP',
    subtotal_minor BIGINT NOT NULL,
    shipping_minor BIGINT NOT NULL,
    tax_minor BIGINT NOT NULL DEFAULT 0,
    total_minor BIGINT NOT NULL,
    shipping_address JSONB NOT NULL,
    commercial_rule_version TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK (total_minor = subtotal_minor + shipping_minor + tax_minor)
);

CREATE TABLE order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES orders(id),
    product_id UUID NOT NULL REFERENCES products(id),
    creator_id UUID REFERENCES creator_profiles(id),
    variant_snapshot JSONB NOT NULL,
    product_snapshot JSONB NOT NULL,
    quantity INTEGER NOT NULL CHECK(quantity > 0),
    unit_price_minor BIGINT NOT NULL,
    supplier_cost_minor BIGINT NOT NULL,
    creator_earning_minor BIGINT NOT NULL DEFAULT 0
);

CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES orders(id),
    provider TEXT NOT NULL,
    provider_payment_id TEXT,
    provider_session_id TEXT,
    status TEXT NOT NULL,
    amount_minor BIGINT NOT NULL,
    currency CHAR(3) NOT NULL DEFAULT 'GBP',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(provider, provider_payment_id),
    UNIQUE(provider, provider_session_id)
);

CREATE TABLE fulfilment_orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES orders(id),
    supplier TEXT NOT NULL,
    external_reference TEXT UNIQUE NOT NULL,
    supplier_order_id TEXT,
    status TEXT NOT NULL DEFAULT 'pending',
    supplier_cost_minor BIGINT,
    supplier_shipping_minor BIGINT,
    tracking_number TEXT,
    tracking_url TEXT,
    submitted_at TIMESTAMPTZ,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(supplier, supplier_order_id)
);

CREATE TABLE fulfilment_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    fulfilment_order_id UUID NOT NULL REFERENCES fulfilment_orders(id),
    event_type TEXT NOT NULL,
    payload JSONB NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE earnings_ledger (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    creator_id UUID NOT NULL REFERENCES creator_profiles(id),
    order_item_id UUID REFERENCES order_items(id),
    entry_type TEXT NOT NULL
        CHECK (entry_type IN ('accrual', 'release', 'reversal', 'adjustment', 'payout')),
    bucket TEXT NOT NULL CHECK (bucket IN ('pending', 'available', 'paid', 'reversed')),
    amount_minor BIGINT NOT NULL,
    currency CHAR(3) NOT NULL DEFAULT 'GBP',
    commercial_rule_version TEXT,
    description TEXT,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX earnings_ledger_creator_idx ON earnings_ledger(creator_id, created_at);

CREATE FUNCTION forbid_mutation() RETURNS trigger AS $$
BEGIN
    RAISE EXCEPTION '% is append-only: create a compensating entry instead', TG_TABLE_NAME;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER earnings_ledger_append_only
    BEFORE UPDATE OR DELETE ON earnings_ledger
    FOR EACH ROW EXECUTE FUNCTION forbid_mutation();

CREATE TABLE webhook_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    provider TEXT NOT NULL,
    provider_event_id TEXT NOT NULL,
    event_type TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'received',
    payload JSONB NOT NULL,
    error_message TEXT,
    received_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    processed_at TIMESTAMPTZ,
    UNIQUE(provider, provider_event_id)
);

CREATE TABLE ai_usage (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),
    generation_id UUID REFERENCES generations(id),
    provider TEXT NOT NULL,
    model TEXT,
    operation TEXT NOT NULL,
    images INTEGER NOT NULL DEFAULT 0,
    cost_minor BIGINT NOT NULL DEFAULT 0,
    billable BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX ai_usage_user_created_idx ON ai_usage(user_id, created_at DESC);

CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_id UUID REFERENCES users(id),
    action TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id TEXT,
    details JSONB NOT NULL DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER audit_logs_append_only
    BEFORE UPDATE OR DELETE ON audit_logs
    FOR EACH ROW EXECUTE FUNCTION forbid_mutation();

CREATE TABLE jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    kind TEXT NOT NULL,
    payload JSONB NOT NULL DEFAULT '{}',
    dedupe_key TEXT UNIQUE,
    status TEXT NOT NULL DEFAULT 'queued'
        CHECK (status IN ('queued', 'running', 'succeeded', 'dead')),
    attempts INTEGER NOT NULL DEFAULT 0,
    max_attempts INTEGER NOT NULL DEFAULT 3,
    run_after TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    locked_at TIMESTAMPTZ,
    last_error TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    finished_at TIMESTAMPTZ
);
CREATE INDEX jobs_ready_idx ON jobs(run_after) WHERE status = 'queued';
"""

TABLES = [
    "jobs",
    "audit_logs",
    "ai_usage",
    "webhook_events",
    "earnings_ledger",
    "fulfilment_events",
    "fulfilment_orders",
    "payments",
    "order_items",
    "orders",
    "collection_products",
    "collections",
    "product_mockups",
    "product_variants",
    "products",
    "catalog_variants",
    "print_providers",
    "catalog_products",
    "design_versions",
    "designs",
    "generations",
    "assets",
    "storefronts",
    "creator_profiles",
    "users",
]


def upgrade() -> None:
    op.execute(SCHEMA)


def downgrade() -> None:
    for table in TABLES:
        op.execute(f"DROP TABLE IF EXISTS {table} CASCADE")
    op.execute("DROP FUNCTION IF EXISTS forbid_mutation()")
