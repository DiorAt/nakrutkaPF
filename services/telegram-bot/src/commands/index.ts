import { Telegraf } from 'telegraf';
import { startCommand } from './start';
import { helpCommand } from './help';
import { authCommand } from './auth';
import { statusCommand } from './status';
import { campaignsCommand } from './campaigns';

export function setupCommands(bot: Telegraf) {
  // Basic commands
  bot.start(startCommand);
  bot.help(helpCommand);
  bot.command('auth', authCommand);
  bot.command('status', statusCommand);
  bot.command('campaigns', campaignsCommand);

  // Callback queries for inline keyboards
  bot.action(/^auth_(.+)$/, async (ctx) => {
    const action = ctx.match[1];
    await handleAuthAction(ctx, action);
  });

  bot.action(/^campaign_(.+)$/, async (ctx) => {
    const action = ctx.match[1];
    await handleCampaignAction(ctx, action);
  });
}

async function handleAuthAction(ctx: any, action: string) {
  switch (action) {
    case 'login':
      await ctx.reply('Please use the /auth command to authenticate with Priliv.');
      break;
    case 'logout':
      // Handle logout logic
      await ctx.reply('You have been logged out successfully.');
      break;
    default:
      await ctx.reply('Unknown action.');
  }
}

async function handleCampaignAction(ctx: any, action: string) {
  switch (action) {
    case 'list':
      await campaignsCommand(ctx);
      break;
    case 'create':
      await ctx.reply('To create a new campaign, please visit the web dashboard.');
      break;
    default:
      await ctx.reply('Unknown action.');
  }
}
