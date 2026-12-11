CREATE TABLE "AccountBoardColumn" (
 "id" TEXT NOT NULL, "ownerId" TEXT NOT NULL, "name" TEXT NOT NULL, "normalizedName" TEXT NOT NULL,
 "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL,
 CONSTRAINT "AccountBoardColumn_pkey" PRIMARY KEY ("id"),
 CONSTRAINT "AccountBoardColumn_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "AccountBoardColumn_ownerId_normalizedName_key" ON "AccountBoardColumn"("ownerId", "normalizedName");
CREATE TABLE "AccountBoardPlacement" (
 "id" TEXT NOT NULL, "ownerId" TEXT NOT NULL, "companyId" TEXT NOT NULL, "columnId" TEXT NOT NULL,
 CONSTRAINT "AccountBoardPlacement_pkey" PRIMARY KEY ("id"),
 CONSTRAINT "AccountBoardPlacement_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
 CONSTRAINT "AccountBoardPlacement_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE CASCADE ON UPDATE CASCADE,
 CONSTRAINT "AccountBoardPlacement_columnId_fkey" FOREIGN KEY ("columnId") REFERENCES "AccountBoardColumn"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "AccountBoardPlacement_ownerId_companyId_key" ON "AccountBoardPlacement"("ownerId", "companyId");
CREATE INDEX "AccountBoardPlacement_columnId_idx" ON "AccountBoardPlacement"("columnId");
