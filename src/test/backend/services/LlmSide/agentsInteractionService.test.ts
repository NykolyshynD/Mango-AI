import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  callMessageAgent: vi.fn(),
  callExplanationAgent: vi.fn(),

  createDocument: vi.fn(),
  findAllDocumentsByUserId: vi.fn(),
  findDocumentByNameAndUserId: vi.fn(),
  deleteDocumentByName: vi.fn(),

  saveMessage: vi.fn(),

  unlinkFile: vi.fn(),
}));

vi.mock("../../../../backend/services/LlmSide/agentApiService.ts", () => ({
  AgentApiService: vi.fn().mockImplementation(() => ({
    callMessageAgent: mocks.callMessageAgent,
    callExplanationAgent: mocks.callExplanationAgent,
  })),
}));

vi.mock("../../../../backend/services/DataBaseLogic/documentsDbService.ts", () => ({
  DocumentDbService: vi.fn().mockImplementation(() => ({
    create: mocks.createDocument,
    findAllByUserId: mocks.findAllDocumentsByUserId,
    findByNameAndUserId: mocks.findDocumentByNameAndUserId,
    deleteByName: mocks.deleteDocumentByName,
  })),
}));

vi.mock("../../../../backend/services/DataBaseLogic/messageDbService.ts", () => ({
  MessageDbService: vi.fn().mockImplementation(() => ({
    save: mocks.saveMessage,
  })),
}));

vi.mock("fs", () => ({
  promises: {
    unlink: mocks.unlinkFile,
  },
}));

import { AgentInteractionService } from "../../../../backend/services/LlmSide/agentsInteractionService.ts";

