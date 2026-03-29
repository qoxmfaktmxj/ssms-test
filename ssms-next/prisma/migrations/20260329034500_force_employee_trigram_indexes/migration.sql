CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE INDEX IF NOT EXISTS idx_employees_name_trgm
ON "employees"
USING gin ("name" gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_employees_email_trgm
ON "employees"
USING gin ("email" gin_trgm_ops);
