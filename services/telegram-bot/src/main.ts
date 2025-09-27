import { Telegraf } from 'telegraf';
import { config } from 'dotenv';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { logger } from './utils/logger';
import { authMiddleware } from './middleware/auth';
import { setupCommands } from './commands';
import { setupWebhooks } from './webhooks';

config();

const bot = new Telegraf(process.env.TELEGRAM_BOT_TOKEN!);
const app = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Bot middleware
bot.use(authMiddleware);

// Setup commands and webhooks
setupCommands(bot);
setupWebhooks(app, bot);

// Error handling
bot.catch((err, ctx) => {
  logger.error('Bot error:', err);
  ctx.reply('Sorry, something went wrong. Please try again later.');
});

// Start bot
if (process.env.NODE_ENV === 'production') {
  // Webhook mode for production
  const port = process.env.PORT || 3000;
  app.listen(port, () => {
    logger.info(`Telegram bot webhook server running on port ${port}`);
  });
} else {
  // Polling mode for development
  bot.launch().then(() => {
    logger.info('Telegram bot started in polling mode');
  });
}

// Graceful shutdown
process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
