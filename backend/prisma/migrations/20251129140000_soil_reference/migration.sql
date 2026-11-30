-- AlterTable: DIRECT_URL support is env-only; schema tables below.

-- CreateTable
CREATE TABLE "SoilTypeReference" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "phMin" DOUBLE PRECISION NOT NULL,
    "phMax" DOUBLE PRECISION NOT NULL,
    "organicMatterTypical" DOUBLE PRECISION NOT NULL,
    CONSTRAINT "SoilTypeReference_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FertilizerProduct" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "npkRatio" TEXT NOT NULL,
    "unit" TEXT NOT NULL,
    "pricePerUnit" DOUBLE PRECISION NOT NULL,
    "applicationNotes" TEXT NOT NULL,
    CONSTRAINT "FertilizerProduct_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SoilRegionReference" (
    "id" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "district" TEXT NOT NULL DEFAULT '',
    "soilTypeCode" TEXT NOT NULL,
    "typicalPh" DOUBLE PRECISION NOT NULL,
    "typicalOrganicMatter" DOUBLE PRECISION NOT NULL,
    "landUseNotes" TEXT NOT NULL,
    "source" TEXT NOT NULL DEFAULT 'static-reference',
    CONSTRAINT "SoilRegionReference_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SoilTypeReference_code_key" ON "SoilTypeReference"("code");

-- CreateIndex
CREATE UNIQUE INDEX "FertilizerProduct_code_key" ON "FertilizerProduct"("code");

-- CreateIndex
CREATE UNIQUE INDEX "SoilRegionReference_state_district_key" ON "SoilRegionReference"("state", "district");