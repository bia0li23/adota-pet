
const express = require("express");
const path = require("path");
const db = require("./database.js");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const JWT_SECRET = process.env.JWT_SECRET || "chave-temporaria-adotapet";

const app = express();


function autenticarToken(req, res, next) {
  const cabecalho = req.headers.authorization;

  if (!cabecalho) {
    return res.status(401).json({
      erro: "Token de autenticação não informado."
    });
  }

  const partes = cabecalho.split(" ");
  const token = partes[1];

  if (partes[0] !== "Bearer" || !token) {
    return res.status(401).json({
      erro: "Formato do token inválido."
    });
  }

  try {
    req.usuario = jwt.verify(token, JWT_SECRET);
    next();
  } catch (erro) {
    return res.status(401).json({
      erro: "Token inválido ou expirado."
    });
  }
}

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


// Cadastrar usuário
app.post("/api/usuarios", async (req, res) => {
  const { nome, email, senha } = req.body;

  if (
    typeof nome !== "string" || !nome.trim() ||
    typeof email !== "string" || !email.trim() ||
    typeof senha !== "string" || senha.length < 6
  ) {
    return res.status(400).json({
      erro: "Informe nome, e-mail e senha com pelo menos 6 caracteres."
    });
  }

  try {
    const senhaHash = await bcrypt.hash(senha, 10);

    const resultado = db.prepare(`
      INSERT INTO usuarios (nome, email, senha)
      VALUES (?, ?, ?)
    `).run(nome.trim(), email.trim().toLowerCase(), senhaHash);

    return res.status(201).json({
      id: resultado.lastInsertRowid,
      nome: nome.trim(),
      email: email.trim().toLowerCase(),
      perfil: "adotante"
    });
  } catch (erro) {
    if (erro.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return res.status(409).json({
        erro: "Este e-mail já está cadastrado."
      });
    }

    console.error(erro);
    return res.status(500).json({
      erro: "Erro ao cadastrar usuário."
    });
  }
});


// Fazer login
app.post("/api/login", async (req, res) => {
  const { email, senha } = req.body;

  if (
    typeof email !== "string" || !email.trim() ||
    typeof senha !== "string" || !senha
  ) {
    return res.status(400).json({
      erro: "Informe o e-mail e a senha."
    });
  }

  const usuario = db.prepare(
    "SELECT * FROM usuarios WHERE email = ?"
  ).get(email.trim().toLowerCase());

  if (!usuario) {
    return res.status(401).json({
      erro: "E-mail ou senha incorretos."
    });
  }

  const senhaCorreta = await bcrypt.compare(
    senha,
    usuario.senha
  );

  if (!senhaCorreta) {
    return res.status(401).json({
      erro: "E-mail ou senha incorretos."
    });
  }



  const token = jwt.sign(
    {
      id: usuario.id,
      email: usuario.email,
      perfil: usuario.perfil
    },
    JWT_SECRET,
    { expiresIn: "1h" }
  );

  return res.status(200).json({
    mensagem: "Login realizado com sucesso!",
    token,
    usuario: {
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
      perfil: usuario.perfil
    }
  });

});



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
app.post("/api/animais", autenticarToken, (req, res) => {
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
app.put("/api/animais/:id", autenticarToken, (req, res) => {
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
app.delete("/api/animais/:id", autenticarToken, (req, res) => {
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

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`AdotaPet rodando em http://localhost:${PORT}`);
  });
}

module.exports = app;
