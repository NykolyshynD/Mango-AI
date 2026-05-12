import type { Prisma } from "@prisma/client";

export type User = {
  id: string;
  username: string;
  email: string;
  password: string;
  messages?: Message[];
  documents?: Document[];
};

export type Message = {
  id: string;
  userQuestion: string;
  agentResponse: string;
  userId: string;
};

export type Document = {
  id: string;
  name: string;
  path: string;
  content: string;
  html: string;
  createdAt: Date;
  userId: string;
  designSpecification?: object
};


export type UserWithMessages = {
  id: string;
  username?: string | null;
  email: string;
  password: string;
  messages: Message[];
};

export type UserWithDocuments = {
  id: string;
  username?: string | null;
  email: string;
  password: string;
  documents: Document[];
};

export type UserWithMessagesAndDocuments = {
  id: string;
  username?: string | null;
  email: string;
  password: string;
  messages: Message[];
  documents: Document[];
};

export interface AuthUser {
  userId: string;
  email: string;
}


export type DesignSpecification = {
  id: string
  userId: string
  name: string
  specification: Prisma.JsonValue
}