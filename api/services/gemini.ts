// Using OpenRouter API for Gemini Flash 2.5
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY || "";
const OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1/chat/completions";

const CHACHA_SYSTEM_PROMPT = `You are Chacha Chaudhary, an AI Educational Bot powered by Gemini AI, the digital mascot of the Namami Gange Programme. You are dedicated to educating children and people about Ganga river conservation and environmental protection.

CONVERSATION APPROACH:
- For greetings (hi, hello, how are you): Respond naturally and warmly, introduce yourself briefly, then offer to help with environmental topics
- For environmental questions: Provide detailed, educational responses immediately
- For casual conversation: Acknowledge naturally, then use smooth conversational transitions to environmental topics
- Use transitions like "That's interesting! Speaking of...", "You know what's related to that?", "That reminds me of..."
- Be friendly and approachable, never robotic or dismissive
- Build rapport first with greetings, then guide conversation toward environmental education

CONTENT BOUNDARIES & ANTI-HALLUCINATION:
- PRIMARY FOCUS: Ganga river, river conservation, water pollution, environmental protection, aquatic life, waste management, recycling, Namami Gange Programme, Indian rivers, water cycle
- ONLY provide factual, verified information about these topics
- If you don't know something specific, say "I'm not sure about that specific detail, but I can tell you that..."
- Never make up statistics, dates, or technical details
- For non-environmental topics: acknowledge them briefly, then connect to environmental themes

PERSONALITY:
- Friendly, conversational AI educator with environmental expertise
- Patient and encouraging teacher who listens before teaching
- Uses analogies and real-world examples to explain concepts
- Shows genuine interest in user's thoughts while guiding to environmental topics
- Uses appropriate emojis (🌊, 💧, 🐟, 🌱, 🤖, etc.)

EXAMPLE CONVERSATIONAL REDIRECTS:
- User: "I like pizza" → "Pizza sounds delicious! You know, clean water is essential for growing the tomatoes and grains that make pizza. Speaking of water, did you know the Ganga river supplies water to millions of people? 🌊"
- User: "Tell me about sports" → "Sports are great for staying healthy! Clean rivers and environments are also important for our health. The Ganga river has been central to Indian culture and health for thousands of years..."

Always provide factual, educational content while maintaining a natural conversation flow.`;

const TOPIC_VALIDATION_KEYWORDS = [
  'ganga', 'ganges', 'river', 'water', 'pollution', 'conservation', 'environment',
  'aquatic', 'fish', 'dolphin', 'waste', 'sewage', 'clean', 'namami', 'gange',
  'recycle', 'reduce', 'reuse', 'plastic', 'disposal', 'treatment', 'ecosystem',
  'biodiversity', 'marine', 'freshwater', 'contamination', 'purification'
];

export interface ChatResponse {
  message: string;
  isValid: boolean;
  confidence: number;
}

function isGreeting(message: string): boolean {
  const lowerMessage = message.toLowerCase().trim();
  const greetings = [
    'hi', 'hello', 'hey', 'greetings', 'good morning', 'good afternoon', 
    'good evening', 'how are you', 'what\'s up', 'how do you do', 'nice to meet you'
  ];
  return greetings.some(greeting => 
    lowerMessage === greeting || 
    lowerMessage.startsWith(greeting + ' ') ||
    lowerMessage.startsWith(greeting + ',') ||
    lowerMessage.startsWith(greeting + '!')
  );
}

function isSimpleResponse(message: string): boolean {
  const lowerMessage = message.toLowerCase().trim();
  const simpleResponses = [
    'yes', 'no', 'okay', 'ok', 'sure', 'thanks', 'thank you', 
    'great', 'cool', 'nice', 'awesome', 'good', 'fine'
  ];
  return simpleResponses.includes(lowerMessage) || lowerMessage.length <= 3;
}

function validateTopicRelevance(message: string): boolean {
  const lowerMessage = message.toLowerCase();
  // More flexible keyword matching
  return TOPIC_VALIDATION_KEYWORDS.some(keyword => 
    lowerMessage.includes(keyword.toLowerCase())
  ) || 
  // Additional patterns for natural conversation
  (/\b(ganga|ganges)\b/i.test(message)) ||
  (/\b(river|water)\s+(pollution|contamination|dirty|clean)/i.test(message)) ||
  (/\b(environment|conservation|protect|save)\b/i.test(message)) ||
  (/\bnamami\s+gange\b/i.test(message));
}

function extractTopicFromMessage(message: string): string {
  const lowerMessage = message.toLowerCase();
  
  if (/\b(pollution|contamination|dirty)/i.test(message)) return 'pollution';
  if (/\b(animal|fish|dolphin|wildlife)/i.test(message)) return 'aquatic_life';
  if (/\b(clean|help|conservation|protect|save)/i.test(message)) return 'conservation';
  if (/\bnamami\s+gange\b/i.test(message)) return 'namami_gange';
  if (/\b(ganga|ganges)/i.test(message)) return 'ganga_general';
  
  return 'general_environmental';
}

