import { useState, useRef, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { TypingIndicator } from "./typing-indicator";
import type { ChatMessage } from "@shared/schema";

interface ChatInterfaceProps {
  sessionId: string | null;
  onSessionCreated: (sessionId: string) => void;
}

interface ChatResponse {
  sessionId: string;
  response: string;
  isValid: boolean;
  confidence: number;
}

export function ChatInterface({ sessionId, onSessionCreated }: ChatInterfaceProps) {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<Array<{id: string, message: string, isUser: boolean, timestamp: Date}>>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Fetch chat history when session changes
  const { data: historyData } = useQuery({
    queryKey: ['/api/chat/history', sessionId],
    enabled: !!sessionId,
  });

  useEffect(() => {
    if ((historyData as any)?.messages) {
      setMessages((historyData as any).messages.map((msg: ChatMessage) => ({
        id: msg.id,
        message: msg.message,
        isUser: msg.isUser,
        timestamp: new Date(msg.timestamp || Date.now())
      })));
    }
  }, [historyData]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessageMutation = useMutation({
    mutationFn: async (messageText: string) => {
      const response = await apiRequest("POST", "/api/chat/message", {
        message: messageText,
        sessionId
      });
      return await response.json() as ChatResponse;
    },
    onSuccess: (data) => {
      if (!sessionId) {
        onSessionCreated(data.sessionId);
      }
      
      // Add user message
      const userMsg = {
        id: `user-${Date.now()}`,
        message: message,
        isUser: true,
        timestamp: new Date()
      };
      
      // Add bot response
      const botMsg = {
        id: `bot-${Date.now()}`,
        message: data.response,
        isUser: false,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, userMsg, botMsg]);
      setMessage("");
    },
    onError: (error) => {
      console.error('Error sending message:', error);
      // Add contextual error message based on what user asked
      const contextualMessage = message.toLowerCase().includes('pollution') ? 
        "I'm Chacha Chaudhary! I'd love to discuss Ganga river pollution with you - let me share what I know about causes and solutions! 🌊🤖" :
        message.toLowerCase().includes('animal') || message.toLowerCase().includes('fish') ?
        "I'm Chacha Chaudhary! Great question about river animals! The Ganga has amazing wildlife that needs protection. 🐟🤖" :
        "I'm Chacha Chaudhary! I'm here to help with your environmental questions about the Ganga river. 🌊🤖";
        
      const errorMsg = {
        id: `error-${Date.now()}`,
        message: contextualMessage,
        isUser: false,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMsg]);
      setMessage("");
    }
  });

  const handleSendMessage = () => {
    if (!message.trim()) return;
    sendMessageMutation.mutate(message);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleQuickAction = (quickMessage: string) => {
    setMessage(quickMessage);
    sendMessageMutation.mutate(quickMessage);
  };

  const quickActions = [
    "I'm curious about river pollution 💧",
    "Tell me about animals in rivers 🐟",
    "How can I help the environment? ♻️", 
    "What's the Namami Gange project? 🌱"
  ];

  return (
    <div className="flex-1 flex flex-col" data-testid="chat-interface">
      {/* Gemini AI Watermark */}
      <div className="bg-gradient-to-r from-ganga-blue to-ganga-green px-4 py-2">
        <p className="text-center text-white text-sm font-medium">
          ⚡ Powered by Gemini AI
        </p>
      </div>

      {/* Chat Header */}
      <header className="bg-card border-b border-border p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 rounded-full avatar-bounce border-2 border-ganga-blue bg-gradient-to-r from-ganga-blue to-ganga-green flex items-center justify-center">
              <span className="text-2xl">🤖</span>
            </div>
            <div>
              <h1 className="text-xl font-bold gradient-text">Chacha Chaudhary</h1>
              <p className="text-sm text-muted-foreground flex items-center">
                <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                Ganga Guardian - Ready to help!
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4" data-testid="messages-container">
        {messages.length === 0 && !sendMessageMutation.isPending && (
          <div className="flex items-start space-x-3">
            <div className="w-10 h-10 rounded-full border-2 border-ganga-green flex-shrink-0 bg-gradient-to-r from-ganga-blue to-ganga-green flex items-center justify-center">
              <span className="text-lg">🤖</span>
            </div>
            <div className="chat-bubble-bot p-4 max-w-md">
              <p className="text-sm font-medium mb-2">Hello! I'm Chacha Chaudhary!</p>
              <p className="text-sm">Hi there! I'm Chacha Chaudhary, your friendly AI powered by Gemini! 🤖 I love having natural conversations and I'm especially passionate about the Ganga river and environmental conservation. Feel free to chat about anything - what's on your mind today? 🌊✨</p>
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <div 
            key={msg.id}
            className={`flex items-start space-x-3 ${msg.isUser ? 'justify-end' : ''}`}
            data-testid={`message-${msg.isUser ? 'user' : 'bot'}`}
          >
            {!msg.isUser && (
              <div className="w-10 h-10 rounded-full border-2 border-ganga-green flex-shrink-0 bg-gradient-to-r from-ganga-blue to-ganga-green flex items-center justify-center">
                <span className="text-lg">🤖</span>
              </div>
            )}
            
            <div className={`${msg.isUser ? 'chat-bubble-user' : 'chat-bubble-bot'} p-4 max-w-md`}>
              <p className="text-sm whitespace-pre-wrap">{msg.message}</p>
            </div>

            {msg.isUser && (
              <div className="w-10 h-10 bg-gradient-to-r from-ganga-blue to-purple-500 rounded-full flex items-center justify-center flex-shrink-0">
                <i className="fas fa-user text-white text-sm"></i>
              </div>
            )}
          </div>
        ))}

        <TypingIndicator isVisible={sendMessageMutation.isPending} />
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Action Buttons */}
      <div className="p-4 border-t border-border bg-muted/30">
        <div className="flex flex-wrap gap-2 mb-4">
          {quickActions.map((action, index) => (
            <button 
              key={index}
              className="px-3 py-2 bg-card border border-border rounded-full text-sm hover:bg-muted transition-colors"
              onClick={() => handleQuickAction(action)}
              disabled={sendMessageMutation.isPending}
              data-testid={`quick-action-${index}`}
            >
              {action}
            </button>
          ))}
        </div>
      </div>

      {/* Chat Input */}
      <div className="p-4 border-t border-border bg-card">
        <div className="flex items-end space-x-3">
          <div className="flex-1">
            <div className="relative">
              <input 
                type="text"
                placeholder="Ask me about rivers, conservation, or environment... 🌊🤖"
                className="w-full p-3 pr-12 border border-input rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                disabled={sendMessageMutation.isPending}
                data-testid="message-input"
              />
            </div>
            
            <p className="text-xs text-muted-foreground mt-2 flex items-center">
              <i className="fas fa-shield-alt mr-1 text-ganga-green"></i>
              Safe & Educational - Only environment and river conservation topics
            </p>
          </div>
          
          <button 
            className="bg-primary hover:bg-primary/90 text-primary-foreground p-3 rounded-lg transition-colors disabled:opacity-50"
            onClick={handleSendMessage}
            disabled={!message.trim() || sendMessageMutation.isPending}
            data-testid="send-button"
          >
            <i className="fas fa-paper-plane"></i>
          </button>
        </div>
      </div>
    </div>
  );
}
