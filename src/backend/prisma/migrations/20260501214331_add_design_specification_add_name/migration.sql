/*
  Warnings:

  - Added the required column `name` to the `DesignSpecification` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "DesignSpecification" ADD COLUMN     "name" TEXT NOT NULL;
