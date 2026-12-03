
const request = require("supertest");
const app = require("../server");

describe("API AdotaPet", () => {
  test("GET /api/health deve retornar status 200", async () => {
    const resposta = await request(app).get("/api/health");

    expect(resposta.status).toBe(200);
    expect(resposta.body.status).toBe("online");
  });
});


  test("POST /api/login deve rejeitar senha incorreta", async () => {
    const resposta = await request(app)
      .post("/api/login")
      .send({
        email: "teste@adotapet.com",
        senha: "senhaerrada"
      });

    expect(resposta.status).toBe(401);
  });
