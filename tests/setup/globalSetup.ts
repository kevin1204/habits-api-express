import { db } from '../../src/db/connection.ts'
import { users, habits, entries, tags, habitTags } from '../../src/db/schema.ts'
import { sql } from 'drizzle-orm'
import { execSync } from 'child_process' //1. What is this import for?

export default async function setup() {
  console.log('💾 Setting up the test db')
  try {
    //2. WHAT DO THE BELOW LINES OF CODE DO/MEAN? What is drop table and why are we doing this?
    await db.execute(sql`DROP TABLE IF EXISTS ${entries} CASCADE`) 
    await db.execute(sql`DROP TABLE IF EXISTS ${habits} CASCADE`)
    await db.execute(sql`DROP TABLE IF EXISTS ${users} CASCADE`)
    await db.execute(sql`DROP TABLE IF EXISTS ${tags} CASCADE`)
    await db.execute(sql`DROP TABLE IF EXISTS ${habitTags} CASCADE`)

    console.log('🚀 Pushing schema using drizzle-kit...')

    //3.What the hell are we doing here inside the execSync? Please explain all this very detailed, all those lines inside the parenthesis. 
    execSync(
      `npx drizzle-kit push --url="${process.env.DATABASE_URL}" --schema="./src/db/schema.ts" --dialect="postgresql"`,
      {
        stdio: 'inherit',
        cwd: process.cwd(),
      },
    )

    console.log('✅ Test DB created')
  } catch (e) {
    console.log('❌ Fail to setup test db', e)
    throw e
  }

  //4. I have never seen returning a function. Why are we doing this? What does this do?
  return async () => {
    try {
      await db.execute(sql`DROP TABLE IF EXISTS ${entries} CASCADE`) 
      await db.execute(sql`DROP TABLE IF EXISTS ${habits} CASCADE`)
      await db.execute(sql`DROP TABLE IF EXISTS ${users} CASCADE`)
      await db.execute(sql`DROP TABLE IF EXISTS ${tags} CASCADE`)
      await db.execute(sql`DROP TABLE IF EXISTS ${habitTags} CASCADE`)

      process.exit(0) //
    } catch (e) {
      console.log('❌ Fail to setup test db', e)
      throw e
    }
  }
}
