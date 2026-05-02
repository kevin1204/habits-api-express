import type { Response } from 'express'
import type { AuthenticatedRequest } from '../middleware/auth.ts'
import { db } from '../db/connection.ts'
import { habits, entries, habitTags, tags } from '../db/schema.ts'
import { eq, and, desc, inArray } from 'drizzle-orm'

//1. Please explain me this whole function. What this is for, why it does and why we need it.
export const createHabit = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { name, description, frequency, targetCount, tagIds } = req.body

    //5. Please explain this, what result is, explain the whole transaction folw, what is doing.
    const result = await db.transaction(async (tx) => {
      const [newHabit] = await tx
        .insert(habits)
        .values({
          //2. Why are we destructuring newHabit, why do we write it like this: [newHabit]? Can't we write just newHabit? Why not?
          userId: req.user.id,
          name,
          description,
          frequency,
          targetCount,
        })
        .returning()

      //3. I do not understand this conditional. Why are we saying this? tagIds && tagIds.length >0? Wouldnt be easier to say just tagIds.length >0 because then we are assuming tagIdsa already exists and then we just check if length is more than 0.
      if (tagIds && tagIds.length > 0) {
        //4. please explain in detail all this is doung. i cannot understand this, it is confusing.
        const habitTagValues = tagIds.map((tagId) => {
          habitId: (newHabit.id, //I do not understand how we are getting the newHabit.id here?
            tagId)
        })

        await tx.insert(habitTags).values(habitTagValues)
      }

      return newHabit
    })

    res.status(201).json({
      message: 'Habit created',
      habit: result,
    })
  } catch (e) {
    console.error('Create habit error', e)
    res.status(500).json({ error: 'Failed to create habit' })
  }
}

//0. This one is confuding. I DO NOT UNDERSTAND
export const getUserHabits = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  try {
    //1. I have absolutely no idea what this is doing.
    const userHabitsWithTags = await db.query.habits.findMany({
      where: eq(habits.userId, req.user.id), //where habits.userID = req.user.id
      with: {
        //2. What is with? What is this for, what does it do?
        habitTags: {
          with: {
            tag: true, //3. I do not understand this! What does with mean and why do we put tags in here? I thought we do not have a tags field in the habitTags table, we have habitId and tagId in that table
          },
        },
      },
      orderBy: [desc(habits.createdAt)], //4. What are we doing here?
    })

    //5. I do not understand the difference between userHabitWithTags and habitWithTags? What are they? How are they different?
    const habitsWithTags = userHabitsWithTags.map((habit) => ({
      //6. What the hell are we doing here? What is this for and why do we need this?
      ...habit,
      tags: habit.habitTags.map((ht) => ht.tag),
      habitTags: undefined, //7. What is this? Why are we setting this to undefined?
    }))

    res.json({
      habits: habitsWithTags,
    })
  } catch (e) {
    console.error('Get habit error', e)
    res.status(500).json({ error: 'Failed to fetch habit' })
  }
}

//Now, please explain this function.
export const updateHabit = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = req.params.id //2. Explain this, what req.params.id is
    const { tagIds, ...updates } = req.body //3. Expalin this, why are we destructuring here and what is ...updates? what will be in there and what will be assign there?

    //4. please explain the whole transaction. Explain all this piece of code, i am new with Drizzle.
    const result = await db.transaction(async (tx) => {
      const [updatedHabit] = await tx
        .update(habits)
        .set({ ...updates, updateAt: new Date() }) //5. What is this? what is set and why are we destructuring or what is ...updates doing here?
        .where(and(eq(habits.id, id), eq(habits.userId, req.user.id))) //6. i think this one is the most confuding part. What the hell is all this? I dont know what all this mehtods do together, what is where, expalin every one of them (where, and, eq) and why we need them
        .returning()

      if (!updatedHabit) {
        return res.status(401).end()
      }

      //7. why are we deleting here?
      if (tagIds !== undefined) {
        await tx.delete(habitTags).where(eq(habitTags.habitId, id))
        //What is tagIds?
        if (tagIds.length > 0) {
          const habitTagValues = tagIds.map((tagId) => {
            habitId: (id, tagId)
          })

          await tx.insert(habitTags).values(habitTagValues)
        }
      }

      return updatedHabit
    })

    res.json({
        message: 'Habit was updated',
        habit: result,
    })
  } catch (e) {
    console.error('Update habit error', e)
    res.status(500).json({error: 'Failed to update habit'})
  }
}

//Then lastly. Explain the whole flow of the function again to consolidate the learnign.
