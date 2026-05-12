/*
  Warnings:

  - A unique constraint covering the columns `[name]` on the table `DesignSpecification` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "DesignSpecification_name_key" ON "DesignSpecification"("name");
