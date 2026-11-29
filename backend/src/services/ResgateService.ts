import { randomInt } from "crypto";
import { AppDataSource } from "../data-source";
import { Aluno } from "../entities/Aluno";
import { ContaMoedas } from "../entities/ContaMoedas";
import { Resgate } from "../entities/Resgate";
import { Vantagem } from "../entities/Vantagem";
import { AppError } from "../errors/AppError";
import { EmailService } from "./EmailService";
import { QrCodeService } from "./QrCodeService";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Sem 0/O e 1/I/L, para o código ser fácil de ler e ditar na troca presencial
const ALFABETO = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

// Ex.: "K7QF-M3XA" (31^8 combinações, gerado com número aleatório seguro)
function gerarCodigo(): string {
  const sorteio = () => Array.from({ length: 4 }, () => ALFABETO[randomInt(ALFABETO.length)]).join("");
  return `${sorteio()}-${sorteio()}`;
}

// Código ainda não usado por nenhum resgate. Com 31^8 combinações a repetição é raríssima,
// mas, se acontecer, sorteia de novo em vez de cair na restrição de unicidade do banco
async function gerarCodigoUnico(manager: typeof AppDataSource.manager) {
  for (let tentativa = 0; tentativa < 5; tentativa++) {
    const codigo = gerarCodigo();
    if (!(await manager.exists(Resgate, { where: { codigo } }))) return codigo;
  }
  throw new AppError("Não foi possível gerar o código do cupom. Tente novamente.", 503);
}

// "k7qf-m3xa " -> "K7QF-M3XA": aceita o código digitado à mão, em minúsculas ou com espaços
function normalizarCodigo(codigo: string) {
  return codigo.trim().toUpperCase();
}

export interface ResgateDados {
  vantagemId?: string;
}

export class ResgateService {
  private emails = new EmailService();
  private qrCodes = new QrCodeService();

  // O aluno troca moedas por uma vantagem. Debitar a conta e registrar o resgate acontecem juntos:
  // se qualquer passo falhar, nada é gravado. O mesmo código vai para o aluno e para a empresa.
  async resgatar(alunoId: string, dados: ResgateDados) {
    const { vantagemId } = dados;
    if (!vantagemId) throw new AppError("O campo vantagemId é obrigatório");

    const { resposta, aviso } = await AppDataSource.transaction(async (manager) => {
      const aluno = await manager.findOne(Aluno, { where: { id: alunoId } });
      if (!aluno) throw new AppError("Aluno não encontrado", 404);

      const vantagem = UUID.test(vantagemId)
        ? await manager.findOne(Vantagem, { where: { id: vantagemId }, relations: { empresa: true } })
        : null;
      if (!vantagem) throw new AppError("Vantagem não encontrada", 404);
      if (!vantagem.ativa) throw new AppError("Essa vantagem não está mais disponível");

      // Trava a conta do aluno até o fim da transação: dois resgates simultâneos não gastam o mesmo saldo
      const conta = await manager.findOne(ContaMoedas, {
        where: { id: aluno.conta.id },
        lock: { mode: "pessimistic_write" },
      });
      if (!conta) throw new AppError("Conta de moedas não encontrada", 404);
      if (!conta.possuiSaldo(vantagem.custoMoedas)) {
        throw new AppError("Saldo insuficiente para trocar por essa vantagem");
      }

      conta.debitar(vantagem.custoMoedas);
      await manager.save(conta);

      const resgate = new Resgate();
      resgate.valor = vantagem.custoMoedas;
      resgate.codigo = await gerarCodigoUnico(manager);
      resgate.aluno = aluno;
      resgate.vantagem = vantagem;
      resgate.empresa = vantagem.empresa;
      resgate.vantagemNome = vantagem.nome;
      resgate.empresaNome = vantagem.empresa.nome;
      await manager.save(resgate);

      return {
        resposta: {
          id: resgate.id,
          codigo: resgate.codigo,
          dataHora: resgate.dataHora,
          valor: resgate.valor,
          vantagem: { id: vantagem.id, nome: vantagem.nome },
          empresa: { id: vantagem.empresa.id, nome: vantagem.empresa.nome },
          saldoAluno: conta.saldo,
        },
        aviso: {
          codigo: resgate.codigo,
          vantagem: vantagem.nome,
          descricao: vantagem.descricao,
          custo: vantagem.custoMoedas,
          aluno: { nome: aluno.nome, email: aluno.email },
          empresa: { nome: vantagem.empresa.nome, email: vantagem.empresa.email },
          saldoAluno: conta.saldo,
        },
      };
    });

    // Só chega aqui se o resgate foi gravado. Os e-mails rodam em segundo plano: se falharem, a troca
    // continua válida e o erro só vai para o log
    void this.emails.notificarResgate(aviso).catch((erro) => console.error("Falha ao enviar e-mails:", erro));

    return { ...resposta, qrCode: await this.qrCodes.gerarDataUrl(resposta.codigo) };
  }

  // A empresa consulta um cupom dela pelo código (lido no QR Code ou digitado). Cupom de outra empresa
  // responde como inexistente, para não revelar trocas alheias
  async consultarCupom(empresaId: string, codigo: string) {
    const resgate = await AppDataSource.getRepository(Resgate).findOne({
      where: { codigo: normalizarCodigo(codigo) },
      relations: { aluno: true, empresa: true },
    });
    if (!resgate || resgate.empresa?.id !== empresaId) throw new AppError("Cupom não encontrado", 404);
    return {
      codigo: resgate.codigo,
      vantagem: resgate.vantagemNome,
      aluno: resgate.aluno?.nome ?? "Aluno removido",
      valor: resgate.valor,
      dataHora: resgate.dataHora,
      usadoEm: resgate.usadoEm,
    };
  }

  // Confirma o uso na troca presencial. A atualização só acontece se o cupom ainda não foi usado:
  // dois scans ao mesmo tempo não conseguem confirmar o mesmo cupom duas vezes
  async usarCupom(empresaId: string, codigo: string) {
    const atual = await this.consultarCupom(empresaId, codigo);
    const resultado = await AppDataSource.createQueryBuilder()
      .update(Resgate)
      .set({ usadoEm: new Date() })
      .where("codigo = :codigo AND usado_em IS NULL", { codigo: atual.codigo })
      .execute();
    if (!resultado.affected) {
      const usado = await this.consultarCupom(empresaId, codigo);
      throw new AppError(`Este cupom já foi usado em ${usado.usadoEm?.toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })}`, 409);
    }
    return this.consultarCupom(empresaId, codigo);
  }
}
