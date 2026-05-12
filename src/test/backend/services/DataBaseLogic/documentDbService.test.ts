import { Prisma } from "@prisma/client";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  documentCreate: vi.fn(),
  documentFindUnique: vi.fn(),
  documentFindFirst: vi.fn(),
  documentFindMany: vi.fn(),
  documentDeleteMany: vi.fn(),
}));

vi.mock("../../../../backend/configs/prismaConfig.ts", () => ({
  prisma: {
    document: {
      create: mocks.documentCreate,
      findUnique: mocks.documentFindUnique,
      findFirst: mocks.documentFindFirst,
      findMany: mocks.documentFindMany,
      deleteMany: mocks.documentDeleteMany,
    },
  },
}));

import { DocumentDbService } from "../../../../backend/services/DataBaseLogic/documentsDbService.ts";

describe("DocumentDbService", () => {
  let documentDbService: DocumentDbService;

  beforeEach(() => {
    vi.clearAllMocks();
    documentDbService = new DocumentDbService();
  });

  describe("create", () => {
    it("should create document without designSpecification", async () => {
      const documentDto = {
        name: "Crystal Craft",
        path: "/documents/crystal-craft.pdf",
        content: "document content",
        html: "<html></html>",
        userId: "user-1",
      };

      const createdDocument = {
        id: "doc-1",
        ...documentDto,
        designSpecification: null,
      };

      mocks.documentCreate.mockResolvedValue(createdDocument);

      const result = await documentDbService.create(documentDto);

      expect(mocks.documentCreate).toHaveBeenCalledTimes(1);
      expect(mocks.documentCreate).toHaveBeenCalledWith({
        data: {
          name: "Crystal Craft",
          path: "/documents/crystal-craft.pdf",
          content: "document content",
          html: "<html></html>",
          userId: "user-1",
          designSpecification: expect.anything(),
        },
      });

      expect(result).toEqual(createdDocument);
    });

    it("should create document with designSpecification", async () => {
      const designSpecification = {
        theme: "nature",
        colors: {
          primary: "#14532d",
          background: "#f0fdf4",
        },
      };

      const documentDto = {
        name: "Canada Nature",
        path: "/documents/canada-nature.pdf",
        content: "document content",
        html: "<html></html>",
        userId: "user-1",
        designSpecification,
      };

      const createdDocument = {
        id: "doc-1",
        ...documentDto,
      };

      mocks.documentCreate.mockResolvedValue(createdDocument);

      const result = await documentDbService.create(documentDto);

      expect(mocks.documentCreate).toHaveBeenCalledTimes(1);
      expect(mocks.documentCreate).toHaveBeenCalledWith({
        data: {
          name: "Canada Nature",
          path: "/documents/canada-nature.pdf",
          content: "document content",
          html: "<html></html>",
          userId: "user-1",
          designSpecification,
        },
      });

      expect(result).toEqual(createdDocument);
    });

    it("should throw error if create fails", async () => {
      const documentDto = {
        name: "Broken Document",
        path: "/documents/broken.pdf",
        content: "content",
        html: "<html></html>",
        userId: "user-1",
      };

      mocks.documentCreate.mockRejectedValue(new Error("Prisma create error"));

      await expect(documentDbService.create(documentDto)).rejects.toThrow(
        "Prisma create error"
      );

      expect(mocks.documentCreate).toHaveBeenCalledTimes(1);
    });
  });

  describe("findById", () => {
    it("should find document by id successfully", async () => {
      const document = {
        id: "doc-1",
        name: "Crystal Craft",
        path: "/documents/crystal-craft.pdf",
        content: "content",
        html: "<html></html>",
        userId: "user-1",
      };

      mocks.documentFindUnique.mockResolvedValue(document);

      const result = await documentDbService.findById("doc-1");

      expect(mocks.documentFindUnique).toHaveBeenCalledTimes(1);
      expect(mocks.documentFindUnique).toHaveBeenCalledWith({
        where: {
          id: "doc-1",
        },
      });

      expect(result).toEqual(document);
    });

    it("should return null if document by id was not found", async () => {
      mocks.documentFindUnique.mockResolvedValue(null);

      const result = await documentDbService.findById("unknown-doc");

      expect(mocks.documentFindUnique).toHaveBeenCalledTimes(1);
      expect(mocks.documentFindUnique).toHaveBeenCalledWith({
        where: {
          id: "unknown-doc",
        },
      });

      expect(result).toBeNull();
    });

    it("should throw error if findById fails", async () => {
      mocks.documentFindUnique.mockRejectedValue(
        new Error("Prisma findUnique error")
      );

      await expect(documentDbService.findById("doc-1")).rejects.toThrow(
        "Prisma findUnique error"
      );

      expect(mocks.documentFindUnique).toHaveBeenCalledTimes(1);
    });
  });

  describe("findByNameAndUserId", () => {
    it("should find document by name and userId successfully", async () => {
      const document = {
        id: "doc-1",
        name: "Crystal Craft",
        path: "/documents/crystal-craft.pdf",
        content: "content",
        html: "<html></html>",
        userId: "user-1",
      };

      mocks.documentFindFirst.mockResolvedValue(document);

      const result = await documentDbService.findByNameAndUserId(
        "Crystal Craft",
        "user-1"
      );

      expect(mocks.documentFindFirst).toHaveBeenCalledTimes(1);
      expect(mocks.documentFindFirst).toHaveBeenCalledWith({
        where: {
          name: "Crystal Craft",
          userId: "user-1",
        },
      });

      expect(result).toEqual(document);
    });

    it("should return null if document by name and userId was not found", async () => {
      mocks.documentFindFirst.mockResolvedValue(null);

      const result = await documentDbService.findByNameAndUserId(
        "Unknown Document",
        "user-1"
      );

      expect(mocks.documentFindFirst).toHaveBeenCalledTimes(1);
      expect(mocks.documentFindFirst).toHaveBeenCalledWith({
        where: {
          name: "Unknown Document",
          userId: "user-1",
        },
      });

      expect(result).toBeNull();
    });

    it("should throw error if findByNameAndUserId fails", async () => {
      mocks.documentFindFirst.mockRejectedValue(
        new Error("Prisma findFirst error")
      );

      await expect(
        documentDbService.findByNameAndUserId("Crystal Craft", "user-1")
      ).rejects.toThrow("Prisma findFirst error");

      expect(mocks.documentFindFirst).toHaveBeenCalledTimes(1);
    });
  });

  describe("findAllByUserId", () => {
    it("should find all documents by userId successfully", async () => {
      const documents = [
        {
          id: "doc-1",
          name: "Canada",
          path: "/documents/canada.pdf",
          content: "content",
          html: "<html></html>",
          userId: "user-1",
        },
        {
          id: "doc-2",
          name: "Barbie",
          path: "/documents/barbie.pdf",
          content: "content",
          html: "<html></html>",
          userId: "user-1",
        },
      ];

      mocks.documentFindMany.mockResolvedValue(documents);

      const result = await documentDbService.findAllByUserId("user-1");

      expect(mocks.documentFindMany).toHaveBeenCalledTimes(1);
      expect(mocks.documentFindMany).toHaveBeenCalledWith({
        where: {
          userId: "user-1",
        },
        orderBy: {
          createdAt: "desc",
        },
      });

      expect(result).toEqual(documents);
    });

    it("should return empty array if user has no documents", async () => {
      mocks.documentFindMany.mockResolvedValue([]);

      const result = await documentDbService.findAllByUserId("user-1");

      expect(mocks.documentFindMany).toHaveBeenCalledTimes(1);
      expect(mocks.documentFindMany).toHaveBeenCalledWith({
        where: {
          userId: "user-1",
        },
        orderBy: {
          createdAt: "desc",
        },
      });

      expect(result).toEqual([]);
    });

    it("should throw error if findAllByUserId fails", async () => {
      mocks.documentFindMany.mockRejectedValue(
        new Error("Prisma findMany error")
      );

      await expect(documentDbService.findAllByUserId("user-1")).rejects.toThrow(
        "Prisma findMany error"
      );

      expect(mocks.documentFindMany).toHaveBeenCalledTimes(1);
    });
  });

  describe("deleteById", () => {
    it("should delete document by id and userId successfully", async () => {
      mocks.documentDeleteMany.mockResolvedValue({ count: 1 });

      const result = await documentDbService.deleteById("doc-1", "user-1");

      expect(mocks.documentDeleteMany).toHaveBeenCalledTimes(1);
      expect(mocks.documentDeleteMany).toHaveBeenCalledWith({
        where: {
          id: "doc-1",
          userId: "user-1",
        },
      });

      expect(result).toBe(1);
    });

    it("should return 0 if document by id was not found", async () => {
      mocks.documentDeleteMany.mockResolvedValue({ count: 0 });

      const result = await documentDbService.deleteById("unknown-doc", "user-1");

      expect(mocks.documentDeleteMany).toHaveBeenCalledTimes(1);
      expect(mocks.documentDeleteMany).toHaveBeenCalledWith({
        where: {
          id: "unknown-doc",
          userId: "user-1",
        },
      });

      expect(result).toBe(0);
    });

    it("should throw error if deleteById fails", async () => {
      mocks.documentDeleteMany.mockRejectedValue(
        new Error("Prisma deleteMany error")
      );

      await expect(
        documentDbService.deleteById("doc-1", "user-1")
      ).rejects.toThrow("Prisma deleteMany error");

      expect(mocks.documentDeleteMany).toHaveBeenCalledTimes(1);
    });
  });

  describe("deleteByName", () => {
    it("should delete document by name and userId successfully", async () => {
      mocks.documentDeleteMany.mockResolvedValue({ count: 1 });

      const result = await documentDbService.deleteByName(
        "Crystal Craft",
        "user-1"
      );

      expect(mocks.documentDeleteMany).toHaveBeenCalledTimes(1);
      expect(mocks.documentDeleteMany).toHaveBeenCalledWith({
        where: {
          name: "Crystal Craft",
          userId: "user-1",
        },
      });

      expect(result).toBe(1);
    });

    it("should return 0 if document by name was not found", async () => {
      mocks.documentDeleteMany.mockResolvedValue({ count: 0 });

      const result = await documentDbService.deleteByName(
        "Unknown Document",
        "user-1"
      );

      expect(mocks.documentDeleteMany).toHaveBeenCalledTimes(1);
      expect(mocks.documentDeleteMany).toHaveBeenCalledWith({
        where: {
          name: "Unknown Document",
          userId: "user-1",
        },
      });

      expect(result).toBe(0);
    });

    it("should throw error if deleteByName fails", async () => {
      mocks.documentDeleteMany.mockRejectedValue(
        new Error("Prisma deleteMany error")
      );

      await expect(
        documentDbService.deleteByName("Crystal Craft", "user-1")
      ).rejects.toThrow("Prisma deleteMany error");

      expect(mocks.documentDeleteMany).toHaveBeenCalledTimes(1);
    });
  });
});