import request from 'supertest'
import app from '../src/server.ts'
import env from '../env.ts'
import { afterEach } from 'vitest'
import { createTestUser, cleanupDatabase } from './setup/dbHelpers.ts'

describe('Authentication Endpoints', () => {
  afterEach(async () => { //How does this afterEach method work? I understand is going to clean the database after each test runs but how? does it run after describe, after it or how? There are several nested levels so i do not understand this.
    await cleanupDatabase()
  })
  describe('POST /api/auth/register', () => {
    it('should register a new user with valid data', async () => {
      const userData = {
        email: 'testemail@test.com',
        username: 'testuser',
        password: 'admin1234!',
      }

      const response = await request(app)
        .post('/api/auth/register')
        .send(userData)
        .expect(201)


      //This chunk of code below was not included on my professor lesson. I do not understand why it was on the notes. It seems off as for why does this take an object with 'message'?
      // expect(response.body).toHaveProperty(
      //   'message',
      //   'User created successfully'
      // )


      expect(response.body).toHaveProperty('user')
      expect(response.body).toHaveProperty('token')
      expect(response.body.user).not.toHaveProperty('password')
    })

    // it('should return 400 for invalid email', async () => {
    //   const userData = {
    //     email: 'invalid-email',
    //     username: `testuser-${Date.now()}`,
    //     password: 'TestPassword123!',
    //   }

    //   const response = await request(app)
    //     .post('/api/auth/register')
    //     .send(userData)
    //     .expect(400)

    //   expect(response.body).toHaveProperty('error', 'Validation failed')
    // })

    // it('should return 400 for short password', async () => {
    //   const userData = {
    //     email: `test-${Date.now()}@example.com`,
    //     username: `testuser-${Date.now()}`,
    //     password: 'short',
    //   }

    //   const response = await request(app)
    //     .post('/api/auth/register')
    //     .send(userData)
    //     .expect(400)

    //   expect(response.body).toHaveProperty('error', 'Validation failed')
    // })
  })

  describe('POST /api/auth/login', () => {
    it('should login with valid credentials', async () => {
      // Create a test user first
      //We are sending the data we want to use.
     const testUser = await createTestUser()

      const credentials = {
        email: testUser.user.email,
        password: testUser.rawPassword,
      }

      const response = await request(app)
        .post('/api/auth/login')
        .send(credentials)
        .expect(201)

        //Some more assertions
      expect(response.body).toHaveProperty('message', 'Login successful') //If i dont know the exact message i can just leace 'message' as a parameter
      expect(response.body).toHaveProperty('user')
      expect(response.body).toHaveProperty('token')
      expect(response.body.user).not.toHaveProperty('password')
    })

    //The following lines or tests were not included in the video content
    // it('should return 400 for missing email', async () => {
    //   const credentials = {
    //     password: 'TestPassword123!',
    //   }

    //   const response = await request(app)
    //     .post('/api/auth/login')
    //     .send(credentials)
    //     .expect(400)

    //   expect(response.body).toHaveProperty('error', 'Validation failed')
    // })

    // it('should return 401 for invalid credentials', async () => {
    //   // Create a test user first
    //   const { user } = await createTestUser()

    //   const credentials = {
    //     email: user.email,
    //     password: 'wrongpassword',
    //   }

    //   const response = await request(app)
    //     .post('/api/auth/login')
    //     .send(credentials)
    //     .expect(401)

    //   expect(response.body).toHaveProperty('error')
    // })

    //New production database
    // postgresql://neondb_owner:npg_2T3pOWNzoBIE@ep-silent-forest-aj5i4fme-pooler.c-3.us-east-2.aws.neon.tech/neondb?channel_binding=require&sslmode=require
  })
})