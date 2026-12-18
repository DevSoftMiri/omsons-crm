-- Backfill historical activity events for every existing company (not just the demo "test" company).
-- Each company only ever gets events for its own records (joined strictly on companyId), so there is
-- no cross-company leakage. This inserts activity events only; it does not modify any source records.
-- Safe to re-run: every insert is keyed by a unique dedupeKey with ON CONFLICT DO NOTHING.

-- Company created
INSERT INTO "CompanyActivityEvent" (
  "id", "companyId", "actorId", "actorType", "actorLabelSnapshot",
  "eventType", "action", "sourceType", "sourceId", "sourceLabelSnapshot",
  "afterValues", "source", "dedupeKey", "occurredAt", "createdAt"
)
SELECT
  md5('backfill:all:company:' || c.id),
  c.id,
  c."createdById",
  CASE WHEN c."createdById" IS NULL THEN 'SYSTEM' ELSE 'USER' END,
  COALESCE(u.name, 'System'),
  'COMPANY', 'created', 'COMPANY', c.id, c.name,
  jsonb_build_object('name', c.name, 'accountNumber', c."accountNumber", 'lifecycleStage', c."lifecycleStage", 'industry', c.industry),
  'SYSTEM', 'backfill:all:company:' || c.id, c."createdAt", c."createdAt"
FROM "Company" c
LEFT JOIN "User" u ON u.id = c."createdById"
ON CONFLICT ("companyId", "dedupeKey") DO NOTHING;

-- Deals created
INSERT INTO "CompanyActivityEvent" (
  "id", "companyId", "actorId", "actorType", "actorLabelSnapshot",
  "eventType", "action", "sourceType", "sourceId", "sourceLabelSnapshot",
  "afterValues", "source", "dedupeKey", "occurredAt", "createdAt"
)
SELECT
  md5('backfill:all:deal:' || d.id), d."companyId", d."ownerId",
  CASE WHEN d."ownerId" IS NULL THEN 'SYSTEM' ELSE 'USER' END,
  COALESCE(u.name, 'System'), 'DEAL', 'created', 'DEAL', d.id, d.name,
  jsonb_build_object('name', d.name, 'pipeline', d.pipeline, 'stage', d.stage, 'amount', d.amount, 'closeDate', d."closeDate"),
  'SYSTEM', 'backfill:all:deal:' || d.id, d."createdAt", d."createdAt"
FROM "Deal" d
JOIN "Company" c ON c.id = d."companyId"
LEFT JOIN "User" u ON u.id = d."ownerId"
WHERE d."companyId" IS NOT NULL
ON CONFLICT ("companyId", "dedupeKey") DO NOTHING;

-- Contacts created
INSERT INTO "CompanyActivityEvent" (
  "id", "companyId", "actorId", "actorType", "actorLabelSnapshot",
  "eventType", "action", "sourceType", "sourceId", "sourceLabelSnapshot",
  "afterValues", "source", "dedupeKey", "occurredAt", "createdAt"
)
SELECT
  md5('backfill:all:contact:' || x.id), x."companyId", x."ownerId",
  CASE WHEN x."ownerId" IS NULL THEN 'SYSTEM' ELSE 'USER' END,
  COALESCE(u.name, 'System'), 'CONTACT', 'created', 'CONTACT', x.id,
  trim(concat(x."firstName", ' ', coalesce(x."lastName", ''))),
  jsonb_build_object('firstName', x."firstName", 'lastName', x."lastName", 'email', x.email, 'title', x.title),
  'SYSTEM', 'backfill:all:contact:' || x.id, x."createdAt", x."createdAt"
FROM "Contact" x
JOIN "Company" c ON c.id = x."companyId"
LEFT JOIN "User" u ON u.id = x."ownerId"
WHERE x."companyId" IS NOT NULL
ON CONFLICT ("companyId", "dedupeKey") DO NOTHING;

