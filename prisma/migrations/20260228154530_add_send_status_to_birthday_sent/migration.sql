-- CreateTable
CREATE TABLE "BirthdaySent" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "sentAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "year" INTEGER NOT NULL,
    "send_status" TEXT NOT NULL DEFAULT 'SENT',

    CONSTRAINT "BirthdaySent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "BirthdaySent_userId_year_key" ON "BirthdaySent"("userId", "year");
