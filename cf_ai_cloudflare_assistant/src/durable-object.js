/**
 * CF AI Cloudflare Assistant - Durable Object for Memory/State Management
 * Handles conversation history and AI coordination
 */

export class ChatSession extends DurableObject {
  constructor(state, env) {
    super(state, env);
    this.conversationHistory = [];
    this.sessionMetadata = {
      createdAt: new Date().toISOString(),
      lastActivity: new Date().toISOString(),
      messageCount: 0
    };
  }

  /**
   * Process incoming chat messages with AI
   */
  async processMessage(userMessage, env) {
    try {
      // Update session metadata
      this.sessionMetadata.lastActivity = new Date().toISOString();
      this.sessionMetadata.messageCount++;

      // Add user message to history
      this.conversationHistory.push({
        role: 'user',
        content: userMessage,
        timestamp: new Date().toISOString()
      });

      // Generate AI response using Workers AI
      const aiResponse = await this.generateAIResponse(userMessage, env);

      // Add AI response to history
      this.conversationHistory.push({
        role: 'assistant',
        content: aiResponse,
        timestamp: new Date().toISOString()
      });

      // Persist the updated conversation
      await this.persistConversation();

      return {
        success: true,
        response: aiResponse,
        sessionId: this.sessionMetadata.sessionId || this.generateSessionId(),
        messageCount: this.sessionMetadata.messageCount
      };

    } catch (error) {
      console.error('Error processing message:', error);
      
      // Add error to conversation history
      this.conversationHistory.push({
        role: 'system',
        content: `Error: ${error.message}`,
        timestamp: new Date().toISOString()
      });

      return {
        success: false,
        error: 'Failed to process message',
        details: error.message
      };
    }
  }

  /**
   * Generate AI response using Cloudflare Workers AI
   */
  async generateAIResponse(userMessage, env) {
    try {
      // Initialize AI with Llama 3.3 model
      const ai = new Ai(env.AI);

      // Create context-aware prompt
      const systemPrompt = this.createSystemPrompt();
      const contextPrompt = this.createContextPrompt(userMessage);

      // Prepare messages for the AI model
      const messages = [
        {
          role: 'system',
          content: systemPrompt
        },
        ...this.getRecentConversationContext(),
        {
          role: 'user',
          content: contextPrompt
        }
      ];

      // Call Llama 3.3 via Workers AI
      const response = await ai.run('@cf/meta/llama-3.3-11b-instruct', {
        messages: messages,
        max_tokens: 1000,
        temperature: 0.7,
        top_p: 0.9
      });

      return response.response || 'I apologize, but I couldn\'t generate a response at this time.';

    } catch (error) {
      console.error('AI generation error:', error);
      
      // Fallback response
      return `I'm experiencing some technical difficulties. Here's what I can tell you about your question: "${userMessage}". Could you please rephrase your question or try again in a moment?`;
    }
  }

  /**
   * Create the main system prompt for the AI
   */
  createSystemPrompt() {
    return `You are the CF AI Cloudflare Assistant, an expert AI agent specialized in Cloudflare services and web technologies. Your role is to help users understand and work with Cloudflare's platform.

Key capabilities:
- Expert knowledge of Cloudflare services (Workers, Pages, DDoS protection, CDN, etc.)
- Web performance optimization guidance
- Security best practices
- Edge computing concepts
- Real-time problem solving

Guidelines:
- Be helpful, accurate, and concise
- Provide practical, actionable advice
- Reference official Cloudflare documentation when relevant
- Maintain a professional yet friendly tone
- If unsure about something, acknowledge it and suggest where to find more information

Always remember: You're helping users build a better internet with Cloudflare's tools.`;
  }

  /**
   * Create context-aware prompt based on conversation history
   */
  createContextPrompt(userMessage) {
    const recentContext = this.getRecentConversationContext();
    
    if (recentContext.length > 0) {
      return `Based on our conversation history, please respond to: "${userMessage}"

Previous context:
${recentContext.map(msg => `${msg.role}: ${msg.content}`).join('\n')}

Please provide a helpful, contextual response that builds on our previous discussion.`;
    }
    
    return userMessage;
  }

  /**
   * Get recent conversation context for AI
   */
  getRecentConversationContext() {
    // Get last 6 messages for context (3 exchanges)
    const recentMessages = this.conversationHistory.slice(-6);
    
    return recentMessages.map(msg => ({
      role: msg.role,
      content: msg.content
    }));
  }

  /**
   * Persist conversation to storage
   */
  async persistConversation() {
    try {
      await this.state.storage.put('conversation', this.conversationHistory);
      await this.state.storage.put('metadata', this.sessionMetadata);
    } catch (error) {
      console.error('Error persisting conversation:', error);
    }
  }

  /**
   * Load conversation from storage
   */
  async loadConversation() {
    try {
      const conversation = await this.state.storage.get('conversation');
      const metadata = await this.state.storage.get('metadata');
      
      if (conversation) {
        this.conversationHistory = conversation;
      }
      
      if (metadata) {
        this.sessionMetadata = { ...this.sessionMetadata, ...metadata };
      }
    } catch (error) {
      console.error('Error loading conversation:', error);
    }
  }

  /**
   * Generate unique session ID
   */
  generateSessionId() {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Get conversation summary
   */
  async getConversationSummary() {
    return {
      messageCount: this.conversationHistory.length,
      lastActivity: this.sessionMetadata.lastActivity,
      topics: this.extractTopics(),
      sessionId: this.sessionMetadata.sessionId
    };
  }

  /**
   * Extract topics from conversation
   */
  extractTopics() {
    const topics = new Set();
    
    this.conversationHistory.forEach(msg => {
      if (msg.role === 'user') {
        // Simple topic extraction based on keywords
        const content = msg.content.toLowerCase();
        if (content.includes('worker')) topics.add('Cloudflare Workers');
        if (content.includes('page')) topics.add('Cloudflare Pages');
        if (content.includes('security')) topics.add('Security');
        if (content.includes('performance')) topics.add('Performance');
        if (content.includes('cdn')) topics.add('CDN');
        if (content.includes('dns')) topics.add('DNS');
      }
    });
    
    return Array.from(topics);
  }

  /**
   * Clear conversation history
   */
  async clearConversation() {
    this.conversationHistory = [];
    this.sessionMetadata.messageCount = 0;
    await this.persistConversation();
    
    return { success: true, message: 'Conversation cleared' };
  }
}
