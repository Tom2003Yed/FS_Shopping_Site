import express, { Express } from 'express'
import dotenv from 'dotenv'

const app: Express = express();
dotenv.config();
const PORT = process.env.PORT ?? 3000;


app.listen(PORT, () => {
    console.log(`Server is Running on port ${PORT}`);
})