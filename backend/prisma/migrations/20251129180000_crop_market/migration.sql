CREATE TABLE "CropReference" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "nameHindi" TEXT NOT NULL,
    "season" TEXT NOT NULL,
    "durationDays" INTEGER NOT NULL,
    "waterRequirement" TEXT NOT NULL,
    "soilTypes" TEXT[],
    "tempMin" DOUBLE PRECISION NOT NULL,
    "tempMax" DOUBLE PRECISION NOT NULL,
    "yieldKgPerAcre" DOUBLE PRECISION NOT NULL,
    "mspPerQuintal" DOUBLE PRECISION NOT NULL,
    "sowingStartMonth" INTEGER NOT NULL,
    "sowingEndMonth" INTEGER NOT NULL,
    "sowingStartDay" INTEGER NOT NULL DEFAULT 1,
    "sowingEndDay" INTEGER NOT NULL DEFAULT 28,
    CONSTRAINT "CropReference_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "CropReference_code_key" ON "CropReference"("code");

CREATE TABLE "MandiPriceCache" (
    "id" TEXT NOT NULL,
    "commodity" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "district" TEXT NOT NULL DEFAULT '',
    "market" TEXT NOT NULL DEFAULT '',
    "modalPrice" DOUBLE PRECISION NOT NULL,
    "minPrice" DOUBLE PRECISION,
    "maxPrice" DOUBLE PRECISION,
    "unit" TEXT NOT NULL DEFAULT 'quintal',
    "arrivalDate" TIMESTAMP(3) NOT NULL,
    "fetchedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "source" TEXT NOT NULL DEFAULT 'agmarknet-data-gov-in',
    CONSTRAINT "MandiPriceCache_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "MandiPriceCache_state_commodity_arrivalDate_idx" ON "MandiPriceCache"("state", "commodity", "arrivalDate");
CREATE INDEX "MandiPriceCache_state_commodity_fetchedAt_idx" ON "MandiPriceCache"("state", "commodity", "fetchedAt");