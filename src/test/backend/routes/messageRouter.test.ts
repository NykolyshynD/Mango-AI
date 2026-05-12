import express from "express";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  findAllByUserId: vi.fn(),

  authToken: vi.fn((req: any, _res: any, next: any) => {
    req.user = { id: "user-1", email: "test@gmail.com" };
    next();
  }),
}));

vi.mock("../../../backend/controllers/security.controller.ts", () => ({
  SecurityController: vi.fn().mockImplementation(() => ({
    authToken: mocks.authToken,
  })),
}));

vi.mock("../../../backend/services/DataBaseLogic/messageDbService.ts", () => ({
  MessageDbService: vi.fn().mockImplementation(() => ({
    findAllByUserId: mocks.findAllByUserId,
  })),
}));

import { messageRoutes } from "../../../backend/routes/messageRoutes.ts";
import { MessageController } from "../../../backend/controllers/messageController.ts";

function createTestApp() {
  const app = express();

  app.use(express.json());
  app.use("/messages", messageRoutes);

  return app;
}

function createMockResponse() {
  const res: any = {};

  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);

  return res;
}

describe("messageRoutes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("GET /messages should return all user messages", async () => {
    const app = createTestApp();

    const messages = [
      {
        id: "message-1",
        userQuestion: "Create document about Canada",
        agentResponse: "Document created successfully",
        userId: "user-1",
      },
      {
        id: "message-2",
        userQuestion: "Explain document Barbie",
        agentResponse: "This document is about Barbie",
        userId: "user-1",
      },
    ];

    mocks.findAllByUserId.mockResolvedValue(messages);

    const response = await request(app).get("/messages");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      success: true,
      data: messages,
    });

    expect(mocks.authToken).toHaveBeenCalledTimes(1);
    expect(mocks.findAllByUserId).toHaveBeenCalledWith("user-1");
  });

  it("GET /messages should return 409 if service throws error", async () => {
    const app = createTestApp();

    mocks.findAllByUserId.mockRejectedValue(new Error("Database error"));

    const response = await request(app).get("/messages");

    expect(response.status).toBe(409);
    expect(response.body).toEqual({
      success: false,
      msg: "Error: Database error",
    });

    expect(mocks.authToken).toHaveBeenCalledTimes(1);
    expect(mocks.findAllByUserId).toHaveBeenCalledWith("user-1");
  });
});

describe("MessageController", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("getAllMessages should return all messages successfully", async () => {
    const controller = new MessageController();

    const req: any = {
      user: {
        id: "user-1",
      },
    };

    const res = createMockResponse();

    const messages = [
      {
        id: "message-1",
        userQuestion: "Create a document",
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

    mocks.findAllByUserId.mockResolvedValue(messages);

    await controller.getAllMessages(req, res);

    expect(mocks.findAllByUserId).toHaveBeenCalledWith("user-1");

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      success: true,
      data: messages,
    });
  });

  it("getAllMessages should return 409 if service throws error", async () => {
    const controller = new MessageController();

    const req: any = {
      user: {
        id: "user-1",
      },
    };

    const res = createMockResponse();

    mocks.findAllByUserId.mockRejectedValue(new Error("Find messages failed"));

    await controller.getAllMessages(req, res);

    expect(mocks.findAllByUserId).toHaveBeenCalledWith("user-1");

    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      msg: "Error: Find messages failed",
    });
  });
});