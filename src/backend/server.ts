// import dotenv from 'dotenv'
// dotenv.config()
// import express from 'express'
// import { connectRedis } from "./configs/redisConfig.ts"
// import { SecurityController } from "./controllers/security.controller.ts"
// import { UserController } from "./controllers/userController.ts"
// import { AgentInteractionController } from './controllers/agentInteractionController.ts'
// import { DocumentController } from './controllers/documentController.ts'
// import { MessageController } from './controllers/messageController.ts'

// const app = express()

// const securityController = new SecurityController()
// const userController = new UserController()
// const agentInteractionController = new AgentInteractionController()
// const documentsController = new DocumentController()
// const messageController = new MessageController()

// app.use(express.json())
// connectRedis()

// app.get('/api/v1/user/account', securityController.authToken , userController.account)
// app.post('/api/v1/user/register', userController.register)
// app.post('/api/v1/user/login', userController.login)
// app.delete('/api/user/logout', securityController.authToken , userController.logout)
// app.post("/api/v1/call/agent", securityController.authToken, agentInteractionController.callAgent)
// app.post("/api/v1/template/creates", securityController.authToken, agentInteractionController.createDesignSpecification)
// app.get("/api/v1/template/all", securityController.authToken, agentInteractionController.getAllDesignSpecifications)
// app.get("/api/v1/documents/get-all", securityController.authToken, documentsController.getAllDocumentUserDocuments)
// app.post("/api/v1/documets/create/templete", securityController.authToken, agentInteractionController.createDocumentByUsingDesignSpecoficationFromExistingDocument)
// app.post("/api/v1/documents/template/creates", securityController.authToken, agentInteractionController.createDocumentByUsingUserDesignTemplate)
// app.get("/api/v1/documents/templates/get-all", securityController.authToken, agentInteractionController.getAllDesignSpecifications)
// app.get("/api/v1/documents/templates/get-by-name", securityController.authToken, agentInteractionController.findDesignSpecificationByName)
// app.delete("/api/documets/templates/delete-by-name", securityController.authToken, agentInteractionController.deleteDesignSpecificationByName)
// app.get("/api/v1/messages/get-all", securityController.authToken, messageController.getAllMessages)

// app.listen(9000, () => {
//   console.log('running on 9000');
  
// })


import dotenv from "dotenv";
dotenv.config();

import { app } from "./app.ts";

const PORT = process.env.PORT || 9000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});