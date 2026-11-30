CREATE TABLE "GovernmentScheme" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "nameHindi" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "eligibility" TEXT[],
    "benefits" TEXT[],
    "applicationProcess" TEXT[],
    "contactInfo" TEXT NOT NULL,
    CONSTRAINT "GovernmentScheme_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "GovernmentScheme_code_key" ON "GovernmentScheme"("code");

CREATE TABLE "CropCalendarEntry" (
    "id" TEXT NOT NULL,
    "cropCode" TEXT NOT NULL,
    "season" TEXT NOT NULL,
    "monthDay" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "titleHindi" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "taskType" TEXT NOT NULL,
    "priority" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "CropCalendarEntry_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "CropCalendarEntry_cropCode_season_idx" ON "CropCalendarEntry"("cropCode", "season");