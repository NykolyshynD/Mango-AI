import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  messageCreate: vi.fn(),
  messageFindMany: vi.fn(),
}));

vi.mock("../../../../backend/configs/prismaConfig.ts", () => ({
  prisma: {
    message: {
      create: mocks.messageCreate,
      findMany: mocks.messageFindMany,
    },
  },
}));

import { MessageDbService } from "../../../../backend/services/DataBaseLogic/messageDbService.ts";

describe("MessageDbService", () => {
  let messageDbService: MessageDbService;

  beforeEach(() => {
    vi.clearAllMocks();
    messageDbService = new MessageDbService();
  });

  describe("save", () => {
    it("should save a message without specialData successfully", async () => {
      const messageDto = {
        userQuestion: "Create a document about Canada",
        agentResponse: "Document created successfully",
        userId: "user-1",
      };

      const createdMessage = {
        id: "message-1",
        userQuestion: "Create a document about Canada",
        agentResponse: "Document created successfully",
        userId: "user-1",
        specialData: null,
      };

      mocks.messageCreate.mockResolvedValue(createdMessage);

      const result = await messageDbService.save(messageDto);

      expect(mocks.messageCreate).toHaveBeenCalledTimes(1);
      expect(mocks.messageCreate).toHaveBeenCalledWith({
        data: {
          userQuestion: "Create a document about Canada",
          agentResponse: "Document created successfully",
          userId: "user-1",
        },
      });

      expect(result).toEqual(createdMessage);
    });

    it("should save a message with specialData successfully", async () => {
      const messageDto = {
        userQuestion: "Create a document about Barbie",
        agentResponse: "Document created successfully",
        userId: "user-1",
        specialData: {
          documentName: "Barbie",
          documentId: "doc-1",
        },
      };

      const createdMessage = {
        id: "message-1",
        userQuestion: "Create a document about Barbie",
        agentResponse: "Document created successfully",
        userId: "user-1",
        specialData: {
          documentName: "Barbie",
          documentId: "doc-1",
        },
      };

      mocks.messageCreate.mockResolvedValue(createdMessage);

      const result = await messageDbService.save(messageDto);

      expect(mocks.messageCreate).toHaveBeenCalledTimes(1);
      expect(mocks.messageCreate).toHaveBeenCalledWith({
        data: {
          userQuestion: "Create a document about Barbie",
          agentResponse: "Document created successfully",
          userId: "user-1",
          specialData: {
            documentName: "Barbie",
            documentId: "doc-1",
          },
        },
      });

      expect(result).toEqual(createdMessage);
    });

    it("should throw error if saving message fails", async () => {
      const messageDto = {
        userQuestion: "Create a document",
        agentResponse: "Failed",
        userId: "user-1",
      };

      mocks.messageCreate.mockRejectedValue(new Error("Prisma create error"));

      await expect(messageDbService.save(messageDto)).rejects.toThrow(
        "Prisma create error"
      );

      expect(mocks.messageCreate).toHaveBeenCalledTimes(1);
      expect(mocks.messageCreate).toHaveBeenCalledWith({
        data: {
          userQuestion: "Create a document",
          agentResponse: "Failed",
          userId: "user-1",
        },
      });
    });
  });

  describe("findAllByUserId", () => {
    it("should find all messages by user id successfully", async () => {
      const messages = [
        {
          id: "message-1",
          userQuestion: "Create document about Canada",
          agentResponse: "Document created",
          userId: "user-1",
        },
        {
          id: "message-2",
          userQuestion: "List my documents",
          agentResponse: "Here are your documents",
          userId: "user-1",
        },
      ];

      mocks.messageFindMany.mockResolvedValue(messages);

      const result = await messageDbService.findAllByUserId("user-1");

      expect(mocks.messageFindMany).toHaveBeenCalledTimes(1);
      expect(mocks.messageFindMany).toHaveBeenCalledWith({
        where: {
          userId: "user-1",
        },
      });

      expect(result).toEqual(messages);
    });

    it("should return empty array if user has no messages", async () => {
      mocks.messageFindMany.mockResolvedValue([]);

      const result = await messageDbService.findAllByUserId("user-1");

      expect(mocks.messageFindMany).toHaveBeenCalledTimes(1);
      expect(mocks.messageFindMany).toHaveBeenCalledWith({
        where: {
          userId: "user-1",
        },
      });

      expect(result).toEqual([]);
    });

    it("should throw error if finding messages fails", async () => {
      mocks.messageFindMany.mockRejectedValue(new Error("Prisma findMany error"));

      await expect(messageDbService.findAllByUserId("user-1")).rejects.toThrow(
        "Error: Prisma findMany error"
      );

      expect(mocks.messageFindMany).toHaveBeenCalledTimes(1);
      expect(mocks.messageFindMany).toHaveBeenCalledWith({
        where: {
          userId: "user-1",
        },
      });
    });
  });
});