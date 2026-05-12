import { Router } from "express";
import { SecurityController } from "../controllers/security.controller.ts";
import { DocumentController } from "../controllers/documentController.ts";
import { AgentInteractionController } from "../controllers/agentInteractionController.ts";

const router = Router();

const securityController = new SecurityController();
const documentController = new DocumentController();
const agentInteractionController = new AgentInteractionController();

router.get(
  "/",
  securityController.authToken,
  documentController.getAllDocumentUserDocuments
);

router.post(
  "/from-existing-template",
  securityController.authToken,
  agentInteractionController.createDocumentByUsingDesignSpecoficationFromExistingDocument
);

router.post(
  "/from-user-template",
  securityController.authToken,
  agentInteractionController.createDocumentByUsingUserDesignTemplate
);

export { router as documentRoutes };