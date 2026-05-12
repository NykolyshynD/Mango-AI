import type { Request, Response } from 'express'
import { UserDbService } from '../services/DataBaseLogic/userDbService.ts'
import { HttpStatusCode } from '../utility/http.status.code.ts'
import { type CreateUserDTO } from '../models/dto.ts'
import jwt from 'jsonwebtoken'
import { redisClient } from "../configs/redisConfig.ts"

const userDbservice = new UserDbService()
const JWT_TOKEN = process.env.ACCESS_TOKEN_JWT

export class UserController {

    async account(req: Request, res: Response) {
        const id = req.user!.id
        const finded = await userDbservice.findById(String(id))
        if (!finded) {
            return res.status(HttpStatusCode.NOT_FOUND).json({ success: false, msg: `user with id: ${id} not found` })
        }

        res.status(HttpStatusCode.OK).json({ success: true, data: finded })
    }

    async register(req: Request, res: Response) {
        try {
            const { username, email, password } = req.body
            if (!username || !email || !password) {
                return res.status(HttpStatusCode.BAD_REQUEST).json({ success: false, msg: 'username, email, password is missing' })
            }
            const created: CreateUserDTO = {
                username: username,
                email: email,
                password: password,
            }
    
            const registered: CreateUserDTO = await userDbservice.save(created)

            res.status(HttpStatusCode.CREATED).json({ success: true, data: registered })
        } catch (error: unknown) {
            if (error instanceof Error) {
                res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json({ success: false, msg: error.message})
            }
        }
    }

    async login(req: Request, res: Response) {
        try {
        
            const {email, password} = req.body
            if (!email || !password) {
                return res.status(403).json({ success: false, msg: 'email, password is missing' })
            }
    
            const findedEntity = await userDbservice.findByEmailAndPassword(String(email), String(password))
            if (!findedEntity) {
                return res.status(404).json({ success: false, msg: 'there is no registered user with this parameters' })
            }
    
            const jwtToken = jwt.sign({
                id: findedEntity.id,
                username: findedEntity.username
            }, String(JWT_TOKEN), {expiresIn: '15m'})
    
            await redisClient.set(`session:${findedEntity.id}`, jwtToken, { EX: 15 * 60 })
            res.status(201).json({ success: true, data: jwtToken })
        } catch (error: unknown) {
            if (error instanceof Error) {
                res.status(500).json({ success: false, msg: error.message})
            }
        }
    }

    async logout(req: Request, res: Response) {
        try {
            const id = req.user!.id
            await redisClient.del(`session:${id}`)
            res.status(200).json({ success: true, msg: `User with id: ${id} was deleted` })
        } catch (error) {
            if (error instanceof Error) {
                res.status(500).json({ success: false, msg: error.message})
            }
        }
    }
}