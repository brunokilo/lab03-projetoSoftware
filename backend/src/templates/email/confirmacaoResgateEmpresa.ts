import { codigoCupom, EmailMontado, escapar, moedas, moldura, qrCodeCupom } from "./base";

export interface DadosConfirmacaoResgate {
  empresa: string;
  aluno: string;
  vantagem: string;
  custo: number;
  codigo: string;
  linkValidacao: string;
}

// Template da EMPRESA: avisa que um aluno trocou uma vantagem e traz o mesmo código enviado ao aluno
export function confirmacaoResgateEmpresa(d: DadosConfirmacaoResgate): EmailMontado {
  const html = moldura(
    "Uma vantagem foi trocada",
    `<p style="margin:0 0 16px;">Olá, <strong>${escapar(d.empresa)}</strong>!</p>
     <p style="margin:0 0 16px;">O aluno <strong>${escapar(d.aluno)}</strong> trocou <strong>${escapar(moedas(d.custo))}</strong> pela vantagem <strong>${escapar(d.vantagem)}</strong>.</p>
     <p style="margin:0 0 8px;"><strong>Código do cupom:</strong></p>
     ${codigoCupom(d.codigo)}
     ${qrCodeCupom(d.linkValidacao)}
     <p style="margin:0;">Na troca presencial, leia o QR Code do aluno (ou abra o link acima) com a conta da empresa e confirme o uso antes de entregar a vantagem. O sistema recusa um cupom que já foi usado.</p>`,
  );

  const texto = [
    `Olá, ${d.empresa}!`,
    "",
    `O aluno ${d.aluno} trocou ${moedas(d.custo)} pela vantagem ${d.vantagem}.`,
    "",
    `Código do cupom: ${d.codigo}`,
    `Link de validação: ${d.linkValidacao}`,
    "",
    "Na troca presencial, leia o QR Code do aluno (ou abra o link acima) com a conta da empresa e confirme o uso antes de entregar a vantagem. O sistema recusa um cupom que já foi usado.",
  ].join("\n");

  return { assunto: `Troca de vantagem: ${d.vantagem} (código ${d.codigo})`, html, texto };
}
