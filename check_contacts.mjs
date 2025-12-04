import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';

const connection = await mysql.createConnection({
  host: process.env.DATABASE_HOST,
  user: process.env.DATABASE_USER,
  password: process.env.DATABASE_PASSWORD,
  database: process.env.DATABASE_NAME,
});

const db = drizzle(connection);

// Query raw para ver os dados
const [rows] = await connection.execute('SELECT id, contacts, deviceInfo FROM forensic_captures LIMIT 5');

console.log('=== CAPTURAS FORENSES ===');
rows.forEach((row, idx) => {
  console.log(`\n[${idx + 1}] ID: ${row.id}`);
  console.log('Contacts:', row.contacts);
  console.log('DeviceInfo:', row.deviceInfo);
});

await connection.end();
