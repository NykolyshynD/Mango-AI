import { Router } from "express";
import { SecurityController } from "../controllers/security.controller.ts";
import { MessageController } from "../controllers/messageController.ts";

const router = Router();

const securityController = new SecurityController();
const messageController = new MessageController();

router.get("/", securityController.authToken, messageController.getAllMessages);

export { router as messageRoutes };