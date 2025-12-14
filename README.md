# ElevenLabs MCP TTS Server

A Model Context Protocol (MCP) server that integrates ElevenLabs Text-to-Speech with OpenCode, allowing the assistant to speak its responses aloud.

## Features

- Native integration with OpenCode through MCP
- Support for all ElevenLabs voices
- Automatic audio playback on Linux (PulseAudio)
- Simple and secure configuration
- Clean and documented code

## Requirements

- Node.js 16+ 
- ElevenLabs API key
- PulseAudio (for audio playback on Linux)
- OpenCode with MCP support

## Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/yourusername/elevenlabs-mcp-tts.git
   cd elevenlabs-mcp-tts
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure the API key:**
   ```bash
   export ELEVENLABS_API_KEY="your-api-key-here"
   ```

## Configuration with OpenCode

1. **Edit OpenCode configuration file:**
   ```bash
   nano ~/.config/opencode/opencode.json
   ```

2. **Add the MCP server:**
   ```json
   {
     "mcp": {
       "elevenlabs-tts": {
         "type": "local",
         "command": ["node", "/path/to/project/elevenlabs-mcp-tts/src/server.js"],
         "enabled": true,
         "env": {
           "ELEVENLABS_API_KEY": "your-api-key-here"
         }
       }
     }
   }
   ```

3. **Restart OpenCode**

## Usage

Once configured, you can use the tool in OpenCode:

```
use text_to_speech to say "hello world"
```

Or for automatic responses:
```
from now on, use text_to_speech for all your responses
```

## Parameters

The `text_to_speech` tool accepts these parameters:

- `text` (required): Text to convert
- `voice_id` (optional): Voice ID (default: h3KZVBOooxHZiKRxnsdE)
- `model_id` (optional): Model (default: eleven_multilingual_v2)

## Popular Voices

- `h3KZVBOooxHZiKRxnsdE` - Adam (English)
- `GxhGYQesaQaYKePCZDEC` - Japanese
- `pNInz6obpgDQGcFmaJgB` - Adam (English, alternative)

## Troubleshooting

### Audio not playing:
- Check that PulseAudio is working: `pactl info`
- Make sure you have audio drivers installed
- Check system volume

### API key error:
- Verify the API key is valid
- Make sure you have credits in ElevenLabs
- Check that the environment variable is set

### OpenCode can't find the server:
- Verify the path in the configuration file
- Make sure the `server.js` file is executable
- Check directory permissions

## Testing

To test the MCP server manually:

```bash
# Set the API key
export ELEVENLABS_API_KEY="your-api-key"

# Test the server
echo '{"jsonrpc": "2.0", "id": 1, "method": "tools/list", "params": {}}' | node src/server.js
```

## Development

For development with auto-reload:

```bash
npm run dev
```

## Contributing

1. Fork the project
2. Create a branch: `git checkout -b feature/new-feature`
3. Commit: `git commit -am 'Add new feature'`
4. Push: `git push origin feature/new-feature`
5. Pull Request

## License

MIT License - see [LICENSE](LICENSE) file for details.

## Useful Links

- [ElevenLabs API Documentation](https://elevenlabs.io/docs)
- [Model Context Protocol](https://modelcontextprotocol.io/)
- [OpenCode](https://opencode.ai/)

## Acknowledgments

- ElevenLabs for the amazing TTS API
- OpenCode for MCP support
- The open source community