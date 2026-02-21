const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { MCPServer } = require('./mcp/server.js');
const { AgentManager } = require('./agent/agentManager');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3002;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize MCP Server and Agent Manager
const mcpServer = new MCPServer();
const agentManager = new AgentManager(mcpServer);

// Routes
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Agentic AI Server is running' });
});

app.post('/api/chat', async (req, res) => {
  try {
    const { message, conversationId } = req.body;
    
    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    const response = await agentManager.processMessage(message, conversationId);
    res.json(response);
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/tools', async (req, res) => {
  try {
    const tools = await mcpServer.listTools();
    res.json(tools);
  } catch (error) {
    console.error('Tools error:', error);
    res.status(500).json({ error: 'Failed to fetch tools' });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Agentic AI Server running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
  console.log(`🤖 Chat endpoint: http://localhost:${PORT}/api/chat`);
});

module.exports = app;
