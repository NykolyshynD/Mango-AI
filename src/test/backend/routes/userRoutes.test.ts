import request from "supertest";
import { describe, it, expect } from "vitest";
import { app } from "../../../backend/app.ts";
import jwt from "jsonwebtoken";
import { redisClient } from "../../../backend/configs/redisConfig.ts";

const baseUrl = "/api/v1/user";

describe("User Registration successful", () => {
  it("should register a new user", async () => {
    const uniqueEmail = `testuser-${Date.now()}@example.com`;

    const response = await request(app)
      .post(`${baseUrl}/register`)
      .send({
        username: "testuser",
        email: uniqueEmail,
        password: "password123"
      });

    expect(response.status).toBe(201)
    expect(response.body.success).toBe(true)
    expect(response.body).toHaveProperty("data")
    expect(response.body.data).toHaveProperty("email", uniqueEmail)
  })
})

describe("User Registration failure", () => {
  it("should fail to register a user with existing email", async () => {
    const uniqueEmail = `testuser-${Date.now()}@example.com`;

    // First registration should succeed
    await request(app)
      .post(`${baseUrl}/register`)
      .send({
        username: "testuser",
        email: uniqueEmail,
        password: "password123"
      });

    // Second registration with the same email should fail
    const response = await request(app)
      .post(`${baseUrl}/register`)
      .send({
        username: "testuser2",
        email: uniqueEmail,
        password: "password123"
      });

    expect(response.status).toBe(500)
    expect(response.body.success).toBe(false)
    expect(response.body).toHaveProperty("msg")
  })
})

describe("User Registration failure with missing fields", () => {
  it("should fail to register a user with missing username", async () => {
    const response = await request(app)
      .post(`${baseUrl}/register`)
      .send({
        email: `testuser-${Date.now()}@example.com`,
        password: "password123"
      });

    expect(response.status).toBe(400)
    expect(response.body.success).toBe(false)
    expect(response.body).toHaveProperty("msg")
  })

  it("should fail to register a user with missing email", async () => {
    const response = await request(app)
      .post(`${baseUrl}/register`)
      .send({
        username: "testuser",
        password: "password123"
      });

    expect(response.status).toBe(400)
    expect(response.body.success).toBe(false)
    expect(response.body).toHaveProperty("msg")
  })

  it("should fail to register a user with missing password", async () => {
    const response = await request(app)
      .post(`${baseUrl}/register`)
      .send({
        username: "testuser",
        email: `testuser-${Date.now()}@example.com`
      });

    expect(response.status).toBe(400)
    expect(response.body.success).toBe(false)
    expect(response.body).toHaveProperty("msg")
  })
})

describe("User Login successful", () => {
  it("should login a registered user", async () => {
    const uniqueEmail = `testuser-${Date.now()}@example.com`;
    const password = "password123";

    // Register the user first
    await request(app)
      .post(`${baseUrl}/register`)
      .send({
        username: "testuser",
        email: uniqueEmail,
        password: password
      });

    // Attempt to login
    const response = await request(app)
      .post(`${baseUrl}/login`)
      .send({
        email: uniqueEmail,
        password: password
      });

    expect(response.status).toBe(201)
    expect(response.body.success).toBe(true)
    expect(response.body).toHaveProperty("data")
    expect(typeof response.body.data).toBe("string")
  })
})

describe("User Login failure", () => {
    it("should fail to login with incorrect password", async () => {
        const uniqueEmail = `testuser-${Date.now()}@example.com`;   
        const password = "password123";
        
        // Register the user first  
        await request(app)
          .post(`${baseUrl}/register`)
          .send({
            username: "testuser",
            email: uniqueEmail,
            password: password
          });
    
        // Attempt to login with incorrect password
        const response = await request(app)
          .post(`${baseUrl}/login`)
          .send({
            email: uniqueEmail,
            password: "wrongpassword"
          });
    
        expect(response.status).toBe(404)
        expect(response.body.success).toBe(false)
        expect(response.body).toHaveProperty("msg")
      })
})

