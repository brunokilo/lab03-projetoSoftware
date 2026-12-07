# 📘 Relatório de Análise Crítica do Projeto 👨‍💻

## 1. Informações do grupo
- **🎓 Curso:** Engenharia de Software
- **📘 Disciplina:** Laboratório de Desenvolvimento de Software
- **🗓 Período:** 4° Período
- **👨‍🏫 Professor(a):** Prof. Cristiano
- **👥 Membros do Grupo:** Bruno Henrique e João Vitor Porto

---

## 📌 2. Identificação do Projeto
- **Nome do projeto:** Lab03-LabDevSoft (Sistema de Moeda Estudantil)
- **Integrantes do outro grupo:** Ana Carolina Machado e Marcos Paulo da Silva Laine
- **Link do repositório:** https://github.com/acmachado48/Lab03-LabDevSoft/
- **Pull requests submetidos pelo seu grupo:**

  | 👤 Integrante | 🔧 Refatoração | 🔗 Link do PR |
  |--------------|---------------|----------------|
  | :octocat: <a href="https://github.com/jvplorencini">João Vitor Porto</a> | Refatoração 1: eliminação da validação duplicada de e-mail e login (Extract Class) | https://github.com/acmachado48/Lab03-LabDevSoft/pull/13 |
  | :octocat: <a href="https://github.com/jvplorencini">João Vitor Porto</a> | Refatoração 2: serviço único de envio de e-mail, sem desfazer o resgate quando o SMTP falha (Extract Class) | https://github.com/acmachado48/Lab03-LabDevSoft/pull/14 |
  | :octocat: <a href="https://github.com/brunokilo">Bruno Henrique</a> | Refatoração 3: escape de HTML no front-end contra XSS armazenado (Extract Function) | https://github.com/acmachado48/Lab03-LabDevSoft/pull/15 |

### 📝 Abrindo o Pull Request: Fluxos de Contribuição via PRs

Como não somos colaboradores do repositório do outro grupo, usamos a **Opção 1 (Fork)**:

1. Criamos um **fork** do repositório `acmachado48/Lab03-LabDevSoft` na nossa conta.
2. Clonamos o fork localmente.
3. Criamos um **branch por refatoração** (por exemplo, `refactor/validacao-credenciais`, `refactor/envio-email` e `refactor/escape-html`), fizemos os commits e enviamos os branches para o fork.
4. No GitHub, abrimos cada pull request a partir do fork com **"Compare & pull request"**, propondo mesclar o nosso branch na `main` do repositório original.
5. Cada PR tem título no padrão Conventional Commits e uma descrição com o problema, a mudança e o motivo.

> [!IMPORTANT]
> Cada integrante enviou o próprio pull request, com a refatoração que realizou.

---

## 🧱 3. Arquitetura e Tecnologias Utilizadas

O projeto separa back-end e front-end. O back-end é uma **API REST em Spring Boot**. O front-end é um conjunto de **páginas HTML com JavaScript puro**, servidas pelo próprio Spring Boot (pasta `static`) e também publicadas na Vercel.

### 🏗️ Backend — Spring Boot
O back-end usa **Spring Boot 4.1.1 com Java 21** e segue uma **arquitetura em camadas próxima do MVC**:

- **Controllers** (`controller/`): recebem as requisições HTTP, validam o corpo com `@Valid` e devolvem **DTOs** (`dto/`, implementados como `record`). Nenhum controller acessa o banco diretamente.
- **Services** (`service/`): concentram as regras de negócio, como saldo, envio de moedas, resgate, geração de cupom e QR Code, e-mails e tokens.
- **Repositories** (`repository/`): interfaces `JpaRepository`, com consultas derivadas do nome do método (por exemplo, `existsByCpf` e `findByAlunoIdOrderByDataResgateDesc`).
- **Entities/Models** (`model/`): entidades JPA. `Usuario` é abstrata e mapeada com `@Inheritance(strategy = JOINED)`, com as subclasses `Aluno`, `Professor` e `EmpresaParceira`.
- **Exception** (`exception/`): `GlobalExceptionHandler` (`@RestControllerAdvice`) traduz as exceções em um `ErrorResponse` padronizado.
- **Config** (`config/`): `SecurityConfig` (JWT HS256, CORS e regras por papel) e `AcessoUsuario` (regras do `@PreAuthorize`, como `ehOProprio`).

Tecnologias empregadas:
- Spring Boot 4.1.1 (Web MVC, Data JPA, Validation, Mail, Thymeleaf)
- Spring Security com OAuth2 Resource Server (JWT) e BCrypt
- Spring Data JPA / Hibernate
- H2 em arquivo (desenvolvimento) e PostgreSQL (produção, perfil `prod`)
- ZXing 3.5.3 para gerar o QR Code do cupom
- Maven Wrapper e Docker (build *multi-stage*)
- Render (API e PostgreSQL, via `render.yaml`) e Vercel (front-end estático, via `vercel.json`)

### 🎨 Views com Thymeleaf
O projeto **não usa Thymeleaf para renderizar as telas**. O Thymeleaf aparece apenas nos **templates de e-mail** (`resources/templates/email`): confirmação de envio ao professor, aviso de recebimento ao aluno e cupom de resgate para o aluno e para a empresa. Esse uso é adequado, porque separa o HTML do e-mail do código Java e permite embutir o QR Code no corpo da mensagem (`cid:qrcode-cupom`).

