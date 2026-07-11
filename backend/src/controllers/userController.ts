import { Request, Response } from 'express';
import * as UserModel from '../models/user';

export async function loginUser(req: Request, res: Response): Promise<void> {
  try {
    const { username } = req.body;
    
    if (!username || username.trim() === '') {
      res.status(400).json({ success: false, error: 'Username is required' });
      return;
    }

    const trimmedUsername = username.trim();
    // Upsert the user and set status to 'online'
    const user = await UserModel.upsertUser(trimmedUsername, 'online');
    
    res.json({ success: true, data: user });
  } catch (error: any) {
    console.error('Error logging in user:', error);
    res.status(500).json({ success: false, error: 'Failed to process login' });
  }
}

export async function getOnlineUsers(req: Request, res: Response): Promise<void> {
  try {
    const users = await UserModel.getOnlineUsers();
    res.json({ success: true, data: users });
  } catch (error: any) {
    console.error('Error fetching online users:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch online users' });
  }
}
