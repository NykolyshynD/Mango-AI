import type { Prisma } from "@prisma/client";

export type CreateUserDTO = {
  username: string;
  email: string;
  password: string;
};

export type CreateMessageDTO = {
  userQuestion: string;
  agentResponse: string;
  userId: string;
  specialData?: Prisma.InputJsonValue
};

export type CreateDocumentDTO = {
  name: string
  path: string
  content: string
  html: string
  userId: string
  designSpecification?: object
}

export type CreateDesignSpecificationDTO = {
  userId: string
  name: string
  specification: Prisma.InputJsonValue
}