import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { generateChachaResponse, generateWelcomeMessage } from "./services/gemini";
import { chatMessageRequestSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Create a new chat session
  app.post("/api/chat/session", async (req, res) => {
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
  });

  // Send a message to the chatbot
  app.post("/api/chat/message", async (req, res) => {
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
  });

  // Get chat history for a session
  app.get("/api/chat/history/:sessionId", async (req, res) => {
    try {
      const { sessionId } = req.params;
      const messages = await storage.getChatMessages(sessionId);
      res.json({ messages });
    } catch (error) {
      console.error('Error fetching chat history:', error);
      res.status(500).json({ error: "Failed to fetch chat history" });
    }
  });

  // Get educational topics/quick actions
  app.get("/api/educational/topics", async (req, res) => {
    const topics = [
      {
        id: "pollution",
        title: "River Pollution",
        icon: "fas fa-water",
        description: "Learn about water pollution and its effects on aquatic life",
        quickQuestion: "💧 Why is Ganga polluted?"
      },
      {
        id: "waste-management", 
        title: "Waste Management",
        icon: "fas fa-recycle",
        description: "Discover how to reduce, reuse, and recycle for cleaner rivers",
        quickQuestion: "♻️ How can I help clean rivers?"
      },
      {
        id: "conservation",
        title: "Conservation",
        icon: "fas fa-seedling", 
        description: "Explore ways to protect and preserve our water resources",
        quickQuestion: "🌱 What is Namami Gange?"
      },
      {
        id: "aquatic-life",
        title: "Aquatic Life",
        icon: "fas fa-fish",
        description: "Meet the amazing creatures that call our rivers home",
        quickQuestion: "🐟 Tell me about river animals"
      }
    ];

    const gangaFacts = [
      { label: "Length", value: "2,525 km", color: "ganga-blue" },
      { label: "States Covered", value: "11 States", color: "ganga-green" },
      { label: "Population Served", value: "400 Million", color: "secondary" }
    ];

    res.json({ topics, gangaFacts });
  });

  const httpServer = createServer(app);
  return httpServer;
}
