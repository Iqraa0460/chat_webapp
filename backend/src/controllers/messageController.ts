import { Request, Response } from 'express';
import * as MessageModel from '../models/message';
import * as UserModel from '../models/user';

export async function getMessages(req: Request, res: Response): Promise<void> {
  try {
    const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 50;
    const messages = await MessageModel.getRecentMessages(limit);
    res.json({ success: true, data: messages });
  } catch (error: any) {
    console.error('Error fetching messages:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch messages' });
  }
}

export async function sendMessage(req: Request, res: Response): Promise<void> {
  try {
    const { sender, text } = req.body;
    
    if (!sender || !text || text.trim() === '') {
      res.status(400).json({ success: false, error: 'Sender and text are required' });
      return;
    }

    // Ensure user exists (dummy login auto-creates if they don't, but let's check or upsert)
    let user = await UserModel.getUser(sender);
    if (!user) {
      user = await UserModel.upsertUser(sender, 'online');
    }

    const message = await MessageModel.createMessage(sender, text);
    res.status(201).json({ success: true, data: message });
  } catch (error: any) {
    console.error('Error sending message:', error);
    res.status(500).json({ success: false, error: 'Failed to save message' });
  }
}
