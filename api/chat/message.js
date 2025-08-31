import { storage } from '../storage.js';
import { generateChachaResponse } from '../services/gemini.js';
import { chatMessageRequestSchema } from '../shared/schema.js';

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
    const validation = chatMessageRequestSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({ 
        error: "Invalid request", 
        details: validation.error.errors 
      });
    }

    const { message, sessionId } = validation.data;
    
    // Create session if not provided
    let currentSessionId = sessionId;
    if (!currentSessionId) {
      const newSession = await storage.createChatSession({
        userId: null,
        sessionData: { startTime: new Date().toISOString() }
      });
      currentSessionId = newSession.id;
    }

    // Verify session exists
    const session = await storage.getChatSession(currentSessionId);
    if (!session) {
      return res.status(404).json({ error: "Chat session not found" });
    }

    // Store user message
    await storage.addChatMessage({
      sessionId: currentSessionId,
      message,
      isUser: true
    });

    // Generate response using Gemini
    const chatResponse = await generateChachaResponse(message);
    
    // Store bot response
    await storage.addChatMessage({
      sessionId: currentSessionId,
      message: chatResponse.message,
      isUser: false
    });

    // Update session with last activity
    await storage.updateChatSession(currentSessionId, {
      lastActivity: new Date().toISOString(),
      messageCount: (await storage.getChatMessages(currentSessionId)).length
    });

    res.json({
      sessionId: currentSessionId,
      response: chatResponse.message,
      isValid: chatResponse.isValid,
      confidence: chatResponse.confidence
    });

  } catch (error) {
    console.error('Error processing chat message:', error);
    // Provide contextual error response based on the user's message
    const userMessage = req.body.message || '';
    const contextualMessage = userMessage.toLowerCase().includes('pollution') ? 
      "I'd love to discuss Ganga river pollution with you! Let me share what I know about the causes and solutions. 🌊🤖" :
      userMessage.toLowerCase().includes('animal') || userMessage.toLowerCase().includes('fish') ?
      "Great question about river wildlife! The Ganga has amazing aquatic life that needs our protection. 🐟🤖" :
      "I'm here to help with your environmental questions! Ask me about the Ganga river, pollution, or conservation. 🌊🤖";
      
    res.status(500).json({ 
      error: "Failed to process message",
      response: contextualMessage
    });
  }
}