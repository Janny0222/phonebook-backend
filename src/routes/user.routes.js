// backend/src/routes/user.routes.js
import { Router }    from 'express';
import { protect }   from '../middleware/auth.js';
import { checkRole } from '../middleware/role.js';
import {
  getAllUsers, getUserById, createUser, updateUser, deleteUser,
  approveUser, deactivateUser, getActivityLogs,
} from '../controllers/user.controller.js';

export const userRouter = Router();

// All user routes require authentication
userRouter.use(protect);

userRouter.get('/',                  checkRole('admin', 'super_admin'), getAllUsers);
userRouter.get('/activity-logs',     checkRole('super_admin'),          getActivityLogs);
userRouter.get('/:id',               getUserById);
userRouter.post('/',                 checkRole('admin', 'super_admin'), createUser);
userRouter.put('/:id',               checkRole('admin', 'super_admin'), updateUser);
userRouter.delete('/:id',            checkRole('super_admin'),          deleteUser);
userRouter.patch('/:id/approve',     checkRole('admin', 'super_admin'), approveUser);
userRouter.patch('/:id/deactivate',  checkRole('admin', 'super_admin'), deactivateUser);
