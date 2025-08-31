import { storage } from '../storage.js';
import { generateWelcomeMessage } from '../services/gemini.js';

export default async function handler(req, res) {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');
  
  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const session = await storage.createChatSession({
      userId: null,
      sessionData: { startTime: new Date().toISOString() }
    });
    
    // Add welcome message
    const welcomeMessage = await generateWelcomeMessage();
    await storage.addChatMessage({
      sessionId: session.id,
      message: welcomeMessage,
      isUser: false
    });

    res.json({ 
      sessionId: session.id,
      welcomeMessage
    });
  } catch (error) {
    console.error('Error creating chat session:', error);
    res.status(500).json({ error: "Failed to create chat session" });
  }
}