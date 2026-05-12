import jwt, { type JwtPayload } from "jsonwebtoken";
import { redisClient } from "../configs/redisConfig.ts";
import type { Request, Response, NextFunction } from "express";

export class SecurityController {
  async authToken(req: Request, res: Response, next: NextFunction) {
    try {
      const jwtSecret = process.env.ACCESS_TOKEN_JWT;

      if (!jwtSecret) {
        return res.status(500).json({
          success: false,
          msg: "ACCESS_TOKEN_JWT is not configured",
        });
      }

      const header = req.headers["authorization"];

      if (!header) {
        return res.status(401).json({
          success: false,
          msg: "Authorization header is missing",
        });
      }

      const token = header.split(" ")[1];

      if (!token) {
        return res.status(401).json({
          success: false,
          msg: "Token is missing",
        });
      }

      const payload = jwt.verify(token, jwtSecret) as JwtPayload;

      const storedToken = await redisClient.get(`session:${payload.id}`);

      if (!storedToken || storedToken !== token) {
        return res.status(403).json({
          success: false,
          msg: "Token expired or invalid",
        });
      }

      req.user = payload;
      next();
    } catch (error) {
      return res.status(403).json({
        success: false,
        msg: "token is invalid",
      });
    }
  }
}