-- Tasks created
INSERT INTO "CompanyActivityEvent" (
  "id", "companyId", "actorId", "actorType", "actorLabelSnapshot",
  "eventType", "action", "sourceType", "sourceId", "sourceLabelSnapshot",
  "afterValues", "source", "dedupeKey", "occurredAt", "createdAt"
)
SELECT
  md5('backfill:all:task:' || t.id), t."companyId", t."assigneeId",
  CASE WHEN t."assigneeId" IS NULL THEN 'SYSTEM' ELSE 'USER' END,
  COALESCE(u.name, 'System'), 'TASK', 'created', 'TASK', t.id, t.title,
  jsonb_build_object('title', t.title, 'status', t.status, 'priority', t.priority, 'dueAt', t."dueAt"),
  'SYSTEM', 'backfill:all:task:' || t.id, t."createdAt", t."createdAt"
FROM "Task" t
JOIN "Company" c ON c.id = t."companyId"
LEFT JOIN "User" u ON u.id = t."assigneeId"
WHERE t."companyId" IS NOT NULL
ON CONFLICT ("companyId", "dedupeKey") DO NOTHING;

-- Meetings created
INSERT INTO "CompanyActivityEvent" (
  "id", "companyId", "actorId", "actorType", "actorLabelSnapshot",
  "eventType", "action", "sourceType", "sourceId", "sourceLabelSnapshot",
  "afterValues", "source", "dedupeKey", "occurredAt", "createdAt"
)
SELECT
  md5('backfill:all:meeting:' || m.id), m."companyId", m."ownerId",
  CASE WHEN m."ownerId" IS NULL THEN 'SYSTEM' ELSE 'USER' END,
  COALESCE(u.name, 'System'), 'MEETING', 'created', 'MEETING', m.id, m.name,
  jsonb_build_object('name', m.name, 'activityAt', m."activityAt", 'type', m.type, 'location', m.location),
  'SYSTEM', 'backfill:all:meeting:' || m.id, m."createdAt", m."createdAt"
FROM "Meeting" m
JOIN "Company" c ON c.id = m."companyId"
LEFT JOIN "User" u ON u.id = m."ownerId"
WHERE m."companyId" IS NOT NULL
ON CONFLICT ("companyId", "dedupeKey") DO NOTHING;

-- Notes created (Company Note model)
INSERT INTO "CompanyActivityEvent" (
  "id", "companyId", "actorId", "actorType", "actorLabelSnapshot",
  "eventType", "action", "sourceType", "sourceId", "sourceLabelSnapshot",
  "afterValues", "source", "dedupeKey", "occurredAt", "createdAt"
)
SELECT
  md5('backfill:all:note:' || n.id), n."companyId", n."authorId",
  CASE WHEN n."authorId" IS NULL THEN 'SYSTEM' ELSE 'USER' END,
  COALESCE(u.name, 'System'), 'NOTE', 'created', 'NOTE', n.id, COALESCE(n.title, 'Note'),
  jsonb_build_object('title', n.title, 'body', left(n.body, 500)),
  'SYSTEM', 'backfill:all:note:' || n.id, n."createdAt", n."createdAt"
FROM "Note" n
JOIN "Company" c ON c.id = n."companyId"
LEFT JOIN "User" u ON u.id = n."authorId"
WHERE n."companyId" IS NOT NULL
ON CONFLICT ("companyId", "dedupeKey") DO NOTHING;

-- Calls / emails / contact-logged notes created (generic Activity table, resolved to a company via its contact)
INSERT INTO "CompanyActivityEvent" (
  "id", "companyId", "actorId", "actorType", "actorLabelSnapshot",
  "eventType", "action", "sourceType", "sourceId", "sourceLabelSnapshot",
  "afterValues", "source", "dedupeKey", "occurredAt", "createdAt"
)
SELECT
  md5('backfill:all:activity:' || a.id), x."companyId", a."userId",
  CASE WHEN a."userId" IS NULL THEN 'SYSTEM' ELSE 'USER' END,
  COALESCE(u.name, 'System'), a.type::text, 'created', a.type::text, a.id, a.subject,
  jsonb_build_object('subject', a.subject, 'body', left(coalesce(a.body, ''), 500)),
  'SYSTEM', 'backfill:all:activity:' || a.id, a."createdAt", a."createdAt"
FROM "Activity" a
JOIN "Contact" x ON x.id = a."contactId"
JOIN "Company" c ON c.id = x."companyId"
LEFT JOIN "User" u ON u.id = a."userId"
WHERE a.type IN ('CALL', 'EMAIL', 'NOTE') AND x."companyId" IS NOT NULL
ON CONFLICT ("companyId", "dedupeKey") DO NOTHING;
