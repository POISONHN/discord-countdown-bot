
require("dotenv").config();

const {
  Client,
  GatewayIntentBits,
  ChannelType
} = require("discord.js");

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

const CHANNEL_ID = "1585405120009601135";
const TARGET = new Date("2026-12-26T21:20:00-06:00").getTime();

let opened = false;
let countdownInterval;

async function getChannel() {
  const channel = await client.channels.fetch(CHANNEL_ID);

  if (!channel || channel.type !== ChannelType.GuildVoice) {
    throw new Error("No se encontró el canal de voz.");
  }

  return channel;
}

async function openRoom() {
  if (opened) return;

  const channel = await getChannel();

  await channel.permissionOverwrites.edit(
    channel.guild.roles.everyone,
    { Connect: true }
  );

  await channel.setName("🔊・SALA ABIERTA");

  opened = true;
  clearInterval(countdownInterval);

  console.log("¡La sala está abierta!");
}

async function updateCountdown() {
  if (Date.now() >= TARGET) {
    await openRoom();
    return;
  }

  const channel = await getChannel();

  await channel.permissionOverwrites.edit(
    channel.guild.roles.everyone,
    { Connect: false }
  );

  const seconds = Math.floor((TARGET - Date.now()) / 1000);
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  const name = `🔒・${days}D ${hours}H ${minutes}M ${secs}S`;

  if (channel.name !== name) {
    await channel.setName(name);
  }
}

client.once("ready", async () => {
  console.log(`Conectado como ${client.user.tag}`);

  try {
    await updateCountdown();

    if (!opened) {
      countdownInterval = setInterval(() => {
        updateCountdown().catch(console.error);
      }, 1000);
    }
  } catch (error) {
    console.error(error);
  }
});

client.login(process.env.BOT_TOKEN);
