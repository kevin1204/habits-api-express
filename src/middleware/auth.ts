import type { Request, Response, NextFunction } from 'express'
import { verifyToken, type JwtPayload } from '../utils/jwt.ts'

//I have absolutely no idea what interface is and what this does.
export interface AuthenticatedRequest extends Request {
  user?: JwtPayload
}

//1. Explain the whole functiomn. What it does, why, why we need it and for what and who it interacts with?
export const authenticateToken = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) => {
    try { //2.Why are we doing try and catch here
        const authHeader = req.headers['authorization'] //3.What is this syntax?
        const token = authHeader && authHeader.split(' ')[1] //4.Explain here, what does this mean. Expalin everything. Also explain what is '&&' and split and [1]

        if (!token) {
            return res.json(401).json({error: 'Bad Request'}) //5.Here, i do not undersntad why we need to type the word return explicitly, i thought since we are doing the .json() method it automatically closes the connection
        }

        const payload = await verifyToken(token)
        req.user = payload //6. What is this? And why are we attaching the payload to the request and not to the user? I thought when the server answers it is through the response object.
        next( )
    } catch(e) {
        return res.status(403).json({error: 'Forbidden'})
    }
}
