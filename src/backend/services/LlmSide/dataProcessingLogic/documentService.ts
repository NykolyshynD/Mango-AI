import path from "path";
import { DocumentDbService } from "../../DataBaseLogic/documentsDbService.ts";
import { DesignSpecificationDbService } from "../../DataBaseLogic/designSpecificationDbservice.ts";
import { UserDbService } from "../../DataBaseLogic/userDbService.ts";
import { AgentApiService } from "../agentApiService.ts";

import type { CreateDocumentDTO } from "../../../models/dto.ts";

const documentDbService = new DocumentDbService();
const designSpecificationDbService = new DesignSpecificationDbService();
const agentApiService = new AgentApiService();
const userDbService = new UserDbService();

export class DocumentService {
  
  async createByUsingUsertempleteFromDocument(
    documentName: string,
    userId: string,
    userPrompt: string
  ) {
    try {
      const existingDocument = await documentDbService.findByNameAndUserId(
        documentName,
        userId
      );

      const user = await userDbService.findById(userId);

      if (!user) {
        throw new Error(`User with id ${userId} not found`);
      }

      if (!existingDocument) {
        throw new Error(`Document with name "${documentName}" not found`);
      }

      const res = await agentApiService.createDocumentByUsingDesignSpecification(
        user,
        userPrompt,
        JSON.stringify(existingDocument.designSpecification)
      );

      return await this.validateRes(res, userId);
    } catch (error) {
      throw new Error(String(error));
    }
  }

  async createByUsingCustomTemplate(
    templateName: string,
    userId: string,
    userPrompt: string
  ) {
    try {
      const existingTemplate =
        await designSpecificationDbService.findByNameAndUserId(
          templateName,
          userId
        );

      const user = await userDbService.findById(userId);

      if (!user) {
        throw new Error(`User with id ${userId} not found`);
      }

      if (!existingTemplate) {
        throw new Error(`Template with name "${templateName}" not found`);
      }

      const res = await agentApiService.createDocumentByUsingDesignSpecification(
        user,
        userPrompt,
        JSON.stringify(existingTemplate)
      );

      return await this.validateRes(res, userId);
    } catch (error) {
      throw new Error(String(error));
    }
  }

  private async validateRes(res: any, userId: string) {
    console.log("RAW AGENT RESPONSE:", JSON.stringify(res, null, 2));

    if (!res) {
        throw new Error("Agent response is empty");
    }

    if (!userId) {
        throw new Error("userId is required");
    }

    const payload = res.data ?? res;

    console.log("NORMALIZED AGENT PAYLOAD:", JSON.stringify(payload, null, 2));

    const topic = payload.topic ?? payload.name ?? payload.documentName;
    const filePath = payload.filePath ?? payload.path;
    const content = payload.content;
    const html = payload.html ?? "";
    const designSpecification =
        payload.styleTemplete ??
        payload.designSpecification ??
        payload.design_specification ??
        null;

    if (!topic) {
        throw new Error(
        `Agent response is missing topic. Available keys: ${Object.keys(payload).join(", ")}`
        );
    }

    if (!filePath) {
        throw new Error(
        `Agent response is missing filePath. Available keys: ${Object.keys(payload).join(", ")}`
        );
    }

    const document: CreateDocumentDTO = {
        name: topic,
        path: filePath,
        content:
        typeof content === "string"
            ? content
            : JSON.stringify(content ?? []),
        html,
        userId,
        designSpecification,
    };

    const created = await documentDbService.create(document);

    return created;
  }
  
}