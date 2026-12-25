import {Router, type Request, type Response} from 'express';
import {registerSchema} from './loginSchemas.js';
import {hash, compare} from 'bcrypt';
import {pool} from '../db.js'; 
import {rateLimit} from 'express-rate-limit';
import jwt from 'jsonwebtoken';
import {requireAuth, requireRole} from '../middleware/authMiddleware.js'
 

const authRouter = Router();
const JWT_SECRET = process.env.JWT_TOKEN;
const limiter = rateLimit();
if (!JWT_SECRET) {
  throw new Error('FATAL: JWT_SECRET is missing. Server cannot start.');
}

authRouter.post('/register', async (req: Request, res: Response) => {
    const validatedBody = registerSchema.safeParse(req.body);
    if (!validatedBody.success) return res.status(400).json("400 invalid data format");  
    try {
        const email = validatedBody.data.email;
        const passwordHash = await hash(validatedBody.data.password, 10);
        const result = await pool.query('INSERT INTO users(email, password_hash) VALUES($1, $2) RETURNING user_id, email, user_role',[email, passwordHash]);
        res.status(201).json(result.rows[0]);
    } catch (error) {
        if(typeof error === 'object' && error !== null && 'code' in error && error.code == '23505'){
            return res.status(409).json("Email is already in use");
        }
        console.error(error);
        res.status(500).json("Error experienced"); 
    }

});

authRouter.post('/login', limiter ,async (req: Request, res:Response) => {
    const validatedBody = registerSchema.safeParse(req.body);
    if (!validatedBody.success) return res.status(400).json("400 invalid data format");
    try{
        const email = validatedBody.data.email;
        const passwordHash = validatedBody.data.password;
        const result = await pool.query('SELECT user_id, email, password_hash, user_role FROM Users WHERE email = $1', [email]);
        if (result.rows.length == 0 ) return res.status(401).json('INVALID EMAIL OR PASSWORD')
        const accountValidation = await compare(passwordHash, result.rows[0].password_hash)
        if (!accountValidation){
            return res.status(401).json('INVALID EMAIL OR PASSWORD')
        }
        const token = jwt.sign({
                userId : result.rows[0].user_id,
                role : result.rows[0].user_role
            }, JWT_SECRET, {expiresIn: '1h'});
        res.status(200).json(token);

    }  catch(error){
        res.status(500).json("ERROR EXPERIENCED");
    }
});

authRouter.get('/me',requireAuth, async (req: Request, res: Response)=>{
    const userId = req.userId;
    const role = req.role;
    return res.status(200).json({
        "userId": userId,
        "role": role
    });
});

export default authRouter;