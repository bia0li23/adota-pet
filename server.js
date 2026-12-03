
const express = require("express");
const path = require("path");
const db = require("./database.js");

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Adiciona animais de exemplo apenas se o banco estiver vazio
const total = db.prepare(
  "SELECT COUNT(*) AS total FROM animais"
).get().total;

if (total === 0) {
  const inserir = db.prepare(`
    INSERT INTO animais (nome, especie, idade, descricao)
    VALUES (?, ?, ?, ?)
  `);

  inserir.run(
    "Luna",
    "Cachorro",
    "2 anos",
    "Carinhosa e procurando um lar."
  );

  inserir.run(
    "Mingau",
    "Gato",
    "1 ano",
    "Curioso e pronto para ganhar uma família."
  );
}

// Teste da API
app.get("/api/health", (req, res) => {
  res.status(200).json({
    mensagem: "API AdotaPet funcionando!",
    status: "online"
  });
});

// Consultar todos os animais
app.get("/api/animais", (req, res) => {
  const animais = db.prepare(
    "SELECT * FROM animais ORDER BY id"
  ).all();

  res.status(200).json(animais);
});

// Cadastrar um animal
app.post("/api/animais", (req, res) => {
  const { nome, especie, idade, descricao } = req.body;

  if (
    typeof nome !== "string" || !nome.trim() ||
    typeof especie !== "string" || !especie.trim() ||
    typeof idade !== "string" || !idade.trim() ||
    typeof descricao !== "string" || !descricao.trim()
  ) {
    return res.status(400).json({
      erro: "Preencha todos os campos corretamente."
    });
  }

  const resultado = db.prepare(`
    INSERT INTO animais (nome, especie, idade, descricao)
    VALUES (?, ?, ?, ?)
  `).run(
    nome.trim(),
    especie.trim(),
    idade.trim(),
    descricao.trim()
  );

  const novoAnimal = db.prepare(
    "SELECT * FROM animais WHERE id = ?"
  ).get(resultado.lastInsertRowid);

  return res.status(201).json(novoAnimal);
});


/* Editar um animal */
app.put("/api/animais/:id", (req, res) => {
  const id = Number(req.params.id);
  const { nome, especie, idade, descricao } = req.body;

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({
      erro: "ID inválido."
    });
  }

  if (
    typeof nome !== "string" || !nome.trim() ||
    typeof especie !== "string" || !especie.trim() ||
    typeof idade !== "string" || !idade.trim() ||
    typeof descricao !== "string" || !descricao.trim()
  ) {
    return res.status(400).json({
      erro: "Preencha todos os campos corretamente."
    });
  }

  const resultado = db.prepare(`
    UPDATE animais
    SET nome = ?, especie = ?, idade = ?, descricao = ?
    WHERE id = ?
  `).run(
    nome.trim(),
    especie.trim(),
    idade.trim(),
    descricao.trim(),
    id
  );

  if (resultado.changes === 0) {
    return res.status(404).json({
      erro: "Animal não encontrado."
    });
  }

  const animalAtualizado = db.prepare(
    "SELECT * FROM animais WHERE id = ?"
  ).get(id);

  return res.status(200).json(animalAtualizado);
});

/* Excluir um animal */
app.delete("/api/animais/:id", (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({
      erro: "ID inválido."
    });
  }

  const resultado = db.prepare(
    "DELETE FROM animais WHERE id = ?"
  ).run(id);

  if (resultado.changes === 0) {
    return res.status(404).json({
      erro: "Animal não encontrado."
    });
  }

  return res.status(204).send();
});


// Iniciar o servidor
app.listen(PORT, () => {
  console.log(`AdotaPet rodando em http://localhost:${PORT}`);
});
