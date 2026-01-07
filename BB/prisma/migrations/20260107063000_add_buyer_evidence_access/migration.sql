-- CreateEnum
CREATE TYPE "AccessGrantType" AS ENUM ('fulfill', 'pack');

-- AlterTable
ALTER TABLE "BuyerRequest" ADD COLUMN     "fulfilledVersionId" TEXT;

-- CreateTable
CREATE TABLE "BuyerEvidenceAccess" (
    "id" TEXT NOT NULL,
    "buyerId" TEXT NOT NULL,
    "evidenceVersionId" TEXT NOT NULL,
    "grantedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "grantedVia" "AccessGrantType" NOT NULL,
    "sourceRequestId" TEXT,
    "sourcePackId" TEXT,

    CONSTRAINT "BuyerEvidenceAccess_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "BuyerEvidenceAccess_buyerId_idx" ON "BuyerEvidenceAccess"("buyerId");

-- CreateIndex
CREATE INDEX "BuyerEvidenceAccess_evidenceVersionId_idx" ON "BuyerEvidenceAccess"("evidenceVersionId");

-- CreateIndex
CREATE UNIQUE INDEX "BuyerEvidenceAccess_buyerId_evidenceVersionId_key" ON "BuyerEvidenceAccess"("buyerId", "evidenceVersionId");

-- AddForeignKey
ALTER TABLE "BuyerEvidenceAccess" ADD CONSTRAINT "BuyerEvidenceAccess_buyerId_fkey" FOREIGN KEY ("buyerId") REFERENCES "Buyer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BuyerEvidenceAccess" ADD CONSTRAINT "BuyerEvidenceAccess_evidenceVersionId_fkey" FOREIGN KEY ("evidenceVersionId") REFERENCES "EvidenceVersion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
