import { Client } from "pg";
import dotenv from "dotenv";
dotenv.config();

let client;

export const initClient = (config) => {
  client = new Client({
    host: config.DB_HOST,
    port: Number(config.DB_PORT),
    user: config.DB_USER,
    password: config.DB_PASSWORD,
    database: config.DB_NAME,
  });
  return client;
};

export const createNewsTableIfNotExists = async (client) => {
  const query = `
    CREATE TABLE IF NOT EXISTS news (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      content TEXT,
      image TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `;

  const query2 = `
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL
    );
  `;

  try {
    await client.query(query);
    console.log("✅ 'news' table checked/created successfully.");
    await client.query(query2);
    console.log("✅ 'users' table checked/created successfully.");
  } catch (err) {
    console.error("❌ Error creating 'news' table:", err);
  }
};

export const getClient = () => client;