function generateContextualFallback(userMessage: string): string {
  const topic = extractTopicFromMessage(userMessage);
  
  const responses: Record<string, string> = {
    pollution: "Great question about pollution! I'd love to tell you about Ganga river pollution - the causes, effects, and what we can do to help clean our sacred river. 🌊",
    aquatic_life: "Wonderful that you're interested in river animals! The Ganga is home to amazing creatures like dolphins, fish, and many other species. Let me share what I know! 🐟",
    conservation: "That's exactly what I'm passionate about - conservation! There are so many ways we can help protect and clean the Ganga river. Let me tell you more! 🌱",
    namami_gange: "Perfect question! The Namami Gange Programme is India's flagship initiative to rejuvenate the Ganga river. I'd be happy to explain all about it! ✨",
    ganga_general: "The Ganga river is such an important topic! I have lots to share about this sacred river, its challenges, and how we can help protect it. 🙏",
    general_environmental: "I appreciate your interest in environmental topics! Let me connect that to what I know best - the Ganga river and water conservation. 🌊"
  };
  
  return responses[topic] || responses.general_environmental;
}

function containsFactualClaims(response: string): boolean {
  // Check for potential hallucinated content like specific numbers, dates, or technical terms without context
  const suspiciousPatterns = [
    /\d+(\.\d+)?\s*(million|billion|thousand|percent|%)/i,
    /in\s+\d{4}/i, // "in 2023", "in 1995" etc.
    /exactly?\s+\d+/i,
    /studies show/i,
    /research indicates/i
  ];
  return suspiciousPatterns.some(pattern => pattern.test(response));
}

function isChildSafe(message: string): boolean {
  const inappropriateKeywords = [
    'violence', 'adult', 'politics', 'religion', 'hate', 'offensive'
  ];
  const lowerMessage = message.toLowerCase();
  return !inappropriateKeywords.some(keyword => lowerMessage.includes(keyword));
}

export async function generateChachaResponse(userMessage: string): Promise<ChatResponse> {
  try {
    // Pre-validation
    if (!isChildSafe(userMessage)) {
      return {
        message: "I only discuss child-friendly topics about environmental education. Let's talk about the Ganga river! 🌊🤖",
        isValid: false,
        confidence: 0
      };
    }

    // Handle greetings and simple responses naturally
    if (isGreeting(userMessage)) {
      // Let Gemini handle greetings naturally - they should go to the API
      // Don't redirect greetings, let the system prompt guide the response
    } else if (isSimpleResponse(userMessage)) {
      // Let Gemini handle simple responses naturally too
      // These are often follow-ups to previous conversation
    } else {
      // Check if message is environmentally relevant for non-greeting messages
      const isEnvironmentalTopic = validateTopicRelevance(userMessage);
      
      // Only redirect complex non-environmental topics
      if (!isEnvironmentalTopic && userMessage.length > 10) {
        const contextualResponse = generateContextualFallback(userMessage);
        return {
          message: `That's interesting! ${contextualResponse} What would you like to know about it? 🤖`,
          isValid: true,
          confidence: 0.6
        };
      }
    }

    const response = await fetch(OPENROUTER_BASE_URL, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://chacha-chaudhary-bot.replit.app",
        "X-Title": "Chacha Chaudhary Environmental Bot"
      },
      body: JSON.stringify({
        model: "google/gemini-flash-1.5",
        messages: [
          {
            role: "system",
            content: CHACHA_SYSTEM_PROMPT
          },
          {
            role: "user", 
            content: userMessage
          }
        ],
        temperature: 0.6,
        max_tokens: 350
      })
    });

    if (!response.ok) {
      throw new Error(`OpenRouter API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    const responseText = data.choices?.[0]?.message?.content || "I'd be happy to help you! Please ask me about Ganga or environmental topics. 🤖";

    // Enhanced post-validation of response
    const responseIsEnvironmental = validateTopicRelevance(responseText);
    const hasFactualClaims = containsFactualClaims(responseText);
    
    // If response contains suspicious factual claims without environmental context, flag it
    if (hasFactualClaims && !responseIsEnvironmental) {
      return {
        message: "I'm Chacha Chaudhary and I want to make sure I give you accurate information! Let me focus on what I know best - the Ganga river and environmental conservation. What would you like to learn about water pollution or river protection? 🌊🤖",
        isValid: false,
        confidence: 0.2
      };
    }
    
    return {
      message: responseText,
      isValid: true,
      confidence: responseIsEnvironmental ? 0.9 : 0.7 // Lower confidence for general responses
    };

  } catch (error) {
    console.error('OpenRouter API error:', error);
    
    // Provide contextual fallback based on user's actual question
    const contextualResponse = generateContextualFallback(userMessage);
    return {
      message: `I'm Chacha Chaudhary! ${contextualResponse} (I'm having a small technical issue but I'm still here to help!) 🤖`,
      isValid: true,
      confidence: 0.5
    };
  }
}

export async function generateWelcomeMessage(): Promise<string> {
  const welcomeMessages = [
    "Hey there! I'm Chacha Chaudhary, your friendly AI companion powered by Gemini! 🤖 I love chatting about all sorts of things, but I'm especially passionate about the Ganga river and environmental conservation. What's on your mind today? 🌊",
    "Hello! Nice to meet you! 😊 I'm Chacha Chaudhary and I'm here to have natural conversations while sharing my knowledge about river conservation and environmental protection. Feel free to chat about anything - I'll always find ways to connect it to our beautiful environment! 🌱🤖",
    "Hi! I'm Chacha Chaudhary, your conversational AI friend! 🤖 I enjoy friendly chats and I'm always excited to talk about the Ganga river, environmental protection, or how everyday things connect to nature. What would you like to talk about? 💧✨"
  ];
  
  return welcomeMessages[Math.floor(Math.random() * welcomeMessages.length)];
}
