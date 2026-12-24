import 'dotenv/config';
import express, { response, type Express, type Request, type Response } from 'express';
import {pool} from './db.js'
import authRouter from './auth/authRouter.js';

const app: Express = express();
const parser = express.json();

app.use(parser);

app.use('/auth', authRouter);

app.get('/health', async(req: Request, res: Response)=>{
    try {
        const result = await pool.query('SELECT 1');
        res.status(200).json({response}); 
    } catch (error) {
        console.error(error);
        res.status(500).json({error});
    }
});
const PORT = process.env.PORT || 3000
app.listen(PORT , ()=>{
    console.log(`SERVER is running on ${PORT}`)
});