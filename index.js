const express = require('express');
const axios = require('axios');
const qs = require('qs');

const app = express();

const CLIENT_ID = "1464017078280524008";
const CLIENT_SECRET = process.env.DISCORD_CLIENT_SECRET;
const REDIRECT_URI = process.env.REDIRECT_URI;

app.get("/", (req, res) => {
  res.send("Discord OAuth server running");
});

app.get("/api/auth/discord/redirect", async (req, res) => {
  const code = req.query.code;
  if (!code) return res.send("No code provided");

  try {
    const data = qs.stringify({
      client_id: CLIENT_ID,
      client_secret: CLIENT_SECRET,
      grant_type: "authorization_code",
      code,
      redirect_uri: REDIRECT_URI
    });

    const tokenRes = await axios.post(
      "https://discord.com/api/oauth2/token",
      data,
      { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
    );

    const userRes = await axios.get(
      "https://discord.com/api/users/@me",
      {
        headers: {
          Authorization: `Bearer ${tokenRes.data.access_token}`
        }
      }
    );

    res.json(userRes.data);
  } catch (err) {
    console.error(err.response?.data || err);
    res.send("OAuth failed");
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("Running on port", PORT));
