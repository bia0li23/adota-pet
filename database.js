
const Database = require("better-sqlite3");
const path = require("path");

const caminhoBanco = path.join(__dirname, "adotapet.db");
const db = new Database(caminhoBanco);

db.pragma("journal_mode = WAL");

db.exec(`
  CREATE TABLE IF NOT EXISTS animais (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    especie TEXT NOT NULL,
    idade TEXT NOT NULL,
    descricao TEXT NOT NULL
  )
`);


db.exec(`
  CREATE TABLE IF NOT EXISTS usuarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    senha TEXT NOT NULL,
    perfil TEXT NOT NULL DEFAULT 'adotante'
  )
`);


module.exports = db;
