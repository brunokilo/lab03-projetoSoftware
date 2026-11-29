import nodemailer, { Transporter } from "nodemailer";
import { CID_QR_CODE, EmailMontado } from "../templates/email/base";
import { confirmacaoEnvioProfessor } from "../templates/email/confirmacaoEnvioProfessor";
import { recebimentoAluno } from "../templates/email/recebimentoAluno";
import { cupomAluno } from "../templates/email/cupomAluno";
import { confirmacaoResgateEmpresa } from "../templates/email/confirmacaoResgateEmpresa";
import { linkValidacao, QrCodeService } from "./QrCodeService";

// Imagem embutida no corpo do e-mail (o HTML aponta para ela por "cid:")
interface ImagemEmbutida {
  cid: string;
  arquivo: string;
  conteudo: Buffer;
}

export interface DadosEnvioMoedas {
  professor: { nome: string; email: string };
  aluno: { nome: string; email: string };
  valor: number;
  motivo: string;
  saldoProfessor: number;
  saldoAluno: number;
}

export interface DadosResgate {
  codigo: string;
  vantagem: string;
  descricao: string;
  custo: number;
  aluno: { nome: string; email: string };
  empresa: { nome: string; email: string };
  saldoAluno: number;
}

interface Conexao {
  transporte: Transporter;
  remetente: string;
  teste: boolean;
}

// Envia os e-mails do sistema, escolhendo o meio pelo ambiente:
// 1. MAILTRAP_API_TOKEN: API HTTPS do Mailtrap (funciona na Railway, que bloqueia portas SMTP de saída)
// 2. SMTP_HOST: servidor SMTP qualquer
// 3. nenhum dos dois: conta de teste do Ethereal (ninguém recebe; só ganha um link de pré-visualização no terminal)
export class EmailService {
  private static conexao?: Promise<Conexao>;

  async notificarEnvioMoedas(d: DadosEnvioMoedas) {
    const paraProfessor = confirmacaoEnvioProfessor({
      professor: d.professor.nome,
      aluno: d.aluno.nome,
      valor: d.valor,
      motivo: d.motivo,
      saldoRestante: d.saldoProfessor,
    });
    const paraAluno = recebimentoAluno({
      aluno: d.aluno.nome,
      professor: d.professor.nome,
      valor: d.valor,
      motivo: d.motivo,
      saldoAtual: d.saldoAluno,
    });

    await this.enviarEmSequencia([
      () => this.enviar(d.professor.email, paraProfessor, "professor"),
      () => this.enviar(d.aluno.email, paraAluno, "aluno"),
    ]);
  }

  // Aluno e empresa recebem o MESMO código e o MESMO QR Code, para a troca ser conferida presencialmente
  async notificarResgate(d: DadosResgate) {
    const link = linkValidacao(d.codigo);
    const qrCode: ImagemEmbutida = {
      cid: CID_QR_CODE,
      arquivo: `cupom-${d.codigo}.png`,
      conteudo: await new QrCodeService().gerarPng(d.codigo),
    };
    const paraAluno = cupomAluno({
      aluno: d.aluno.nome,
      vantagem: d.vantagem,
      descricao: d.descricao,
      empresa: d.empresa.nome,
      custo: d.custo,
      codigo: d.codigo,
      linkValidacao: link,
      saldoAtual: d.saldoAluno,
    });
    const paraEmpresa = confirmacaoResgateEmpresa({
      empresa: d.empresa.nome,
      aluno: d.aluno.nome,
      vantagem: d.vantagem,
      custo: d.custo,
      codigo: d.codigo,
      linkValidacao: link,
    });

    await this.enviarEmSequencia([
      () => this.enviar(d.aluno.email, paraAluno, "aluno", [qrCode]),
      () => this.enviar(d.empresa.email, paraEmpresa, "empresa", [qrCode]),
    ]);
  }

  // Um de cada vez (o Mailtrap recusa e-mails simultâneos); um e-mail com problema não impede o seguinte
  private async enviarEmSequencia(envios: Array<() => Promise<void>>) {
    for (const envio of envios) {
      try {
        await envio();
      } catch (erro) {
        console.error("Falha ao enviar e-mail:", erro);
      }
    }
  }

