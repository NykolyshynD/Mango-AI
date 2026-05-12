import express from "express";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  findAllByUserId: vi.fn(),
  create: vi.fn(),
  deleteByName: vi.fn(),

  authToken: vi.fn((req: any, _res: any, next: any) => {
    req.user = { id: "user-1", email: "test@gmail.com" };
    next();
  }),

  createFromExisting: vi.fn((_req: any, res: any) => {
    return res.status(201).json({
      success: true,
      data: { message: "created from existing template" },
    });
  }),

  createFromUserTemplate: vi.fn((_req: any, res: any) => {
    return res.status(201).json({
      success: true,
      data: { message: "created from user template" },
    });
  }),
}));

vi.mock("../../../backend/controllers/security.controller.ts", () => ({
  SecurityController: vi.fn().mockImplementation(() => ({
    authToken: mocks.authToken,
  })),
}));

vi.mock("../../../backend/controllers/agentInteractionController.ts", () => ({
  AgentInteractionController: vi.fn().mockImplementation(() => ({
    createDocumentByUsingDesignSpecoficationFromExistingDocument:
      mocks.createFromExisting,
    createDocumentByUsingUserDesignTemplate: mocks.createFromUserTemplate,
  })),
}));

vi.mock("../../../backend/services/DataBaseLogic/documentsDbService.ts", () => ({
  DocumentDbService: vi.fn().mockImplementation(() => ({
    findAllByUserId: mocks.findAllByUserId,
    create: mocks.create,
    deleteByName: mocks.deleteByName,
  })),
}));

import { documentRoutes } from "../../../backend/routes/documentRoutes.ts";
import { DocumentController } from "../../../backend/controllers/documentController.ts";

function createTestApp() {
  const app = express();

  app.use(express.json());
  app.use("/documents", documentRoutes);

  return app;
}

function createMockResponse() {
  const res: any = {};

  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);

  return res;
}

describe("documentRoutes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("GET /documents should return all user documents", async () => {
    const app = createTestApp();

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

    mocks.findAllByUserId.mockResolvedValue(documents);

    const response = await request(app).get("/documents");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      success: true,
      data: documents,
    });

    expect(mocks.authToken).toHaveBeenCalledTimes(1);
    expect(mocks.findAllByUserId).toHaveBeenCalledWith("user-1");
  });

  it("GET /documents should return 404 if service throws error", async () => {
    const app = createTestApp();

    mocks.findAllByUserId.mockRejectedValue(new Error("Database error"));

    const response = await request(app).get("/documents");

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      success: false,
      msg: "Error: Database error",
    });
  });

  it("POST /documents/from-existing-template should call agent controller", async () => {
    const app = createTestApp();

    const response = await request(app)
      .post("/documents/from-existing-template")
      .send({
        message: "Create document using existing design",
        documentName: "Canada",
      });

    expect(response.status).toBe(201);
    expect(response.body).toEqual({
      success: true,
      data: {
        message: "created from existing template",
      },
    });

    expect(mocks.authToken).toHaveBeenCalledTimes(1);
    expect(mocks.createFromExisting).toHaveBeenCalledTimes(1);
  });

  it("POST /documents/from-user-template should call agent controller", async () => {
    const app = createTestApp();

    const response = await request(app)
      .post("/documents/from-user-template")
      .send({
        message: "Create document with pink Barbie style",
        designTemplate: {
          color: "pink",
        },
      });

    expect(response.status).toBe(201);
    expect(response.body).toEqual({
      success: true,
      data: {
        message: "created from user template",
      },
    });

    expect(mocks.authToken).toHaveBeenCalledTimes(1);
    expect(mocks.createFromUserTemplate).toHaveBeenCalledTimes(1);
  });
});

describe("DocumentController", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("createDocument should create document successfully", async () => {
    const controller = new DocumentController();

    const req: any = {
      user: {
        id: "user-1",
      },
      body: {
        name: "Crystal Craft",
        path: "/documents/crystal-craft.pdf",
        content: "document content",
        html: "<html></html>",
      },
    };

    const res = createMockResponse();

    const createdDocument = {
      id: "doc-1",
      name: "Crystal Craft",
      path: "/documents/crystal-craft.pdf",
      content: "document content",
      html: "<html></html>",
      userId: "user-1",
    };

    mocks.create.mockResolvedValue(createdDocument);

    await controller.createDocument(req, res);

    expect(mocks.create).toHaveBeenCalledWith({
      name: "Crystal Craft",
      path: "/documents/crystal-craft.pdf",
      content: "document content",
      html: "<html></html>",
      userId: "user-1",
    });

    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith({
      success: true,
      data: createdDocument,
    });
  });

  it("createDocument should return 409 if service throws error", async () => {
    const controller = new DocumentController();

    const req: any = {
      user: {
        id: "user-1",
      },
      body: {
        name: "Broken Document",
        path: "/documents/broken.pdf",
        content: "content",
        html: "<html></html>",
      },
    };

    const res = createMockResponse();

    mocks.create.mockRejectedValue(new Error("Create failed"));

    await controller.createDocument(req, res);

    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      msg: "Error: Create failed",
    });
  });

  it("deleteDocument should delete document successfully", async () => {
    const controller = new DocumentController();

    const req: any = {
      user: {
        id: "user-1",
      },
      body: {
        documentName: "Crystal Craft",
      },
    };

    const res = createMockResponse();

    mocks.deleteByName.mockResolvedValue(1);

    await controller.deleteDocument(req, res);

    expect(mocks.deleteByName).toHaveBeenCalledWith("Crystal Craft", "user-1");

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      success: true,
      deletedCount: 1,
    });
  });

  it("deleteDocument should return 404 if document was not found", async () => {
    const controller = new DocumentController();

    const req: any = {
      user: {
        id: "user-1",
      },
      body: {
        documentName: "Unknown Document",
      },
    };

    const res = createMockResponse();

    mocks.deleteByName.mockResolvedValue(0);

    await controller.deleteDocument(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      msg: "Document 'Unknown Document' not found",
    });
  });

  it("deleteDocument should return 409 if service throws error", async () => {
    const controller = new DocumentController();

    const req: any = {
      user: {
        id: "user-1",
      },
      body: {
        documentName: "Crystal Craft",
      },
    };

    const res = createMockResponse();

    mocks.deleteByName.mockRejectedValue(new Error("Delete failed"));

    await controller.deleteDocument(req, res);

    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      msg: "Error: Delete failed",
    });
  });
});