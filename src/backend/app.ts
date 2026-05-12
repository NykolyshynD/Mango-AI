import express from "express";
import { connectRedis } from "./configs/redisConfig.ts";

import { userRoutes } from "./routes/userRoutes.ts";
import { agentRoutes } from "./routes/agentRoutes.ts";
import { documentRoutes } from "./routes/documentRoutes.ts";
import { messageRoutes } from "./routes/messageRoutes.ts";

export const app = express();

app.use(express.json());

connectRedis();

app.use("/api/v1/user", userRoutes);
app.use("/api/v1/agent", agentRoutes);
app.use("/api/v1/documents", documentRoutes);
app.use("/api/v1/messages", messageRoutes);