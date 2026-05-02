import {jwtVerify, SignJWT} from 'jose'
import {createSecretKey} from 'node:crypto'
import env from '../../env.ts'

export interface JwtPayload { //What is this? I do not understand the word interface nor what this piece of code does.
    id: string,
    email: string,
    username: string
}

export const generateToken = (payload: JwtPayload) => {
    const secret = env.JWT_SECRET
    const secretKey = createSecretKey(secret, 'utf-8')

    return new SignJWT(payload)
    .setProtectedHeader({alg: 'HS256'})
    .setIssuedAt()
    .setExpirationTime(env.JWT_EXPIRES_IN ||'7d')
    .sign(secretKey)
} 

//Please explain me how this file and the authController.ts interacts. 

//I do not understand this function. What is it doing? I do not understand the all the lines, I do not understnad the function and the parameters it is taking!
export const verifyToken = async (token: string): Promise<JwtPayload> => {
        const secretKey = createSecretKey(env.JWT_SECRET, 'utf-8')
        const { payload } = await jwtVerify(token, secretKey)

        return payload as unknown as JwtPayload
}