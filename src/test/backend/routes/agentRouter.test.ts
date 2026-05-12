import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import jwt from "jsonwebtoken";

const mocks = vi.hoisted(() => ({
  callAgent: vi.fn(),

  createDesignSpecification: vi.fn(),
  findAllDesignSpecifications: vi.fn(),
  findDesignSpecificationByName: vi.fn(),
  deleteDesignSpecificationByName: vi.fn(),
}));

vi.mock("../../../backend/services/LlmSide/agentsInteractionService.ts", () => ({
  AgentInteractionService: vi.fn().mockImplementation(() => ({
    callAgent: mocks.callAgent,
  })),
}));

vi.mock(
  "../../../backend/services/LlmSide/dataProcessingLogic/designSpecificationService.ts",
  () => ({
    DesignTemplateService: vi.fn().mockImplementation(() => ({
      create: mocks.createDesignSpecification,
      findAll: mocks.findAllDesignSpecifications,
      findOne: mocks.findDesignSpecificationByName,
      delete: mocks.deleteDesignSpecificationByName,
    })),
  })
);

import { app } from "../../../backend/app.ts";
import { redisClient } from "../../../backend/configs/redisConfig.ts";

const userBaseUrl = "/api/v1/user";
const agentBaseUrl = "/api/v1/agent";

async function createAuthToken() {
  const email = `test-${Date.now()}-${Math.random()}@example.com`;
  const password = "password123";

  const registerResponse = await request(app)
    .post(`${userBaseUrl}/register`)
    .send({
      username: "testuser",
      email,
      password,
    });

  expect(registerResponse.status).toBe(201);
  expect(registerResponse.body.success).toBe(true);

  const loginResponse = await request(app)
    .post(`${userBaseUrl}/login`)
    .send({
      email,
      password,
    });

  expect(loginResponse.status).toBe(201);
  expect(loginResponse.body.success).toBe(true);

  const token = loginResponse.body.data;

  expect(token).toBeTruthy();
  expect(typeof token).toBe("string");

  const payload = jwt.verify(
    token,
    String(process.env.ACCESS_TOKEN_JWT)
  ) as jwt.JwtPayload;

  expect(payload.id).toBeTruthy();

  await redisClient.set(`session:${payload.id}`, token);

  return {
    token,
    userId: String(payload.id),
    email,
  };
}

