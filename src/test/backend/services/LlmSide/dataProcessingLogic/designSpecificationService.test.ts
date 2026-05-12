import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  createDesignSpecification: vi.fn(),

  dbCreate: vi.fn(),
  dbDeleteByNameAndUserId: vi.fn(),
  dbFindAllByUserId: vi.fn(),
  dbFindByNameAndUserId: vi.fn(),
}));

vi.mock("../../../../../backend/services/LlmSide/agentApiService.ts", () => ({
  AgentApiService: vi.fn().mockImplementation(() => ({
    createDesignSpecification: mocks.createDesignSpecification,
  })),
}));

vi.mock(
  "../../../../../backend/services/DataBaseLogic/designSpecificationDbservice.ts",
  () => ({
    DesignSpecificationDbService: vi.fn().mockImplementation(() => ({
      create: mocks.dbCreate,
      deleteByNameAndUserId: mocks.dbDeleteByNameAndUserId,
      findAllByUserId: mocks.dbFindAllByUserId,
      findByNameAndUserId: mocks.dbFindByNameAndUserId,
    })),
  })
);

import { DesignTemplateService } from "../../../../../backend/services/LlmSide/dataProcessingLogic/designSpecificationService.ts";

describe("DesignTemplateService", () => {
  let designTemplateService: DesignTemplateService;

  beforeEach(() => {
    vi.clearAllMocks();
    designTemplateService = new DesignTemplateService();
  });

  describe("create", () => {
    it("should create a design specification template successfully", async () => {
      const userId = "user-1";
      const name = "Nature Template";
      const userPrompt =
        "Create a soft green nature-inspired design template";

      const generatedSpecification = {
        theme: "nature",
        colors: {
          primary: "#14532d",
          background: "#f0fdf4",
        },
        typography: {
          headingFont: "Playfair Display",
          bodyFont: "Inter",
        },
      };

      const createdTemplate = {
        id: "template-1",
        userId,
        name,
        specification: generatedSpecification,
      };

      mocks.createDesignSpecification.mockResolvedValue(generatedSpecification);
      mocks.dbCreate.mockResolvedValue(createdTemplate);

      const result = await designTemplateService.create(
        userId,
        name,
        userPrompt
      );

      expect(mocks.createDesignSpecification).toHaveBeenCalledTimes(1);
      expect(mocks.createDesignSpecification).toHaveBeenCalledWith(userPrompt);

      expect(mocks.dbCreate).toHaveBeenCalledTimes(1);
      expect(mocks.dbCreate).toHaveBeenCalledWith({
        userId,
        name,
        specification: generatedSpecification,
      });

      expect(result).toEqual(createdTemplate);
    });

    it("should throw error if agent service fails while creating specification", async () => {
      mocks.createDesignSpecification.mockRejectedValue(
        new Error("LLM service failed")
      );

      await expect(
        designTemplateService.create(
          "user-1",
          "Broken Template",
          "Create template"
        )
      ).rejects.toThrow("LLM service failed");

      expect(mocks.createDesignSpecification).toHaveBeenCalledTimes(1);
      expect(mocks.dbCreate).not.toHaveBeenCalled();
    });

    it("should throw error if database create fails", async () => {
      const generatedSpecification = {
        theme: "cyberpunk",
      };

      mocks.createDesignSpecification.mockResolvedValue(generatedSpecification);
      mocks.dbCreate.mockRejectedValue(new Error("Database create failed"));

      await expect(
        designTemplateService.create(
          "user-1",
          "Cyberpunk Template",
          "Create cyberpunk template"
        )
      ).rejects.toThrow("Database create failed");

      expect(mocks.createDesignSpecification).toHaveBeenCalledTimes(1);

      expect(mocks.dbCreate).toHaveBeenCalledWith({
        userId: "user-1",
        name: "Cyberpunk Template",
        specification: generatedSpecification,
      });
    });
  });

  describe("delete", () => {
    it("should delete a design specification template by name and userId", async () => {
      const deletedResult = {
        count: 1,
      };

      mocks.dbDeleteByNameAndUserId.mockResolvedValue(deletedResult);

      const result = await designTemplateService.delete(
        "Nature Template",
        "user-1"
      );

      expect(mocks.dbDeleteByNameAndUserId).toHaveBeenCalledTimes(1);
      expect(mocks.dbDeleteByNameAndUserId).toHaveBeenCalledWith(
        "Nature Template",
        "user-1"
      );

      expect(result).toEqual(deletedResult);
    });

    it("should return count 0 if template was not found during delete", async () => {
      const deletedResult = {
        count: 0,
      };

      mocks.dbDeleteByNameAndUserId.mockResolvedValue(deletedResult);

      const result = await designTemplateService.delete(
        "Unknown Template",
        "user-1"
      );

      expect(mocks.dbDeleteByNameAndUserId).toHaveBeenCalledWith(
        "Unknown Template",
        "user-1"
      );

      expect(result).toEqual(deletedResult);
    });

    it("should throw error if delete fails", async () => {
      mocks.dbDeleteByNameAndUserId.mockRejectedValue(
        new Error("Database delete failed")
      );

      await expect(
        designTemplateService.delete("Nature Template", "user-1")
      ).rejects.toThrow("Database delete failed");

      expect(mocks.dbDeleteByNameAndUserId).toHaveBeenCalledTimes(1);
    });
  });

  describe("findAll", () => {
    it("should find all design specification templates by userId", async () => {
      const templates = [
        {
          id: "template-1",
          userId: "user-1",
          name: "Nature Template",
          specification: {
            theme: "nature",
          },
        },
        {
          id: "template-2",
          userId: "user-1",
          name: "Luxury Template",
          specification: {
            theme: "luxury",
          },
        },
      ];

      mocks.dbFindAllByUserId.mockResolvedValue(templates);

      const result = await designTemplateService.findAll("user-1");

      expect(mocks.dbFindAllByUserId).toHaveBeenCalledTimes(1);
      expect(mocks.dbFindAllByUserId).toHaveBeenCalledWith("user-1");

      expect(result).toEqual(templates);
    });

    it("should return empty array if user has no templates", async () => {
      mocks.dbFindAllByUserId.mockResolvedValue([]);

      const result = await designTemplateService.findAll("user-1");

      expect(mocks.dbFindAllByUserId).toHaveBeenCalledWith("user-1");
      expect(result).toEqual([]);
    });

    it("should throw error if findAll fails", async () => {
      mocks.dbFindAllByUserId.mockRejectedValue(
        new Error("Database findAll failed")
      );

      await expect(designTemplateService.findAll("user-1")).rejects.toThrow(
        "Database findAll failed"
      );

      expect(mocks.dbFindAllByUserId).toHaveBeenCalledTimes(1);
    });
  });

  describe("findOne", () => {
    it("should find one design specification template by name and userId", async () => {
      const template = {
        id: "template-1",
        userId: "user-1",
        name: "Nature Template",
        specification: {
          theme: "nature",
        },
      };

      mocks.dbFindByNameAndUserId.mockResolvedValue(template);

      const result = await designTemplateService.findOne(
        "Nature Template",
        "user-1"
      );

      expect(mocks.dbFindByNameAndUserId).toHaveBeenCalledTimes(1);
      expect(mocks.dbFindByNameAndUserId).toHaveBeenCalledWith(
        "Nature Template",
        "user-1"
      );

      expect(result).toEqual(template);
    });

    it("should return null if template was not found", async () => {
      mocks.dbFindByNameAndUserId.mockResolvedValue(null);

      const result = await designTemplateService.findOne(
        "Unknown Template",
        "user-1"
      );

      expect(mocks.dbFindByNameAndUserId).toHaveBeenCalledWith(
        "Unknown Template",
        "user-1"
      );

      expect(result).toBeNull();
    });

    it("should throw error if findOne fails", async () => {
      mocks.dbFindByNameAndUserId.mockRejectedValue(
        new Error("Database findOne failed")
      );

      await expect(
        designTemplateService.findOne("Nature Template", "user-1")
      ).rejects.toThrow("Database findOne failed");

      expect(mocks.dbFindByNameAndUserId).toHaveBeenCalledTimes(1);
    });
  });
});