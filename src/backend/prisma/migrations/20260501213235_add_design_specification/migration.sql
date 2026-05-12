-- CreateTable
CREATE TABLE "DesignSpecification" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "specification" JSONB,

    CONSTRAINT "DesignSpecification_pkey" PRIMARY KEY ("id")
);
