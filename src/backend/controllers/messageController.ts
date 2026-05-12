import { MessageDbService } from "../services/DataBaseLogic/messageDbService.ts";
import type { Request, Response } from 'express'
import { HttpStatusCode } from "../utility/http.status.code.ts";

const messageDbService = new MessageDbService()

export class MessageController {

    async getAllMessages(req: Request, res: Response) {
        try {
            const all = await messageDbService.findAllByUserId(req.user!.id)
            res.status(HttpStatusCode.OK).json({ success: true, data: all})        
        } catch (error) {
            res.status(HttpStatusCode.CONFLICT).json({ success: false, msg: String(error)})
        }
    }

}