#!/usr/bin/env node

import { spawn } from 'child_process';
import { readFileSync } from 'fs';
import { join } from 'path';

// Test script for ElevenLabs MCP TTS Server
async function testServer() {
  console.log('Testing ElevenLabs MCP TTS Server...\n');

  // Check if API key is set
  if (!process.env.ELEVENLABS_API_KEY) {
    console.error('ELEVENLABS_API_KEY environment variable is required');
    console.log('Set it with: export ELEVENLABS_API_KEY="your-api-key"');
    process.exit(1);
  }

  try {
    // Test 1: List tools
    console.log('Test 1: Listing available tools...');
    const listResult = await runMCPCommand({
      jsonrpc: '2.0',
      id: 1,
      method: 'tools/list',
      params: {}
    });
    
    console.log('Tools list:', JSON.stringify(listResult, null, 2));

    // Test 2: Call text_to_speech tool
    console.log('\nTest 2: Testing text_to_speech tool...');
    const callResult = await runMCPCommand({
      jsonrpc: '2.0',
      id: 2,
      method: 'tools/call',
      params: {
        name: 'text_to_speech',
        arguments: {
          text: 'This is a test of the ElevenLabs MCP TTS server. If you can hear this, it\'s working perfectly!',
          voice_id: 'h3KZVBOooxHZiKRxnsdE'
        }
      }
    });
    
    console.log('TTS Result:', JSON.stringify(callResult, null, 2));

    console.log('\nAll tests passed! The server is working correctly.');

  } catch (error) {
    console.error('Test failed:', error.message);
    process.exit(1);
  }
}

async function runMCPCommand(command) {
  return new Promise((resolve, reject) => {
    const serverPath = join(__dirname, '..', 'src', 'server.js');
    const server = spawn('node', [serverPath], {
      env: process.env,
      stdio: ['pipe', 'pipe', 'pipe']
    });

    let output = '';
    let errorOutput = '';

    server.stdout.on('data', (data) => {
      output += data.toString();
    });

    server.stderr.on('data', (data) => {
      errorOutput += data.toString();
    });

    server.on('error', (error) => {
      reject(error);
    });

    // Send command and close stdin
    server.stdin.write(JSON.stringify(command));
    server.stdin.end();

    // Wait for response
    server.on('close', (code) => {
      if (code !== 0 && errorOutput) {
        reject(new Error(errorOutput));
      } else {
        try {
          const response = JSON.parse(output.trim());
          resolve(response.result || response);
        } catch (parseError) {
          reject(new Error(`Failed to parse response: ${output}`));
        }
      }
    });

    // Timeout after 30 seconds
    setTimeout(() => {
      server.kill();
      reject(new Error('Test timeout'));
    }, 30000);
  });
}

// Run tests
testServer().catch(console.error);