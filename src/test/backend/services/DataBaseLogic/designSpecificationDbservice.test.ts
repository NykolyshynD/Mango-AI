import { beforeEach, describe, expect, it, vi } from "vitest";

import { DesignSpecificationDbService } from "../../../../backend/services/DataBaseLogic/designSpecificationDbservice.ts";

const mocks = vi.hoisted(() => ({
  designSpecificationCreate: vi.fn(),
  designSpecificationDeleteMany: vi.fn(),
  designSpecificationFindFirst: vi.fn(),
  designSpecificationFindMany: vi.fn(),
}));

vi.mock("../../../../backend/configs/prismaConfig.ts", () => ({
  prisma: {
    designSpecification: {
      create: mocks.designSpecificationCreate,
      deleteMany: mocks.designSpecificationDeleteMany,
      findFirst: mocks.designSpecificationFindFirst,
      findMany: mocks.designSpecificationFindMany,
    },
  },
}));

describe("DesignSpecificationDbService", () => {
  let designSpecificationDbService: DesignSpecificationDbService;

  beforeEach(() => {
    vi.clearAllMocks();
    designSpecificationDbService = new DesignSpecificationDbService();
  });

  describe("create", () => {
    it("should create design specification successfully", async () => {
      const specificationDto = {
        name: "Nature Template",
        userId: "user-1",
        specification: {
          theme: "nature",
          colors: {
            primary: "#14532d",
            background: "#f0fdf4",
          },
          typography: {
            headingFont: "Playfair Display",
            bodyFont: "Inter",
          },
        },
      };

      const createdSpecification = {
        id: "spec-1",
        ...specificationDto,
      };

      mocks.designSpecificationCreate.mockResolvedValue(createdSpecification);

      const result = await designSpecificationDbService.create(specificationDto);

      expect(mocks.designSpecificationCreate).toHaveBeenCalledTimes(1);
      expect(mocks.designSpecificationCreate).toHaveBeenCalledWith({
        data: specificationDto,
      });

      expect(result).toEqual(createdSpecification);
    });

    it("should throw error if create fails", async () => {
      const specificationDto = {
        name: "Broken Template",
        userId: "user-1",
        specification: {
          theme: "broken",
        },
      };

      mocks.designSpecificationCreate.mockRejectedValue(
        new Error("Prisma create error")
      );

      await expect(
        designSpecificationDbService.create(specificationDto)
      ).rejects.toThrow("Error: Prisma create error");

      expect(mocks.designSpecificationCreate).toHaveBeenCalledTimes(1);
      expect(mocks.designSpecificationCreate).toHaveBeenCalledWith({
        data: specificationDto,
      });
    });
  });

  describe("deleteByNameAndUserId", () => {
    it("should delete design specification by name and userId successfully", async () => {
      const deletedResult = {
        count: 1,
      };

      mocks.designSpecificationDeleteMany.mockResolvedValue(deletedResult);

      const result =
        await designSpecificationDbService.deleteByNameAndUserId(
          "Nature Template",
          "user-1"
        );

      expect(mocks.designSpecificationDeleteMany).toHaveBeenCalledTimes(1);
      expect(mocks.designSpecificationDeleteMany).toHaveBeenCalledWith({
        where: {
          name: "Nature Template",
          userId: "user-1",
        },
      });

      expect(result).toEqual(deletedResult);
    });

    it("should return count 0 if design specification was not found", async () => {
      const deletedResult = {
        count: 0,
      };

      mocks.designSpecificationDeleteMany.mockResolvedValue(deletedResult);

      const result =
        await designSpecificationDbService.deleteByNameAndUserId(
          "Unknown Template",
          "user-1"
        );

      expect(mocks.designSpecificationDeleteMany).toHaveBeenCalledTimes(1);
      expect(mocks.designSpecificationDeleteMany).toHaveBeenCalledWith({
        where: {
          name: "Unknown Template",
          userId: "user-1",
        },
      });

      expect(result).toEqual(deletedResult);
    });

    it("should throw error if deleteByNameAndUserId fails", async () => {
      mocks.designSpecificationDeleteMany.mockRejectedValue(
        new Error("Prisma deleteMany error")
      );

      await expect(
        designSpecificationDbService.deleteByNameAndUserId(
          "Nature Template",
          "user-1"
        )
      ).rejects.toThrow("Error: Prisma deleteMany error");

      expect(mocks.designSpecificationDeleteMany).toHaveBeenCalledTimes(1);
    });
  });

  describe("findByNameAndUserId", () => {
    it("should find design specification by name and userId successfully", async () => {
      const foundSpecification = {
        id: "spec-1",
        name: "Nature Template",
        userId: "user-1",
        specification: {
          theme: "nature",
          colors: {
            primary: "#14532d",
          },
        },
      };

      mocks.designSpecificationFindFirst.mockResolvedValue(foundSpecification);

      const result =
        await designSpecificationDbService.findByNameAndUserId(
          "Nature Template",
          "user-1"
        );

      expect(mocks.designSpecificationFindFirst).toHaveBeenCalledTimes(1);
      expect(mocks.designSpecificationFindFirst).toHaveBeenCalledWith({
        where: {
          name: "Nature Template",
          userId: "user-1",
        },
      });

      expect(result).toEqual(foundSpecification);
    });

    it("should return null if design specification was not found", async () => {
      mocks.designSpecificationFindFirst.mockResolvedValue(null);

      const result =
        await designSpecificationDbService.findByNameAndUserId(
          "Unknown Template",
          "user-1"
        );

      expect(mocks.designSpecificationFindFirst).toHaveBeenCalledTimes(1);
      expect(mocks.designSpecificationFindFirst).toHaveBeenCalledWith({
        where: {
          name: "Unknown Template",
          userId: "user-1",
        },
      });

      expect(result).toBeNull();
    });

    it("should throw error if findByNameAndUserId fails", async () => {
      mocks.designSpecificationFindFirst.mockRejectedValue(
        new Error("Prisma findFirst error")
      );

      await expect(
        designSpecificationDbService.findByNameAndUserId(
          "Nature Template",
          "user-1"
        )
      ).rejects.toThrow("Error: Prisma findFirst error");

      expect(mocks.designSpecificationFindFirst).toHaveBeenCalledTimes(1);
    });
  });

  describe("findAllByUserId", () => {
    it("should find all design specifications by userId successfully", async () => {
      const specifications = [
        {
          id: "spec-1",
          name: "Nature Template",
          userId: "user-1",
          specification: {
            theme: "nature",
          },
        },
        {
          id: "spec-2",
          name: "Cyberpunk Template",
          userId: "user-1",
          specification: {
            theme: "cyberpunk",
          },
        },
      ];

      mocks.designSpecificationFindMany.mockResolvedValue(specifications);

      const result = await designSpecificationDbService.findAllByUserId(
        "user-1"
      );

      expect(mocks.designSpecificationFindMany).toHaveBeenCalledTimes(1);
      expect(mocks.designSpecificationFindMany).toHaveBeenCalledWith({
        where: {
          userId: "user-1",
        },
      });

      expect(result).toEqual(specifications);
    });

    it("should return empty array if user has no design specifications", async () => {
      mocks.designSpecificationFindMany.mockResolvedValue([]);

      const result = await designSpecificationDbService.findAllByUserId(
        "user-1"
      );

      expect(mocks.designSpecificationFindMany).toHaveBeenCalledTimes(1);
      expect(mocks.designSpecificationFindMany).toHaveBeenCalledWith({
        where: {
          userId: "user-1",
        },
      });

      expect(result).toEqual([]);
    });

    it("should throw error if findAllByUserId fails", async () => {
      mocks.designSpecificationFindMany.mockRejectedValue(
        new Error("Prisma findMany error")
      );

      await expect(
        designSpecificationDbService.findAllByUserId("user-1")
      ).rejects.toThrow("Error: Prisma findMany error");

      expect(mocks.designSpecificationFindMany).toHaveBeenCalledTimes(1);
    });
  });
});