import {z} from 'zod';

export const registerSchema = z.object({
        email: z
        .string({
      error: (issue) =>
        issue.input === undefined ? "Email is required" : "Email must be a string",
     })
        .trim()
        .toLowerCase() 
        .pipe(z.email({ error: "Invalid email format" }))
    ,
    password:z.
    string({
      error: (issue) =>
        issue.input === undefined ? "Password is required" : "Email must be a string", 
    })
    .min(8, {error: "Must be at least 8 characters"})
    .max(72, {error: "Cannot be bigger than 72 characters"})
  });