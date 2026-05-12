import { Prisma } from "@prisma/client";
import { prisma } from "../../configs/prismaConfig.ts"
import type { CreateDocumentDTO } from "../../models/dto.ts"

export class DocumentDbService {
  async create(data: CreateDocumentDTO) {
    const created = await prisma.document.create({
      data: {
        name: data.name,
        path: data.path,
        content: data.content,
        html: data.html,
        userId: data.userId,
        designSpecification:
          data.designSpecification === undefined
            ? Prisma.JsonNull
            : data.designSpecification
      },
    });

    return created
  }

  async findById(id: string) {
    const finded = await prisma.document.findUnique({
      where: { id },
    });

    return finded
  }

  async findByNameAndUserId(name: string, userId: string){
    const finded = await prisma.document.findFirst({
      where: {
        name,
        userId,
      },
    });

    return finded
  }

  async findAllByUserId(userId: string) {
    const finded = await prisma.document.findMany({
      where: { userId },
      orderBy: {
        createdAt: "desc",
      },
    });

    return finded
  }

  async deleteById(id: string, userId: string): Promise<number> {
    const res = await prisma.document.deleteMany({
      where: {
        id,
        userId,
      },
    });

    return res.count;
  }

  async deleteByName(name: string, userId: string): Promise<number> {
    const res = await prisma.document.deleteMany({
      where: {
        name,
        userId,
      },
    });

    return res.count;
  }

}