import { codigoCupom, EmailMontado, escapar, moedas, moldura, qrCodeCupom } from "./base";

export interface DadosCupomAluno {
  aluno: string;
  vantagem: string;
  descricao: string;
  empresa: string;
  custo: number;
  codigo: string;
  linkValidacao: string;
  saldoAtual: number;
}

//Linha gerada com apoio da ferramenta de inteligencia articial claude, da empresa anthropic
export function cupomAluno(d: DadosCupomAluno): EmailMontado {
  const html = moldura(
    "Seu cupom de troca",
    `<p style="margin:0 0 16px;">Olá, <strong>${escapar(d.aluno)}</strong>!</p>
     <p style="margin:0 0 16px;">Você trocou <strong>${escapar(moedas(d.custo))}</strong> pela vantagem <strong>${escapar(d.vantagem)}</strong>, oferecida por <strong>${escapar(d.empresa)}</strong>.</p>
     <p style="margin:0 0 8px;"><strong>Seu código do cupom:</strong></p>
     ${codigoCupom(d.codigo)}
     ${qrCodeCupom(d.linkValidacao)}
     <p style="margin:0 0 16px;">Na troca presencial, mostre o QR Code ou informe o código. A empresa confere e confirma o uso: cada cupom vale uma única vez.</p>
     <p style="margin:0 0 8px;"><strong>Sobre a vantagem:</strong></p>
     <p style="margin:0 0 16px;">${escapar(d.descricao)}</p>
     <p style="margin:0;">Seu saldo atual é de <strong>${escapar(moedas(d.saldoAtual))}</strong>.</p>`,
  );

  const texto = [
    `Olá, ${d.aluno}!`,
    "",
    `Você trocou ${moedas(d.custo)} pela vantagem ${d.vantagem}, oferecida por ${d.empresa}.`,
    "",
    `Seu código do cupom: ${d.codigo}`,
    `Link de validação (o mesmo do QR Code): ${d.linkValidacao}`,
    "",
    "Na troca presencial, mostre o QR Code ou informe o código. A empresa confere e confirma o uso: cada cupom vale uma única vez.",
    "",
    `Sobre a vantagem: ${d.descricao}`,
    "",
    `Seu saldo atual é de ${moedas(d.saldoAtual)}.`,
  ].join("\n");

  return { assunto: `Seu cupom: ${d.vantagem} (código ${d.codigo})`, html, texto };
}
