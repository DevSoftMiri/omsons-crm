UPDATE "SalesDocument"
SET "approvalStatus" = 'APPROVED',
    "approvalUpdatedAt" = COALESCE("updatedAt", CURRENT_TIMESTAMP)
WHERE "status" IN ('SENT', 'ACCEPTED', 'REJECTED', 'EXPIRED', 'CANCELLED');
