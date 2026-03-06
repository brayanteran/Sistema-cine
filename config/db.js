// config/db.js
const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

async function testConnection() {
    try {
        const connection = await pool.getConnection();
        console.log('╔════════════════════════════════════╗');
        console.log('║   ✅ CONECTADO A MySQL             ║');
        console.log('╚════════════════════════════════════╝');
        console.log('📊 Base de datos:', process.env.DB_NAME);
        console.log('🌐 Servidor:', process.env.DB_HOST);
        connection.release();
        return true;
    } catch (error) {
        console.error('❌ Error conectando a MySQL:', error.message);
        return false;
    }
}

module.exports = { pool, testConnection };
