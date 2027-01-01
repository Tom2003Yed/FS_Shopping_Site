import { Pool } from "pg";
import dotenv from "dotenv";

dotenv.config();

const connectionString = process.env.POSTGRES_USERS_URI;

if (!connectionString) {
    throw new Error("Missing POSTGRES_USERS_URI in .env");
}

export const usersPool = new Pool({
    connectionString,
    ssl: {
        rejectUnauthorized: false,
    },
});

export async function checkPostgresConnection() {
    const result = await usersPool.query("SELECT NOW()");
    console.log("Postgres connected at:", result.rows[0].now);
}