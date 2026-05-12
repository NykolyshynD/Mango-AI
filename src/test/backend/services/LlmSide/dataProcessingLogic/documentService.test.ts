import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  documentFindByNameAndUserId: vi.fn(),
  documentCreate: vi.fn(),

  designSpecificationFindByNameAndUserId: vi.fn(),

  userFindById: vi.fn(),

  createDocumentByUsingDesignSpecification: vi.fn(),
}));

vi.mock("../../../../../backend/configs/prismaConfig.ts", () => ({
  prisma: {},
}));

vi.mock("../../../../../backend/services/DataBaseLogic/documentsDbService.ts", () => ({
  DocumentDbService: vi.fn().mockImplementation(() => ({
    findByNameAndUserId: mocks.documentFindByNameAndUserId,
    create: mocks.documentCreate,
  })),
}));

vi.mock(
  "../../../../../backend/services/DataBaseLogic/designSpecificationDbservice.ts",
  () => ({
    DesignSpecificationDbService: vi.fn().mockImplementation(() => ({
      findByNameAndUserId: mocks.designSpecificationFindByNameAndUserId,
    })),
  })
);

vi.mock("../../../../../backend/services/DataBaseLogic/userDbService.ts", () => ({
  UserDbService: vi.fn().mockImplementation(() => ({
    findById: mocks.userFindById,
  })),
}));

vi.mock("../../../../../backend/services/LlmSide/agentApiService.ts", () => ({
  AgentApiService: vi.fn().mockImplementation(() => ({
    createDocumentByUsingDesignSpecification:
      mocks.createDocumentByUsingDesignSpecification,
  })),
}));

import { DocumentService } from "../../../../../backend/services/LlmSide/dataProcessingLogic/documentService.ts";

