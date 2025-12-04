#!/usr/bin/env node
/**
 * Script para popular banco com 30 capturas realistas
 */

import { drizzle } from 'drizzle-orm/node-postgres';
import pg from 'pg';
import * as schema from '../drizzle/schema.js';

const { Pool } = pg;

// Conectar ao banco
const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

const db = drizzle(pool, { schema });

// Dados realistas
const CITIES = [
  { name: "São Paulo", lat: "-23.5505", lon: "-46.6333" },
  { name: "Rio de Janeiro", lat: "-22.9068", lon: "-43.1729" },
  { name: "Fortaleza", lat: "-3.7172", lon: "-38.5433" },
  { name: "Brasília", lat: "-15.7942", lon: "-47.8822" },
  { name: "Salvador", lat: "-12.9714", lon: "-38.5014" },
  { name: "Belo Horizonte", lat: "-19.9167", lon: "-43.9345" },
  { name: "Curitiba", lat: "-25.4284", lon: "-49.2733" },
  { name: "Recife", lat: "-8.0476", lon: "-34.8770" },
  { name: "Porto Alegre", lat: "-30.0346", lon: "-51.2177" },
  { name: "Manaus", lat: "-3.1190", lon: "-60.0217" },
];

const NAMES = [
  "João Silva", "Maria Santos", "Pedro Oliveira", "Ana Costa", "Carlos Souza",
  "Juliana Lima", "Rafael Alves", "Fernanda Rodrigues", "Lucas Ferreira", "Camila Martins"
];

const IPS = [
  "177.37.186.121", "201.23.45.67", "189.45.67.89", "200.150.30.45", "191.36.8.1"
];

function randomChoice(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateContacts(count) {
  const contacts = [];
  for (let i = 0; i < count; i++) {
    const ddd = randomChoice(["11", "21", "85", "61", "71"]);
    contacts.push({
      name: randomChoice(NAMES),
      phone: `${ddd}9${randomInt(10000000, 99999999)}`
    });
  }
  return contacts;
}

async function populate() {
  console.log("🗄️  Populando banco com 30 capturas realistas...\n");
  
  try {
    for (let i = 1; i <= 30; i++) {
      const city = randomChoice(CITIES);
      const hoursAgo = randomInt(1, 720);
      const capturedAt = new Date(Date.now() - hoursAgo * 60 * 60 * 1000);
      
      const capture = {
        tokenId: 1,
        userId: 1,
        deviceInfo: JSON.stringify({
          platform: randomChoice(["Android", "iOS"]),
          model: randomChoice(["Samsung S21", "iPhone 14", "Pixel 7"])
        }),
        ipAddress: randomChoice(IPS),
        latitude: city.lat,
        longitude: city.lon,
        gpsAccuracy: String(Math.random() * 20 + 5),
        cameraImage: `https://picsum.photos/400/300?random=${i}`,
        contacts: JSON.stringify(generateContacts(randomInt(2, 5))),
        phoneNumber: `${randomChoice(["11", "21", "85"])}9${randomInt(10000000, 99999999)}`,
        emails: JSON.stringify([`user${i}@example.com`]),
        browserHistory: JSON.stringify([
          "https://www.google.com/",
          "https://www.facebook.com/",
          "https://www.youtube.com/"
        ]),
        capturedAt
      };
      
      await db.insert(schema.forensicCaptures).values(capture);
      console.log(`✅ Captura ${i}/30 inserida (${city.name})`);
    }
    
    console.log("\n🎉 30 capturas inseridas com sucesso!");
    
  } catch (error) {
    console.error("❌ Erro:", error.message);
  } finally {
    await pool.end();
  }
}

populate();
