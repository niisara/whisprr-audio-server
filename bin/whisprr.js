#!/usr/bin/env node

const { Command } = require('commander');
const { startServer } = require('../lib/server');
const packageJson = require('../package.json');

const program = new Command();

program
  .name('whisprr')
  .description('Audio server with real-time transcription capabilities')
  .version(packageJson.version);

program
  .command('listen')
  .description('Start the audio server')
  .option('-p, --port <port>', 'Port to run the server on', '3001')
  .option('-c, --cors <origin>', 'CORS origin (use "*" for all origins)', '*')
  .action((options) => {
    const port = parseInt(options.port, 10);
    const corsOrigin = options.cors;
    
    console.log(`🎤 Starting Whisprr Audio Server...`);
    console.log(`📡 Port: ${port}`);
    console.log(`🌐 CORS: ${corsOrigin}`);
    
    startServer(port, corsOrigin);
  });

program.parse(process.argv);

// Show help if no command provided
if (!process.argv.slice(2).length) {
  program.outputHelp();
}
