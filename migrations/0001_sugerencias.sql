-- Sugerencias de herramientas enviadas desde /sugerir y /en/suggest
CREATE TABLE IF NOT EXISTS suggestions (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT    NOT NULL DEFAULT (datetime('now')),
  lang       TEXT    NOT NULL CHECK (lang IN ('es', 'en')),
  text       TEXT    NOT NULL CHECK (length(text) BETWEEN 3 AND 500),
  email      TEXT,             -- opcional, solo si la persona quiere respuesta
  status     TEXT    NOT NULL DEFAULT 'nueva'  -- nueva / vista / hecha / descartada
);

-- Límite de envíos: clave = hash(IP + día + secreto), nunca la IP en claro.
-- Las filas de días anteriores se borran solas en cada envío.
CREATE TABLE IF NOT EXISTS rate_limit (
  key    TEXT    NOT NULL,
  hour   TEXT    NOT NULL,   -- 'YYYY-MM-DDTHH'
  count  INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (key, hour)
);
