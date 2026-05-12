import { prisma } from "../../configs/prismaConfig.ts"
import type { CreateMessageDTO } from "../../models/dto.ts"


export class MessageDbService {

    async save(data: CreateMessageDTO) {
        return prisma.message.create({
            data: {
            userQuestion: data.userQuestion,
            agentResponse: data.agentResponse,
            userId: data.userId,
            ...(data.specialData !== undefined ? { specialData: data.specialData } : {}),
            },
        });
    }

    async findAllByUserId(userId: string) {
        try {
            const all = await prisma.message.findMany({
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