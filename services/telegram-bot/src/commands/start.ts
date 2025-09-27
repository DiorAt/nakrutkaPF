import { Context } from 'telegraf';
import { logger } from '../utils/logger';

export async function startCommand(ctx: Context) {
  try {
    const user = ctx.from;
    if (!user) return;

    logger.info(`Start command from user ${user.id}`);

    const welcomeMessage = `
🚀 Welcome to Priliv Bot!

Hi ${user.first_name}! I'm here to help you manage your web traffic simulation campaigns.

📋 Available commands:
/help - Show all available commands
/auth - Authenticate with Priliv platform
/status - Check your account status
/campaigns - Manage your campaigns

🔗 Quick Links:
• Web Dashboard: https://console.priliv.com
• Documentation: https://docs.priliv.com
• Support: https://support.priliv.com

Get started by authenticating with /auth command!
    `;

    await ctx.reply(welcomeMessage, {
      parse_mode: 'Markdown',
      reply_markup: {
        inline_keyboard: [
          [
            { text: '🔐 Authenticate', callback_data: 'auth_login' },
            { text: '📊 Dashboard', url: 'https://console.priliv.com' }
          ],
          [
            { text: '📚 Help', callback_data: 'help' },
            { text: '💬 Support', url: 'https://support.priliv.com' }
          ]
        ]
      }
    });
  } catch (error) {
    logger.error('Error in start command:', error);
    await ctx.reply('Sorry, something went wrong. Please try again later.');
  }
}