describe("Agent routes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("POST /api/v1/agent/call", () => {
    it("should call an agent successfully", async () => {
      const { token } = await createAuthToken();

      mocks.callAgent.mockResolvedValue({
        userMessage: "Hello, agent!",
        agentResponse: "Hello from mocked agent",
      });

      const response = await request(app)
        .post(`${agentBaseUrl}/call`)
        .set("Authorization", `Bearer ${token}`)
        .send({
          message: "Hello, agent!",
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body).toHaveProperty("data");
      expect(mocks.callAgent).toHaveBeenCalledTimes(1);
    });

    it("should fail to call an agent without token", async () => {
      const response = await request(app)
        .post(`${agentBaseUrl}/call`)
        .send({
          message: "Hello, agent!",
        });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body).toHaveProperty("msg");
      expect(mocks.callAgent).not.toHaveBeenCalled();
    });

    it("should fail to call an agent with invalid token", async () => {
      const response = await request(app)
        .post(`${agentBaseUrl}/call`)
        .set("Authorization", "Bearer invalidtoken")
        .send({
          message: "Hello, agent!",
        });

      expect(response.status).toBe(403);
      expect(response.body.success).toBe(false);
      expect(response.body).toHaveProperty("msg");
      expect(mocks.callAgent).not.toHaveBeenCalled();
    });
  });

  describe("POST /api/v1/agent/templates", () => {
    it("should create a design specification template", async () => {
      const { token, userId } = await createAuthToken();

      const templateName = `Modern Nature Template ${Date.now()}`;

      mocks.createDesignSpecification.mockResolvedValue({
        id: "spec-1",
        name: templateName,
        userId,
        specification: {
          theme: "nature",
          colors: {
            primary: "#14532d",
          },
        },
      });

      const response = await request(app)
        .post(`${agentBaseUrl}/templates`)
        .set("Authorization", `Bearer ${token}`)
        .send({
          name: templateName,
          userPrompt:
            "Create a soft green nature-inspired design template with rounded corners, clean layout, calm colors and subtle shadows",
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body).toHaveProperty("data");
      expect(mocks.createDesignSpecification).toHaveBeenCalledTimes(1);
    });

    it("should fail to create template without token", async () => {
      const response = await request(app)
        .post(`${agentBaseUrl}/templates`)
        .send({
          name: `Unauthorized Template ${Date.now()}`,
          userPrompt: "Create a soft green nature design template",
        });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body).toHaveProperty("msg");
      expect(mocks.createDesignSpecification).not.toHaveBeenCalled();
    });

    it("should fail to create template with invalid token", async () => {
      const response = await request(app)
        .post(`${agentBaseUrl}/templates`)
        .set("Authorization", "Bearer invalidtoken")
        .send({
          name: `Invalid Token Template ${Date.now()}`,
          userPrompt: "Create a soft green nature design template",
        });

      expect(response.status).toBe(403);
      expect(response.body.success).toBe(false);
      expect(response.body).toHaveProperty("msg");
      expect(mocks.createDesignSpecification).not.toHaveBeenCalled();
    });
  });

  describe("GET /api/v1/agent/templates", () => {
    it("should get all design specification templates", async () => {
      const { token, userId } = await createAuthToken();

      mocks.findAllDesignSpecifications.mockResolvedValue([
        {
          id: "spec-1",
          name: "Nature Template",
          userId,
          specification: {
            theme: "nature",
          },
        },
      ]);

      const response = await request(app)
        .get(`${agentBaseUrl}/templates`)
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body).toHaveProperty("data");
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(mocks.findAllDesignSpecifications).toHaveBeenCalledTimes(1);
    });

    it("should fail to get templates without token", async () => {
      const response = await request(app).get(`${agentBaseUrl}/templates`);

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body).toHaveProperty("msg");
      expect(mocks.findAllDesignSpecifications).not.toHaveBeenCalled();
    });

    it("should fail to get templates with invalid token", async () => {
      const response = await request(app)
        .get(`${agentBaseUrl}/templates`)
        .set("Authorization", "Bearer invalidtoken");

      expect(response.status).toBe(403);
      expect(response.body.success).toBe(false);
      expect(response.body).toHaveProperty("msg");
      expect(mocks.findAllDesignSpecifications).not.toHaveBeenCalled();
    });
  });

  describe("GET /api/v1/agent/templates/by-name", () => {
    it("should find a design specification template by name", async () => {
      const { token, userId } = await createAuthToken();

      const templateName = `Find Template ${Date.now()}`;

      mocks.findDesignSpecificationByName.mockResolvedValue({
        id: "spec-1",
        name: templateName,
        userId,
        specification: {
          theme: "luxury_editorial",
        },
      });

      const response = await request(app)
        .get(`${agentBaseUrl}/templates/by-name`)
        .set("Authorization", `Bearer ${token}`)
        .send({
          name: templateName,
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body).toHaveProperty("data");
      expect(response.body.data).toBeTruthy();
      expect(mocks.findDesignSpecificationByName).toHaveBeenCalledTimes(1);
    });

    it("should fail to find template without token", async () => {
      const response = await request(app)
        .get(`${agentBaseUrl}/templates/by-name`)
        .send({
          name: "Some Template",
        });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body).toHaveProperty("msg");
      expect(mocks.findDesignSpecificationByName).not.toHaveBeenCalled();
    });

    it("should fail to find template with invalid token", async () => {
      const response = await request(app)
        .get(`${agentBaseUrl}/templates/by-name`)
        .set("Authorization", "Bearer invalidtoken")
        .send({
          name: "Some Template",
        });

      expect(response.status).toBe(403);
      expect(response.body.success).toBe(false);
      expect(response.body).toHaveProperty("msg");
      expect(mocks.findDesignSpecificationByName).not.toHaveBeenCalled();
    });

    it("should return null for non-existing template", async () => {
      const { token } = await createAuthToken();

      mocks.findDesignSpecificationByName.mockResolvedValue(null);

      const response = await request(app)
        .get(`${agentBaseUrl}/templates/by-name`)
        .set("Authorization", `Bearer ${token}`)
        .send({
          name: `Non Existing Template ${Date.now()}`,
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body).toHaveProperty("data");
      expect(response.body.data).toBeNull();
      expect(mocks.findDesignSpecificationByName).toHaveBeenCalledTimes(1);
    });
  });

  describe("DELETE /api/v1/agent/templates/by-name", () => {
    it("should delete a design specification template by name", async () => {
      const { token } = await createAuthToken();

      const templateName = `Delete Template ${Date.now()}`;

      mocks.deleteDesignSpecificationByName.mockResolvedValue({
        count: 1,
      });

      const response = await request(app)
        .delete(`${agentBaseUrl}/templates/by-name`)
        .set("Authorization", `Bearer ${token}`)
        .send({
          name: templateName,
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body).toHaveProperty("data");
      expect(mocks.deleteDesignSpecificationByName).toHaveBeenCalledTimes(1);
    });

    it("should fail to delete template without token", async () => {
      const response = await request(app)
        .delete(`${agentBaseUrl}/templates/by-name`)
        .send({
          name: "Some Template",
        });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body).toHaveProperty("msg");
      expect(mocks.deleteDesignSpecificationByName).not.toHaveBeenCalled();
    });

    it("should fail to delete template with invalid token", async () => {
      const response = await request(app)
        .delete(`${agentBaseUrl}/templates/by-name`)
        .set("Authorization", "Bearer invalidtoken")
        .send({
          name: "Some Template",
        });

      expect(response.status).toBe(403);
      expect(response.body.success).toBe(false);
      expect(response.body).toHaveProperty("msg");
      expect(mocks.deleteDesignSpecificationByName).not.toHaveBeenCalled();
    });

    it("should return success for non-existing template delete according to current API behavior", async () => {
      const { token } = await createAuthToken();

      mocks.deleteDesignSpecificationByName.mockResolvedValue({
        count: 0,
      });

      const response = await request(app)
        .delete(`${agentBaseUrl}/templates/by-name`)
        .set("Authorization", `Bearer ${token}`)
        .send({
          name: `Non Existing Template ${Date.now()}`,
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body).toHaveProperty("data");
      expect(mocks.deleteDesignSpecificationByName).toHaveBeenCalledTimes(1);
    });
  });
});