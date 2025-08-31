import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { ChatInterface } from "@/components/chat-interface";
import { EducationalSidebar } from "@/components/educational-sidebar";

export default function Home() {
  const [sessionId, setSessionId] = useState<string | null>(null);

  const createSessionMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/chat/session", {});
      return await response.json();
    },
    onSuccess: (data) => {
      setSessionId(data.sessionId);
    }
  });

  useEffect(() => {
    // Create initial session
    createSessionMutation.mutate();
  }, []);

  const handleQuickQuestion = (question: string) => {
    // This will be handled by the ChatInterface component
    const messageInput = document.querySelector('[data-testid="message-input"]') as HTMLInputElement;
    if (messageInput) {
      messageInput.value = question;
      messageInput.focus();
      // Trigger send
      const sendButton = document.querySelector('[data-testid="send-button"]') as HTMLButtonElement;
      sendButton?.click();
    }
  };

  return (
    <div className="min-h-screen flex bg-background" data-testid="home-page">
      <EducationalSidebar onQuickQuestion={handleQuickQuestion} />
      <ChatInterface 
        sessionId={sessionId} 
        onSessionCreated={setSessionId}
      />
    </div>
  );
}
