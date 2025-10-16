/**
 * CF AI Cloudflare Assistant - Frontend JavaScript
 * Handles chat interface and communication with the Worker
 */

class CloudflareAIAssistant {
    constructor() {
        this.sessionId = this.generateSessionId();
        this.isTyping = false;
        this.messageInput = document.getElementById('messageInput');
        this.sendButton = document.getElementById('sendButton');
        this.chatMessages = document.getElementById('chatMessages');
        this.typingIndicator = document.getElementById('typingIndicator');
        
        this.initializeEventListeners();
        this.loadSession();
    }

    /**
     * Initialize event listeners
     */
    initializeEventListeners() {
        // Send button click
        this.sendButton.addEventListener('click', () => this.sendMessage());
        
        // Enter key press
        this.messageInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });
        
        // Input change for button state
        this.messageInput.addEventListener('input', () => {
            this.updateSendButtonState();
        });
        
        // Auto-resize textarea (if we switch to textarea)
        this.messageInput.addEventListener('input', () => {
            this.autoResize();
        });
    }

    /**
     * Generate unique session ID
     */
    generateSessionId() {
        return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    /**
     * Send message to the AI assistant
     */
    async sendMessage() {
        const message = this.messageInput.value.trim();
        
        if (!message || this.isTyping) {
            return;
        }

        // Add user message to chat
        this.addMessage('user', message);
        
        // Clear input and disable send button
        this.messageInput.value = '';
        this.updateSendButtonState();
        
        // Show typing indicator
        this.showTypingIndicator();
        
        try {
            // Send message to Worker
            const response = await this.sendToWorker(message);
            
            // Hide typing indicator
            this.hideTypingIndicator();
            
            if (response.success) {
                // Add AI response to chat
                this.addMessage('assistant', response.response);
            } else {
                // Handle error
                this.addMessage('system', `Error: ${response.error || 'Failed to get response'}`);
            }
            
        } catch (error) {
            console.error('Error sending message:', error);
            this.hideTypingIndicator();
            this.addMessage('system', `Connection error: ${error.message}`);
        }
    }

    /**
     * Send message to Cloudflare Worker
     */
    async sendToWorker(message) {
        const response = await fetch('/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                message: message,
                sessionId: this.sessionId
            })
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        return await response.json();
    }

    /**
     * Add message to chat interface
     */
    addMessage(role, content) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${role}-message`;
        
        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';
        
        // Format content with basic markdown-like formatting
        const formattedContent = this.formatMessage(content);
        contentDiv.innerHTML = formattedContent;
        
        messageDiv.appendChild(contentDiv);
        this.chatMessages.appendChild(messageDiv);
        
        // Scroll to bottom
        this.scrollToBottom();
        
        // Add timestamp
        this.addTimestamp(messageDiv);
    }

    /**
     * Format message content with basic markdown
     */
    formatMessage(content) {
        return content
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>')
            .replace(/`(.*?)`/g, '<code>$1</code>')
            .replace(/\n/g, '<br>')
            .replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>');
    }

    /**
     * Add timestamp to message
     */
    addTimestamp(messageDiv) {
        const timestamp = document.createElement('div');
        timestamp.className = 'message-timestamp';
        timestamp.textContent = new Date().toLocaleTimeString();
        timestamp.style.cssText = 'font-size: 0.8rem; color: #999; margin-top: 0.5rem; text-align: right;';
        messageDiv.appendChild(timestamp);
    }

    /**
     * Show typing indicator
     */
    showTypingIndicator() {
        this.isTyping = true;
        this.typingIndicator.style.display = 'flex';
        this.updateSendButtonState();
        this.scrollToBottom();
    }

    /**
     * Hide typing indicator
     */
    hideTypingIndicator() {
        this.isTyping = false;
        this.typingIndicator.style.display = 'none';
        this.updateSendButtonState();
    }

    /**
     * Update send button state
     */
    updateSendButtonState() {
        const hasText = this.messageInput.value.trim().length > 0;
        this.sendButton.disabled = !hasText || this.isTyping;
        
        if (this.isTyping) {
            this.sendButton.textContent = 'Thinking...';
        } else {
            this.sendButton.textContent = 'Send';
        }
    }

    /**
     * Auto-resize input (if using textarea)
     */
    autoResize() {
        if (this.messageInput.tagName === 'TEXTAREA') {
            this.messageInput.style.height = 'auto';
            this.messageInput.style.height = this.messageInput.scrollHeight + 'px';
        }
    }

    /**
     * Scroll chat to bottom
     */
    scrollToBottom() {
        this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
    }

    /**
     * Load session from localStorage
     */
    loadSession() {
        const savedSession = localStorage.getItem('cf_ai_session');
        if (savedSession) {
            try {
                const session = JSON.parse(savedSession);
                this.sessionId = session.sessionId || this.sessionId;
                
                // Load conversation history if available
                if (session.conversation) {
                    session.conversation.forEach(msg => {
                        this.addMessage(msg.role, msg.content);
                    });
                }
            } catch (error) {
                console.error('Error loading session:', error);
            }
        }
    }

    /**
     * Save session to localStorage
     */
    saveSession() {
        const session = {
            sessionId: this.sessionId,
            conversation: this.getConversationHistory(),
            timestamp: new Date().toISOString()
        };
        
        localStorage.setItem('cf_ai_session', JSON.stringify(session));
    }

    /**
     * Get conversation history from DOM
     */
    getConversationHistory() {
        const messages = [];
        const messageElements = this.chatMessages.querySelectorAll('.message');
        
        messageElements.forEach(element => {
            const role = element.className.includes('user-message') ? 'user' : 
                        element.className.includes('assistant-message') ? 'assistant' : 'system';
            const content = element.querySelector('.message-content').textContent;
            
            messages.push({ role, content });
        });
        
        return messages;
    }

    /**
     * Clear conversation
     */
    clearConversation() {
        this.chatMessages.innerHTML = `
            <div class="message assistant-message">
                <div class="message-content">
                    <strong>CF AI Assistant:</strong> Hello! I'm your Cloudflare AI Assistant. I can help you with:
                    <ul>
                        <li>Cloudflare services and APIs</li>
                        <li>Web performance optimization</li>
                        <li>Security best practices</li>
                        <li>Edge computing concepts</li>
                    </ul>
                    What would you like to know?
                </div>
            </div>
        `;
        
        this.saveSession();
    }

    /**
     * Handle keyboard shortcuts
     */
    handleKeyboardShortcuts(e) {
        // Ctrl/Cmd + Enter to send
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            e.preventDefault();
            this.sendMessage();
        }
        
        // Escape to clear input
        if (e.key === 'Escape') {
            this.messageInput.value = '';
            this.updateSendButtonState();
        }
    }
}

// Initialize the assistant when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.cfAI = new CloudflareAIAssistant();
    
    // Add keyboard shortcut listener
    document.addEventListener('keydown', (e) => {
        window.cfAI.handleKeyboardShortcuts(e);
    });
    
    // Save session periodically
    setInterval(() => {
        window.cfAI.saveSession();
    }, 30000); // Every 30 seconds
});

// Handle page visibility changes
document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
        // Page became visible, refresh session if needed
        window.cfAI.loadSession();
    }
});

// Handle beforeunload to save session
window.addEventListener('beforeunload', () => {
    if (window.cfAI) {
        window.cfAI.saveSession();
    }
});
