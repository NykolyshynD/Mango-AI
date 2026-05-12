import type { User } from "../../models/entities.ts";
import type { CreateDocumentDTO } from "../../models/dto.ts";
import type { CreateMessageDTO } from "../../models/dto.ts";
import { DocumentDbService } from "../DataBaseLogic/documentsDbService.ts";
import { MessageDbService } from "../DataBaseLogic/messageDbService.ts";
import { promises as fs } from "fs";
import { AgentApiService } from "./agentApiService.ts";
import type { Prisma } from "@prisma/client";

const documentDbService = new DocumentDbService();
const messageDbSerivice = new MessageDbService();
const agentApiservice = new AgentApiService()

export class AgentInteractionService {
    async callAgent(user: User, message: string) {
        const data = await agentApiservice.callMessageAgent(user, message)

        if (data.success) {
            if (data.toolName == "create_document") {
                return await this.createDocumentAction(data)
            } else if (data.toolName == "list_documents") {
                return await this.listOfUserDocumentsAction(data)
            } else if (data.toolName == "delete_document") {
                return await this.deleteDocumentAction(data)
            } else if (data.toolName == "explain_document") {
                return this.explaineDocumentAction(data)
            } else if (data.toolName == "create_document_with_user_styles") {
                return await this.createDocumentWithUserStyles(data)
            }
        }

        await this.saveMessage(data);
        return {
            userMessage: data.userMessage,
            agentResponse: data.agentResponse
        }
    }

    private async saveMessage(data: any, specialData?: Prisma.InputJsonValue) {
        if (!data?.userMessage || !data?.agentResponse || !data?.userData?.user_id) {
            throw new Error("Cannot save message: invalid agent response structure");
        }

        const message: CreateMessageDTO = {
            userQuestion: data.userMessage,
            agentResponse: data.agentResponse,
            userId: data.userData.user_id,
            ...(specialData !== undefined ? { specialData } : {}),
        };

        await messageDbSerivice.save(message);
    }

    private async createDocumentAction(data: any) {
        const document: CreateDocumentDTO = {
            name: data.specialData.topic,
            path: data.specialData.filePath,
            content: data.specialData.content,
            html: data.specialData.html,
            userId: data.userData.user_id
        }

        const created = await documentDbService.create(document)
        const messageSpecialData = {
            "type": "create_document",
            "name": created.name,
            "path": created.path,
            "createdAt": created.createdAt
        }
        await this.saveMessage(data, messageSpecialData)

        return {
            userMessage: data.userMessage,
            agentResponse: data.agentResponse
        }
    }

    private async listOfUserDocumentsAction(data: any) {
        const documents = await documentDbService.findAllByUserId(data.userData.user_id);

        const messageSpecialData = {
            type: "list_documents",
            documents: documents.map((doc) => ({
                name: doc.name,
                path: doc.path,
                createdAt: doc.createdAt,
            })),
        };

        await this.saveMessage(data, messageSpecialData)

        return {
            userMessage: data.userMessage,
            agentResponse: data.agentResponse,
            userDocuments: documents
        }
    }

    private async deleteDocumentAction(data: any) {
        const documentName = data.specialData.fileName;
        const userId = data.userData.user_id;

        const findedByName = await documentDbService.findByNameAndUserId(documentName, userId);

        if (findedByName != null) {
            await documentDbService.deleteByName(documentName, userId);
            await fs.unlink(findedByName.path);
            await this.saveMessage(data);
        } else {
            await this.saveMessage(data);
            throw new Error("document by name: " + documentName + " not found");
        }

        return {
            userMessage: data.userMessage,
            agentResponse: data.agentResponse
        };
    }

    private async explaineDocumentAction(data: any) {
        const documentName = data.documentName
        const userId = data.userData?.user_id

        if (!documentName) {
            throw new Error(`documentName is missing: ${JSON.stringify(data, null, 2)}`)
        }

        if (!userId) {
            throw new Error(`userId is missing: ${JSON.stringify(data, null, 2)}`)
        }

        const isDocumentExist = await documentDbService.findByNameAndUserId(
            documentName,
            userId
        )

        if (isDocumentExist != null) {
            const question = data.userMessage
            const source = isDocumentExist.content

            const answer = await agentApiservice.callExplanationAgent(question, source)

            await this.saveMessage({
                ...data,
                agentResponse: answer
            })

            return {
                userMessage: question,
                agentResponse: answer
            }
        } else {
            throw new Error("document with this name: " + documentName + " does not exist")
        }
    }

    private async createDocumentWithUserStyles(data: any) {
        
        const document: CreateDocumentDTO = {
            name: data.specialData.topic,
            path: data.specialData.filePath,
            content: data.specialData.content,
            html: data.specialData.html,
            userId: data.userData.user_id,
            designSpecification: data.specialData.styleTemplete
        }

        const created = await documentDbService.create(document)

        const messageSpecialData = {
            "type": "create_document_with_user_styles",
            "name": created.name,
            "path": created.path,
            "createdAt": created.createdAt
        }
        await this.saveMessage(data, messageSpecialData)

        return {
            userMessage: data.userMessage,
            agentResponse: data.agentResponse
        }
    }

}
