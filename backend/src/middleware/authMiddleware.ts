import express, { type Express, type Request, type Response, type NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export const requireAuth = function(req: Request, res: Response, next:NextFunction){
    const authHeader = req.headers.authorization;
    const SECRET = process.env.JWT_TOKEN;
    if (!SECRET) {
        throw new Error('FATAL: JWT_SECRET is missing. Server cannot start.');
    }
    if(!authHeader) return res.status(401).json('Unauthorized Access');
    const token = authHeader.split(" ")[1];
    if(!token) return res.status(401).json('Unauthorized Access');
    if(authHeader.split(" ")[0] != "Bearer") return res.status(401).json('Unauthorized Access')
    try{
    const result = jwt.verify(token, SECRET);
    if(typeof result === 'string') return res.status(401).json('Unauthorized Access');
    req.userId = result.userId;
    req.role = result.role;
    next();
    }catch(error){
        return res.status(401).json('Unauthorized Access');
    }  
};

export const requireRole = (allowedRole: string) => {
   return function(req: Request, res: Response, next:NextFunction){
        const role = req.role
        if(!role || role !== allowedRole) return res.status(403).json('FORBIDDEN');
        else next(); 
   }; 
} 
