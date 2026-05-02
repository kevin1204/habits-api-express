import type { NextFunction, Request, Response } from 'express'
import env from '../../env.ts'

//1. What the hell is class here? Why are we doing this? What does it mean? Is this complicated? How can you explain me so this clicks and does not seem complicatred?
export class APIError extends Error {
    status: number
    name: string
    message: string
    //2. What is constructor? What does it do and why we need it?
    constructor(message: string, name: string, status: number) {
        super() //3. What the hell is this? I do not understand the super method nor what it does or why we need it.
        this.message = message //4.what does this represents here? What does it do and what does it mean?
        this.name = name
        this.status = status
    }
}

export const errorHandler = (
  err: APIError, 
  req: Request,
  res: Response,
  next: NextFunction,
) => {
    //There is no right or wrong answer when it comes t error handling in Express
    //You could literally do whatever you want here, there is no right answer
    //What is important is that you handled the error, cause if you don't handle the error the server will break 
    //How this file and server file work together? 
    console.log(err.stack)

    let status = err.status || 500
    let message = err.message || 'Internal Server Error'

    if (err.name === 'ValidationError') {
        status = 400
        message = 'Validation Error'
    }

    if (err.name === 'UnauthorizedError') {
        status = 401
        message = 'Unauthorized'
    }

    //5. Okay now explain to me what the fuck this is! 
    return res.status(status).json({
        error: message,
        ...(env.APP_STAGE === 'dev' && { //6. I have absolutely no idea what is happing here. What are those three dots? And what the hell is that inside the parenthesis doing?
            stack: err.stack,
            details: err.message
        })
    })
}
