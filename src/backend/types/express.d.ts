import { JwtPayload } from "jsonwebtoken"

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload
      file?: Express.Multer.File
    }
  }
}

// import { AuthUser } from "../models/entities.ts";

// declare global {
//   namespace Express {
//     interface Request {
//       user?: AuthUser;
//       file?: Express.Multer.File;
//     }
//   }
// }

export {}