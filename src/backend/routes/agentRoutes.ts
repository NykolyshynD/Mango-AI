import { Router } from "express";
import { SecurityController } from "../controllers/security.controller.ts";
import { AgentInteractionController } from "../controllers/agentInteractionController.ts";

const router = Router();

const securityController = new SecurityController();
const agentInteractionController = new AgentInteractionController();

router.post("/call", securityController.authToken, agentInteractionController.callAgent);

router.post(
  "/templates",
  securityController.authToken,
  agentInteractionController.createDesignSpecification
);

router.get(
  "/templates",
  securityController.authToken,
  agentInteractionController.getAllDesignSpecifications
);

router.get(
  "/templates/by-name",
  securityController.authToken,
  agentInteractionController.findDesignSpecificationByName
);

router.delete(
  "/templates/by-name",
  securityController.authToken,
  agentInteractionController.deleteDesignSpecificationByName
);

export { router as agentRoutes };