import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Charger config.json proprement
const config = JSON.parse(
    fs.readFileSync(path.join(__dirname, "config.json"), "utf-8")
);

const app = express();
app.use(express.json());
app.use(express.static(__dirname));

const attractions = {
    "Space Mountain": "open",
    "Big Thunder Mountain": "closed",
    "Pirates of the Caribbean": "dev"
};

function getStatusEmoji(status) {
    if (status === "open") return ":green_circle:";
    if (status === "closed") return ":red_circle:";
    return ":yellow_circle:";
}

function buildEmbed() {
    let description = "";

    for (const [name, status] of Object.entries(attractions)) {
        description += `${getStatusEmoji(status)} **${name}**\n`;
    }

    return {
        embeds: [
            {
                title: ":roller_coaster: Disneyland - État des attractions",
                description: description,
                color: 15712354
            }
        ]
    };
}

async function updateWebhook() {
    await fetch(`${config.webhookUrl}/messages/${config.messageId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildEmbed())
    });
}

app.post("/update", async (req, res) => {
    const { attraction, status } = req.body;

    if (!attractions[attraction]) {
        return res.status(400).json({ error: "Attraction inconnue" });
    }

    attractions[attraction] = status;
    await updateWebhook();

    res.json({ success: true });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log("Serveur lancé sur port " + PORT);
});