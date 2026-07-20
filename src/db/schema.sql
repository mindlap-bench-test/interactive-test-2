CREATE TABLE IF NOT EXISTS features (
  feature_id TEXT PRIMARY KEY,
  display_name TEXT NOT NULL,
  price TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS subscriptions (
  subscription_id TEXT PRIMARY KEY,
  feature_id TEXT NOT NULL REFERENCES features(feature_id),
  org_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status = 'active'),
  activated_at TEXT NOT NULL
);
