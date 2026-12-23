-- CreateTable
CREATE TABLE "Booking" (
    "id" SERIAL NOT NULL,
    "ref" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "tripType" TEXT NOT NULL,
    "pickup" TEXT NOT NULL,
    "drop" TEXT,
    "travelDate" TEXT NOT NULL,
    "pickupTime" TEXT,
    "returnDate" TEXT,
    "car" TEXT,
    "passengers" INTEGER,
    "notes" TEXT,
    "status" TEXT NOT NULL DEFAULT 'NEW',
    "staffNote" TEXT,
    "ip" TEXT,
    "userAgent" TEXT,

    CONSTRAINT "Booking_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Booking_ref_key" ON "Booking"("ref");

-- CreateIndex
CREATE INDEX "Booking_travelDate_idx" ON "Booking"("travelDate");

-- CreateIndex
CREATE INDEX "Booking_status_idx" ON "Booking"("status");
