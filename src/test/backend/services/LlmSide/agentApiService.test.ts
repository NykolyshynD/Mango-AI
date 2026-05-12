import { beforeEach, describe, expect, it, vi } from "vitest";
import { AgentApiService } from "../../../../backend/services/LlmSide/agentApiService.ts";

describe("AgentApiService", () => {
  let agentApiService: AgentApiService;

  const user = {
    id: "user-1",
    username: "Danylo",
    email: "test@gmail.com",
    password: "password123",
  };

  beforeEach(() => {
    vi.clearAllMocks();
    agentApiService = new AgentApiService();

    global.fetch = vi.fn();
  });

  describe("callExplanationAgent", () => {
    it("should call explanation agent successfully", async () => {
      const mockResponse = {
        success: true,
        answer: "This document is about Canada.",
      };

      vi.mocked(global.fetch).mockResolvedValue({
        json: vi.fn().mockResolvedValue(mockResponse),
      } as any);

      const result = await agentApiService.callExplanationAgent(
        "Explain this document",
        "Canada is a country in North America."
      );

      expect(global.fetch).toHaveBeenCalledTimes(1);
      expect(global.fetch).toHaveBeenCalledWith(
        "http://127.0.0.1:8000/mango-ai/agents/server/call/system-agent/explanation-agent",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            user_message: "Explain this document",
            content: "Canada is a country in North America.",
          }),
        }
      );

      expect(result).toEqual(mockResponse);
    });
  });

  describe("callMessageAgent", () => {
    it("should call message agent successfully", async () => {
      const mockResponse = {
        success: true,
        userMessage: "Create a document about Canada",
        agentResponse: "Document created successfully",
      };

      vi.mocked(global.fetch).mockResolvedValue({
        ok: true,
        json: vi.fn().mockResolvedValue(mockResponse),
      } as any);

      const result = await agentApiService.callMessageAgent(
        user,
        "Create a document about Canada"
      );

      expect(global.fetch).toHaveBeenCalledTimes(1);
      expect(global.fetch).toHaveBeenCalledWith(
        "http://127.0.0.1:8000/mango-ai/agents/server/call",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            user_id: "user-1",
            username: "Danylo",
            email: "test@gmail.com",
            user_message: "Create a document about Canada",
          }),
        }
      );

      expect(result).toEqual(mockResponse);
    });

    it("should throw error if message agent response is not ok and detail is string", async () => {
      vi.mocked(global.fetch).mockResolvedValue({
        ok: false,
        json: vi.fn().mockResolvedValue({
          detail: "LLM service failed",
        }),
      } as any);

      await expect(
        agentApiService.callMessageAgent(user, "Create a document")
      ).rejects.toThrow("LLM service failed");

      expect(global.fetch).toHaveBeenCalledTimes(1);
    });

    it("should throw stringified data if message agent response is not ok and detail is not string", async () => {
      const errorResponse = {
        detail: {
          message: "Invalid request",
          code: "BAD_REQUEST",
        },
      };

      vi.mocked(global.fetch).mockResolvedValue({
        ok: false,
        json: vi.fn().mockResolvedValue(errorResponse),
      } as any);

      await expect(
        agentApiService.callMessageAgent(user, "Create a document")
      ).rejects.toThrow(JSON.stringify(errorResponse));

      expect(global.fetch).toHaveBeenCalledTimes(1);
    });
  });

  describe("createDocumentByUsingDesignSpecification", () => {
    it("should create document by using design specification successfully", async () => {
      const mockResponse = {
        success: true,
        data: {
          name: "Canada Nature",
          html: "<html></html>",
          path: "/documents/canada-nature.pdf",
        },
      };

      vi.mocked(global.fetch).mockResolvedValue({
        json: vi.fn().mockResolvedValue(mockResponse),
      } as any);

      const result =
        await agentApiService.createDocumentByUsingDesignSpecification(
          user,
          "Create a document about Canada",
          JSON.stringify({
            theme: "nature",
            colors: {
              primary: "#14532d",
            },
          })
        );

      expect(global.fetch).toHaveBeenCalledTimes(1);
      expect(global.fetch).toHaveBeenCalledWith(
        "http://127.0.0.1:8000/mango-ai/agents/server/document/create-by-using-templete",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            user_id: "user-1",
            email: "test@gmail.com",
            user_message: "Create a document about Canada",
            design_templete: JSON.stringify({
              theme: "nature",
              colors: {
                primary: "#14532d",
              },
            }),
          }),
        }
      );

      expect(result).toEqual(mockResponse);
    });
  });

  describe("createDesignSpecification", () => {
    it("should create design specification successfully", async () => {
      const mockResponse = {
        success: true,
        data: {
          name: "Nature Template",
          specification: {
            theme: "nature",
          },
        },
      };

      vi.mocked(global.fetch).mockResolvedValue({
        json: vi.fn().mockResolvedValue(mockResponse),
      } as any);

      const result = await agentApiService.createDesignSpecification(
        "Create a soft green nature template"
      );

      expect(global.fetch).toHaveBeenCalledTimes(1);
      expect(global.fetch).toHaveBeenCalledWith(
        "http://127.0.0.1:8000/mango-ai/agents/server/document/create/template",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            user_prompt: "Create a soft green nature template",
          }),
        }
      );

      expect(result).toEqual(mockResponse);
    });
  });
});