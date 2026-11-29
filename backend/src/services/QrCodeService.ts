import QRCode from "qrcode";

// Endereço público do front-end, usado no link do QR Code (na Railway: o domínio do serviço frontend)
const URL_FRONTEND = (process.env.FRONTEND_URL || "http://localhost:5173").replace(/\/+$/, "");

// Link que a empresa abre ao ler o QR Code: a página de validação já com o código do cupom
export function linkValidacao(codigo: string) {
  return `${URL_FRONTEND}/#/validar-cupom/${encodeURIComponent(codigo)}`;
}

const OPCOES = { errorCorrectionLevel: "M" as const, margin: 1, width: 280 };

export class QrCodeService {
  // PNG para anexar no e-mail
  gerarPng(codigo: string) {
    return QRCode.toBuffer(linkValidacao(codigo), { ...OPCOES, type: "png" });
  }

  // Data URL para mostrar na tela, logo depois da troca
  gerarDataUrl(codigo: string) {
    return QRCode.toDataURL(linkValidacao(codigo), OPCOES);
  }
}
