
const listaAnimais = document.getElementById("lista-animais");

async function carregarAnimais() {
    try {
        const resposta = await fetch("/api/animais");

        if (!resposta.ok) {
            throw new Error("Não foi possível carregar os animais.");
        }

        const animais = await resposta.json();

        if (animais.length === 0) {
            listaAnimais.textContent =
                "Nenhum animal cadastrado no momento.";
            return;
        }

        listaAnimais.innerHTML = "";

        animais.forEach((animal) => {
            const cartao = document.createElement("article");
            cartao.className = "cartao-animal";

            const nome = document.createElement("h3");
            nome.textContent = animal.nome;

            const detalhes = document.createElement("p");
            detalhes.textContent =
                `${animal.especie} • ${animal.idade}`;

            const descricao = document.createElement("p");
            descricao.textContent = animal.descricao;


            const botoes = document.createElement("div");
            botoes.className = "botoes-animal";

            const botaoExcluir = document.createElement("button");
            botaoExcluir.textContent = "Excluir";

            botaoExcluir.addEventListener("click", async () => {
                const confirmar = confirm(
                    `Deseja realmente excluir ${animal.nome}?`
                );

                if (!confirmar) return;

                try {
                    const resposta = await fetch(`/api/animais/${animal.id}`, {
                        method: "DELETE",
                        headers: {
                            "Content-Type": "application/json",
                            "Authorization": "Bearer " + localStorage.getItem("tokenAdotaPet")
                        },
                    });

                    if (resposta.status === 204) {
                        await carregarAnimais();
                    } else {
                        alert("Não foi possível excluir o animal.");
                    }
                } catch (erro) {
                    alert("Erro ao conectar ao servidor.");
                    console.error(erro);
                }
            });


            const botaoEditar = document.createElement("button");
            botaoEditar.textContent = "Editar";

            botaoEditar.addEventListener("click", async () => {
                const novoNome = prompt("Nome do animal:", animal.nome);
                if (novoNome === null) return;

                const novaEspecie = prompt("Espécie:", animal.especie);
                if (novaEspecie === null) return;

                const novaIdade = prompt("Idade:", animal.idade);
                if (novaIdade === null) return;

                const novaDescricao = prompt("Descrição:", animal.descricao);
                if (novaDescricao === null) return;

                const dadosAtualizados = {
                    nome: novoNome,
                    especie: novaEspecie,
                    idade: novaIdade,
                    descricao: novaDescricao
                };

                try {
                    const resposta = await fetch(`/api/animais/${animal.id}`, {
                        method: "PUT",
                        headers: {
                            "Content-Type": "application/json",
                            "Authorization": "Bearer " + localStorage.getItem("tokenAdotaPet")
                        },
                        body: JSON.stringify(dadosAtualizados)
                    });

                    const resultado = await resposta.json();

                    if (resposta.ok) {
                        alert("Animal atualizado com sucesso!");
                        await carregarAnimais();
                    } else {
                        alert(resultado.erro || "Não foi possível editar o animal.");
                    }
                } catch (erro) {
                    alert("Erro ao conectar ao servidor.");
                    console.error(erro);
                }
            });

            botoes.appendChild(botaoEditar);


            botoes.appendChild(botaoExcluir);

            cartao.append(nome, detalhes, descricao, botoes);
            listaAnimais.appendChild(cartao);

        });
    } catch (erro) {
        listaAnimais.textContent =
            "Erro ao carregar os animais. Tente novamente.";
        console.error(erro);
    }
}

carregarAnimais();


const formulario = document.getElementById("form-animal");
const mensagem = document.getElementById("mensagem");

formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const novoAnimal = {
        nome: document.getElementById("nome").value,
        especie: document.getElementById("especie").value,
        idade: document.getElementById("idade").value,
        descricao: document.getElementById("descricao").value
    };

    try {
        const resposta = await fetch("/api/animais", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + localStorage.getItem("tokenAdotaPet")
            },
            body: JSON.stringify(novoAnimal)
        });

        const resultado = await resposta.json();

        if (!resposta.ok) {
            mensagem.textContent = resultado.erro || "Erro ao cadastrar.";
            return;
        }

        mensagem.textContent = "Animal cadastrado com sucesso! 🐾";
        formulario.reset();
        await carregarAnimais();
    } catch (erro) {
        mensagem.textContent = "Não foi possível conectar ao servidor.";
        console.error(erro);
    }
});


const formularioLogin = document.getElementById("form-login");

if (formularioLogin) {
    formularioLogin.addEventListener("submit", async (evento) => {
        evento.preventDefault();

        const email = document.getElementById("email-login").value;
        const senha = document.getElementById("senha-login").value;
        const mensagem = document.getElementById("mensagem-login");

        try {
            const resposta = await fetch("/api/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ email, senha })
            });

            const dados = await resposta.json();

            if (!resposta.ok) {
                mensagem.textContent = dados.erro || "Erro ao fazer login.";
                return;
            }

            localStorage.setItem("tokenAdotaPet", dados.token);

            mensagem.textContent =
                "Login realizado com sucesso! Bem-vindo, " + dados.usuario.nome + "!";

            formularioLogin.reset();
        } catch (erro) {
            mensagem.textContent = "Não foi possível conectar ao servidor.";
        }
    });
}