### 🌐 Frontend — HTML, CSS e JavaScript (sem Next.js)
O projeto **não usa Next.js nem outro framework**. O front-end fica em `Codigo/src/main/resources/static` e tem:
- uma página por perfil (`aluno.html`, `professor.html`, `empresa.html`, `admin.html`), além do login e dos cadastros;
- um script por página em `static/js`, com `config.js` (URL da API conforme o ambiente) e `auth.js` (token JWT no `localStorage` e redirecionamento em caso de 401);
- comunicação com a API por `fetch`, montando o HTML com *template strings* e `innerHTML`.

### 🔄 Integração entre Camadas
- O back-end expõe endpoints REST em `/api/**`, consumidos pelo JavaScript das páginas.
- Quando a página é servida pelo próprio Spring Boot (localhost ou Render), as chamadas usam a mesma origem (`/api`). Quando é servida pela Vercel, `config.js` aponta para a URL do Render.
- Como não há duas camadas de view concorrentes (Thymeleaf só gera e-mails), **não existe duplicidade de telas**. A desvantagem da abordagem sem framework é que cada página repete a montagem de HTML por string, o que favorece duplicação e abre espaço para XSS (ver seção 6.3).

---

## 🗂️ 4. Organização do GitHub e Fluxo de Trabalho Colaborativo

### 4.1. Estrutura do Repositório e Documentação
* **Estrutura de Pastas:** A organização é clara. `Codigo/` contém a aplicação Spring Boot, com a estrutura padrão do Maven (`src/main/java`, `src/main/resources` e `src/test/java`) e pacotes por camada (`controller`, `service`, `repository`, `model`, `dto`, `exception` e `config`). `Docs/` reúne os diagramas PlantUML, as histórias de usuário e o registro de contribuição por sprint. Como o front-end fica dentro de `resources/static`, back-end e front-end estão no mesmo módulo. Isso simplifica o deploy, mas deixa a separação menos evidente.
  * **Ponto de atenção:** os arquivos do banco H2 (`data/moeda.mv.db` e `data/moeda.trace.db`) estão versionados na raiz. O `.gitignore` de `Codigo/` ignora `data/` apenas dentro de `Codigo/`, então o banco gerado ao executar a aplicação a partir da raiz entrou no repositório.
* **Documentação Essencial:** O `README.md` é completo e segue o template da disciplina:
    * **Descrição:** explica o problema, os perfis e as funcionalidades.
    * **Requisitos:** informa Java 21 e explica que o Maven Wrapper dispensa instalar Maven, Node.js e SGBD.
    * **Inicialização:** traz comandos de build e execução (`./mvnw spring-boot:run` e Docker), a lista de variáveis de ambiente, a configuração do H2 e do PostgreSQL, o passo a passo de deploy no Render e na Vercel, os endpoints e os usuários de teste.
    * **Lacunas:** a seção de demonstração ainda tem placeholders (`_[print]_`), e o README afirma que os professores recebem 1.000 moedas por semestre, mas o crédito semestral não está implementado (ver seção 6.1).

### 4.2. Gerenciamento de Tarefas (Issues)
* **Uso de Issues:** O repositório **não tem nenhuma issue**, aberta ou fechada.
    * Bugs, funcionalidades e tarefas não foram rastreados no GitHub. O planejamento aparece apenas nos arquivos de `Docs/Contribuição`, por integrante e sprint.
    * Não há *labels*, *milestones* nem *project board*, então o backlog e as prioridades não são visíveis no repositório.
    * Como não há issues, os PRs e os commits também não podem ser vinculados a elas (`Closes #n`).

