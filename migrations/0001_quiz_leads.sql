CREATE TABLE IF NOT EXISTS quiz_leads (
  id TEXT PRIMARY KEY,
  created_at INTEGER NOT NULL,          -- ms since epoch
  result_id TEXT NOT NULL,              -- MAV, ALC, ART, CMD, REN, ARC
  route TEXT NOT NULL,                  -- recommended route
  answers TEXT NOT NULL,                -- validated answers as JSON
  email TEXT,                           -- optional
  marketing_consent INTEGER NOT NULL DEFAULT 0,
  ip_hash TEXT NOT NULL                 -- hashed, for rate limiting only
);
CREATE INDEX IF NOT EXISTS idx_quiz_leads_ip_time ON quiz_leads (ip_hash, created_at);
CREATE INDEX IF NOT EXISTS idx_quiz_leads_email ON quiz_leads (email);
