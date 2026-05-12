
import { AgentApiService } from "../agentApiService.ts";
import { DesignSpecificationDbService } from "../../DataBaseLogic/designSpecificationDbservice.ts";
import type { CreateDesignSpecificationDTO } from "../../../models/dto.ts";

const agentApiservice = new AgentApiService()
const designSpecificationDbService = new DesignSpecificationDbService()

export class DesignTemplateService {

    async create(userId: string, name: string, userPrompt: string) {
        const specification = await agentApiservice.createDesignSpecification(userPrompt)
        const created: CreateDesignSpecificationDTO = {
            userId: userId,
            name: name,
            specification: specification
        }
        return await designSpecificationDbService.create(created)
    }

    async delete(name: string, userId: string) {
        return await designSpecificationDbService.deleteByNameAndUserId(name, userId)
    }

    async findAll(userId: string) {
        return await designSpecificationDbService.findAllByUserId(userId)
    }

    async findOne(name: string, userId: string) {
        return await designSpecificationDbService.findByNameAndUserId(name, userId)
    }
}