### 4.3. Fluxo de Trabalho (Pull Requests e Branches)
* **Branches:** Há uso de *feature branches*, com bons nomes nas últimas entregas (`fix/email-nao-bloqueia-envio-moedas`, `fix/url-backend-render` e `release3-diagramas-implantacao`). Nas primeiras sprints, porém, os branches têm o nome dos integrantes (`carol`, `carol-`, `Carol,`, `marcos` e `projeto4/marcos`), o que não descreve a mudança. Não há branch `develop`, e os branches já mesclados não foram apagados.
* **Pull Requests (PRs):** Foram abertos 12 PRs, todos mesclados.
    * **Descrições:** apenas 3 PRs (#8, #9 e #10) têm descrição. Os demais têm corpo vazio, e vários têm títulos genéricos como "Carol" (#1, #2, #3 e #5) ou "smtp" (#12).
    * **Vínculo com Issues:** nenhum PR está vinculado a issues, porque elas não existem.
    * **Code Review:** nenhum PR recebeu revisão. Todos foram abertos e mesclados pela mesma conta (`acmachado48`), sem aprovação do outro integrante. Parte do trabalho também foi integrada direto na `main` por merge local (por exemplo, `Merge branch 'marcos' into main`).

### 4.4. Padrões de Commits e Versionamento
* **Padrão de Commits:** Há uso parcial de **Conventional Commits**. Dos 91 commits, a maioria usa `feat:`, `docs:` ou `fix:`, mas há inconsistências: `Docs:` com maiúscula (8 commits), `fiz:` no lugar de `fix:`, e mensagens sem prefixo, como `smtp`, `relatorio`, `exceptions` e `Adiciona ...`. Há ainda autores com identidades diferentes para a mesma pessoa (`acmachado5`, `acmachado48`, `Ana Carolina` e `Ana Machado`), o que prejudica a rastreabilidade.
    > **Sugestão:** adotar [Conventional Commits](https://www.conventionalcommits.org/pt-br/v1.0.0/) de forma consistente, validado por um *hook* (por exemplo, commitlint), melhoraria a rastreabilidade e permitiria gerar *changelogs* automaticamente.
* **Versionamento (Releases/Tags):** O projeto **não tem tags nem releases**, embora o README mencione três releases. O `pom.xml` continua em `0.0.1-SNAPSHOT`. Marcar cada entrega com uma tag (`v1.0.0`, `v2.0.0` e `v3.0.0`) facilitaria voltar a uma versão avaliada.

---

## 🖥️ 5. Dificuldade para Configuração do Ambiente

### 5.1. Requisitos de Linguagem e Ferramentas de Build
* **Java e build:** O projeto exige **JDK 21** (Spring Boot 4.1.1). Como usa o **Maven Wrapper** (`./mvnw`, já com permissão de execução no Git), não é preciso instalar o Maven. A primeira execução baixa todas as dependências, o que leva alguns minutos.
* **Disponibilidade na Vercel:** A Vercel publica só os arquivos estáticos (`Codigo/src/main/resources/static`). O código do front-end está no repositório, mas a versão publicada depende do back-end no Render, e o endereço da API está fixo em `config.js` (`BACKEND_RENDER`). Para testar correções visuais, como as inconsistências que encontramos na tela de login, foi mais simples rodar o sistema localmente com `./mvnw spring-boot:run`, porque o próprio Spring Boot serve as páginas em `http://localhost:8080`.
* **Render no plano gratuito:** a API "dorme" após 15 minutos sem acesso, e a primeira requisição pode levar cerca de 1 minuto. Durante esse tempo, o login pela Vercel parece não responder.

### 5.2. Configuração de Persistência e Variáveis de Ambiente
* **Banco local:** o H2 roda em arquivo (`jdbc:h2:file:./data/moeda`) e não precisa de instalação. O caminho é **relativo ao diretório de execução**: rodando a partir de `Codigo/`, o banco fica em `Codigo/data`; rodando a partir da raiz, fica em `data/`. Isso explica o banco versionado na raiz e pode gerar a impressão de que os dados "sumiram" ao trocar de pasta.
* **Dados iniciais:** o `data.sql` cria instituições, professores, um aluno e o administrador (senha `123456`), e cada `INSERT` só roda se o registro ainda não existir.
* **Produção:** o perfil `prod` lê `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER` e `DB_PASSWORD`, preenchidas pelo `render.yaml`.
* **E-mail:** `SMTP_USERNAME` e `SMTP_PASSWORD` precisam ser definidas para o envio funcionar. No `application.properties`, porém, essas variáveis têm como **valor padrão uma conta e uma senha de app reais do Gmail** (linhas 28 e 29), o que é um problema de segurança (ver seção 6.3).
* **JWT:** `JWT_SECRET` tem um valor padrão de desenvolvimento. No Render, ele é gerado automaticamente.

### 5.3. Aspectos a Analisar e Soluções Aplicadas
Passos para executar o projeto localmente:

1. Instalar o **JDK 21** e conferir com `java -version`.
2. Clonar o repositório e entrar em `Codigo/`:
   ```bash
   git clone https://github.com/acmachado48/Lab03-LabDevSoft.git
   cd Lab03-LabDevSoft/Codigo
   ```
3. **Executar sempre a partir de `Codigo/`**, para que o H2 use `Codigo/data` e não o banco versionado na raiz.
4. (Opcional) Definir `SMTP_USERNAME` e `SMTP_PASSWORD` com uma conta própria para testar os e-mails. Sem isso, a aplicação tenta usar a conta que está no código.
5. Subir a aplicação e acessar `http://localhost:8080`:
   ```bash
   ./mvnw spring-boot:run
   ```
6. Entrar com os usuários de teste do README (`carlos.silva`, `joao.aluno` ou `admin`, senha `123456`).
7. Rodar os testes com `./mvnw test`.

Problemas encontrados e soluções:
- **Resgate falha quando o SMTP não responde:** o envio de moedas foi corrigido no PR #10 (e-mail em `@Async` e falha apenas registrada no log), mas o **resgate continua enviando os e-mails de forma síncrona dentro da transação** (`ResgateService.java`, linhas 58 e 59). Sem SMTP disponível, como no plano gratuito do Render, o resgate devolve 500 e é desfeito. A **Refatoração 2** trata esse caso.
- **Front-end publicado aponta para uma URL fixa:** para usar outro back-end, é preciso editar `BACKEND_RENDER` em `config.js`.

---

## 🔎 6. Análise de Qualidade do Código e Testes

### 6.1. Design e Princípios SOLID
* **Coesão e Acoplamento:** De modo geral, o projeto é bem separado. Os controllers são finos e só delegam aos services. As dependências são injetadas pelo construtor e declaradas como `final`. Os DTOs são `record`s com Bean Validation, e as regras de acesso ficam centralizadas em `AcessoUsuario`. O acoplamento entre camadas é baixo, e as classes de domínio são coesas.
* **Princípios SOLID Violados:** Não há violações graves, mas há pontos de atenção:
    * **SRP (Responsabilidade Única):** `TransacaoService.enviarMoedas` e `ResgateService.resgatar` buscam entidades, validam o saldo, alteram os saldos, persistem e disparam e-mails no mesmo método. O envio de e-mail, que é uma responsabilidade de notificação, fica acoplado à transação de negócio. No resgate, isso causa o bug descrito na seção 5.3.
    * **OCP (Aberto/Fechado):** `AuthService.autenticar` (linhas 37 a 43) usa um `switch` sobre o tipo do usuário para definir nome e papel. Cada novo perfil exige alterar esse método. Além disso, o papel de administrador é decidido pelo login literal `"admin"` (linha 41), em vez de um atributo do usuário.
* **Code Smells:**
    * **Duplicated Code:**
        * A validação de e-mail e login únicos se repete em `AlunoService.validarUnicidade` (linhas 69 a 79) e em `EmpresaParceiraService.validarUnicidadeParaCriacao` (linhas 91 a 101), com as mesmas mensagens. Tratado na **Refatoração 1**.
        * O método privado `enviar` se repete, com pequenas diferenças, em `EmailResgateService` (linhas 68 a 83) e `EmailTransacaoService` (linhas 68 a 82). Só o segundo trata falhas. Tratado na **Refatoração 2**.
        * `@CrossOrigin(origins = "*")` se repete nos 8 controllers, embora o CORS já esteja configurado globalmente em `SecurityConfig.corsConfigurationSource`.
    * **Funcionalidade documentada e não implementada:** o README e o diagrama `Sequencia_05_Credito_Semestral.puml` descrevem um crédito de 1.000 moedas por semestre, mas não existe nenhum `@Scheduled` nem método `creditarSemestre` no código. O professor só tem as 1.000 moedas iniciais (`Professor.java`, linha 24: `saldoMoedas = 1000`).
    * **Regra de negócio ausente:** o professor pode enviar moedas a qualquer aluno, inclusive de outra instituição. O próprio `professor.js` (linha 43) registra o comentário "Idealmente, filtra-se apenas alunos da mesma instituição do professor".
    * **Concorrência:** os saldos são lidos, comparados e gravados sem bloqueio nem `@Version` (`TransacaoService.java`, linhas 40 a 45, e `ResgateService.java`, linhas 44 a 48). Duas requisições simultâneas podem gastar o mesmo saldo.

### 6.2. Testabilidade e Cobertura
* **Presença de Testes:** Há **3 classes de teste** em `Codigo/src/test/java`, todas executadas com `./mvnw test`:
    * `MoedaApplicationTests`: teste de fumaça que só verifica se o contexto Spring sobe;
    * `QrCodeServiceTests`: teste unitário que gera o QR Code e o lê de volta com o leitor do ZXing;
    * `EmailResgateServiceTests`: teste unitário que monta os e-mails de resgate e confere o código do cupom e a imagem embutida.
* **Cobertura (Estimada):** O projeto não tem ferramenta de cobertura (não há JaCoCo no `pom.xml`). Pela leitura do código, a cobertura de linhas é **baixa, estimada abaixo de 15%**: apenas 2 dos 13 services têm testes, e nenhum controller, regra de acesso ou repositório é testado.
    * **Qualidade dos Testes:** os testes existentes são bons e focam em serviços. O do QR Code valida o resultado de ponta a ponta, decodificando a imagem. Porém, **a lógica de negócio crítica não é testada**: saldo insuficiente, débito e crédito em `TransacaoService`, resgate em `ResgateService`, login em `AuthService` e as regras de `AcessoUsuario` (por exemplo, um aluno tentando ler o extrato de outro).
    * **Mocking:** em vez de Mockito, os testes usam um *fake* escrito à mão (`MailSenderFalso`, que guarda as mensagens em vez de enviá-las). A técnica é adequada para isolar o SMTP. Para os services com repositórios, seria necessário usar Mockito ou `@DataJpaTest`, que já está disponível pela dependência `spring-boot-starter-data-jpa-test`.
    * **Evidência/Exemplo:** não existe `TransacaoServiceTests` nem `ResgateServiceTests`. Por isso, o bug do resgate com SMTP indisponível (seção 5.3) e a ausência do crédito semestral não foram detectados por testes.

### 6.3. Segurança e Tratamento de Erros (OWASP Top 10)

* **Validação de Entrada (Input Validation):**
    * **Back-end:** os DTOs usam Bean Validation (`@NotBlank`, `@Email`, `@Pattern` para CPF e CNPJ, `@Positive` para valor e custo), e os controllers aplicam `@Valid`. O acesso a dados é feito pelo JPA com parâmetros, então **não há risco aparente de SQL Injection**.
    * **Front-end, XSS armazenado (A03 – Injection):** os scripts montam HTML com `innerHTML` e *template strings* **sem escapar os dados**. Exemplos: `professor.js`, linha 44 (`${aluno.nome}`), e `aluno.js`, linhas 53 a 58 (`${v.descricao}` e `${v.nomeEmpresa}`). Como o cadastro de aluno e o de empresa são públicos, qualquer pessoa pode cadastrar um nome com `<img src=x onerror=...>`, e o código é executado no navegador do professor ou do aluno. Como o token JWT fica no `localStorage`, esse script consegue roubá-lo. Tratado na **Refatoração 3**.
* **Tratamento de Credenciais:**
    * **Pontos positivos:** as senhas são armazenadas com **BCrypt** (`SecurityConfig.passwordEncoder`), o JWT é assinado com HS256 e exige chave de pelo menos 32 bytes, e as regras de autorização impedem que um usuário acesse dados de outro trocando o id (`@PreAuthorize("@acesso.ehOProprio(...)")`).
    * **Credencial exposta (A02/A05):** o `application.properties` (linhas 28 e 29) tem como valor padrão de `SMTP_USERNAME` e `SMTP_PASSWORD` **uma conta e uma senha de app reais do Gmail**, publicadas no repositório público. Qualquer pessoa pode usar essa conta para enviar e-mails. A senha de app precisa ser **revogada no Google** e removida do código e do histórico.
    * **Configuração permissiva:** o CORS aceita qualquer origem (`setAllowedOriginPatterns(List.of("*"))`, linha 114 do `SecurityConfig`), e o console do H2 é liberado sem autenticação (linha 59). O console é desligado no perfil `prod`, mas a liberação continua na cadeia de segurança.
    * **Login sem proteção contra força bruta:** não há limite de tentativas no `POST /api/auth/login`.
* **Tratamento de Exceções:** O `GlobalExceptionHandler` é bem feito: devolve um `ErrorResponse` padronizado e, no caso genérico (linha 66), registra o erro no log e responde com uma mensagem genérica, **sem expor *stack trace* nem detalhes da arquitetura**. Há dois ajustes possíveis:
    * `BusinessException` sempre vira **409 Conflict**, inclusive para "saldo insuficiente", que seria mais bem representado por 400 ou 422.
    * Um JSON malformado (`HttpMessageNotReadableException`) cai no handler genérico e devolve **500** em vez de **400**.
    * **Evidência/Exemplo:** "O nome do aluno é inserido com `innerHTML` em `professor.js:44` sem escape, o que gera XSS armazenado" e "A senha de app do Gmail está no `application.properties`, linha 29, em um repositório público".

---

## 🚀 7. Sugestões de Melhorias

1. **Revogar e remover a credencial do Gmail (prioridade máxima):** revogar a senha de app exposta, remover os valores padrão de `SMTP_USERNAME` e `SMTP_PASSWORD` do `application.properties`, limpar o histórico (por exemplo, com `git filter-repo`) e ativar o *secret scanning* do GitHub.
2. **Corrigir o XSS e a falha do resgate:** escapar todo dado dinâmico antes de usar `innerHTML` (ou usar `textContent`) e tratar a falha de e-mail no resgate como já é feito no envio de moedas (Refatorações 2 e 3). Também vale restringir o CORS à URL da Vercel e remover os `@CrossOrigin("*")` dos controllers.
3. **Implementar as regras de negócio que faltam:** o crédito semestral de 1.000 moedas (`@Scheduled` com controle do semestre já creditado), a restrição de envio a alunos da mesma instituição do professor e o bloqueio otimista (`@Version`) ou pessimista nos saldos, para evitar gasto duplo em requisições simultâneas.
4. **Testes automatizados:** criar testes unitários para `TransacaoService`, `ResgateService`, `AuthService` e `AcessoUsuario` (com Mockito) e testes de integração com `@SpringBootTest` e `MockMvc` para as regras de autorização. Adicionar o **JaCoCo** e buscar ao menos 70% a 80% de cobertura nos services.
5. **Fluxo de trabalho no GitHub:** usar **Issues** com *labels* e *milestones* por release, vincular os PRs às issues (`Closes #n`), exigir revisão do outro integrante antes do merge (*branch protection* na `main`) e adicionar templates de PR e de issue.
6. **Padronização e versionamento:** aplicar Conventional Commits de forma consistente (validado por commitlint), unificar a identidade de autor no Git (`user.name` e `user.email`), criar tags e releases para cada entrega e remover do repositório o banco H2 (`data/`), ajustando o `.gitignore` da raiz.
7. **Automação e CI/CD:** criar uma pipeline no **GitHub Actions** que rode `./mvnw verify` e o relatório do JaCoCo a cada PR e verifique dependências vulneráveis (Dependabot ou OWASP Dependency-Check) antes do deploy automático no Render.

---

## 🔧 8. Refatorações Propostas (3 partes do código)

---

### 1️⃣ Refatoração 1 – Extração de Classe para a validação de credenciais (Extract Class)

**Arquivos:** `Codigo/src/main/java/br/edu/pucminas/moeda/service/AlunoService.java` (linhas 69 a 79) e `Codigo/src/main/java/br/edu/pucminas/moeda/service/EmpresaParceiraService.java` (linhas 91 a 113)
**Pull Request:** https://github.com/acmachado48/Lab03-LabDevSoft/pull/13

#### 🔴 Antes
```java
// AlunoService.java
private void validarUnicidade(String cpf, String email, String login) {
    if (repository.existsByCpf(cpf)) {
        throw new BusinessException("Ja existe um aluno cadastrado com este CPF");
    }
    if (usuarioRepository.existsByEmail(email)) {
        throw new BusinessException("Ja existe um usuario cadastrado com este e-mail");
    }
    if (usuarioRepository.existsByLogin(login)) {
        throw new BusinessException("Ja existe um usuario cadastrado com este login");
    }
}

// EmpresaParceiraService.java
private void validarUnicidadeParaCriacao(String cnpj, String email, String login) {
    if (empresaRepository.existsByCnpj(cnpj)) {
        throw new BusinessException("Ja existe uma empresa cadastrada com este CNPJ");
    }
    if (usuarioRepository.existsByEmail(email)) {
        throw new BusinessException("Ja existe um usuario cadastrado com este e-mail");
    }
    if (usuarioRepository.existsByLogin(login)) {
        throw new BusinessException("Ja existe um usuario cadastrado com este login");
    }
}

private void validarUnicidadeParaAtualizacao(Long id, String cnpj, String email, String login) {
    if (empresaRepository.existsByCnpjAndIdNot(cnpj, id)) {
        throw new BusinessException("Ja existe uma empresa cadastrada com este CNPJ");
    }
    if (usuarioRepository.existsByEmailAndIdNot(email, id)) {
        throw new BusinessException("Ja existe um usuario cadastrado com este e-mail");
    }
    if (usuarioRepository.existsByLoginAndIdNot(login, id)) {
        throw new BusinessException("Ja existe um usuario cadastrado com este login");
    }
}
```

#### 🟢 Depois
```java
// Nova classe: service/ValidadorCredenciais.java
@Component
public class ValidadorCredenciais {

    private final UsuarioRepository usuarioRepository;

    public ValidadorCredenciais(UsuarioRepository usuarioRepository) {
        this.usuarioRepository = usuarioRepository;
    }

    /** Novo usuário: e-mail e login precisam estar livres em todo o sistema. */
    public void validarDisponiveis(String email, String login) {
        if (usuarioRepository.existsByEmail(email)) {
            throw new BusinessException("Ja existe um usuario cadastrado com este e-mail");
        }
        if (usuarioRepository.existsByLogin(login)) {
            throw new BusinessException("Ja existe um usuario cadastrado com este login");
        }
    }

    /** Edição: ignora o próprio usuário que está sendo alterado. */
    public void validarDisponiveis(String email, String login, Long idAtual) {
        if (usuarioRepository.existsByEmailAndIdNot(email, idAtual)) {
            throw new BusinessException("Ja existe um usuario cadastrado com este e-mail");
        }
        if (usuarioRepository.existsByLoginAndIdNot(login, idAtual)) {
            throw new BusinessException("Ja existe um usuario cadastrado com este login");
        }
    }
}

// AlunoService.java (UsuarioRepository deixa de ser dependência)
private void validarUnicidade(String cpf, String email, String login) {
    if (repository.existsByCpf(cpf)) {
        throw new BusinessException("Ja existe um aluno cadastrado com este CPF");
    }
    validadorCredenciais.validarDisponiveis(email, login);
}

// EmpresaParceiraService.java (UsuarioRepository deixa de ser dependência)
private void validarUnicidadeParaCriacao(String cnpj, String email, String login) {
    if (empresaRepository.existsByCnpj(cnpj)) {
        throw new BusinessException("Ja existe uma empresa cadastrada com este CNPJ");
    }
    validadorCredenciais.validarDisponiveis(email, login);
}

private void validarUnicidadeParaAtualizacao(Long id, String cnpj, String email, String login) {
    if (empresaRepository.existsByCnpjAndIdNot(cnpj, id)) {
        throw new BusinessException("Ja existe uma empresa cadastrada com este CNPJ");
    }
    validadorCredenciais.validarDisponiveis(email, login, id);
}
```

#### ✔ Tipo de refatoração aplicada
- **Extract Class** (com **Replace Duplicated Code with Method Call**)

#### 📝 Justificativa
E-mail e login são únicos em **todos** os tipos de usuário (estão na tabela `usuario`, por causa da herança `JOINED`). Essa regra pertence ao usuário, não ao aluno nem à empresa, mas estava copiada em três métodos com as mesmas mensagens. Com a extração, a regra fica em um só lugar: um novo perfil ou uma mudança de mensagem exige alterar uma classe só, e a classe pode ser testada isoladamente. Os services de aluno e empresa ficam apenas com as regras próprias (CPF e CNPJ) e deixam de depender de `UsuarioRepository`.

---

### 2️⃣ Refatoração 2 – Serviço único de envio de e-mail (Extract Class)

**Arquivos:** `Codigo/src/main/java/br/edu/pucminas/moeda/service/EmailResgateService.java` (linhas 68 a 83) e `Codigo/src/main/java/br/edu/pucminas/moeda/service/EmailTransacaoService.java` (linhas 68 a 82)
**Pull Request:**https://github.com/acmachado48/Lab03-LabDevSoft/pull/14

#### 🔴 Antes
```java
// EmailResgateService.java: falha no SMTP lança exceção dentro da transação do resgate
private void enviar(String destinatario, String assunto, String template, Context context, String codigoCupom) {
    MimeMessage mensagem = mailSender.createMimeMessage();
    try {
        MimeMessageHelper helper = new MimeMessageHelper(mensagem, true, StandardCharsets.UTF_8.name());
        helper.setFrom(remetente);
        helper.setTo(destinatario);
        helper.setSubject(assunto);
        helper.setText(templateEngine.process(template, context), true);
        helper.addInline(CID_QR_CODE, new ByteArrayResource(qrCodeService.gerarPng(codigoCupom)), "image/png");
    } catch (MessagingException exception) {
        throw new MailPreparationException(
                "Não foi possível preparar o email do cupom para " + destinatario, exception);
    }
    mailSender.send(mensagem);
}

// EmailTransacaoService.java: mesmo código, mas a falha é apenas registrada no log
private void enviar(String destinatario, String assunto, String template, Context context) {
    try {
        MimeMessage mensagem = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(mensagem, StandardCharsets.UTF_8.name());
        helper.setFrom(remetente);
        helper.setTo(destinatario);
        helper.setSubject(assunto);
        helper.setText(templateEngine.process(template, context), true);
        mailSender.send(mensagem);
    } catch (MessagingException | RuntimeException exception) {
        log.warn("Nao foi possivel enviar o email \"{}\" para {}: {}",
                assunto, destinatario, exception.getMessage());
    }
}
```

#### 🟢 Depois
```java
// Nova classe: service/EnvioEmailService.java
@Service
public class EnvioEmailService {
    private static final Logger log = LoggerFactory.getLogger(EnvioEmailService.class);

    /** Imagem embutida no corpo do e-mail, referenciada no template por cid:<contentId>. */
    public record ImagemInline(String contentId, byte[] png) {}

    private final JavaMailSender mailSender;
    private final TemplateEngine templateEngine;
    private final String remetente;

    public EnvioEmailService(JavaMailSender mailSender, TemplateEngine templateEngine,
                             @Value("${app.mail.from}") String remetente) {
        this.mailSender = mailSender;
        this.templateEngine = templateEngine;
        this.remetente = remetente;
    }

    /**
     * Envia um e-mail HTML a partir de um template Thymeleaf. Uma falha no SMTP é só
     * registrada no log: a operação de negócio (envio de moedas ou resgate) já foi gravada.
     */
    public void enviarHtml(String destinatario, String assunto, String template,
                           Context context, ImagemInline imagem) {
        try {
            MimeMessage mensagem = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mensagem, imagem != null, StandardCharsets.UTF_8.name());
            helper.setFrom(remetente);
            helper.setTo(destinatario);
            helper.setSubject(assunto);
            helper.setText(templateEngine.process(template, context), true);
            if (imagem != null) {
                helper.addInline(imagem.contentId(), new ByteArrayResource(imagem.png()), "image/png");
            }
            mailSender.send(mensagem);
        } catch (MessagingException | RuntimeException exception) {
            log.warn("Nao foi possivel enviar o email \"{}\" para {}: {}",
                    assunto, destinatario, exception.getMessage());
        }
    }
}

// EmailResgateService.java: só monta o conteúdo do cupom e delega o envio
private void enviar(String destinatario, String assunto, String template, Context context, String codigoCupom) {
    envioEmailService.enviarHtml(destinatario, assunto, template, context,
            new EnvioEmailService.ImagemInline(CID_QR_CODE, qrCodeService.gerarPng(codigoCupom)));
}

// EmailTransacaoService.java: continua @Async e delega o envio
private void enviar(String destinatario, String assunto, String template, Context context) {
    envioEmailService.enviarHtml(destinatario, assunto, template, context, null);
}
```

#### ✔ Tipo de refatoração aplicada
- **Extract Class** (com **Replace Duplicated Code with Method Call**)

#### 📝 Justificativa
As duas classes de e-mail tinham o mesmo código de montagem e envio, mas com **políticas de erro diferentes**. O PR #10 corrigiu a falha de SMTP apenas no envio de moedas. No resgate, o e-mail continuou sendo enviado dentro da transação de `ResgateService.resgatar`, e qualquer falha (senha ausente ou porta bloqueada no Render) desfazia o resgate e devolvia 500 ao aluno. Com uma classe única, a mesma política vale para todos os e-mails: a duplicação desaparece, o resgate deixa de depender do SMTP, e `JavaMailSender`, `TemplateEngine` e o remetente passam a ser dependência de uma classe só (SRP). O envio do resgate foi mantido síncrono de propósito: com `@Async`, o contexto seria montado fora da transação, e o acesso à empresa da vantagem, carregada de forma *lazy*, causaria `LazyInitializationException`.

---

### 3️⃣ Refatoração 3 – Escape de HTML no front-end (Extract Function)

**Arquivos:** `Codigo/src/main/resources/static/js/config.js`, `Codigo/src/main/resources/static/js/professor.js` (linhas 43 e 44) e `Codigo/src/main/resources/static/js/aluno.js` (linhas 53 a 58)
**Pull Request:** _(adicionar o link após abrir o PR)_

#### 🔴 Antes
```javascript
// professor.js: o nome vem do auto-cadastro público do aluno
alunos.forEach(aluno => {
    select.innerHTML += `<option value="${aluno.id}">${aluno.nome} (${aluno.curso})</option>`;
});

// aluno.js: descrição e nome vêm do auto-cadastro público da empresa
grid.innerHTML = vantagensGlobais.map(v => `
    <div class="vantagem-card">
        <img src="${v.foto}" alt="${v.descricao}" class="vantagem-foto" ...>
        <div class="vantagem-body">
            <span class="vantagem-empresa">${v.nomeEmpresa}</span>
            <h3 class="vantagem-titulo">${v.descricao}</h3>
            ...
`).join('');
```

#### 🟢 Depois
```javascript
// config.js (carregado por todas as páginas)
// Converte texto vindo da API em HTML seguro antes de usá-lo em innerHTML
function escaparHtml(valor) {
    return String(valor ?? '')
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#39;');
}

// professor.js
alunos.forEach(aluno => {
    select.innerHTML += `<option value="${aluno.id}">${escaparHtml(aluno.nome)} (${escaparHtml(aluno.curso)})</option>`;
});

// aluno.js
grid.innerHTML = vantagensGlobais.map(v => `
    <div class="vantagem-card">
        <img src="${escaparHtml(v.foto)}" alt="${escaparHtml(v.descricao)}" class="vantagem-foto" ...>
        <div class="vantagem-body">
            <span class="vantagem-empresa">${escaparHtml(v.nomeEmpresa)}</span>
            <h3 class="vantagem-titulo">${escaparHtml(v.descricao)}</h3>
            ...
`).join('');
```

#### ✔ Tipo de refatoração aplicada
- **Extract Function** (introdução de uma função utilitária reutilizada em todas as páginas)

#### 📝 Justificativa
O cadastro de aluno e o de empresa são públicos, e o texto cadastrado era inserido no HTML das outras páginas sem escape. Um aluno com nome `<img src=x onerror="...">` executava código no navegador do professor, que guarda o token JWT no `localStorage`. Isso é **XSS armazenado** (OWASP A03 – Injection) e permite sequestrar a sessão. Concentrar o escape em uma única função em `config.js` (o único script carregado por todas as páginas) evita repetir a lógica em cada tela e torna o padrão fácil de seguir nos demais pontos que usam `innerHTML` (`professor.js`, linhas 73 e 74, `empresa.js` e `script.js`). Também protege atributos como `alt` e `src` contra o fechamento das aspas.

---

## 9. 📄 Conclusão

A análise mostrou um projeto com **boa base de arquitetura**: camadas bem definidas, DTOs com validação, autenticação JWT com BCrypt, autorização por recurso com `@PreAuthorize`, tratamento centralizado de exceções sem vazamento de detalhes, deploy em nuvem documentado e um README completo. Os pontos fracos estão menos no desenho e mais na **segurança operacional, nos testes e no processo**:
- uma senha de app do Gmail publicada no `application.properties` de um repositório público;
- XSS armazenado no front-end, porque os dados da API vão para `innerHTML` sem escape;
- o resgate ainda é desfeito quando o SMTP falha, embora o problema já tenha sido corrigido no envio de moedas;
- regras documentadas que não foram implementadas (crédito semestral e restrição por instituição) e saldos sem controle de concorrência;
- cobertura de testes baixa, sem testes para as regras de negócio centrais;
- nenhum uso de issues, PRs sem revisão e, na maioria, sem descrição, e nenhuma tag ou release.

As três refatorações propostas atacam diretamente parte desses problemas: **eliminam duplicação** (validação de credenciais e envio de e-mail), **corrigem um bug de produção** (resgate desfeito por falha de SMTP) e **fecham uma vulnerabilidade** (XSS armazenado), sem mudar o comportamento esperado das funcionalidades.

Como próximos passos, recomendamos revogar a credencial exposta, implementar o crédito semestral, criar testes para os services de transação e resgate, adotar Conventional Commits e issues de forma consistente e automatizar build e testes com GitHub Actions. O processo reforçou a importância da **refatoração contínua** e da **revisão de código entre integrantes**: boa parte dos problemas encontrados teria sido percebida em um code review antes do merge.

---

## 10. 📚 Referências
- Revisando alterações em Pull Requests:
  https://docs.github.com/pt/pull-requests/collaborating-with-pull-requests/reviewing-changes-in-pull-requests/commenting-on-a-pull-request

- Guia oficial de **Conventional Commits**:
  https://www.conventionalcommits.org/pt-br/v1.0.0/

- Documentação do Spring Boot (boas práticas, segurança e performance):
  https://docs.spring.io/spring-boot/docs/current/reference/htmlsingle/

- OWASP Cheat Sheets (segurança em aplicações web):
  https://cheatsheetseries.owasp.org/

- OWASP Cross Site Scripting Prevention Cheat Sheet:
  https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html

- Martin Fowler, *Refactoring: Improving the Design of Existing Code* (catálogo de refatorações):
  https://refactoring.com/catalog/

---
