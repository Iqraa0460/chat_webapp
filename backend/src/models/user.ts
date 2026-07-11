import { getDatabase } from '../config/db';

export interface User {
  username: string;
  status: 'online' | 'offline';
  last_seen: string;
}

export async function upsertUser(username: string, status: 'online' | 'offline' = 'online'): Promise<User> {
  const db = await getDatabase();
  const now = new Date().toISOString();
  
  await db.run(
    `INSERT INTO users (username, status, last_seen) 
     VALUES (?, ?, ?) 
     ON CONFLICT(username) DO UPDATE SET 
      status = excluded.status, 
      last_seen = excluded.last_seen`,
    [username, status, now]
  );
  
  return { username, status, last_seen: now };
}

export async function setUserStatus(username: string, status: 'online' | 'offline'): Promise<void> {
  const db = await getDatabase();
  const now = new Date().toISOString();
  await db.run(
    `UPDATE users SET status = ?, last_seen = ? WHERE username = ?`,
    [status, now, username]
  );
}

export async function getOnlineUsers(): Promise<User[]> {
  const db = await getDatabase();
  return db.all<User[]>(`SELECT username, status, last_seen FROM users WHERE status = 'online'`);
}

export async function getUser(username: string): Promise<User | undefined> {
  const db = await getDatabase();
  return db.get<User>(`SELECT username, status, last_seen FROM users WHERE username = ?`, [username]);
}
