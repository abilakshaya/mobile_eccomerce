const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { Resend } = require("resend");

const app = express();
const resend = process.env.RESEND_API_KEY
    ? new Resend(process.env.RESEND_API_KEY)
    : null;

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.send("MOBIWORLD Backend is Running!");
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`MOBIWORLD Backend running on port ${PORT}`);
});