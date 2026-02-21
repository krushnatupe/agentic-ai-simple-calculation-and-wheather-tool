# Agentic AI Test App

A full-stack agentic AI application built with Node.js, LangChain, and local Llama 3 model via Ollama. Features a React frontend with weather fetching and mathematical calculation capabilities.

## Features

🤖 **AI Chat Interface** - Interactive chat powered by local Llama 3 model
🌤️ **Weather Tool** - Real-time weather information for any city
🔢 **Math Calculator** - Mathematical expression evaluation
🎨 **Modern UI** - Beautiful, responsive React interface
⚡ **Real-time** - Instant responses with typing indicators
🔒 **Local & Private** - Runs entirely on your local machine

## Architecture

### Backend (Node.js)
- **Express.js** server with REST API
- **LangChain** integration for AI reasoning
- **Ollama** integration for local Llama 3 model
- **Custom MCP Server** with tools

### Frontend (React/TypeScript)
- Modern React with TypeScript
- Real-time chat interface
- Tool usage indicators
- Responsive design with animations

### Local AI Model
- **Llama 3.2 1B** model via Ollama
- **MCP Tools** for weather and calculations
- **Privacy-focused** - no data leaves your machine

## Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Ollama installed and running
- Llama 3.2 model downloaded

### 1. Install Ollama and Llama 3

If you haven't already, install Ollama:
```bash
# Install Ollama (follow instructions at https://ollama.ai)
curl -fsSL https://ollama.ai/install.sh | sh
```

Download Llama 3.2 model:
```bash
ollama pull llama3.2:1b
```

Start Ollama:
```bash
ollama serve
```

### 2. Install Application Dependencies

```bash
cd "agentic AI test app"
npm run install-all
```

### 3. Start the Application

**Terminal 1 - Start Backend:**
```bash
npm run dev
```

**Terminal 2 - Start Frontend:**
```bash
npm run client
```

### 4. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3002
- **Ollama**: http://localhost:11434

## Usage Examples

### Weather Queries
- "What's the weather like in London?"
- "Tell me about the weather in Tokyo"
- "Temperature in New York"

### Math Calculations
- "Calculate 25 * 4 + 10"
- "What is 100 divided by 5?"
- "Solve 2 + 3 * 4"

### General Chat
- "Hello, how are you?"
- "What can you help me with?"
- "What tools do you have access to?"

## API Endpoints

### Chat
```
POST /api/chat
Content-Type: application/json

{
  "message": "What's the weather in Paris?",
  "conversationId": "optional_conversation_id"
}
```

### Health Check
```
GET /api/health
```

### Available Tools
```
GET /api/tools
```

## Configuration

### Environment Variables

Create `.env` file in the root directory:
```env
# Ollama Configuration
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama3.2:1b

# Server Configuration
PORT=3002
NODE_ENV=development

# Weather API (optional, for real weather data)
WEATHER_API_KEY=your_openweathermap_api_key_here
```

### Changing Models

You can use different Ollama models by updating the `OLLAMA_MODEL` in your `.env` file:

```env
# Available models (check with: ollama list)
OLLAMA_MODEL=llama3.2:3b
OLLAMA_MODEL=llama3:instruct
OLLAMA_MODEL=mistral:latest
```

## Project Structure

```
agentic-ai-test-app/
├── server/
│   ├── index.js              # Main Express server
│   ├── mcp/
│   │   └── server.js          # MCP server with tools
│   └── agent/
│       └── agentManager.js    # LangChain + Ollama integration
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ChatInterface.tsx
│   │   │   └── ChatInterface.css
│   │   ├── services/
│   │   │   └── api.ts         # API client
│   │   ├── types/
│   │   │   └── index.ts       # TypeScript types
│   │   ├── App.tsx
│   │   └── App.css
│   └── package.json
├── package.json
├── .env
└── README.md
```

## Development

### Running Tests
```bash
# Backend tests
npm test

# Frontend tests
cd client && npm test
```

### Building for Production
```bash
# Build frontend
cd client && npm run build

# Start production server
npm start
```

## Troubleshooting

### Common Issues

1. **Ollama Not Running**: Make sure Ollama is running with `ollama serve`
2. **Model Not Found**: Download the model with `ollama pull llama3.2:1b`
3. **Memory Issues**: Use smaller models or increase system RAM
4. **Port Conflicts**: Change the PORT in `.env` if needed
5. **CORS Errors**: Ensure the backend is running on port 3002

### Debug Mode
Set `NODE_ENV=development` to see detailed logging in the console.

### Model Performance

For better performance, consider:
- Using larger models if you have sufficient RAM
- GPU acceleration if available
- Adjusting temperature settings in agentManager.js

## Privacy & Security

✅ **100% Local**: All AI processing happens on your machine
✅ **No Data Collection**: Your conversations never leave your computer
✅ **Offline Capable**: Works without internet (except for weather API)
✅ **Open Source**: Full transparency and control

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - feel free to use this project for learning and development.

## Support

If you encounter any issues or have questions, please check the troubleshooting section or create an issue in the repository.