describe("AgentInteractionService", () => {
  let service: AgentInteractionService;

  const user = {
    id: "user-1",
    username: "Danylo",
    email: "test@gmail.com",
    password: "password123",
  } as any;

  const createdAt = "2026-05-07T00:00:00.000Z";

  const baseAgentData = {
    success: true,
    userMessage: "User message",
    agentResponse: "Agent response",
    userData: {
      user_id: "user-1",
    },
  };

  beforeEach(() => {
    vi.clearAllMocks();
    service = new AgentInteractionService();
  });

  it("should save a normal message when no tool action is used", async () => {
    const agentData = {
      success: false,
      userMessage: "Hello",
      agentResponse: "Hi, how can I help?",
      userData: {
        user_id: "user-1",
      },
    };

    mocks.callMessageAgent.mockResolvedValue(agentData);

    const result = await service.callAgent(user, "Hello");

    expect(mocks.callMessageAgent).toHaveBeenCalledWith(user, "Hello");

    expect(mocks.saveMessage).toHaveBeenCalledWith({
      userQuestion: "Hello",
      agentResponse: "Hi, how can I help?",
      userId: "user-1",
    });

    expect(result).toEqual({
      userMessage: "Hello",
      agentResponse: "Hi, how can I help?",
    });
  });

  it("should handle create_document action", async () => {
    const agentData = {
      ...baseAgentData,
      toolName: "create_document",
      userMessage: "Create document about Canada",
      agentResponse: "Document created",
      specialData: {
        topic: "Canada",
        filePath: "/documents/canada.pdf",
        content: "Canada content",
        html: "<html></html>",
      },
    };

    const createdDocument = {
      id: "doc-1",
      name: "Canada",
      path: "/documents/canada.pdf",
      content: "Canada content",
      html: "<html></html>",
      userId: "user-1",
      createdAt,
    };

    mocks.callMessageAgent.mockResolvedValue(agentData);
    mocks.createDocument.mockResolvedValue(createdDocument);

    const result = await service.callAgent(user, "Create document about Canada");

    expect(mocks.createDocument).toHaveBeenCalledWith({
      name: "Canada",
      path: "/documents/canada.pdf",
      content: "Canada content",
      html: "<html></html>",
      userId: "user-1",
    });

    expect(mocks.saveMessage).toHaveBeenCalledWith({
      userQuestion: "Create document about Canada",
      agentResponse: "Document created",
      userId: "user-1",
      specialData: {
        type: "create_document",
        name: "Canada",
        path: "/documents/canada.pdf",
        createdAt,
      },
    });

    expect(result).toEqual({
      userMessage: "Create document about Canada",
      agentResponse: "Document created",
    });
  });

  it("should handle list_documents action", async () => {
    const agentData = {
      ...baseAgentData,
      toolName: "list_documents",
      userMessage: "List my documents",
      agentResponse: "Here are your documents",
    };

    const documents = [
      {
        id: "doc-1",
        name: "Canada",
        path: "/documents/canada.pdf",
        createdAt,
      },
      {
        id: "doc-2",
        name: "Barbie",
        path: "/documents/barbie.pdf",
        createdAt: "2026-05-06T00:00:00.000Z",
      },
    ];

    mocks.callMessageAgent.mockResolvedValue(agentData);
    mocks.findAllDocumentsByUserId.mockResolvedValue(documents);

    const result = await service.callAgent(user, "List my documents");

    expect(mocks.findAllDocumentsByUserId).toHaveBeenCalledWith("user-1");

    expect(mocks.saveMessage).toHaveBeenCalledWith({
      userQuestion: "List my documents",
      agentResponse: "Here are your documents",
      userId: "user-1",
      specialData: {
        type: "list_documents",
        documents: [
          {
            name: "Canada",
            path: "/documents/canada.pdf",
            createdAt,
          },
          {
            name: "Barbie",
            path: "/documents/barbie.pdf",
            createdAt: "2026-05-06T00:00:00.000Z",
          },
        ],
      },
    });

    expect(result).toEqual({
      userMessage: "List my documents",
      agentResponse: "Here are your documents",
      userDocuments: documents,
    });
  });

  it("should handle delete_document action successfully", async () => {
    const agentData = {
      ...baseAgentData,
      toolName: "delete_document",
      userMessage: "Delete Canada",
      agentResponse: "Document deleted",
      specialData: {
        fileName: "Canada",
      },
    };

    const foundDocument = {
      id: "doc-1",
      name: "Canada",
      path: "/documents/canada.pdf",
      content: "Canada content",
      userId: "user-1",
    };

    mocks.callMessageAgent.mockResolvedValue(agentData);
    mocks.findDocumentByNameAndUserId.mockResolvedValue(foundDocument);
    mocks.deleteDocumentByName.mockResolvedValue(1);
    mocks.unlinkFile.mockResolvedValue(undefined);

    const result = await service.callAgent(user, "Delete Canada");

    expect(mocks.findDocumentByNameAndUserId).toHaveBeenCalledWith(
      "Canada",
      "user-1"
    );

    expect(mocks.deleteDocumentByName).toHaveBeenCalledWith(
      "Canada",
      "user-1"
    );

    expect(mocks.unlinkFile).toHaveBeenCalledWith("/documents/canada.pdf");

    expect(mocks.saveMessage).toHaveBeenCalledWith({
      userQuestion: "Delete Canada",
      agentResponse: "Document deleted",
      userId: "user-1",
    });

    expect(result).toEqual({
      userMessage: "Delete Canada",
      agentResponse: "Document deleted",
    });
  });

  it("should save message and throw error if delete_document target does not exist", async () => {
    const agentData = {
      ...baseAgentData,
      toolName: "delete_document",
      userMessage: "Delete Unknown",
      agentResponse: "Document deleted",
      specialData: {
        fileName: "Unknown",
      },
    };

    mocks.callMessageAgent.mockResolvedValue(agentData);
    mocks.findDocumentByNameAndUserId.mockResolvedValue(null);

    await expect(service.callAgent(user, "Delete Unknown")).rejects.toThrow(
      "document by name: Unknown not found"
    );

    expect(mocks.saveMessage).toHaveBeenCalledWith({
      userQuestion: "Delete Unknown",
      agentResponse: "Document deleted",
      userId: "user-1",
    });

    expect(mocks.deleteDocumentByName).not.toHaveBeenCalled();
    expect(mocks.unlinkFile).not.toHaveBeenCalled();
  });

  it("should handle explain_document action successfully", async () => {
    const agentData = {
      ...baseAgentData,
      toolName: "explain_document",
      userMessage: "Explain Canada",
      agentResponse: "I will explain it",
      documentName: "Canada",
    };

    const foundDocument = {
      id: "doc-1",
      name: "Canada",
      content: "Canada is a country in North America.",
      path: "/documents/canada.pdf",
      userId: "user-1",
    };

    mocks.callMessageAgent.mockResolvedValue(agentData);
    mocks.findDocumentByNameAndUserId.mockResolvedValue(foundDocument);
    mocks.callExplanationAgent.mockResolvedValue("Canada explanation");

    const result = await service.callAgent(user, "Explain Canada");

    expect(mocks.findDocumentByNameAndUserId).toHaveBeenCalledWith(
      "Canada",
      "user-1"
    );

    expect(mocks.callExplanationAgent).toHaveBeenCalledWith(
      "Explain Canada",
      "Canada is a country in North America."
    );

    expect(mocks.saveMessage).toHaveBeenCalledWith({
      userQuestion: "Explain Canada",
      agentResponse: "Canada explanation",
      userId: "user-1",
    });

    expect(result).toEqual({
      userMessage: "Explain Canada",
      agentResponse: "Canada explanation",
    });
  });

  it("should throw error if explain_document has no documentName", async () => {
    const agentData = {
      ...baseAgentData,
      toolName: "explain_document",
      userMessage: "Explain document",
      agentResponse: "I will explain it",
      documentName: undefined,
    };

    mocks.callMessageAgent.mockResolvedValue(agentData);

    await expect(service.callAgent(user, "Explain document")).rejects.toThrow(
      "documentName is missing"
    );

    expect(mocks.findDocumentByNameAndUserId).not.toHaveBeenCalled();
    expect(mocks.callExplanationAgent).not.toHaveBeenCalled();
    expect(mocks.saveMessage).not.toHaveBeenCalled();
  });

  it("should throw error if explain_document has no userId", async () => {
    const agentData = {
      success: true,
      toolName: "explain_document",
      userMessage: "Explain Canada",
      agentResponse: "I will explain it",
      documentName: "Canada",
      userData: {},
    };

    mocks.callMessageAgent.mockResolvedValue(agentData);

    await expect(service.callAgent(user, "Explain Canada")).rejects.toThrow(
      "userId is missing"
    );

    expect(mocks.findDocumentByNameAndUserId).not.toHaveBeenCalled();
    expect(mocks.callExplanationAgent).not.toHaveBeenCalled();
    expect(mocks.saveMessage).not.toHaveBeenCalled();
  });

  it("should throw error if explain_document target does not exist", async () => {
    const agentData = {
      ...baseAgentData,
      toolName: "explain_document",
      userMessage: "Explain Unknown",
      agentResponse: "I will explain it",
      documentName: "Unknown",
    };

    mocks.callMessageAgent.mockResolvedValue(agentData);
    mocks.findDocumentByNameAndUserId.mockResolvedValue(null);

    await expect(service.callAgent(user, "Explain Unknown")).rejects.toThrow(
      "document with this name: Unknown does not exist"
    );

    expect(mocks.callExplanationAgent).not.toHaveBeenCalled();
    expect(mocks.saveMessage).not.toHaveBeenCalled();
  });

  it("should handle create_document_with_user_styles action", async () => {
    const styleTemplate = {
      theme: "nature",
      colors: {
        primary: "#14532d",
      },
    };

    const agentData = {
      ...baseAgentData,
      toolName: "create_document_with_user_styles",
      userMessage: "Create styled document about Canada",
      agentResponse: "Styled document created",
      specialData: {
        topic: "Canada Nature",
        filePath: "/documents/canada-nature.pdf",
        content: "Canada nature content",
        html: "<html></html>",
        styleTemplete: styleTemplate,
      },
    };

    const createdDocument = {
      id: "doc-1",
      name: "Canada Nature",
      path: "/documents/canada-nature.pdf",
      content: "Canada nature content",
      html: "<html></html>",
      userId: "user-1",
      designSpecification: styleTemplate,
      createdAt,
    };

    mocks.callMessageAgent.mockResolvedValue(agentData);
    mocks.createDocument.mockResolvedValue(createdDocument);

    const result = await service.callAgent(
      user,
      "Create styled document about Canada"
    );

    expect(mocks.createDocument).toHaveBeenCalledWith({
      name: "Canada Nature",
      path: "/documents/canada-nature.pdf",
      content: "Canada nature content",
      html: "<html></html>",
      userId: "user-1",
      designSpecification: styleTemplate,
    });

    expect(mocks.saveMessage).toHaveBeenCalledWith({
      userQuestion: "Create styled document about Canada",
      agentResponse: "Styled document created",
      userId: "user-1",
      specialData: {
        type: "create_document_with_user_styles",
        name: "Canada Nature",
        path: "/documents/canada-nature.pdf",
        createdAt,
      },
    });

    expect(result).toEqual({
      userMessage: "Create styled document about Canada",
      agentResponse: "Styled document created",
    });
  });

  it("should throw error if fallback message data is invalid", async () => {
    const agentData = {
      success: false,
      userMessage: "Hello",
      agentResponse: "Hi",
      userData: {},
    };

    mocks.callMessageAgent.mockResolvedValue(agentData);

    await expect(service.callAgent(user, "Hello")).rejects.toThrow(
      "Cannot save message: invalid agent response structure"
    );

    expect(mocks.saveMessage).not.toHaveBeenCalled();
  });
});