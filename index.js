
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

let interval;

async function updateRoom() {
  const channel = await client.channels.fetch(CHANNEL_ID);

  if (!channel || channel.type !== ChannelType.GuildVoice) {
    throw new Error("Canal de voz no encontrado.");
  }

  const remaining = TARGET - Date.now();

  if (remaining <= 0) {
    await channel.permissionOverwrites.edit(
      channel.guild.roles.everyone,
      { Connect: true }
    );

    await channel.setName("🔊・SALA ABIERTA");

    if (interval) clearInterval(interval);
    console.log("¡Sala abierta!");
    return;
  }

  const minutes = Math.floor(remaining / 60000);
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor((minutes % 1440) / 60);
  const mins = minutes % 60;

  const name = `🔒・ABRE EN ${days}D ${hours}H ${mins}M`;

  if (channel.name !== name) {
    await channel.setName(name);
  }
}

client.once("ready", async () => {
  console.log(`Bot conectado: ${client.user.tag}`);

  try {
    const channel = await client.channels.fetch(CHANNEL_ID);

    if (!channel || channel.type !== ChannelType.GuildVoice) {
      throw new Error("Canal no encontrado.");
    }

    if (Date.now() < TARGET) {
      await channel.permissionOverwrites.edit(
        channel.guild.roles.everyone,
        { Connect: false }
      );
    }

    await updateRoom();

    interval = setInterval(() => {
      updateRoom().catch(console.error);
    }, 5000);

  } catch (error) {
    console.error(error);
  }
});

client.login(process.env.BOT_TOKEN);
