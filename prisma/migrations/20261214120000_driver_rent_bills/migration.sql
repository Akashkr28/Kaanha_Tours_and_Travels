-- CreateTable
CREATE TABLE "DriverRentBill" (
    "id" SERIAL NOT NULL,
    "billNumber" TEXT NOT NULL,
    "driverId" INTEGER NOT NULL,
    "vehicleId" INTEGER,
    "startDate" TIMESTAMP(3) NOT NULL,
    "endDate" TIMESTAMP(3) NOT NULL,
    "days" DOUBLE PRECISION NOT NULL,
    "ratePerDay" DOUBLE PRECISION NOT NULL DEFAULT 1000,
    "rentAmount" DOUBLE PRECISION NOT NULL,
    "tollTotal" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "advancePaid" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "totalDue" DOUBLE PRECISION NOT NULL,
    "notes" TEXT,
    "paymentStatus" TEXT NOT NULL DEFAULT 'PENDING',
    "amountReceived" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "paidAt" TIMESTAMP(3),
    "issuedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DriverRentBill_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DriverRentToll" (
    "id" SERIAL NOT NULL,
    "billId" INTEGER NOT NULL,
    "description" TEXT NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "DriverRentToll_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "DriverRentBill_billNumber_key" ON "DriverRentBill"("billNumber");

-- CreateIndex
CREATE INDEX "DriverRentBill_driverId_idx" ON "DriverRentBill"("driverId");

-- CreateIndex
CREATE INDEX "DriverRentBill_issuedAt_idx" ON "DriverRentBill"("issuedAt");

-- AddForeignKey
ALTER TABLE "DriverRentBill" ADD CONSTRAINT "DriverRentBill_driverId_fkey" FOREIGN KEY ("driverId") REFERENCES "Driver"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DriverRentBill" ADD CONSTRAINT "DriverRentBill_vehicleId_fkey" FOREIGN KEY ("vehicleId") REFERENCES "Vehicle"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DriverRentToll" ADD CONSTRAINT "DriverRentToll_billId_fkey" FOREIGN KEY ("billId") REFERENCES "DriverRentBill"("id") ON DELETE CASCADE ON UPDATE CASCADE;

