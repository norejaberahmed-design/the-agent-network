CREATE TYPE "TwinMemoryStatus" AS ENUM ('ACTIVE', 'ARCHIVED', 'DELETED');
CREATE TYPE "TwinMessageRole" AS ENUM ('USER', 'TWIN');

CREATE TABLE "DigitalTwin" (
  "id" TEXT NOT NULL,
  "ownerId" TEXT NOT NULL,
  "displayName" TEXT NOT NULL,
  "biography" TEXT NOT NULL DEFAULT '',
  "language" TEXT NOT NULL DEFAULT 'ar',
  "tone" TEXT NOT NULL DEFAULT 'friendly',
  "formality" TEXT NOT NULL DEFAULT 'balanced',
  "communicationStyle" TEXT NOT NULL DEFAULT '',
  "decisionStyle" TEXT NOT NULL DEFAULT '',
  "interests" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "goals" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "boundaries" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "avatarUrl" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "DigitalTwin_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "TwinMemory" (
  "id" TEXT NOT NULL,
  "twinId" TEXT NOT NULL,
  "ownerId" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "content" TEXT NOT NULL,
  "category" TEXT NOT NULL DEFAULT 'fact',
  "source" TEXT NOT NULL DEFAULT 'owner',
  "classification" "DataClassification" NOT NULL DEFAULT 'PRIVATE',
  "confidence" DOUBLE PRECISION NOT NULL DEFAULT 1,
  "status" "TwinMemoryStatus" NOT NULL DEFAULT 'ACTIVE',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "TwinMemory_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "TwinConversation" (
  "id" TEXT NOT NULL,
  "twinId" TEXT NOT NULL,
  "ownerId" TEXT NOT NULL,
  "title" TEXT NOT NULL DEFAULT 'محادثة جديدة',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "TwinConversation_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "TwinMessage" (
  "id" TEXT NOT NULL,
  "conversationId" TEXT NOT NULL,
  "role" "TwinMessageRole" NOT NULL,
  "content" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "TwinMessage_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "DigitalTwin_ownerId_key" ON "DigitalTwin"("ownerId");
CREATE INDEX "DigitalTwin_updatedAt_idx" ON "DigitalTwin"("updatedAt");
CREATE INDEX "TwinMemory_twinId_status_createdAt_idx" ON "TwinMemory"("twinId", "status", "createdAt");
CREATE INDEX "TwinMemory_ownerId_status_idx" ON "TwinMemory"("ownerId", "status");
CREATE INDEX "TwinConversation_ownerId_updatedAt_idx" ON "TwinConversation"("ownerId", "updatedAt");
CREATE INDEX "TwinConversation_twinId_updatedAt_idx" ON "TwinConversation"("twinId", "updatedAt");
CREATE INDEX "TwinMessage_conversationId_createdAt_idx" ON "TwinMessage"("conversationId", "createdAt");

ALTER TABLE "DigitalTwin" ADD CONSTRAINT "DigitalTwin_ownerId_fkey"
  FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "TwinMemory" ADD CONSTRAINT "TwinMemory_twinId_fkey"
  FOREIGN KEY ("twinId") REFERENCES "DigitalTwin"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "TwinMemory" ADD CONSTRAINT "TwinMemory_ownerId_fkey"
  FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "TwinConversation" ADD CONSTRAINT "TwinConversation_twinId_fkey"
  FOREIGN KEY ("twinId") REFERENCES "DigitalTwin"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "TwinConversation" ADD CONSTRAINT "TwinConversation_ownerId_fkey"
  FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "TwinMessage" ADD CONSTRAINT "TwinMessage_conversationId_fkey"
  FOREIGN KEY ("conversationId") REFERENCES "TwinConversation"("id") ON DELETE CASCADE ON UPDATE CASCADE;
