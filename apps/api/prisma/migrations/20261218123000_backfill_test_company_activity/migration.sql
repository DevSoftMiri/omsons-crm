-- Demo-only backfill for the existing company named "test".
-- This inserts activity events only; it does not modify source records.

INSERT INTO "CompanyActivityEvent" (
  "id", "companyId", "actorId", "actorType", "actorLabelSnapshot",
  "eventType", "action", "sourceType", "sourceId", "sourceLabelSnapshot",
  "afterValues", "source", "dedupeKey", "occurredAt", "createdAt"
)
SELECT
  md5('backfill:test:company:' || c.id),
  c.id,
  c."createdById",
  CASE WHEN c."createdById" IS NULL THEN 'SYSTEM' ELSE 'USER' END,
  COALESCE(u.name, 'System'),
  'COMPANY', 'created', 'COMPANY', c.id, c.name,
  jsonb_build_object('name', c.name, 'accountNumber', c."accountNumber", 'lifecycleStage', c."lifecycleStage", 'industry', c.industry),
  'SYSTEM', 'backfill:test:company:' || c.id, c."createdAt", c."createdAt"
FROM "Company" c
LEFT JOIN "User" u ON u.id = c."createdById"
WHERE lower(c.name) = 'test'
ON CONFLICT ("companyId", "dedupeKey") DO NOTHING;

INSERT INTO "CompanyActivityEvent" (
  "id", "companyId", "actorId", "actorType", "actorLabelSnapshot",
  "eventType", "action", "sourceType", "sourceId", "sourceLabelSnapshot",
  "afterValues", "source", "dedupeKey", "occurredAt", "createdAt"
)
SELECT
  md5('backfill:test:deal:' || d.id), d."companyId", d."ownerId",
  CASE WHEN d."ownerId" IS NULL THEN 'SYSTEM' ELSE 'USER' END,
  COALESCE(u.name, 'System'), 'DEAL', 'created', 'DEAL', d.id, d.name,
  jsonb_build_object('name', d.name, 'pipeline', d.pipeline, 'stage', d.stage, 'amount', d.amount, 'closeDate', d."closeDate"),
  'SYSTEM', 'backfill:test:deal:' || d.id, d."createdAt", d."createdAt"
FROM "Deal" d
JOIN "Company" c ON c.id = d."companyId" AND lower(c.name) = 'test'
LEFT JOIN "User" u ON u.id = d."ownerId"
ON CONFLICT ("companyId", "dedupeKey") DO NOTHING;

INSERT INTO "CompanyActivityEvent" (
  "id", "companyId", "actorId", "actorType", "actorLabelSnapshot",
  "eventType", "action", "sourceType", "sourceId", "sourceLabelSnapshot",
  "afterValues", "source", "dedupeKey", "occurredAt", "createdAt"
)
SELECT
  md5('backfill:test:contact:' || x.id), x."companyId", x."ownerId",
  CASE WHEN x."ownerId" IS NULL THEN 'SYSTEM' ELSE 'USER' END,
  COALESCE(u.name, 'System'), 'CONTACT', 'created', 'CONTACT', x.id,
  trim(concat(x."firstName", ' ', coalesce(x."lastName", ''))),
  jsonb_build_object('firstName', x."firstName", 'lastName', x."lastName", 'email', x.email, 'title', x.title),
  'SYSTEM', 'backfill:test:contact:' || x.id, x."createdAt", x."createdAt"
FROM "Contact" x
JOIN "Company" c ON c.id = x."companyId" AND lower(c.name) = 'test'
LEFT JOIN "User" u ON u.id = x."ownerId"
ON CONFLICT ("companyId", "dedupeKey") DO NOTHING;

INSERT INTO "CompanyActivityEvent" (
  "id", "companyId", "actorId", "actorType", "actorLabelSnapshot",
  "eventType", "action", "sourceType", "sourceId", "sourceLabelSnapshot",
  "afterValues", "source", "dedupeKey", "occurredAt", "createdAt"
)
SELECT
  md5('backfill:test:task:' || t.id), t."companyId", t."assigneeId",
  CASE WHEN t."assigneeId" IS NULL THEN 'SYSTEM' ELSE 'USER' END,
  COALESCE(u.name, 'System'), 'TASK', 'created', 'TASK', t.id, t.title,
  jsonb_build_object('title', t.title, 'status', t.status, 'priority', t.priority, 'dueAt', t."dueAt"),
  'SYSTEM', 'backfill:test:task:' || t.id, t."createdAt", t."createdAt"
FROM "Task" t
JOIN "Company" c ON c.id = t."companyId" AND lower(c.name) = 'test'
LEFT JOIN "User" u ON u.id = t."assigneeId"
ON CONFLICT ("companyId", "dedupeKey") DO NOTHING;

INSERT INTO "CompanyActivityEvent" (
  "id", "companyId", "actorId", "actorType", "actorLabelSnapshot",
  "eventType", "action", "sourceType", "sourceId", "sourceLabelSnapshot",
  "afterValues", "source", "dedupeKey", "occurredAt", "createdAt"
)
SELECT
  md5('backfill:test:meeting:' || m.id), m."companyId", m."ownerId",
  CASE WHEN m."ownerId" IS NULL THEN 'SYSTEM' ELSE 'USER' END,
  COALESCE(u.name, 'System'), 'MEETING', 'created', 'MEETING', m.id, m.name,
  jsonb_build_object('name', m.name, 'activityAt', m."activityAt", 'type', m.type, 'location', m.location),
  'SYSTEM', 'backfill:test:meeting:' || m.id, m."createdAt", m."createdAt"
FROM "Meeting" m
JOIN "Company" c ON c.id = m."companyId" AND lower(c.name) = 'test'
LEFT JOIN "User" u ON u.id = m."ownerId"
ON CONFLICT ("companyId", "dedupeKey") DO NOTHING;

INSERT INTO "CompanyActivityEvent" (
  "id", "companyId", "actorId", "actorType", "actorLabelSnapshot",
  "eventType", "action", "sourceType", "sourceId", "sourceLabelSnapshot",
  "afterValues", "source", "dedupeKey", "occurredAt", "createdAt"
)
SELECT
  md5('backfill:test:note:' || n.id), n."companyId", n."authorId",
  CASE WHEN n."authorId" IS NULL THEN 'SYSTEM' ELSE 'USER' END,
  COALESCE(u.name, 'System'), 'NOTE', 'created', 'NOTE', n.id, COALESCE(n.title, 'Note'),
  jsonb_build_object('title', n.title, 'body', left(n.body, 500)),
  'SYSTEM', 'backfill:test:note:' || n.id, n."createdAt", n."createdAt"
FROM "Note" n
JOIN "Company" c ON c.id = n."companyId" AND lower(c.name) = 'test'
LEFT JOIN "User" u ON u.id = n."authorId"
ON CONFLICT ("companyId", "dedupeKey") DO NOTHING;
