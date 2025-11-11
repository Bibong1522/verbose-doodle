const { 
  Client, 
  GatewayIntentBits, 
  ActionRowBuilder, 
  ButtonBuilder, 
  ButtonStyle, 
  Events, 
  REST, 
  Routes 
} = require('discord.js');
require('dotenv').config();

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.DirectMessages
  ]
});

// ---------- SLASH COMMAND REGISTRATION ----------
const commands = [
  {
    name: 'verify',
    description: 'Verify yourself to get access to the server',
  },
];

const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);

(async () => {
  try {
    console.log('Refreshing slash commands...');
    await rest.put(
      Routes.applicationCommands(process.env.CLIENT_ID),
      { body: commands }
    );
    console.log('Slash commands registered!');
  } catch (error) {
    console.error('Error registering slash commands:', error);
  }
})();

// ---------- BOT READY ----------
client.once(Events.ClientReady, () => {
  console.log(`✅ Logged in as ${client.user.tag}`);
});

// ---------- INTERACTIONS ----------
client.on(Events.InteractionCreate, async (interaction) => {
  try {
    // --- Slash Command ---
    if (interaction.isChatInputCommand()) {
      if (interaction.commandName === 'verify') {
        const embed = {
          title: 'Welcome to Steal A Brainrot Rewards | ✨EVENT✨',
          description: 'Click the button below to **Verify with RoVer** and gain access to the rest of the server.',
          color: 0x00FF00,
          timestamp: new Date()
        };

        const verifyButton = new ButtonBuilder()
          .setLabel('Verify with RoVer')
          .setStyle(ButtonStyle.Success)
          .setCustomId('server_verify_button');

        const helpButton = new ButtonBuilder()
          .setLabel('Need Help?')
          .setStyle(ButtonStyle.Link)
          .setURL('https://youtu.be/NBio9CaQqJs?si=ZGPE3axn4dFQKPnN');

        const row = new ActionRowBuilder().addComponents(verifyButton, helpButton);

        await interaction.reply({ embeds: [embed], components: [row] });
      }
    }

    // --- Button Interaction ---
    if (interaction.isButton()) {
      const isDM = interaction.channel ? interaction.channel.type === 1 : true;

      await interaction.reply({
        content: `You are not verified with **RoVer!**\n\nYou can verify by going to https://ro-verify-sabtraders.netlify.app/`,
        ephemeral: !isDM // ephemeral only in server
      });
    }
  } catch (error) {
    console.error('Error handling interaction:', error);
  }
});

// ---------- DM NEW MEMBERS ----------
client.on(Events.GuildMemberAdd, async (member) => {
  try {
    const dmEmbed = {
      title: 'Hello!',
      description: 'You must have the @Verified role to join this community.\n\nClick on the green button below to verify yourself and get access.',
      color: 0x00FF00
    };

    const verifyButton = new ButtonBuilder()
      .setLabel('Verify with RoVer')
      .setStyle(ButtonStyle.Success)
      .setCustomId('dm_verify_button');

    const helpButton = new ButtonBuilder()
      .setLabel('Need Help?')
      .setStyle(ButtonStyle.Link)
      .setURL('https://youtu.be/NBio9CaQqJs?si=ZGPE3axn4dFQKPnN');

    const row = new ActionRowBuilder().addComponents(verifyButton, helpButton);

    await member.send({ embeds: [dmEmbed], components: [row] });
  } catch (error) {
    console.log(`❗ Could not DM ${member.user.tag}`);
  }
});

client.login(process.env.TOKEN);