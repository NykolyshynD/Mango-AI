// import { beforeEach, describe, expect, it, vi } from "vitest";

// const mocks = vi.hoisted(() => ({
//   userCreate: vi.fn(),
//   userFindFirst: vi.fn(),
//   userFindUnique: vi.fn(),
// }));

// vi.mock("../../../../backend/configs/prismaConfig.ts", () => ({
//   prisma: {
//     user: {
//       create: mocks.userCreate,
//       findFirst: mocks.userFindFirst,
//       findUnique: mocks.userFindUnique,
//     },
//   },
// }));

// import { UserDbService } from "../../../../backend/services/DataBaseLogic/userDbService.ts";

// describe("UserDbService", () => {
//   let userDbService: UserDbService;

//   beforeEach(() => {
//     vi.clearAllMocks();
//     userDbService = new UserDbService();
//   });

//   describe("save", () => {
//     it("should save a user successfully", async () => {
//       const userDto = {
//         username: "Danylo",
//         email: "test@gmail.com",
//         password: "password123",
//       };

//       const createdUser = {
//         id: "user-1",
//         username: "Danylo",
//         email: "test@gmail.com",
//         password: "password123",
//       };

//       mocks.userCreate.mockResolvedValue(createdUser);

//       const result = await userDbService.save(userDto);

//       expect(mocks.userCreate).toHaveBeenCalledTimes(1);
//       expect(mocks.userCreate).toHaveBeenCalledWith({
//         data: {
//           username: "Danylo",
//           email: "test@gmail.com",
//           password: "password123",
//         },
//       });

//       expect(result).toEqual(createdUser);
//     });

//     it("should throw error if saving user fails", async () => {
//       const userDto = {
//         username: "Danylo",
//         email: "test@gmail.com",
//         password: "password123",
//       };

//       mocks.userCreate.mockRejectedValue(new Error("Prisma create error"));

//       await expect(userDbService.save(userDto)).rejects.toThrow(
//         "failed to save a user"
//       );

//       expect(mocks.userCreate).toHaveBeenCalledTimes(1);
//     });
//   });

//   describe("findByEmailAndPassword", () => {
//     it("should find user by email and password successfully", async () => {
//       const foundUser = {
//         id: "user-1",
//         username: "Danylo",
//         email: "test@gmail.com",
//         password: "password123",
//       };

//       mocks.userFindFirst.mockResolvedValue(foundUser);

//       const result = await userDbService.findByEmailAndPassword(
//         "test@gmail.com",
//         "password123"
//       );

//       expect(mocks.userFindFirst).toHaveBeenCalledTimes(1);
//       expect(mocks.userFindFirst).toHaveBeenCalledWith({
//         where: {
//           email: "test@gmail.com",
//           password: "password123",
//         },
//       });

//       expect(result).toEqual(foundUser);
//     });

//     it("should return null if user was not found", async () => {
//       mocks.userFindFirst.mockResolvedValue(null);

//       const result = await userDbService.findByEmailAndPassword(
//         "unknown@gmail.com",
//         "wrongpassword"
//       );

//       expect(mocks.userFindFirst).toHaveBeenCalledTimes(1);
//       expect(mocks.userFindFirst).toHaveBeenCalledWith({
//         where: {
//           email: "unknown@gmail.com",
//           password: "wrongpassword",
//         },
//       });

//       expect(result).toBeNull();
//     });

//     it("should throw error if findByEmailAndPassword fails", async () => {
//       mocks.userFindFirst.mockRejectedValue(new Error("Prisma findFirst error"));

//       await expect(
//         userDbService.findByEmailAndPassword("test@gmail.com", "password123")
//       ).rejects.toThrow("Failed to find user");

//       expect(mocks.userFindFirst).toHaveBeenCalledTimes(1);
//     });
//   });

//   describe("findById", () => {
//     it("should find user by id successfully", async () => {
//       const foundUser = {
//         id: "user-1",
//         username: "Danylo",
//         email: "test@gmail.com",
//         password: "password123",
//       };

//       mocks.userFindUnique.mockResolvedValue(foundUser);

//       const result = await userDbService.findById("user-1");

//       expect(mocks.userFindUnique).toHaveBeenCalledTimes(1);
//       expect(mocks.userFindUnique).toHaveBeenCalledWith({
//         where: {
//           id: "user-1",
//         },
//       });

//       expect(result).toEqual(foundUser);
//     });

//     it("should return null if user by id was not found", async () => {
//       mocks.userFindUnique.mockResolvedValue(null);

//       const result = await userDbService.findById("unknown-user");

//       expect(mocks.userFindUnique).toHaveBeenCalledTimes(1);
//       expect(mocks.userFindUnique).toHaveBeenCalledWith({
//         where: {
//           id: "unknown-user",
//         },
//       });

//       expect(result).toBeNull();
//     });

//     it("should throw error if findById fails", async () => {
//       mocks.userFindUnique.mockRejectedValue(
//         new Error("Prisma findUnique error")
//       );

//       await expect(userDbService.findById("user-1")).rejects.toThrow(
//         "Failed to find user by id"
//       );

//       expect(mocks.userFindUnique).toHaveBeenCalledTimes(1);
//     });
//   });
// });

import { beforeEach, describe, expect, it, vi } from "vitest";
import bcrypt from "bcrypt";

const mocks = vi.hoisted(() => ({
  userCreate: vi.fn(),
  userFindFirst: vi.fn(),
  userFindUnique: vi.fn(),
}));

