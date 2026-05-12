import { prisma } from "../../configs/prismaConfig.ts"
import type { CreateUserDTO } from "../../models/dto.ts"
import bcrypt from "bcrypt"
const SALT_ROUNDS = 10

export class UserDbService {

    async save(user: CreateUserDTO) {
        try {
          const hashedPassword = await bcrypt.hash(user.password, SALT_ROUNDS);
          const createdUser = await prisma.user.create({
            data: {
              username: user.username,
              email: user.email,
              password: hashedPassword
            } 
          })
          return createdUser
        } catch (error) {
          console.log(error)
          throw new Error("failed to save a user")
        }
    }

    async findByEmailAndPassword(email: string, password: string) {
        try {
          const user = await prisma.user.findFirst({
            where: {
              email
            }
          });

          if (!user) {
            throw new Error("User not found");
          }

          const isMatch = await bcrypt.compare(password, user.password);

          if (!isMatch) {
            throw new Error("Invalid password");
          }

          return user;

        } catch (error) {
          console.error(error);
          throw new Error("Failed to find user");
        }
    }

    async findById(id: string) {
        try {
            const findedById = await prisma.user.findUnique({
              where: {
                id: id
              }
            })
            return findedById
        } catch (error) {
            console.error(error)
            throw new Error('Failed to find user by id')
        }
    }
    
}