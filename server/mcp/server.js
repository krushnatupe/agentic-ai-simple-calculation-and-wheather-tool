const axios = require('axios');

class MCPServer {
  constructor() {
    this.tools = [
      {
        name: 'get_weather',
        description: 'Get current weather information for a city',
        inputSchema: {
          type: 'object',
          properties: {
            city: {
              type: 'string',
              description: 'City name to get weather for',
            },
            units: {
              type: 'string',
              enum: ['metric', 'imperial'],
              description: 'Temperature units (metric for Celsius, imperial for Fahrenheit)',
              default: 'metric',
            },
          },
          required: ['city'],
        },
      },
      {
        name: 'calculate',
        description: 'Perform basic mathematical operations',
        inputSchema: {
          type: 'object',
          properties: {
            expression: {
              type: 'string',
              description: 'Mathematical expression to evaluate (e.g., "2 + 3 * 4", "sqrt(16)", "sin(30)")',
            },
          },
          required: ['expression'],
        },
      },
    ];
  }

  async listTools() {
    return this.tools;
  }

  async callTool(name, args) {
    try {
      switch (name) {
        case 'get_weather':
          return await this.getWeather(args);
        case 'calculate':
          return await this.calculate(args);
        default:
          throw new Error(`Unknown tool: ${name}`);
      }
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Error: ${error.message}`,
          },
        ],
      };
    }
  }

  async getWeather(args) {
    const { city, units = 'metric' } = args;
    
    if (!city) {
      throw new Error('City is required');
    }

    try {
      // Using OpenWeatherMap API (you'll need to set up an API key)
      const apiKey = process.env.WEATHER_API_KEY;
      if (!apiKey) {
        // Fallback to mock data if no API key
        return {
          content: [
            {
              type: 'text',
              text: `Weather information for ${city}:\n\nTemperature: 22°C\nConditions: Partly Cloudy\nHumidity: 65%\nWind: 10 km/h\n\n(Note: This is mock data. Set WEATHER_API_KEY in your .env file for real weather data.)`,
            },
          ],
        };
      }

      const response = await axios.get(
        `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=${units}`
      );

      const weather = response.data;
      const tempUnit = units === 'metric' ? '°C' : '°F';
      const windUnit = units === 'metric' ? 'km/h' : 'mph';

      return {
        content: [
          {
            type: 'text',
            text: `Weather information for ${weather.name}, ${weather.sys.country}:\n\nTemperature: ${weather.main.temp}${tempUnit}\nFeels like: ${weather.main.feels_like}${tempUnit}\nConditions: ${weather.weather[0].description}\nHumidity: ${weather.main.humidity}%\nWind: ${weather.wind.speed} ${windUnit}\nPressure: ${weather.main.pressure} hPa`,
          },
        ],
      };
    } catch (error) {
      throw new Error(`Failed to fetch weather data: ${error.message}`);
    }
  }

  async calculate(args) {
    const { expression } = args;
    
    if (!expression) {
      throw new Error('Expression is required');
    }

    try {
      // Simple math evaluation (in production, use a proper math library)
      // This is a basic implementation - be cautious with eval in production
      const sanitized = expression.replace(/[^0-9+\-*/().\s]/g, '');
      
      if (sanitized !== expression) {
        throw new Error('Invalid characters in expression');
      }

      const result = Function('"use strict"; return (' + sanitized + ')')();
      
      return {
        content: [
          {
            type: 'text',
            text: `Calculation result:\n${expression} = ${result}`,
          },
        ],
      };
    } catch (error) {
      throw new Error(`Failed to calculate expression: ${error.message}`);
    }
  }
}

module.exports = { MCPServer };