describe("DocumentService", () => {
  let documentService: DocumentService;

  const user = {
    id: "user-1",
    username: "Danylo",
    email: "test@gmail.com",
    password: "password123",
  };

  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, "log").mockImplementation(() => {});
    documentService = new DocumentService();
  });

  describe("createByUsingUsertempleteFromDocument", () => {
    it("should create document using design specification from existing document", async () => {
      const existingDocument = {
        id: "doc-1",
        name: "Old Canada Document",
        path: "/documents/old-canada.pdf",
        content: "Old content",
        html: "<html></html>",
        userId: "user-1",
        designSpecification: {
          theme: "nature",
          colors: {
            primary: "#14532d",
          },
        },
      };

      const agentResponse = {
        data: {
          topic: "New Canada Document",
          filePath: "/documents/new-canada.pdf",
          content: "New Canada content",
          html: "<html>New</html>",
          styleTemplete: {
            theme: "nature",
          },
        },
      };

      const createdDocument = {
        id: "doc-2",
        name: "New Canada Document",
        path: "/documents/new-canada.pdf",
        content: "New Canada content",
        html: "<html>New</html>",
        userId: "user-1",
        designSpecification: {
          theme: "nature",
        },
      };

      mocks.documentFindByNameAndUserId.mockResolvedValue(existingDocument);
      mocks.userFindById.mockResolvedValue(user);
      mocks.createDocumentByUsingDesignSpecification.mockResolvedValue(agentResponse);
      mocks.documentCreate.mockResolvedValue(createdDocument);

      const result = await documentService.createByUsingUsertempleteFromDocument(
        "Old Canada Document",
        "user-1",
        "Create a new document using this style"
      );

      expect(mocks.documentFindByNameAndUserId).toHaveBeenCalledWith(
        "Old Canada Document",
        "user-1"
      );

      expect(mocks.userFindById).toHaveBeenCalledWith("user-1");

      expect(mocks.createDocumentByUsingDesignSpecification).toHaveBeenCalledWith(
        user,
        "Create a new document using this style",
        JSON.stringify(existingDocument.designSpecification)
      );

      expect(mocks.documentCreate).toHaveBeenCalledWith({
        name: "New Canada Document",
        path: "/documents/new-canada.pdf",
        content: "New Canada content",
        html: "<html>New</html>",
        userId: "user-1",
        designSpecification: {
          theme: "nature",
        },
      });

      expect(result).toEqual(createdDocument);
    });

    it("should throw error if user does not exist", async () => {
      mocks.documentFindByNameAndUserId.mockResolvedValue({
        id: "doc-1",
        name: "Canada",
        designSpecification: {
          theme: "nature",
        },
      });

      mocks.userFindById.mockResolvedValue(null);

      await expect(
        documentService.createByUsingUsertempleteFromDocument(
          "Canada",
          "user-1",
          "Create document"
        )
      ).rejects.toThrow("User with id user-1 not found");

      expect(mocks.createDocumentByUsingDesignSpecification).not.toHaveBeenCalled();
      expect(mocks.documentCreate).not.toHaveBeenCalled();
    });

    it("should throw error if existing document does not exist", async () => {
      mocks.documentFindByNameAndUserId.mockResolvedValue(null);
      mocks.userFindById.mockResolvedValue(user);

      await expect(
        documentService.createByUsingUsertempleteFromDocument(
          "Unknown Document",
          "user-1",
          "Create document"
        )
      ).rejects.toThrow('Document with name "Unknown Document" not found');

      expect(mocks.createDocumentByUsingDesignSpecification).not.toHaveBeenCalled();
      expect(mocks.documentCreate).not.toHaveBeenCalled();
    });
  });

  describe("createByUsingCustomTemplate", () => {
    it("should create document using custom design template", async () => {
      const existingTemplate = {
        id: "template-1",
        name: "Nature Template",
        userId: "user-1",
        specification: {
          theme: "nature",
          colors: {
            primary: "#14532d",
          },
        },
      };

      const agentResponse = {
        topic: "Forest Document",
        path: "/documents/forest.pdf",
        content: {
          sections: [
            {
              title: "Forest",
              content: "Forest content",
            },
          ],
        },
        html: "<html>Forest</html>",
        designSpecification: {
          theme: "nature",
        },
      };

      const createdDocument = {
        id: "doc-1",
        name: "Forest Document",
        path: "/documents/forest.pdf",
        content: JSON.stringify(agentResponse.content),
        html: "<html>Forest</html>",
        userId: "user-1",
        designSpecification: {
          theme: "nature",
        },
      };

      mocks.designSpecificationFindByNameAndUserId.mockResolvedValue(
        existingTemplate
      );
      mocks.userFindById.mockResolvedValue(user);
      mocks.createDocumentByUsingDesignSpecification.mockResolvedValue(
        agentResponse
      );
      mocks.documentCreate.mockResolvedValue(createdDocument);

      const result = await documentService.createByUsingCustomTemplate(
        "Nature Template",
        "user-1",
        "Create a forest document"
      );

      expect(mocks.designSpecificationFindByNameAndUserId).toHaveBeenCalledWith(
        "Nature Template",
        "user-1"
      );

      expect(mocks.userFindById).toHaveBeenCalledWith("user-1");

      expect(mocks.createDocumentByUsingDesignSpecification).toHaveBeenCalledWith(
        user,
        "Create a forest document",
        JSON.stringify(existingTemplate)
      );

      expect(mocks.documentCreate).toHaveBeenCalledWith({
        name: "Forest Document",
        path: "/documents/forest.pdf",
        content: JSON.stringify(agentResponse.content),
        html: "<html>Forest</html>",
        userId: "user-1",
        designSpecification: {
          theme: "nature",
        },
      });

      expect(result).toEqual(createdDocument);
    });

    it("should throw error if user does not exist", async () => {
      mocks.designSpecificationFindByNameAndUserId.mockResolvedValue({
        id: "template-1",
        name: "Nature Template",
      });

      mocks.userFindById.mockResolvedValue(null);

      await expect(
        documentService.createByUsingCustomTemplate(
          "Nature Template",
          "user-1",
          "Create document"
        )
      ).rejects.toThrow("User with id user-1 not found");

      expect(mocks.createDocumentByUsingDesignSpecification).not.toHaveBeenCalled();
      expect(mocks.documentCreate).not.toHaveBeenCalled();
    });

    it("should throw error if template does not exist", async () => {
      mocks.designSpecificationFindByNameAndUserId.mockResolvedValue(null);
      mocks.userFindById.mockResolvedValue(user);

      await expect(
        documentService.createByUsingCustomTemplate(
          "Unknown Template",
          "user-1",
          "Create document"
        )
      ).rejects.toThrow('Template with name "Unknown Template" not found');

      expect(mocks.createDocumentByUsingDesignSpecification).not.toHaveBeenCalled();
      expect(mocks.documentCreate).not.toHaveBeenCalled();
    });
  });

  describe("validateRes through public methods", () => {
    it("should throw error if agent response is empty", async () => {
      mocks.designSpecificationFindByNameAndUserId.mockResolvedValue({
        id: "template-1",
        name: "Nature Template",
      });

      mocks.userFindById.mockResolvedValue(user);
      mocks.createDocumentByUsingDesignSpecification.mockResolvedValue(null);

      await expect(
        documentService.createByUsingCustomTemplate(
          "Nature Template",
          "user-1",
          "Create document"
        )
      ).rejects.toThrow("Agent response is empty");

      expect(mocks.documentCreate).not.toHaveBeenCalled();
    });

    it("should throw error if agent response is missing topic", async () => {
      mocks.designSpecificationFindByNameAndUserId.mockResolvedValue({
        id: "template-1",
        name: "Nature Template",
      });

      mocks.userFindById.mockResolvedValue(user);
      mocks.createDocumentByUsingDesignSpecification.mockResolvedValue({
        data: {
          filePath: "/documents/test.pdf",
          content: "content",
          html: "<html></html>",
        },
      });

      await expect(
        documentService.createByUsingCustomTemplate(
          "Nature Template",
          "user-1",
          "Create document"
        )
      ).rejects.toThrow("Agent response is missing topic");

      expect(mocks.documentCreate).not.toHaveBeenCalled();
    });

    it("should throw error if agent response is missing filePath", async () => {
      mocks.designSpecificationFindByNameAndUserId.mockResolvedValue({
        id: "template-1",
        name: "Nature Template",
      });

      mocks.userFindById.mockResolvedValue(user);
      mocks.createDocumentByUsingDesignSpecification.mockResolvedValue({
        data: {
          topic: "Test Document",
          content: "content",
          html: "<html></html>",
        },
      });

      await expect(
        documentService.createByUsingCustomTemplate(
          "Nature Template",
          "user-1",
          "Create document"
        )
      ).rejects.toThrow("Agent response is missing filePath");

      expect(mocks.documentCreate).not.toHaveBeenCalled();
    });

    it("should normalize name/documentName and path from agent response", async () => {
      mocks.designSpecificationFindByNameAndUserId.mockResolvedValue({
        id: "template-1",
        name: "Nature Template",
      });

      mocks.userFindById.mockResolvedValue(user);

      mocks.createDocumentByUsingDesignSpecification.mockResolvedValue({
        data: {
          documentName: "Normalized Document",
          path: "/documents/normalized.pdf",
          content: ["section 1", "section 2"],
          design_specification: {
            theme: "minimal",
          },
        },
      });

      const createdDocument = {
        id: "doc-1",
        name: "Normalized Document",
        path: "/documents/normalized.pdf",
        content: JSON.stringify(["section 1", "section 2"]),
        html: "",
        userId: "user-1",
        designSpecification: {
          theme: "minimal",
        },
      };

      mocks.documentCreate.mockResolvedValue(createdDocument);

      const result = await documentService.createByUsingCustomTemplate(
        "Nature Template",
        "user-1",
        "Create document"
      );

      expect(mocks.documentCreate).toHaveBeenCalledWith({
        name: "Normalized Document",
        path: "/documents/normalized.pdf",
        content: JSON.stringify(["section 1", "section 2"]),
        html: "",
        userId: "user-1",
        designSpecification: {
          theme: "minimal",
        },
      });

      expect(result).toEqual(createdDocument);
    });
  });
});