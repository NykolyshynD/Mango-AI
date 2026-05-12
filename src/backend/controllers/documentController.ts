import type { Request, Response } from "express";
import { HttpStatusCode } from "../utility/http.status.code.ts";
import type { CreateDocumentDTO } from "../models/dto.ts";
import { DocumentDbService } from "../services/DataBaseLogic/documentsDbService.ts";

const documentDbService = new DocumentDbService();

export class DocumentController {
  async getAllDocumentUserDocuments(req: Request, res: Response) {
    try {
      const userId = req.user!.id;

      const allUserDocuments = await documentDbService.findAllByUserId(userId);

      return res.status(HttpStatusCode.OK).json({ success: true, data: allUserDocuments })

    } catch (error) {
      console.log(error);
      return res.status(HttpStatusCode.NOT_FOUND).json({ success: false,  msg: String(error) })
    }
  }

  async createDocument(req: Request, res: Response) {
    try {
      const document: CreateDocumentDTO = {
        name: req.body.name,
        path: req.body.path,
        content: req.body.content,
        html: req.body.html,
        userId: req.user!.id,
      }

      const created = await documentDbService.create(document)

      return res.status(HttpStatusCode.CREATED).json({ success: true, data: created})
    } catch (error) {
      console.log(error)
      return res.status(HttpStatusCode.CONFLICT).json({
        success: false,
        msg: String(error),
      });
    }
  }

  async deleteDocument(req: Request, res: Response) {
    try {
      const { documentName } = req.body

      const deletedCount = await documentDbService.deleteByName(
        documentName,
        req.user!.id
      )

      if (deletedCount === 0) {
        return res.status(HttpStatusCode.NOT_FOUND).json({
          success: false,
          msg: `Document '${documentName}' not found`,
        })
      }

      return res.status(HttpStatusCode.OK).json({ success: true,deletedCount})
    } catch (error) {
      console.log(error)
      return res.status(HttpStatusCode.CONFLICT).json({ success: false, msg: String(error)})
    }
  }
}