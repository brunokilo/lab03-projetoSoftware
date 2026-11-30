# 🪙 Sistema de Moeda Estudantil

> [!NOTE]
> Sistema de mérito em que professores reconhecem seus alunos com moedas virtuais, que podem ser trocadas por vantagens oferecidas por empresas parceiras.

![React](https://img.shields.io/badge/React-19-007ec6?style=for-the-badge&logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-007ec6?style=for-the-badge&logo=vite&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5%2F6-007ec6?style=for-the-badge&logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express_5-007ec6?style=for-the-badge&logo=nodedotjs&logoColor=white)
![TypeORM](https://img.shields.io/badge/TypeORM-1.1-007ec6?style=for-the-badge&logo=typeorm&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-007ec6?style=for-the-badge&logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker_Compose-banco-007ec6?style=for-the-badge&logo=docker&logoColor=white)

---

## 📚 Índice
- [Sobre o Projeto](#-sobre-o-projeto)
- [Descrição do Sistema](#-descrição-do-sistema)
- [Status do Projeto](#-status-do-projeto)
- [Funcionalidades Implementadas](#-funcionalidades-implementadas)
- [Tecnologias Utilizadas](#-tecnologias-utilizadas)
- [Arquitetura](#-arquitetura)
  - [Diagramas](#diagramas)
- [Permissões por perfil](#-permissões-por-perfil)
- [API](#-api)
- [Instalação e Execução](#-instalação-e-execução)
  - [Pré-requisitos](#pré-requisitos)
  - [Variáveis de Ambiente](#-variáveis-de-ambiente)
  - [Banco de Dados (Docker Compose)](#-banco-de-dados-docker-compose)
  - [Back-end](#-back-end)
  - [Front-end](#-front-end)
- [Deploy na Railway](#-deploy-na-railway)
- [Estrutura de Pastas](#-estrutura-de-pastas)
- [Testes](#-testes)
- [Documentação do Projeto](#-documentação-do-projeto)
- [Autores](#-autores)
- [Contribuição](#-contribuição)
- [Agradecimentos](#-agradecimentos)

---

## 📝 Sobre o Projeto

O **Sistema de Moeda Estudantil** foi desenvolvido no **Laboratório de Desenvolvimento de Software** do curso de Engenharia de Software da **PUC Minas**. A ideia é incentivar o bom desempenho e a participação dos alunos: os professores distribuem moedas como forma de reconhecimento, e os alunos trocam essas moedas por vantagens oferecidas por empresas parceiras, como descontos em restaurantes da universidade, desconto de mensalidade ou compra de materiais.

O sistema envolve quatro participantes:

- **Instituições de ensino:** já vêm cadastradas no sistema e enviam a lista dos seus professores ao firmar a parceria.
- **Professores:** já vêm cadastrados e recebem moedas a cada semestre para distribuir aos alunos.
- **Alunos:** fazem o próprio cadastro, recebem moedas e as trocam por vantagens.
- **Empresas parceiras:** fazem o próprio cadastro e oferecem vantagens com um custo em moedas.

---

## 📋 Descrição do Sistema

Requisitos definidos para o sistema:

1. **Cadastro de alunos:** o aluno informa nome, e-mail, CPF, RG, endereço, instituição de ensino e curso. A instituição é escolhida entre as que já estão cadastradas no sistema.
2. **Professores pré-cadastrados:** a instituição envia a lista de professores no momento da parceria. Cada professor está vinculado a uma instituição, e o sistema guarda o nome, o CPF e o departamento dele.
3. **Distribuição semestral:** a cada semestre, cada professor recebe **1.000 moedas**. O saldo é **acumulável**: as moedas que não forem distribuídas em um semestre se somam às 1.000 do semestre seguinte.
4. **Envio de moedas:** o professor precisa ter saldo suficiente. Ele escolhe o aluno, define a quantidade e escreve o **motivo** do reconhecimento, que é obrigatório.
5. **Notificação:** o aluno recebe um **e-mail** sempre que ganha moedas.
6. **Extrato:** professores e alunos podem ver o saldo atual e o histórico de transações. O professor vê os envios que fez, e o aluno vê as moedas que recebeu e as trocas que realizou.
7. **Cadastro de empresas parceiras:** a empresa se cadastra e registra as vantagens que quer oferecer, com o **custo em moedas**, uma **descrição** e uma **foto** de cada uma.
8. **Resgate de vantagens:** o aluno escolhe uma vantagem e o valor dela é descontado do seu saldo. O sistema gera um **código** e o envia em um e-mail de cupom para o aluno, que usa o cupom na troca presencial, e em um e-mail equivalente para a empresa parceira, que confere a troca com o mesmo código.
9. **Autenticação:** alunos, professores e empresas parceiras acessam o sistema com **login e senha**, e é preciso estar autenticado para usar as funcionalidades.

---

## 🚧 Status do Projeto

O projeto está **em desenvolvimento**. A tabela mostra a situação de cada requisito:

| Requisito | Situação | Observações |
| :--- | :---: | :--- |
| Cadastro, edição, listagem e exclusão de alunos | ✅ Implementado | Back-end e front-end |
| Instituições de ensino pré-cadastradas | ✅ Implementado | Carga inicial com PUC Minas, UFMG e CEFET-MG |
| Cadastro, edição, listagem e exclusão de empresas parceiras | ✅ Implementado | Back-end e front-end |
| Armazenamento seguro de senhas | ✅ Implementado | Hash com `bcryptjs`; a senha nunca é retornada pela API |
| Cadastro de vantagens (descrição, foto e custo) | ✅ Implementado | A empresa cadastra, edita, ativa/desativa e exclui as próprias vantagens; alunos e professores veem o catálogo |
| Professores pré-cadastrados (nome, CPF, departamento) |  ✅ Implementado | Entidade `Professor` e carga inicial com 2 professores por instituição; sem CRUD |
| Distribuição semestral de 1.000 moedas com saldo acumulável | ✅ Implementado | Automática ao iniciar o servidor e conferida uma vez por dia |
| Envio de moedas com motivo obrigatório | ✅ Implementado | Débito, crédito e registro numa única transação do banco; telas e API |
| Notificação por e-mail (professor e aluno) | ✅ Implementado | Um template para o professor e outro para o aluno; enviado pela API HTTPS do Mailtrap (sandbox no deploy) e, em desenvolvimento local sem configuração, pelo Ethereal (ver [E-mail](#-e-mail)) |
| Extrato de professores e alunos | ✅ Implementado | Saldo e movimentações; preparado para incluir as trocas por vantagens |
| Resgate de vantagens com cupom e código por e-mail | ✅ Implementado | O aluno troca moedas por uma vantagem; o sistema gera um código único e envia o **mesmo código e o mesmo QR Code** por e-mail ao aluno (cupom) e à empresa (confirmação). Na troca presencial, a empresa lê o QR Code, confere o cupom em "Validar cupom" e confirma o uso, que só vale uma vez. A troca aparece no extrato |
| Login e autenticação | ✅ Implementado | Login com JWT; cada rota exige o perfil certo, e aluno e empresa só acessam o próprio cadastro (veja [Permissões por perfil](#-permissões-por-perfil)) |

---

## ✨ Funcionalidades Implementadas

- 🎓 **Gestão de alunos:** cadastro com nome, e-mail, senha, CPF, RG, curso, instituição de ensino e endereço completo, além de edição, listagem e exclusão.
- 🏢 **Gestão de empresas parceiras:** cadastro com nome, e-mail, senha e CNPJ, além de edição, listagem e exclusão.
- 🏫 **Instituições pré-cadastradas:** na primeira vez que o back-end sobe, ele cadastra as instituições participantes, que ficam disponíveis para o aluno escolher no cadastro.
- ✅ **Validações nos formulários:** dígitos verificadores de CPF e CNPJ, formato de e-mail, campos obrigatórios e máscaras de CPF, CNPJ e CEP.
- 📮 **Preenchimento automático do endereço:** a partir do CEP, usando a API pública do [ViaCEP](https://viacep.com.br/).
- 🔒 **Senhas protegidas:** são armazenadas com hash (`bcryptjs`) e removidas das respostas da API.
- 🔑 **Login:** aluno, professor e empresa entram com e-mail e senha e recebem um token JWT. O e-mail é único entre os três perfis. A sessão é recuperada ao recarregar a página e há botão de sair.
- 👨‍🏫 **Professores pré-cadastrados:** a carga inicial cria 2 professores por instituição, com saldo de 1.000 moedas.
- 📅 **Crédito semestral:** cada professor recebe **1.000 moedas** por semestre (1º semestre de janeiro a junho, 2º de julho a dezembro). O servidor credita ao iniciar e confere uma vez por dia se começou um semestre novo. Cada professor recebe no máximo um crédito por semestre, mesmo que o crédito rode várias vezes ao mesmo tempo, e o saldo que sobrou se soma ao novo crédito.
- 🚫 **Tratamento de erros:** a API responde com mensagens claras para campos obrigatórios, registros não encontrados (404) e e-mail, CPF ou CNPJ duplicados (409).
- 📊 **Visão geral:** painel com os totais de alunos, empresas e instituições, os cadastros mais recentes e as etapas do programa de mérito.
- 🧭 **Interface web:** menu lateral, rotas na URL via hash (`#/alunos`, `#/empresas`, `#/alunos/novo`), que mantêm a página ao recarregar, busca, paginação, modais de confirmação, avisos de sucesso e erro, e indicação de quando o servidor está offline.

---

## 🛠 Tecnologias Utilizadas

### 💻 Front-end

* **Biblioteca:** React 19
* **Linguagem:** TypeScript
* **Build Tool:** Vite 8
* **Estilização:** CSS puro (`src/index.css`)
* **Roteamento:** hook próprio (`useRota`), sem bibliotecas externas
* **Lint:** oxlint
* **Integração externa:** ViaCEP, para buscar o endereço pelo CEP

### 🖥️ Back-end

* **Runtime:** Node.js
* **Linguagem:** TypeScript
* **Framework:** Express 5
* **ORM:** TypeORM, com `synchronize` ativo, que cria e atualiza o schema na inicialização
* **Banco de Dados:** PostgreSQL 16
* **Segurança:** `bcryptjs`, para o hash das senhas
* **Outros:** `cors`, `dotenv` e `ts-node-dev`, que reinicia o servidor automaticamente no desenvolvimento

### ⚙️ Infraestrutura

* **Containerização:** Docker Compose, usado para subir o PostgreSQL
* **Hospedagem:** Railway (front-end, API e PostgreSQL; ver [Deploy na Railway](#-deploy-na-railway))
* **E-mail:** API HTTPS do Mailtrap (sandbox de testes), no lugar do SMTP, que a Railway bloqueia

---

## 🏗 Arquitetura

O sistema é dividido em dois projetos independentes que se comunicam por HTTP/JSON:

- **Front-end (SPA em React):** carrega alunos, empresas e instituições uma única vez e mantém tudo em memória, para não repetir requisições a cada troca de página. Cada operação de cadastro, edição ou exclusão chama a API e atualiza o estado local com a resposta.
- **Back-end (API REST em Express):** organizado em camadas, cada uma com uma responsabilidade:

```
Rotas  →  Controllers  →  Services  →  Repositories  →  TypeORM  →  PostgreSQL
```

| Camada | Responsabilidade |
| :--- | :--- |
| `routes/` | Define os endpoints e liga cada um ao seu controller |
| `controllers/` | Recebem a requisição HTTP e devolvem a resposta com o status adequado |
| `services/` | Regras de negócio: validação de campos obrigatórios, hash de senha, remoção da senha das respostas |
| `repositories/` | Acesso aos dados pelo TypeORM |
| `entities/` | Mapeamento das tabelas (`Usuario`, `Aluno`, `Professor`, `Empresa`, `ContaMoedas`, `Transacao`, `TransacaoEnvio`, `Endereco`, `InstituicaoEnsino`, `Vantagem`) |
| `errors/` | `AppError`, tratado por um middleware global de erros |

A classe abstrata `Usuario` concentra os campos comuns de quem acessa o sistema (`nome`, `email`, `senha`), e `Aluno` e `Empresa` herdam dela.

### Diagramas

Os diagramas ficam em [`docs/diagramas`](./docs/diagramas). Os arquivos-fonte `.puml` são do PlantUML.

| Diagrama de Casos de Uso | Diagrama de Classes |
| :---: | :---: |
| <img src="docs/diagramas/caso-de-uso.png" alt="Diagrama de Casos de Uso" width="400px"> | <img src="docs/diagramas/classes.png" alt="Diagrama de Classes" width="400px"> |
| **Diagrama Entidade-Relacionamento** | **Diagrama de Componentes** |
| <img src="docs/diagramas/der.png" alt="Diagrama Entidade-Relacionamento" width="400px"> | <img src="docs/diagramas/diagrama%20de%20componentes.png" alt="Diagrama de Componentes" width="400px"> |

#### Diagrama de implantação

Como o sistema roda na Railway: o front-end e a API em serviços separados com Node.js 22, o PostgreSQL acessado pela rede privada, os volumes das fotos e do banco, e os serviços externos (ViaCEP, chamado pelo navegador, e o servidor de e-mail). Cada push na `main` gera um novo build dos dois serviços.

<img src="docs/diagramas/diagrama-de-implantacao.png" alt="Diagrama de implantação na Railway" width="800px">

#### Diagramas de sequência

Um diagrama para cada caso de uso de professor, empresa, instituição e dos sistemas externos, feito a partir do código atual. Ficam em [`docs/diagramas/sequencia`](./docs/diagramas/sequencia).

| Caso de uso | Ator | Diagrama |
| :--- | :--- | :--- |
| UC01 · Gerenciar login | Usuário (aluno, professor ou empresa) | [uc01-gerenciar-login.png](docs/diagramas/sequencia/uc01-gerenciar-login.png) |
| UC04 · Enviar moedas | Professor | [uc04-enviar-moedas.png](docs/diagramas/sequencia/uc04-enviar-moedas.png) |
| UC05 · Notificar aluno | Sistema de e-mail (incluído pelo envio) | [uc05-notificar-aluno.png](docs/diagramas/sequencia/uc05-notificar-aluno.png) |
| UC08 · Consultar extrato da conta | Professor (o aluno segue o mesmo fluxo) | [uc08-consultar-extrato.png](docs/diagramas/sequencia/uc08-consultar-extrato.png) |
| UC09 · Informar lista de professores | Instituição | [uc09-informar-lista-de-professores.png](docs/diagramas/sequencia/uc09-informar-lista-de-professores.png) |
| UC10 · Cadastrar conta | Empresa | [uc10-cadastrar-conta-empresa.png](docs/diagramas/sequencia/uc10-cadastrar-conta-empresa.png) |
| UC11 · Cadastrar vantagens | Empresa | [uc11-cadastrar-vantagens.png](docs/diagramas/sequencia/uc11-cadastrar-vantagens.png) |
| UC13 · Receber moedas semestrais | Professor e Relógio | [uc13-receber-moedas-semestrais.png](docs/diagramas/sequencia/uc13-receber-moedas-semestrais.png) |

---

## 🔐 Permissões por perfil

Quem bloqueia é a API: o front-end só esconde do menu o que o perfil não pode usar, e quem abre uma página proibida pela URL volta para a visão geral.

| Funcionalidade | Sem login | Aluno | Professor | Empresa |
| :--- | :---: | :---: | :---: | :---: |
| Entrar e criar conta (aluno ou empresa) | ✅ | | | |
| Visão geral (números agregados) e lista de empresas parceiras | | ✅ | ✅ | ✅ |
| Ver, editar e excluir o **próprio** cadastro | | ✅ | | ✅ |
| Catálogo de vantagens | | ✅ | ✅ | |
| Enviar moedas | | | ✅ | |
| Extrato e saldo | | ✅ | ✅ | |
| Trocar moedas por uma vantagem | | ✅ | | |
| Cadastrar, editar, ativar/desativar e excluir as **próprias** vantagens | | | | ✅ |

Professores não têm cadastro próprio: vêm da lista enviada pelas instituições.

---

## 🔌 API

Por padrão, a API responde em `http://localhost:3000`. Todas as rotas trabalham com JSON.

Rotas marcadas com 🔒 exigem o cabeçalho `Authorization: Bearer <token>` devolvido pelo `POST /login`. Sem token, a API responde `401`; com o perfil errado, ou mexendo no cadastro de outra pessoa, responde `403`.

| Método | Rota | Quem pode usar | Descrição |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Todos | Verifica se a API está no ar |
| `POST` | `/login` | Todos | Autentica com `email` e `senha` e devolve `{ token, usuario }` |
| `GET` | `/instituicoes` | Todos | Lista as instituições de ensino (usada no cadastro de aluno) |
| `POST` | `/alunos` | Todos | Cadastro de aluno (o próprio aluno cria a conta) |
| `POST` | `/empresas` | Todos | Cadastro de empresa parceira (a própria empresa cria a conta) |
| `GET` | `/me` | 🔒 Qualquer perfil | Dados de quem está logado |
| `GET` | `/resumo` | 🔒 Qualquer perfil | Números da visão geral, só totais e sem dados pessoais |
| `GET` | `/empresas` | 🔒 Qualquer perfil | Lista das empresas parceiras |
| `GET` | `/alunos` | 🔒 Professor | Alunos para o envio de moedas (só id, nome, curso e instituição) |
| `GET` `PUT` `DELETE` | `/alunos/:id` | 🔒 O próprio aluno | Ver, editar ou excluir o próprio cadastro |
| `GET` `PUT` `DELETE` | `/empresas/:id` | 🔒 A própria empresa | Ver, editar ou excluir o próprio cadastro (excluir apaga também as vantagens) |
| `POST` | `/moedas/enviar` | 🔒 Professor | Envia moedas a um aluno (`alunoId`, `valor`, `motivo`); o professor vem do token |
| `GET` | `/moedas/saldo` | 🔒 Professor e aluno | Saldo de quem está logado |
| `GET` | `/moedas/extrato` | 🔒 Professor e aluno | Saldo e movimentações de quem está logado |
| `POST` | `/resgates` | 🔒 Aluno | Troca moedas por uma vantagem (`vantagemId`); o aluno vem do token. Devolve o `codigo` do cupom, o `qrCode` (PNG em data URL) e o novo saldo, e envia o mesmo código e o mesmo QR Code por e-mail ao aluno e à empresa |
| `GET` | `/resgates/:codigo` | 🔒 Empresa dona | Consulta um cupom pelo código (vantagem, aluno, valor, data da troca e `usadoEm`); cupom de outra empresa responde 404 |
| `POST` | `/resgates/:codigo/usar` | 🔒 Empresa dona | Confirma o uso na troca presencial; um cupom já usado responde 409 |
| `GET` | `/vantagens` | 🔒 Aluno e professor | Catálogo das vantagens ativas, da mais barata para a mais cara |
| `GET` | `/vantagens/minhas` | 🔒 Empresa | Vantagens da empresa logada, inclusive as inativas |
| `POST` | `/vantagens` | 🔒 Empresa | Cadastra vantagem (`nome`, `descricao`, `custoMoedas`, `foto`); a empresa vem do token |
| `PUT` | `/vantagens/:id` | 🔒 Empresa dona | Edita os campos enviados; `ativa: false` tira do catálogo sem excluir |
| `DELETE` | `/vantagens/:id` | 🔒 Empresa dona | Exclui a vantagem e a foto |
| `GET` | `/uploads/...` | Todos | Fotos das vantagens |

A `foto` vai no JSON como data URL (`data:image/png;base64,...`), em PNG, JPEG ou WebP de até 2 MB. A API confere o formato pelos bytes do arquivo, grava em `backend/uploads/vantagens/` (fora do Git) e guarda no banco só o caminho.

**Exemplo: cadastro de aluno**

```bash
curl -X POST http://localhost:3000/alunos \
  -H 'Content-Type: application/json' \
  -d '{
    "nome": "Maria Souza",
    "email": "maria@email.com",
    "senha": "senha123",
    "cpf": "123.456.789-09",
    "rg": "MG-12.345.678",
    "curso": "Engenharia de Software",
    "instituicaoId": "<id retornado por GET /instituicoes>",
    "endereco": {
      "rua": "Rua Dom José Gaspar",
      "numero": "500",
      "bairro": "Coração Eucarístico",
      "cidade": "Belo Horizonte",
      "estado": "MG",
      "cep": "30535-901"
    }
  }'
```

**Respostas de erro** (sempre no formato `{ "erro": "mensagem" }`):

| Status | Quando acontece |
| :---: | :--- |
| `400` | Falta um campo obrigatório, um campo excede o tamanho permitido, o id não é válido ou o corpo não é um JSON válido |
| `401` | Login inválido, ou token ausente, expirado ou inválido |
| `403` | O perfil do usuário não tem permissão para a rota |
| `404` | O aluno, a empresa ou a instituição não foi encontrado |
| `409` | Já existe um cadastro com o mesmo e-mail (em qualquer perfil), CPF ou CNPJ |
| `500` | Erro interno do servidor |

---

## 🔧 Instalação e Execução

### Pré-requisitos

* **Node.js:** 20.19+ ou 22.12+ (versões exigidas pelo Vite 8)
* **npm**
* **Docker** e **Docker Compose**, para rodar o PostgreSQL. Se preferir, use um PostgreSQL instalado localmente.

### 🔑 Variáveis de Ambiente

#### Back-end (`backend/.env`)

Crie um arquivo `.env` dentro da pasta `backend`. Esse arquivo não é versionado. Os valores abaixo batem com o `docker-compose.yml`:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=moeda_estudantil
PORT=3000
JWT_SECRET=troque-por-um-texto-longo-e-aleatorio
JWT_EXPIRES_IN=8h
```

| Variável | Descrição | Padrão |
| :--- | :--- | :--- |
| `DB_HOST` | Host do PostgreSQL | — |
| `DB_PORT` | Porta do PostgreSQL | — |
| `DB_USER` | Usuário do banco | — |
| `DB_PASSWORD` | Senha do banco | — |
| `DB_NAME` | Nome do banco | — |
| `PORT` | Porta da API | `3000` |
| `JWT_SECRET` | Segredo usado para assinar os tokens de login (obrigatório: sem ele a API não sobe) | — |
| `JWT_EXPIRES_IN` | Validade do token | `8h` |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | Servidor SMTP para os e-mails (opcionais; ver [E-mail](#-e-mail)) | Ethereal (teste) |
| `MAILTRAP_API_TOKEN`, `MAILTRAP_INBOX_ID`, `MAILTRAP_FROM_EMAIL`, `MAILTRAP_FROM_NAME` | API HTTPS do Mailtrap para os e-mails (opcionais; ver [E-mail](#-e-mail)) | desligado |
| `FRONTEND_URL` | Endereço do front-end, usado no link do QR Code dos cupons | `http://localhost:5173` |

#### 📧 E-mail

A cada envio de moedas o sistema manda dois e-mails: uma **confirmação para o professor** e um **aviso de recebimento para o aluno**, cada um com o seu template (`backend/src/templates/email/`).

A cada troca de vantagem também são dois e-mails, ambos com o **mesmo código** gerado pelo sistema (ex.: `K7QF-M3XA`): o **cupom para o aluno** e a **confirmação para a empresa parceira**, que confere o código na troca presencial.

* **Mailtrap (API HTTPS), usado no deploy:** com `MAILTRAP_API_TOKEN` definido, o back-end envia pela API HTTPS do Mailtrap. A Railway bloqueia as portas SMTP de saída, então o SMTP não funciona lá; a API usa HTTPS.
  * **Sandbox (como está no deploy):** com `MAILTRAP_INBOX_ID` (o número que aparece na URL do sandbox, `mailtrap.io/sandboxes/<id>`), os e-mails caem na caixa de testes do painel do Mailtrap, com HTML e QR Code. **Ninguém recebe de verdade**, nem alunos com e-mail real.
  * **Entrega real:** sem `MAILTRAP_INBOX_ID`, usa o Email Sending do Mailtrap, que entrega aos destinatários. Exige um **domínio verificado** no Mailtrap (registros DNS) e `MAILTRAP_FROM_EMAIL` com um endereço desse domínio.
  * **Limite do plano grátis:** o Mailtrap recusa (`429`) vários e-mails em sequência. Por isso o sistema envia **um de cada vez** e, ao ser recusado, tenta de novo (até 5 vezes, a cada 6 s). O envio roda em segundo plano, então o segundo e-mail pode chegar alguns segundos depois do primeiro.
* **Sem configurar nada** (desenvolvimento local), o back-end usa o [Ethereal](https://ethereal.email/), um servidor de testes. Os e-mails não chegam a ninguém: o terminal do back-end mostra um link de pré-visualização para cada mensagem. É preciso ter internet.
* **SMTP próprio (só fora da Railway):** preencha `SMTP_HOST` (e `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`) no `backend/.env`. Com Gmail, use uma senha de app. Vale só se `MAILTRAP_API_TOKEN` não estiver definido.
* Se o e-mail falhar, o envio das moedas **não é desfeito**: o erro aparece só no log do back-end.

#### Usuários de teste

Os professores são criados na primeira vez que o back-end sobe, todos com a senha `senha123`:

| Instituição | Professores (e-mail) |
| :--- | :--- |
| PUC Minas | `cristiano@pucminas.br`, `rafael@pucminas.br` |
| UFMG | `marina@ufmg.br`, `henrique@ufmg.br` |
| CEFET-MG | `patricia@cefetmg.br`, `eduardo@cefetmg.br` |

Alunos e empresas entram com o e-mail e a senha informados no cadastro (a tela de login tem o link "Criar conta de aluno").

#### Front-end (`frontend/.env`), opcional

| Variável | Descrição | Padrão |
| :--- | :--- | :--- |
| `VITE_API_URL` | URL base da API | `http://localhost:3000` |

### 💾 Banco de Dados (Docker Compose)

Na raiz do projeto, rode:

```bash
docker compose up -d
```

Esse comando sobe o container `moeda-postgres` (PostgreSQL 16) na porta `5432`, com o banco `moeda_estudantil`. Os dados ficam guardados no volume `moeda_dados`. As tabelas são criadas automaticamente pelo TypeORM quando o back-end inicia.

Para parar o banco:

```bash
docker compose down
```

### 🖥️ Back-end

```bash
cd backend
npm install
npm run dev
```

Quando o servidor sobe, aparecem as mensagens `Banco conectado` e `Servidor rodando em http://localhost:3000`. Na primeira execução, as instituições iniciais também são cadastradas.

| Script | Descrição |
| :--- | :--- |
| `npm run dev` | Modo de desenvolvimento, com reinício automático |
| `npm run build` | Compila o TypeScript para a pasta `dist/` |
| `npm start` | Executa a versão compilada |

### 🎨 Front-end

Em outro terminal:

```bash
cd frontend
npm install
npm run dev
```

A aplicação fica disponível em **http://localhost:5173**.

| Script | Descrição |
| :--- | :--- |
| `npm run dev` | Servidor de desenvolvimento do Vite |
| `npm run build` | Verifica os tipos e gera o build de produção em `dist/` |
| `npm run preview` | Serve o build de produção localmente |
| `npm start` | Serve o build de `dist/` na porta `PORT` (usado no deploy) |
| `npm run lint` | Executa o oxlint |

---

## 🚀 Deploy na Railway

O projeto sobe na [Railway](https://railway.com) como três serviços no mesmo projeto: o banco, a API e o front-end. Os dois últimos vêm deste repositório, cada um com a sua pasta.

No deploy atual, o sistema está em https://pretty-rebirth-production-9cd4db31.up.railway.app e a API em https://lab03-projetosoftware-production-e7c69311.up.railway.app. Os e-mails passam pelo Mailtrap em modo de teste (sandbox): ficam na caixa de testes do Mailtrap e não chegam aos destinatários (ver [E-mail](#-e-mail)).

### 1. Banco de dados

No projeto da Railway: **New › Database › PostgreSQL**.

### 2. API (`backend`)

**New › GitHub Repo** com este repositório, e em **Settings › Source › Root Directory** use `/backend`. A Railway roda `npm ci`, `npm run build` e `npm start`.

| Variável | Valor |
| :--- | :--- |
| `DATABASE_URL` | `${{Postgres.DATABASE_URL}}` (referência ao banco do passo 1). Se a referência chegar vazia, cole o `DATABASE_URL` do card do Postgres como valor direto (`postgresql://...@postgres.railway.internal:5432/railway`) |
| `JWT_SECRET` | Uma sequência aleatória longa (ex.: `openssl rand -hex 32`) |
| `UPLOADS_DIR` | `/data` |
| `FRONTEND_URL` | O domínio do front-end com `https://` (o link do QR Code dos cupons aponta para ele) |
| `MAILTRAP_API_TOKEN` | Token da API do Mailtrap (obrigatório para enviar e-mails na Railway; o SMTP é bloqueado lá) |
| `MAILTRAP_INBOX_ID` | ID do sandbox do Mailtrap (o número em `mailtrap.io/sandboxes/<id>`). É o que o deploy usa: os e-mails ficam na caixa de testes. Sem ele, são entregues de verdade (exige domínio verificado) |
| `MAILTRAP_FROM_EMAIL`, `MAILTRAP_FROM_NAME` | Remetente (com entrega real, o e-mail precisa ser de um domínio verificado) |
| `SMTP_*` | Opcionais e não funcionam na Railway. Sem nenhuma variável de e-mail, vai para o Ethereal (ninguém recebe) |

Ainda na API:

- **Volume:** clique com o botão direito no serviço › **Attach Volume**, com o caminho de montagem `/data`. É onde ficam as fotos das vantagens; sem volume, elas somem a cada deploy.
- **Domínio:** em **Settings › Networking › Generate Domain**, gere o endereço público da API. A porta do domínio precisa ser a que o app escuta (`PORT`, 8080 na Railway).

As tabelas, as instituições e os professores são criados sozinhos na primeira inicialização.

### 3. Front-end (`frontend`)

Outro **New › GitHub Repo** com o mesmo repositório, agora com **Root Directory** `/frontend`.

| Variável | Valor |
| :--- | :--- |
| `VITE_API_URL` | O domínio da API com `https://`, sem barra no fim (no deploy atual: `https://lab03-projetosoftware-production-e7c69311.up.railway.app`) |
| `PORT` | Opcional. Use o mesmo número da porta do domínio (ex.: `8080`) |

O `VITE_API_URL` é lido no build, então qualquer mudança nele exige um novo deploy do front-end. Depois, gere o domínio do front-end em **Settings › Networking › Generate Domain**: esse é o endereço do sistema.

---

## 📂 Estrutura de Pastas

```
.
├── docker-compose.yml            # 🐳 PostgreSQL para desenvolvimento
├── README.md
│
├── backend/                      # 📁 API REST (Express + TypeORM)
│   ├── package.json
│   ├── tsconfig.json
│   └── src/
│       ├── index.ts              # 🚀 Inicialização do servidor e middleware de erros
│       ├── data-source.ts        # 🔧 Conexão com o PostgreSQL (TypeORM)
│       ├── routes/               # 🛣️ Definição dos endpoints
│       ├── controllers/          # 🎮 Camada HTTP
│       ├── middlewares/          # 🔐 Autenticação (JWT) e controle por perfil
│       ├── services/             # ⚙️ Regras de negócio
│       ├── repositories/         # 🗄️ Acesso a dados
│       ├── entities/             # 🧬 Entidades (Usuario, Aluno, Empresa, Endereco, InstituicaoEnsino, Vantagem)
│       └── errors/               # 💥 AppError
│
├── frontend/                     # 📁 Aplicação web (React + Vite)
│   ├── index.html
│   ├── public/                   # 🖼️ Favicon e ícones
│   └── src/
│       ├── App.tsx               # 🧠 Estado global e chamadas à API
│       ├── api.ts                # 🔌 Cliente HTTP
│       ├── rotas.ts              # 🧭 Mapeamento das páginas
│       ├── types.ts              # 🏷️ Tipos compartilhados
│       ├── index.css             # 🎨 Estilos globais
│       ├── pages/                # 📄 Visão geral, Alunos e Empresas
│       ├── components/           # 🧱 Formulários, modal, campos, avisos, paginação, ícones
│       ├── hooks/                # 🎣 useRota
│       └── utils/                # 🛠️ Máscaras, validação de CPF/CNPJ e busca de CEP
│
└── docs/
    ├── historia-de-usuario.md    # 📖 Histórias de usuário
    ├── diagramas/                # 📐 Casos de uso, classes, DER e componentes (.puml e .png)
    └── contribuicoes/            # 🤝 Registro semanal de contribuições de cada integrante
```

---

## 🧪 Testes

O projeto ainda não tem testes automatizados.

---

## 📖 Documentação do Projeto

* [Histórias de usuário](./docs/historia-de-usuario.md)
* [Diagramas](./docs/diagramas)
* Contribuições: [Bruno Henrique](./docs/contribuicoes/bruno-henrique/contribuicoes.md) · [João Vitor Porto](./docs/contribuicoes/joao-vitor-porto/contribuicoes.md)

Referências técnicas:

* [React](https://react.dev/reference/react)
* [Vite](https://vite.dev/config/)
* [Express](https://expressjs.com/)
* [TypeORM](https://typeorm.io/)
* [PostgreSQL](https://www.postgresql.org/docs/)
* [ViaCEP](https://viacep.com.br/)
* [Conventional Commits](https://www.conventionalcommits.org/pt-br/v1.0.0/)

---

## 👥 Autores

| 👤 Nome | :octocat: GitHub |
| :--- | :--- |
| Bruno Henrique | [@brunokilo](https://github.com/brunokilo) |
| João Vitor Porto Lorencini | [@jvplorencini](https://github.com/jvplorencini) |

---

## 🤝 Contribuição

1. Crie uma branch para a sua feature (`git checkout -b feature/minha-feature`).
2. Faça commits seguindo o padrão [Conventional Commits](https://www.conventionalcommits.org/pt-br/v1.0.0/), por exemplo `feat: envio de moedas pelo professor`.
3. Envie a branch (`git push origin feature/minha-feature`).
4. Abra um **Pull Request** para a `main`.
5. Registre a sua contribuição da semana em `docs/contribuicoes/<seu-nome>/contribuicoes.md`.

---

## 🙏 Agradecimentos

* [**Engenharia de Software PUC Minas**](https://www.instagram.com/engsoftwarepucminas/), pelo apoio institucional e pela estrutura acadêmica.
* [**Prof. Dr. João Paulo Aramuni**](https://github.com/joaopauloaramuni), pela orientação no Laboratório de Desenvolvimento de Software e pelo template deste README.
