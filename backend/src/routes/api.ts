import { Router } from 'express';
import * as messageController from '../controllers/messageController';
import * as userController from '../controllers/userController';

const router = Router();

// Message routes
router.get('/messages', messageController.getMessages);
router.post('/messages', messageController.sendMessage);

// User routes
router.post('/users/login', userController.loginUser);
router.get('/users/online', userController.getOnlineUsers);

export default router;
