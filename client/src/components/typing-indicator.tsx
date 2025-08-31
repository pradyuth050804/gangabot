interface TypingIndicatorProps {
  isVisible: boolean;
}

export function TypingIndicator({ isVisible }: TypingIndicatorProps) {
  if (!isVisible) return null;

  return (
    <div className="flex items-start space-x-3" data-testid="typing-indicator">
      <div className="w-10 h-10 rounded-full border-2 border-ganga-green flex-shrink-0 bg-gradient-to-r from-ganga-blue to-ganga-green flex items-center justify-center">
        <span className="text-lg">🤖</span>
      </div>
      <div className="bg-muted rounded-lg p-4">
        <div className="flex space-x-1">
          <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"></div>
          <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
          <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
        </div>
      </div>
    </div>
  );
}
