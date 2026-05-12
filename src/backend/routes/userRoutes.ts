import { Router } from "express";
import { SecurityController } from "../controllers/security.controller.ts";
import { UserController } from "../controllers/userController.ts";

const router = Router();

const securityController = new SecurityController();
const userController = new UserController();

router.get("/account", securityController.authToken, userController.account);
router.post("/register", userController.register);
router.post("/login", userController.login);
router.delete("/logout", securityController.authToken, userController.logout);

export { router as userRoutes };