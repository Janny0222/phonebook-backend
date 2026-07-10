// backend/src/routes/auth.routes.js
import { Router } from 'express';
import { signup, login, forgotPassword, resetPassword } from '../controllers/auth.controller.js';

export const authRouter = Router();

authRouter.post('/signup',                signup);
authRouter.post('/login',                 login);
authRouter.post('/forgot-password',       forgotPassword);
authRouter.post('/reset-password/:token', resetPassword);