vi.mock("../../../../backend/configs/prismaConfig.ts", () => ({
  prisma: {
    user: {
      create: mocks.userCreate,
      findFirst: mocks.userFindFirst,
      findUnique: mocks.userFindUnique,
    },
  },
}));

import { UserDbService } from "../../../../backend/services/DataBaseLogic/userDbService.ts";

describe("UserDbService", () => {
  let userDbService: UserDbService;

  beforeEach(() => {
    vi.clearAllMocks();
    userDbService = new UserDbService();
  });

  describe("save", () => {
    it("should save a user successfully", async () => {
      const userDto = {
        username: "Danylo",
        email: "test@gmail.com",
        password: "password123",
      };

      const createdUser = {
        id: "user-1",
        username: "Danylo",
        email: "test@gmail.com",
        password: "$2b$10$hashedPasswordExample",
      };

      mocks.userCreate.mockResolvedValue(createdUser);

      const result = await userDbService.save(userDto);

      expect(mocks.userCreate).toHaveBeenCalledTimes(1);

      expect(mocks.userCreate).toHaveBeenCalledWith({
        data: {
          username: "Danylo",
          email: "test@gmail.com",
          password: expect.any(String),
        },
      });

      const passedPassword = mocks.userCreate.mock.calls[0][0].data.password;

      expect(passedPassword).not.toBe("password123");
      expect(passedPassword).toMatch(/^\$2[aby]\$/);

      expect(result).toEqual(createdUser);
    });

    it("should throw error if saving user fails", async () => {
      const userDto = {
        username: "Danylo",
        email: "test@gmail.com",
        password: "password123",
      };

      mocks.userCreate.mockRejectedValue(new Error("Prisma create error"));

      await expect(userDbService.save(userDto)).rejects.toThrow(
        "failed to save a user"
      );

      expect(mocks.userCreate).toHaveBeenCalledTimes(1);
    });
  });

  describe("findByEmailAndPassword", () => {
    it("should find user by email and password successfully", async () => {
      const hashedPassword = await bcrypt.hash("password123", 10);

      const foundUser = {
        id: "user-1",
        username: "Danylo",
        email: "test@gmail.com",
        password: hashedPassword,
      };

      mocks.userFindFirst.mockResolvedValue(foundUser);

      const result = await userDbService.findByEmailAndPassword(
        "test@gmail.com",
        "password123"
      );

      expect(mocks.userFindFirst).toHaveBeenCalledTimes(1);

      expect(mocks.userFindFirst).toHaveBeenCalledWith({
        where: {
          email: "test@gmail.com",
        },
      });

      expect(result).toEqual(foundUser);
    });

    it("should return null if user was not found", async () => {
      mocks.userFindFirst.mockResolvedValue(null);

      const result = await userDbService.findByEmailAndPassword(
        "unknown@gmail.com",
        "wrongpassword"
      );

      expect(mocks.userFindFirst).toHaveBeenCalledTimes(1);

      expect(mocks.userFindFirst).toHaveBeenCalledWith({
        where: {
          email: "unknown@gmail.com",
        },
      });

      expect(result).toBeNull();
    });

    it("should return null if password is invalid", async () => {
      const hashedPassword = await bcrypt.hash("correctpassword", 10);

      const foundUser = {
        id: "user-1",
        username: "Danylo",
        email: "test@gmail.com",
        password: hashedPassword,
      };

      mocks.userFindFirst.mockResolvedValue(foundUser);

      const result = await userDbService.findByEmailAndPassword(
        "test@gmail.com",
        "wrongpassword"
      );

      expect(mocks.userFindFirst).toHaveBeenCalledTimes(1);

      expect(mocks.userFindFirst).toHaveBeenCalledWith({
        where: {
          email: "test@gmail.com",
        },
      });

      expect(result).toBeNull();
    });

    it("should throw error if findByEmailAndPassword fails", async () => {
      mocks.userFindFirst.mockRejectedValue(new Error("Prisma findFirst error"));

      await expect(
        userDbService.findByEmailAndPassword("test@gmail.com", "password123")
      ).rejects.toThrow("Failed to find user");

      expect(mocks.userFindFirst).toHaveBeenCalledTimes(1);
    });
  });

  describe("findById", () => {
    it("should find user by id successfully", async () => {
      const foundUser = {
        id: "user-1",
        username: "Danylo",
        email: "test@gmail.com",
        password: "password123",
      };

      mocks.userFindUnique.mockResolvedValue(foundUser);

      const result = await userDbService.findById("user-1");

      expect(mocks.userFindUnique).toHaveBeenCalledTimes(1);
      expect(mocks.userFindUnique).toHaveBeenCalledWith({
        where: {
          id: "user-1",
        },
      });

      expect(result).toEqual(foundUser);
    });

    it("should return null if user by id was not found", async () => {
      mocks.userFindUnique.mockResolvedValue(null);

      const result = await userDbService.findById("unknown-user");

      expect(mocks.userFindUnique).toHaveBeenCalledTimes(1);
      expect(mocks.userFindUnique).toHaveBeenCalledWith({
        where: {
          id: "unknown-user",
        },
      });

      expect(result).toBeNull();
    });

    it("should throw error if findById fails", async () => {
      mocks.userFindUnique.mockRejectedValue(
        new Error("Prisma findUnique error")
      );

      await expect(userDbService.findById("user-1")).rejects.toThrow(
        "Failed to find user by id"
      );

      expect(mocks.userFindUnique).toHaveBeenCalledTimes(1);
    });
  });
});