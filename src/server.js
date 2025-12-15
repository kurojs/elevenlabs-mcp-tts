#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

const server = new Server(
  {
    name: 'elevenlabs-mcp-tts',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// ElevenLabs TTS Tool
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: 'text_to_speech',
        description: 'Convert text to speech using ElevenLabs API',
        inputSchema: {
          type: 'object',
          properties: {
            text: {
              type: 'string',
              description: 'Text to convert to speech',
            },
            voice_id: {
              type: 'string',
              description: 'Voice ID (default: CwhRBWXzGAHq8TQ4Fs17 - Roger voice)',
              default: 'CwhRBWXzGAHq8TQ4Fs17',
            },
            model_id: {
              type: 'string',
              description: 'Model ID (default: eleven_multilingual_v2)',
              default: 'eleven_multilingual_v2',
            },
          },
          required: ['text'],
        },
      },
    ],
  };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  if (name === 'text_to_speech') {
    const { text, voice_id = 'CwhRBWXzGAHq8TQ4Fs17', model_id = 'eleven_multilingual_v2' } = args;
    
    try {
      const apiKey = process.env.ELEVENLABS_API_KEY;
      
      if (!apiKey) {
        throw new Error('ELEVENLABS_API_KEY environment variable is required');
      }

      const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice_id}`, {
        method: 'POST',
        headers: {
          'xi-api-key': apiKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: text,
          model_id: model_id,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`ElevenLabs API error: ${response.status} - ${errorText}`);
      }

      const audioBuffer = await response.arrayBuffer();
      
      // Save to temp file and play
      const fs = await import('fs/promises');
      const path = await import('path');
      const { exec } = await import('child_process');
      const { promisify } = await import('util');
      const execAsync = promisify(exec);
      
      const tempFile = `/tmp/mcp_tts_${Date.now()}.mp3`;
      await fs.writeFile(tempFile, Buffer.from(audioBuffer));
      
      // Play audio using paplay (Linux/PulseAudio)
      try {
        await execAsync(`paplay "${tempFile}" 2>/dev/null`);
        
        // Clean up after playing
        setTimeout(() => {
          fs.unlink(tempFile).catch(() => {});
        }, 3000);
        
        return {
          content: [
            {
              type: 'text',
              text: `Text-to-speech generated and played: "${text.substring(0, 100)}${text.length > 100 ? '...' : ''}"`,
            },
          ],
        };
      } catch (playError) {
        // If paplay fails, just save the file
        return {
          content: [
            {
              type: 'text',
              text: `Text-to-speech generated and saved to: ${tempFile}`,
            },
          ],
        };
      }
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Error generating text-to-speech: ${error.message}`,
          },
        ],
        isError: true,
      };
    }
  }

  return {
    content: [
      {
        type: 'text',
        text: `Unknown tool: ${name}`,
      },
    ],
    isError: true,
  };
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('ElevenLabs TTS MCP server running on stdio');
}

main().catch((error) => {
  console.error('Server error:', error);
  process.exit(1);
});