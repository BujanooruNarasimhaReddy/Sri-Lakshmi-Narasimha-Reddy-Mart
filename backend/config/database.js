const path = require('path');
const fs = require('fs');
const { Sequelize } = require('sequelize');
const mysql = require('mysql2/promise');

let sequelizeInstance = null;
let activeDialect = 'sqlite';

async function tryConnectMySQL() {
  const host = process.env.MYSQL_HOST || '127.0.0.1';
  const port = Number(process.env.MYSQL_PORT || 3306);
  const user = process.env.MYSQL_USER || 'root';
  const password = process.env.MYSQL_PASSWORD || '';
  const database = process.env.MYSQL_DATABASE || 'sri_lakshmi_narasimha_mart';

  const conn = await mysql.createConnection({
    host,
    port,
    user,
    password,
    connectTimeout: 2000,
  });
  await conn.query(`CREATE DATABASE IF NOT EXISTS \`${database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
  await conn.end();

  const sq = new Sequelize(database, user, password, {
    host,
    port,
    dialect: 'mysql',
    logging: false,
    pool: { max: 20, min: 0, acquire: 30000, idle: 10000 },
  });
  await sq.authenticate();
  return sq;
}

function createSQLite() {
  const dataDir = path.resolve(__dirname, '../data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  const storagePath = path.resolve(dataDir, 'sri_lakshmi_narasimha_mart.sqlite');
  return new Sequelize({
    dialect: 'sqlite',
    storage: storagePath,
    logging: false,
  });
}

async function initDatabase() {
  if (sequelizeInstance) return { sequelize: sequelizeInstance, dialect: activeDialect };

  const mode = (process.env.DB_DIALECT || 'auto').toLowerCase();

  if (mode === 'mysql') {
    sequelizeInstance = await tryConnectMySQL();
    activeDialect = 'mysql';
    console.log(`[DB] Connected to MySQL (${process.env.MYSQL_DATABASE || 'sri_lakshmi_narasimha_mart'})`);
  } else if (mode === 'sqlite') {
    sequelizeInstance = createSQLite();
    await sequelizeInstance.authenticate();
    activeDialect = 'sqlite';
    console.log('[DB] Connected to SQLite local storage');
  } else {
    try {
      sequelizeInstance = await tryConnectMySQL();
      activeDialect = 'mysql';
      console.log(`[DB] Connected to MySQL (${process.env.MYSQL_DATABASE || 'sri_lakshmi_narasimha_mart'})`);
    } catch (err) {
      console.log(`[DB] MySQL server offline (${err.code || err.message}). Gracefully using SQLite persistence.`);
      sequelizeInstance = createSQLite();
      await sequelizeInstance.authenticate();
      activeDialect = 'sqlite';
    }
  }

  return { sequelize: sequelizeInstance, dialect: activeDialect };
}

function getSequelize() {
  if (!sequelizeInstance) {
    throw new Error('Database not initialized. Call initDatabase() first.');
  }
  return sequelizeInstance;
}

function getDialect() {
  return activeDialect;
}

module.exports = { initDatabase, getSequelize, getDialect };