  private async enviar(para: string, email: EmailMontado, destinatario: string, imagens: ImagemEmbutida[] = []) {
    if (process.env.MAILTRAP_API_TOKEN) {
      await this.enviarPelaApiMailtrap(para, email, imagens);
      console.log(`E-mail do ${destinatario} enviado para ${para} (Mailtrap API)`);
      return;
    }

    const { transporte, remetente, teste } = await this.obterConexao();
    const info = await transporte.sendMail({
      from: remetente,
      to: para,
      subject: email.assunto,
      html: email.html,
      text: email.texto,
      attachments: imagens.map((i) => ({ filename: i.arquivo, content: i.conteudo, cid: i.cid, contentType: "image/png" })),
    });
    if (teste) {
      console.log(`E-mail do ${destinatario} (${para}): ${nodemailer.getTestMessageUrl(info)}`);
    } else {
      console.log(`E-mail do ${destinatario} enviado para ${para}`);
    }
  }

  // API HTTPS do Mailtrap. Com MAILTRAP_INBOX_ID usa o Email Testing (caixa de entrada de teste, ninguém recebe);
  // sem ele usa o Email Sending (entrega de verdade, exige um domínio verificado no Mailtrap)
  private async enviarPelaApiMailtrap(para: string, email: EmailMontado, imagens: ImagemEmbutida[]) {
    const { MAILTRAP_API_TOKEN, MAILTRAP_INBOX_ID, MAILTRAP_FROM_EMAIL, MAILTRAP_FROM_NAME } = process.env;
    const url = MAILTRAP_INBOX_ID
      ? `https://sandbox.api.mailtrap.io/api/send/${MAILTRAP_INBOX_ID}`
      : "https://send.api.mailtrap.io/api/send";

    const corpo = JSON.stringify({
        from: {
          email: MAILTRAP_FROM_EMAIL || "nao-responda@moedaestudantil.com",
          name: MAILTRAP_FROM_NAME || "Moeda Estudantil",
        },
        to: [{ email: para }],
        subject: email.assunto,
        html: email.html,
        text: email.texto,
        attachments: imagens.map((i) => ({
          filename: i.arquivo,
          content: i.conteudo.toString("base64"),
          type: "image/png",
          disposition: "inline",
          content_id: i.cid,
        })),
    });

    // 429 = limite de envios do plano grátis do Mailtrap: espera e tenta de novo (o envio roda em segundo plano)
    const TENTATIVAS = 5;
    for (let tentativa = 1; ; tentativa++) {
      const resposta = await fetch(url, {
        method: "POST",
        headers: { Authorization: `Bearer ${MAILTRAP_API_TOKEN}`, "Content-Type": "application/json" },
        body: corpo,
        signal: AbortSignal.timeout(15000),
      });
      if (resposta.ok) return;
      if (resposta.status === 429 && tentativa < TENTATIVAS) {
        await new Promise((r) => setTimeout(r, 6000));
        continue;
      }
      throw new Error(`Mailtrap respondeu ${resposta.status}: ${await resposta.text()}`);
    }
  }

  // A conexão é criada uma vez só; se falhar (sem internet, por exemplo), a próxima tentativa recria
  private obterConexao(): Promise<Conexao> {
    if (!EmailService.conexao) {
      EmailService.conexao = this.criarConexao().catch((erro) => {
        EmailService.conexao = undefined;
        throw erro;
      });
    }
    return EmailService.conexao;
  }

  private async criarConexao(): Promise<Conexao> {
    const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM } = process.env;

    if (SMTP_HOST) {
      const porta = Number(SMTP_PORT) || 587;
      return {
        transporte: nodemailer.createTransport({
          host: SMTP_HOST,
          port: porta,
          secure: porta === 465,
          auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASS } : undefined,
        }),
        remetente: SMTP_FROM || `Moeda Estudantil <${SMTP_USER}>`,
        teste: false,
      };
    }

    const conta = await nodemailer.createTestAccount();
    console.log(`E-mails em modo de teste (Ethereal). Caixa de entrada: https://ethereal.email/login (${conta.user})`);
    return {
      transporte: nodemailer.createTransport({
        host: conta.smtp.host,
        port: conta.smtp.port,
        secure: conta.smtp.secure,
        auth: { user: conta.user, pass: conta.pass },
      }),
      remetente: "Moeda Estudantil <nao-responda@moedaestudantil.com>",
      teste: true,
    };
  }
}
