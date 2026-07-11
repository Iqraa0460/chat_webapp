import { getDatabase } from '../config/db';

export interface Message {
  id?: number;
  sender: string;
  text: string;
  timestamp: string;
}

export async function createMessage(sender: string, text: string): Promise<Message> {
  const db = await getDatabase();
  const timestamp = new Date().toISOString();
  
  const result = await db.run(
    `INSERT INTO messages (sender, text, timestamp) VALUES (?, ?, ?)`,
    [sender, text, timestamp]
  );
  
  return {
    id: result.lastID,
    sender,
    text,
    timestamp
  };
}

export async function getRecentMessages(limit: number = 50): Promise<Message[]> {
  const db = await getDatabase();
  // Fetch messages ordered by timestamp ascending for easy listing in UI, but limit to last N messages
  const rows = await db.all<Message[]>(
    `SELECT id, sender, text, timestamp FROM (
      SELECT id, sender, text, timestamp 
      FROM messages 
      ORDER BY id DESC 
      LIMIT ?
    ) ORDER BY id ASC`,
    [limit]
  );
  return rows;
}
