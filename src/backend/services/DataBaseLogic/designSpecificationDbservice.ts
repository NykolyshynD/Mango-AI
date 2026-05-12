import { prisma } from "../../configs/prismaConfig.ts"
import type { CreateDesignSpecificationDTO } from "../../models/dto.ts"

export class DesignSpecificationDbService {

    async create(specification: CreateDesignSpecificationDTO) {
        try {
            const created = await prisma.designSpecification.create({
                data: specification
            })
            return created
        } catch (error) {
            throw new Error(String(error))
        }
    }

    async deleteByNameAndUserId(name: string, userId: string) {
        try {
            const deleted = await prisma.designSpecification.deleteMany({
            where: {
                name,
                userId,
            },
            })

            return deleted
        } catch (error) {
            throw new Error(String(error))
        }
    }

    async findByNameAndUserId(name: string, userId: string) {
        try {
            const finded = await prisma.designSpecification.findFirst({
                where: {
                    name: name,
                    userId: userId
                }
            })

            return finded
        } catch (error) {
            throw new Error(String(error))
        }
    }

    async findAllByUserId(userId: string) {
        try {
            const all = await prisma.designSpecification.findMany({
                where: {
                    userId: userId
                }
            })
            
            return all
        } catch (error) {
            throw new Error(String(error))
        }
    }

}