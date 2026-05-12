import type { Request, Response } from 'express'
import { AgentInteractionService } from '../services/LlmSide/agentsInteractionService.ts'
import { DocumentService } from '../services/LlmSide/dataProcessingLogic/documentService.ts'
import { HttpStatusCode } from '../utility/http.status.code.ts'
import { UserDbService } from '../services/DataBaseLogic/userDbService.ts'
import { DesignTemplateService } from '../services/LlmSide/dataProcessingLogic/designSpecificationService.ts'

const agentsInteractionService = new AgentInteractionService()
const documentService = new DocumentService()
const userDbService = new UserDbService()
const designSpecificationService = new DesignTemplateService()

export class AgentInteractionController {

    async callAgent(req: Request, res: Response) {
        try {
            const { message } = req.body
            const id = req.user!.id
            const current = await userDbService.findById(id)            
            const agentResponse = await agentsInteractionService.callAgent(current!, message)
            res.status(HttpStatusCode.OK).json({ success: true, data: agentResponse})
        } catch (error) {
            res.status(HttpStatusCode.BAD_REQUEST).json({ success: false, msg: String(error) })
        }
    }
    
    async createDocumentByUsingDesignSpecoficationFromExistingDocument(req: Request, res: Response) {
        try {
            const { documentName, userPrompt } = req.body
            const created = await documentService.createByUsingUsertempleteFromDocument(documentName, String(req.user!.id), userPrompt)
            res.status(HttpStatusCode.CREATED).json({ success: true, data: created})
        } catch (error) {
            res.status(HttpStatusCode.CONFLICT).json({ success: false, msg: String(error) })
        }
    }

    async createDocumentByUsingUserDesignTemplate(req: Request, res: Response) {
        try {
            const { templateName, userPrompt } = req.body
            const created = await documentService.createByUsingCustomTemplate(templateName, req.user!.id, userPrompt)
            res.status(HttpStatusCode.CREATED).json({ success: true, data: created})
        } catch (error) {
            res.status(HttpStatusCode.CONFLICT).json({ success: false, msg: String(error) })
        }
    }

    async createDesignSpecification(req: Request, res: Response) {
        try {
            const { name, userPrompt } = req.body
            const created = await designSpecificationService.create(req.user!.id, name, userPrompt)
            res.status(HttpStatusCode.CREATED).json({ success: true, data: created})
        } catch (error) {
            res.status(HttpStatusCode.BAD_REQUEST).json({ success: false, msg: String(error) })
        }
    }

    async getAllDesignSpecifications(req: Request, res: Response) {
        try {
            const all = await designSpecificationService.findAll(req.user!.id)
            res.status(HttpStatusCode.OK).json({ success: true, data: all})
        } catch (error) {
            res.status(HttpStatusCode.CONFLICT).json({ success: false, msg: String(error) })
        }
    }

    async findDesignSpecificationByName(req: Request, res: Response) {
        try {
            const { name } = req.body
            const finded = await designSpecificationService.findOne(name, req.user!.id)
            res.status(HttpStatusCode.OK).json({ success: true, data: finded})
        } catch (error) {
            res.status(HttpStatusCode.NOT_FOUND).json({ success: false, msg: String(error) })
        }
    }

    async deleteDesignSpecificationByName(req: Request, res: Response) {
        try {
            const { name } = req.body
            const deleted = await designSpecificationService.delete(name, req.user!.id)
            res.status(HttpStatusCode.OK).json({ success: true, data: `template with this name ${name} was deleted delete count: ${deleted}`})
        } catch (error) {
            res.status(HttpStatusCode.NOT_FOUND).json({ success: false, msg: String(error) })
        }
    }
}