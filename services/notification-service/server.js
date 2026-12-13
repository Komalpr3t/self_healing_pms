const { Pool } = require("pg");
require("dotenv").config();

const { createApp } = require("./app");

const PORT = process.env.PORT || 4005;

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT
});

const app = createApp(pool);

app.listen(PORT, () => {
    console.log(`Notification service running on port ${PORT}`);
});
