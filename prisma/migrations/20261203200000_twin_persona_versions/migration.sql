ALTER TABLE "DigitalTwin"
  ADD COLUMN "configurationVersion" INTEGER NOT NULL DEFAULT 1;

CREATE TABLE "TwinPersonaVersion" (
  "id" TEXT NOT NULL,
  "twinId" TEXT NOT NULL,
  "version" INTEGER NOT NULL,
  "snapshot" JSONB NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "TwinPersonaVersion_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "TwinPersonaVersion_twinId_version_key"
  ON "TwinPersonaVersion"("twinId", "version");
CREATE INDEX "TwinPersonaVersion_twinId_createdAt_idx"
  ON "TwinPersonaVersion"("twinId", "createdAt");

ALTER TABLE "TwinPersonaVersion" ADD CONSTRAINT "TwinPersonaVersion_twinId_fkey"
  FOREIGN KEY ("twinId") REFERENCES "DigitalTwin"("id") ON DELETE CASCADE ON UPDATE CASCADE;
