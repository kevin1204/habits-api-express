import express from 'express'
import authRoutes from './routes/authRoutes.ts'
import userRoutes from './routes/userRoutes.ts'
import habitRoutes from './routes/habitRoutes.ts'
import cors from 'cors'
import morgan from 'morgan'
import helmet from 'helmet'
import { isTest } from '../env.ts'
import { APIError, errorHandler } from './middleware/errorHandler.ts'

const app = express()
app.use(helmet())
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(
  morgan('dev', {
    skip: () => isTest(),
  })
)

//1. What are those underscore mean in the paramers of the app.get()? why is the professor doing this?
// app.use((_, __, next) => {
//   next(new APIError('validation error', 'ValidationError', 400))
// })

app.get('/health', (req, res) => {
  res.send('<button>another</button>')
})

app.use('/api/auth', authRoutes)
app.use('/api/users', userRoutes)
app.use('/api/habits', habitRoutes)

//2. What is this? What does it do?
app.use(errorHandler)

export { app }

export default app