describe("User Login failure with missing fields", () => {
    it("should fail to login with missing email", async () => {
        const response = await request(app)
          .post(`${baseUrl}/login`)
          .send({
            password: "password123"
          });
    
        expect(response.status).toBe(403)
        expect(response.body.success).toBe(false)
        expect(response.body).toHaveProperty("msg")
      })
    
      it("should fail to login with missing password", async () => {
        const response = await request(app)
          .post(`${baseUrl}/login`)
          .send({
            email: `testuser-${Date.now()}@example.com`
          });
    
        expect(response.status).toBe(403)
        expect(response.body.success).toBe(false)
        expect(response.body).toHaveProperty("msg")
      })
})

describe("User Logout successful", () => {
  it("should logout a logged in user", async () => {
    const email = `logout-${Date.now()}@example.com`;
    const password = "password123";

    const registerResponse = await request(app)
      .post(`${baseUrl}/register`)
      .send({
        username: "logoutuser",
        email,
        password,
      });

    expect(registerResponse.status).toBe(201);
    expect(registerResponse.body.success).toBe(true);

    const loginResponse = await request(app)
      .post(`${baseUrl}/login`)
      .send({
        email,
        password,
      });

    expect(loginResponse.status).toBe(201)
    expect(loginResponse.body.success).toBe(true)

    const token = loginResponse.body.data

    expect(token).toBeTruthy();
    expect(typeof token).toBe("string")

    const payload = jwt.verify(
      token,
      String(process.env.ACCESS_TOKEN_JWT)
    ) as jwt.JwtPayload;

    expect(payload.id).toBeTruthy();

    await redisClient.set(`session:${payload.id}`, token)

    const storedToken = await redisClient.get(`session:${payload.id}`)

    expect(storedToken).toBe(token)

    const logoutResponse = await request(app)
      .delete(`${baseUrl}/logout`)
      .set("Authorization", `Bearer ${token}`)

    expect(logoutResponse.status).toBe(200);
    expect(logoutResponse.body.success).toBe(true)
    expect(logoutResponse.body).toHaveProperty("msg")

    const tokenAfterLogout = await redisClient.get(`session:${payload.id}`)
    expect(tokenAfterLogout).toBeNull()
  })
})

describe("User Logout failure", () => {
  it("should fail to logout without token", async () => {
    const response = await request(app)
      .delete(`${baseUrl}/logout`)

    expect(response.status).toBe(401)
    expect(response.body.success).toBe(false)
    expect(response.body).toHaveProperty("msg")
  })

  it("should fail to logout with invalid token", async () => {
    const response = await request(app)
      .delete(`${baseUrl}/logout`)
      .set("Authorization", "Bearer invalidtoken")

    expect(response.status).toBe(403)
    expect(response.body.success).toBe(false)
    expect(response.body).toHaveProperty("msg")
  })
})

describe("User Account access", () => {
  it("should access account with valid token", async () => {
    const email = `account-${Date.now()}@example.com`;
    const password = "password123";

    await request(app)
      .post(`${baseUrl}/register`)
      .send({
        username: "accountuser",
        email,
        password,
      });

    const loginResponse = await request(app)
      .post(`${baseUrl}/login`)
      .send({
        email,
        password,
      });

    const token = loginResponse.body.data

    const accountResponse = await request(app)
      .get(`${baseUrl}/account`)
      .set("Authorization", `Bearer ${token}`)

    expect(accountResponse.status).toBe(200);
    expect(accountResponse.body.success).toBe(true)
    expect(accountResponse.body).toHaveProperty("data")
    expect(accountResponse.body.data).toHaveProperty("email", email)
  })
})

describe("User Account access failure", () => {
  it("should fail to access account without token", async () => {
    const response = await request(app)
      .get(`${baseUrl}/account`)

    expect(response.status).toBe(401)
    expect(response.body.success).toBe(false)
    expect(response.body).toHaveProperty("msg")
  })

  it("should fail to access account with invalid token", async () => {
    const response = await request(app)
      .get(`${baseUrl}/account`)
      .set("Authorization", "Bearer invalidtoken")

    expect(response.status).toBe(403)
    expect(response.body.success).toBe(false)
    expect(response.body).toHaveProperty("msg")
  })
})