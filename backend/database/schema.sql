-- Локална схема. Приложението я пуска само върху празен SQLite файл.

CREATE TABLE routes (
    id INTEGER PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    km REAL NOT NULL CHECK (km > 0),
    has_medal INTEGER NOT NULL CHECK (has_medal IN (0, 1)),
    region TEXT NOT NULL
);

CREATE TABLE participants (
    id INTEGER PRIMARY KEY,
    code TEXT NOT NULL UNIQUE,
    route_id INTEGER NOT NULL REFERENCES routes(id),
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    courier TEXT,
    total_km REAL NOT NULL DEFAULT 0 CHECK (total_km >= 0),
    created_at TEXT NOT NULL
);

CREATE TABLE activities (
    id INTEGER PRIMARY KEY,
    participant_id INTEGER NOT NULL REFERENCES participants(id),
    sport TEXT NOT NULL,
    km REAL NOT NULL CHECK (km > 0),
    screenshot_path TEXT,
    track_path TEXT,
    source TEXT NOT NULL CHECK (source IN ('manual', 'strava')),
    external_id TEXT,
    created_at TEXT NOT NULL
);

CREATE INDEX idx_participants_route ON participants(route_id);
CREATE INDEX idx_activities_participant ON activities(participant_id);

CREATE UNIQUE INDEX idx_activities_external
    ON activities (participant_id, external_id)
    WHERE external_id IS NOT NULL;

INSERT INTO routes (slug, title, km, has_medal, region) VALUES
    ('haydushki-50', 'По хайдушките пътеки', 50, 1, 'Сливенски Балкан'),
    ('haydushki-30', 'По хайдушките пътеки', 30, 1, 'Сливенски Балкан'),
    ('sofia-12', 'Южният парк', 12, 0, 'София'),
    ('plovdiv-12', 'Тепета и Марица', 12, 0, 'Пловдив'),
    ('varna-10', 'Морската градина', 10, 0, 'Варна'),
    ('burgas-15', 'Край езерото', 15, 0, 'Бургас'),
    ('elenovo-4', 'Еленово трейл', 4.1, 0, 'Светиилийски възвишения'),
    ('elenovo-10', 'Еленово трейл', 9.8, 0, 'Светиилийски възвишения'),
    ('elenovo-21', 'Еленово трейл', 20.7, 0, 'Светиилийски възвишения');
