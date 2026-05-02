import { db } from '../../src/db/connection.ts'
import { users, habits, entries, type NewUser, type NewHabit, habitTags } from '../../src/db/schema.ts' //1. What is type NewUser and why are we doing this?
import { generateToken } from '../../src/utils/jwt.ts'
import { hashPassword } from '../../src/utils/passwords.ts'

//2. Please expalin here what Partial<NewUser> mean and does! This is confusing!
export async function createTestUser(userData: Partial<NewUser> = {}) { //3.Why are we placing an empty object here?
  const defaultData = { 
    email: `test-${Date.now()}-${Math.random()}@example.com`,
    username: `testuser-${Date.now()}-${Math.random()}`,
    password: 'TestPassword123!',
    firstName: 'Test',
    lastName: 'User',
    ...userData //4. I do not understand this, wont this override what we created? Why are we doing this? Then why do we bother to assign the other fields if then it will get overrided by userData
  }

  const hashedPassword = await hashPassword(defaultData.password)
  const [user] = await db
    .insert(users) 
    .values({
      ...defaultData,
      password: hashedPassword,
    })
    .returning() //5. What does returning do here again and why we need this?

  const token = await generateToken({
    id: user.id,
    email: user.email,
    username: user.username,
  })

  return { user, token, rawPassword: defaultData.password }//Here on the createTestUser, why is this function returning the user? doesn't the user include the password as well? I thought it is bad practice to send or include the password on a token. 
}

export async function createTestHabit(userId: string, habitData: Partial<NewHabit> = {}) {
  const defaultData = {
    name: `Test Habit ${Date.now()}`,
    description: 'A test habit', 
    frequency: 'daily',
    targetCount: 1,
    ...habitData //1. I do not understand this, wont this override what we created? Why are we doing this? Then why do we bother to assign the other fields if then it will get overrided by userData
  }

  const [habit] = await db
    .insert(habits)
    .values({
      userId,
      ...defaultData,
    })
    .returning() //2. What does returning do here again and why we need this?

    //3. I do not undersntan why are we creating the variable habit, Couldn't we just do the following?
    // return await db
    // .insert(habits)
    // .values({
    //   userId,
    //   ...defaultData,
    // })
    // .returning()

  return habit
}

//1. Okay now this is confusing me. Why are we creating this function cleanupDatabase() and using the command delete? Wasnt the purpose of creating the setup() function on the globalSetup file so it will do that automatically before and after every test?
export async function cleanupDatabase() {
  // Clean up in the right order due to foreign key constraints
  await db.delete(entries)
  await db.delete(habits)
  await db.delete(users)
  await db.delete(habitTags)
}