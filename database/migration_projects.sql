-- Project Management (GitHub Projects v2 clone) schema
-- Idempotent migration script

CREATE TABLE IF NOT EXISTS pm_projects (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT DEFAULT '',
    readme TEXT DEFAULT '',
    status VARCHAR(20) DEFAULT 'open' CHECK (status IN ('open', 'closed')),
    visibility VARCHAR(20) DEFAULT 'private' CHECK (visibility IN ('private', 'public')),
    icon VARCHAR(50) DEFAULT 'table',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS pm_fields (
    id SERIAL PRIMARY KEY,
    project_id INTEGER NOT NULL REFERENCES pm_projects(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    field_type VARCHAR(30) NOT NULL CHECK (field_type IN ('single_select', 'text', 'number', 'date', 'iteration')),
    is_system BOOLEAN DEFAULT FALSE,
    options JSONB DEFAULT '[]'::jsonb,
    position INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS pm_views (
    id SERIAL PRIMARY KEY,
    project_id INTEGER NOT NULL REFERENCES pm_projects(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    layout VARCHAR(20) NOT NULL DEFAULT 'table' CHECK (layout IN ('table', 'board', 'roadmap')),
    filter_query TEXT DEFAULT '',
    group_by_field_id INTEGER REFERENCES pm_fields(id) ON DELETE SET NULL,
    sort_field VARCHAR(100),
    sort_direction VARCHAR(10) DEFAULT 'asc' CHECK (sort_direction IN ('asc', 'desc')),
    visible_fields JSONB DEFAULT '[]'::jsonb,
    roadmap_start_field_id INTEGER REFERENCES pm_fields(id) ON DELETE SET NULL,
    roadmap_end_field_id INTEGER REFERENCES pm_fields(id) ON DELETE SET NULL,
    roadmap_zoom VARCHAR(20) DEFAULT 'month' CHECK (roadmap_zoom IN ('month', 'quarter', 'year')),
    position INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS pm_items (
    id SERIAL PRIMARY KEY,
    project_id INTEGER NOT NULL REFERENCES pm_projects(id) ON DELETE CASCADE,
    item_number INTEGER NOT NULL,
    title VARCHAR(500) NOT NULL,
    body TEXT DEFAULT '',
    item_type VARCHAR(20) DEFAULT 'draft' CHECK (item_type IN ('draft', 'issue', 'pr')),
    state VARCHAR(20) DEFAULT 'open' CHECK (state IN ('open', 'closed')),
    assignees JSONB DEFAULT '[]'::jsonb,
    labels JSONB DEFAULT '[]'::jsonb,
    field_values JSONB DEFAULT '{}'::jsonb,
    position DOUBLE PRECISION DEFAULT 0,
    archived BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS pm_comments (
    id SERIAL PRIMARY KEY,
    item_id INTEGER NOT NULL REFERENCES pm_items(id) ON DELETE CASCADE,
    author VARCHAR(100) DEFAULT 'Admin',
    body TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_pm_fields_project ON pm_fields(project_id, position);
CREATE INDEX IF NOT EXISTS idx_pm_views_project ON pm_views(project_id, position);
CREATE INDEX IF NOT EXISTS idx_pm_items_project ON pm_items(project_id, position);
CREATE INDEX IF NOT EXISTS idx_pm_items_archived ON pm_items(project_id, archived);
CREATE INDEX IF NOT EXISTS idx_pm_comments_item ON pm_comments(item_id, created_at);
