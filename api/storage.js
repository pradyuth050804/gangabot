// In-memory storage implementation for Vercel serverless functions
import { nanoid } from 'nanoid';

// Simple in-memory storage - in production you'd want to use a database
const sessions = new Map();
const messages = new Map();

export const storage = {
  async createChatSession(data) {
    const id = nanoid();
    const session = {
      id,
      userId: data.userId,
      sessionData: data.sessionData,
      createdAt: new Date().toISOString(),
      lastActivity: new Date().toISOString()
    };
    sessions.set(id, session);
    return session;
  },

  async getChatSession(sessionId) {
    return sessions.get(sessionId) || null;
  },

  async updateChatSession(sessionId, updates) {
    const session = sessions.get(sessionId);
    if (session) {
      Object.assign(session, updates);
      sessions.set(sessionId, session);
    }
    return session;
  },

  async addChatMessage(data) {
    const id = nanoid();
    const message = {
      id,
      sessionId: data.sessionId,
      message: data.message,
      isUser: data.isUser,
      timestamp: new Date().toISOString()
    };
    
    const sessionMessages = messages.get(data.sessionId) || [];
    sessionMessages.push(message);
    messages.set(data.sessionId, sessionMessages);
    
    return message;
  },

  async getChatMessages(sessionId) {
    return messages.get(sessionId) || [];
  }
};