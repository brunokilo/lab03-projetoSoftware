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

// Envia os e-mails do sistema. Com SMTP_HOST no .env usa esse servidor; sem ele, usa uma conta de teste
// do Ethereal (os e-mails não chegam a ninguém, só ganham um link de pré-visualização no terminal)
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

    // Um e-mail com problema não impede o outro
    const resultados = await Promise.allSettled([
      this.enviar(d.professor.email, paraProfessor, "professor"),
      this.enviar(d.aluno.email, paraAluno, "aluno"),
    ]);
    for (const r of resultados) {
      if (r.status === "rejected") console.error("Falha ao enviar e-mail:", r.reason);
    }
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

    // Um e-mail com problema não impede o outro
    const resultados = await Promise.allSettled([
      this.enviar(d.aluno.email, paraAluno, "aluno", [qrCode]),
      this.enviar(d.empresa.email, paraEmpresa, "empresa", [qrCode]),
    ]);
    for (const r of resultados) {
      if (r.status === "rejected") console.error("Falha ao enviar e-mail:", r.reason);
    }
  }

  private async enviar(para: string, email: EmailMontado, destinatario: string, imagens: ImagemEmbutida[] = []) {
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
