import type { Request, Response } from 'express'
import bcrypt, { compare } from 'bcrypt'
import { db } from '../db/connection.ts'
import { users, type NewUser, type User } from '../db/schema.ts'
import { generateToken } from '../utils/jwt.ts'
import { comparePasswords, hashPassword } from '../utils/passwords.ts'
import { email } from 'zod'
import { eq } from 'drizzle-orm'

export const register = async (
  req: Request<any, any, NewUser>,
  res: Response,
) => {
  try {
    //First way of doing things. Destructingig to make the code more readable for beginners
    // const {email, username, password, firstName, lastName} = req.body
    // const hashedPassword = await hashPassword(password)

    // const [user] = await db
    //     .insert(users)
    //     .values({
    //         email,
    //         username,
    //         password: hashPassword,
    //         firstName,
    //         lastName,
    //     })

    //This is the more simplified version of achieving the same thing without destructuring.
    const hashedPassword = await hashPassword(req.body.password)

    const [user] = await db
      .insert(users)
      .values({
        ...req.body,
        password: hashedPassword,
      })
      .returning({
        id: users.id,
        email: users.email,
        username: users.username,
        firstName: users.firstName,
        lastName: users.lastName,
        createdAt: users.createdAt,
      })

    const token = await generateToken({
      id: user.id,
      email: user.email,
      username: user.username,
    })

    return res.status(201).json({
      message: 'User created',
      user,
      token,
    })
  } catch (e) {
    console.error('Registration error', e)
    res.status(500).json({ error: 'Failed to create user' })
  }
}

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body
    const user = await db.query.users.findFirst({
      where: eq(users.email, email),
    }) //The findFirst method always returns an aeeay. The appraoch used in the notes, the "select" method returs an array.

    //Tip from instructor. TO have the code flat he prefers/recommends to check in the ifs for the negative, this way the code is flat and easier to do.
    //If it was the other way around then we would have to do nested if's
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' })
    }

    //So, now assuming that the email acutally exists, we can go ahead and now validate that the passwords match
    const isValidatedPassword = await comparePasswords(password, user.password)

    //If we get here it means we have two scenarios.
    //1. Is the right user but enter wrong password or forgot the password
    //2. A hacker got someones email and tryig to get the password
    if (!isValidatedPassword) {
      return res.status(401).json({ error: 'Invalid credentials' })
    }

    //Then we generate the token.
    const token = await generateToken({
      id: user.id,
      email: user.email,
      username: user.username,
    })

    return res.status(201).json({
      message: 'Login successful',
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        firstName: user.firstName,
        lastName: user.lastName,
        createdAt: user.createdAt,
      },
      token,
    })
  } catch (e) {
    console.error('Login rror', e)
    res.status(500).json({error: 'Failed to login'})
  }
}
