const { Client, GatewayIntentBits } = require('discord.js');
const { joinVoiceChannel } = require('@discordjs/voice');
const express = require('express');

// --- 1. Web Server for 24/7 Keep-Alive ---
const app = express();
const PORT = process.env.PORT || 3000;

app.get('/', (req, res) => {
    res.send('Bot is online and running 24/7 in 2 Voice Channels! 🚀');
});

app.listen(PORT, () => {
    console.log(`Web server is listening on port: ${PORT}`);
});

// --- 2. Discord Bot Setup ---
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildVoiceStates
    ]
});

// --- 3. Auto-Connect Function ---
function connectToVoiceChannels() {
    const connections = [
        { guildId: process.env.GUILD_ID_1, channelId: process.env.VOICE_CHANNEL_ID_1, name: "Server 1" },
        { guildId: process.env.GUILD_ID_2, channelId: process.env.VOICE_CHANNEL_ID_2, name: "Server 2" }
    ];

    connections.forEach(conn => {
        if (!conn.guildId || !conn.channelId) return;

        const guild = client.guilds.cache.get(conn.guildId);
        if (!guild) return console.log(`Guild not found for ${conn.name}`);

        const channel = guild.channels.cache.get(conn.channelId);
        if (!channel) return console.log(`Voice channel not found for ${conn.name}`);

        try {
            joinVoiceChannel({
                channelId: channel.id,
                guildId: guild.id,
                adapterCreator: guild.voiceAdapterCreator,
                selfMute: false,
                selfDeaf: true
            });
            console.log(`Successfully joined ${conn.name}: ${channel.name}`);
        } catch (error) {
            console.error(`Error joining ${conn.name}: ${error}`);
        }
    });
}

client.once('ready', () => {
    console.log(`Logged in successfully as: ${client.user.tag}`);
    connectToVoiceChannels();

    // Reconnect loop every 15 seconds
    setInterval(() => {
        connectToVoiceChannels();
    }, 15000);
});

client.login(process.env.DISCORD_TOKEN);

process.on('unhandledRejection', (err) => {
    console.error('UNHANDLED REJECTION:', err);
});

process.on('uncaughtException', (err) => {
    console.error('UNCAUGHT EXCEPTION:', err);
});

console.log('TOKEN LENGTH:', process.env.DISCORD_TOKEN ? process.env.DISCORD_TOKEN.length : 'MISSING');

client.login(process.env.DISCORD_TOKEN)
    .then(() => console.log('LOGIN SUCCESS'))
    .catch((err) => console.error('LOGIN FAILED:', err));
