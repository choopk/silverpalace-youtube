// Sends new videos from the official Silver Palace YouTube channel to Discord.
// The webhook URL comes from a GitHub secret. Never write it in this file.
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const CHANNEL_ID = "UC53zdVfeiX0CSqm-pwol-3A"; // youtube.com/@SilverPalace-Official
const FEED = `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`;
const SEEN_FILE = "seen.json";

const webhook = process.env.DISCORD_WEBHOOK_URL;
if (!webhook) {
  console.error("The DISCORD_WEBHOOK_URL secret is missing.");
  process.exit(1);
}

const res = await fetch(FEED);
if (!res.ok) {
  console.error(`YouTube returned ${res.status}. It will try again next time.`);
  process.exit(1);
}

// The feed lists the newest video first.
const ids = [...(await res.text()).matchAll(/<yt:videoId>([\w-]{11})<\/yt:videoId>/g)].map((m) => m[1]);
if (!ids.length) {
  console.error("No videos found in the feed.");
  process.exit(1);
}

const firstRun = !existsSync(SEEN_FILE);
const seen = firstRun ? ids.slice(1) : JSON.parse(readFileSync(SEEN_FILE, "utf8"));
const fresh = ids.filter((id) => !seen.includes(id)).reverse(); // oldest first

const save = () => writeFileSync(SEEN_FILE, JSON.stringify(seen.slice(-200), null, 2) + "\n");

for (const id of fresh) {
  const sent = await fetch(webhook, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      username: "Silver Palace on YouTube",
      content: `New video from the official Silver Palace channel:\nhttps://www.youtube.com/watch?v=${id}`,
      allowed_mentions: { parse: [] }, // can never ping anyone
    }),
  });
  if (!sent.ok) {
    console.error(`Discord returned ${sent.status}. It will try again next time.`);
    process.exitCode = 1;
    break;
  }
  seen.push(id);
  save(); // saved after each video, so nothing is sent twice
}
console.log(`New videos found: ${fresh.length}`);
