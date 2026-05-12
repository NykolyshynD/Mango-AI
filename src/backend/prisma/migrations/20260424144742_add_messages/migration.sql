-- DropIndex
DROP INDEX "User_email_password_key";

-- DropIndex
DROP INDEX "User_password_key";

-- CreateTable
CREATE TABLE "Message" (
    "id" TEXT NOT NULL,
    "userQuestion" TEXT NOT NULL,
    "agentResponse" TEXT NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "Message_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Message" ADD CONSTRAINT "Message_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
