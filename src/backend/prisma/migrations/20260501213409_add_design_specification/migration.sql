/*
  Warnings:

  - Made the column `specification` on table `DesignSpecification` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "DesignSpecification" ALTER COLUMN "specification" SET NOT NULL;
