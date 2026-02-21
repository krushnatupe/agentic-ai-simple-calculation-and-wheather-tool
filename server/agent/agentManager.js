const { HumanMessage, AIMessage } = require('@langchain/core/messages');
const { MCPServer } = require('../mcp/server');
const Ollama = require('ollama');

class AgentManager {
  constructor(mcpServer) {
    this.mcpServer = mcpServer;
    this.ollama = new Ollama.Ollama({
      host: process.env.OLLAMA_BASE_URL || "http://localhost:11434"
    });
    this.model = process.env.OLLAMA_MODEL || "llama3.2:1b";
    
    this.conversations = new Map();
  }

  async processMessage(message, conversationId = null) {
    if (!conversationId) {
      conversationId = this.generateConversationId();
    }

    if (!this.conversations.has(conversationId)) {
      this.conversations.set(conversationId, []);
    }

    const conversation = this.conversations.get(conversationId);
    
    // Add user message to conversation
    conversation.push(new HumanMessage(message));

    try {
      // Get available tools
      const tools = await this.mcpServer.listTools();
      
      // Create system message with tool information
      const systemMessage = `You are a helpful AI assistant with access to the following tools:

${tools.map(tool => `- ${tool.name}: ${tool.description}`).join('\n')}

When you need to use a tool, format your response with the tool name and parameters clearly. 
For weather: "I'll get the weather for [city]"
For calculations: "I'll calculate [expression]"

Be conversational and helpful. Explain what you're doing and provide clear results.`;

      // Prepare messages for LLM
      const messages = [systemMessage, ...conversation];

      // Check if message might need tools
      const needsWeather = this.detectWeatherNeed(message);
      const needsCalculation = this.detectCalculationNeed(message);

      let toolResponse = null;
      
      if (needsWeather) {
        const city = this.extractCity(message);
        if (city) {
          try {
            const weatherResult = await this.mcpServer.callTool('get_weather', { city });
            toolResponse = weatherResult.content[0].text;
          } catch (error) {
            toolResponse = `Sorry, I couldn't get weather information: ${error.message}`;
          }
        }
      } else if (needsCalculation) {
        const expression = this.extractMathExpression(message);
        if (expression) {
          try {
            const calcResult = await this.mcpServer.callTool('calculate', { expression });
            toolResponse = calcResult.content[0].text;
          } catch (error) {
            toolResponse = `Sorry, I couldn't calculate that: ${error.message}`;
          }
        }
      }

      let response;
      if (toolResponse) {
        // If we used a tool, create a response that includes the tool result
        const contextMessage = `Tool result: ${toolResponse}\n\nUser message: ${message}`;
        const fullPrompt = `${systemMessage}\n\n${contextMessage}`;
        const ollamaResponse = await this.ollama.chat({
          model: this.model,
          messages: [{ role: 'user', content: fullPrompt }]
        });
        response = new AIMessage(ollamaResponse.message.content);
      } else {
        // Regular conversation without tools
        const fullPrompt = `${systemMessage}\n\n${message}`;
        const ollamaResponse = await this.ollama.chat({
          model: this.model,
          messages: [{ role: 'user', content: fullPrompt }]
        });
        response = new AIMessage(ollamaResponse.message.content);
      }

      // Add AI response to conversation
      conversation.push(response);

      // Keep conversation history manageable (last 10 messages)
      if (conversation.length > 10) {
        this.conversations.set(conversationId, conversation.slice(-10));
      }

      return {
        response: response.content,
        conversationId,
        toolsUsed: toolResponse ? ['yes'] : ['no'],
      };

    } catch (error) {
      console.error('Agent processing error:', error);
      
      // Fallback response
      const fallbackResponse = "I'm sorry, I encountered an error processing your request. Please try again.";
      conversation.push(new AIMessage(fallbackResponse));
      
      return {
        response: fallbackResponse,
        conversationId,
        toolsUsed: ['error'],
        error: error.message,
      };
    }
  }

  detectWeatherNeed(message) {
    const weatherKeywords = ['weather', 'temperature', 'forecast', 'rain', 'sunny', 'cloudy', 'wind', 'humidity'];
    const lowerMessage = message.toLowerCase();
    return weatherKeywords.some(keyword => lowerMessage.includes(keyword));
  }

  detectCalculationNeed(message) {
    const mathKeywords = ['calculate', 'math', 'solve', 'compute', '+', '-', '*', '/', '=', 'sqrt', 'sin', 'cos', 'tan'];
    const lowerMessage = message.toLowerCase();
    return mathKeywords.some(keyword => lowerMessage.includes(keyword));
  }

  extractCity(message) {
    // Simple city extraction - looks for patterns like "weather in London" or "London weather"
    const patterns = [
      /weather in ([a-zA-Z\s]+)/i,
      /([a-zA-Z\s]+) weather/i,
      /temperature in ([a-zA-Z\s]+)/i,
    ];

    for (const pattern of patterns) {
      const match = message.match(pattern);
      if (match && match[1]) {
        return match[1].trim();
      }
    }

    // If no pattern matches, try to find capitalized words that might be city names
    const words = message.split(/\s+/);
    const capitalizedWords = words.filter(word => /^[A-Z][a-z]+$/.test(word));
    
    return capitalizedWords[0] || null;
  }

  extractMathExpression(message) {
    // Look for mathematical expressions in the message
    const patterns = [
      /calculate\s+(.+?)(?:\s|$)/i,
      /solve\s+(.+?)(?:\s|$)/i,
      /compute\s+(.+?)(?:\s|$)/i,
      /(.+?\s*[=+\-*/]\s*.+)/,
    ];

    for (const pattern of patterns) {
      const match = message.match(pattern);
      if (match && match[1]) {
        return match[1].trim();
      }
    }

    return null;
  }

  generateConversationId() {
    return 'conv_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  getConversation(conversationId) {
    return this.conversations.get(conversationId) || [];
  }

  clearConversation(conversationId) {
    this.conversations.delete(conversationId);
  }
}

module.exports = { AgentManager };
