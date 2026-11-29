import { useEffect, useState, type FormEvent } from "react";
import { api } from "../api";
import type { CupomValidacao, TipoAviso } from "../types";
import { exibirDataHora, exibirMoedas } from "../utils/formatos";
import { Campo } from "../components/Campo";
import Icone from "../components/Icone";

interface Props {
  // Código que veio no link do QR Code (vazio quando a página é aberta pelo menu)
  codigoInicial: string;
  notificar: (tipo: TipoAviso, mensagem: string) => void;
}

const caminho = (codigo: string) => `/resgates/${encodeURIComponent(codigo.trim().toUpperCase())}`;

// A empresa confere o cupom do aluno na troca presencial e confirma o uso, que só pode acontecer uma vez
export default function ValidarCupom({ codigoInicial, notificar }: Props) {
  const [codigo, setCodigo] = useState(codigoInicial);
  const [cupom, setCupom] = useState<CupomValidacao | null>(null);
  const [erro, setErro] = useState("");
  const [consultando, setConsultando] = useState(Boolean(codigoInicial));
  const [confirmando, setConfirmando] = useState(false);

  // Aberta pelo QR Code: já consulta o cupom do link
  useEffect(() => {
    if (!codigoInicial) return;
    api<CupomValidacao>(caminho(codigoInicial))
      .then(setCupom)
      .catch((e: Error) => setErro(e.message))
      .finally(() => setConsultando(false));
  }, [codigoInicial]);

  async function consultar(e: FormEvent) {
    e.preventDefault();
    if (!codigo.trim()) {
      setErro("Informe o código do cupom");
      return;
    }
    setConsultando(true);
    setErro("");
    setCupom(null);
    try {
      setCupom(await api<CupomValidacao>(caminho(codigo)));
    } catch (falha) {
      setErro((falha as Error).message);
    } finally {
      setConsultando(false);
    }
  }

  async function confirmarUso() {
    if (!cupom) return;
    setConfirmando(true);
    setErro("");
    try {
      const usado = await api<CupomValidacao>(`${caminho(cupom.codigo)}/usar`, { method: "POST" });
      setCupom(usado);
      notificar("sucesso", `Cupom ${usado.codigo} confirmado. Pode entregar a vantagem.`);
    } catch (falha) {
      setErro((falha as Error).message);
      // Outro atendente pode ter confirmado antes: mostra a situação atual
      api<CupomValidacao>(caminho(cupom.codigo)).then(setCupom).catch(() => {});
    } finally {
      setConfirmando(false);
    }
  }

  return (
    <>
      <div className="cabecalho-pagina">
        <div>
          <h1>Validar cupom</h1>
          <p>
            Leia o QR Code do aluno com o celular, ou digite o código do cupom. Confira a vantagem e confirme o uso
            antes de entregar: cada cupom vale uma única vez.
          </p>
        </div>
      </div>

      <section className="cartao">
        <form className="cartao-corpo validar-busca" onSubmit={consultar} noValidate>
          <Campo rotulo="Código do cupom">
            {(id) => (
              <input
                id={id}
                value={codigo}
                onChange={(e) => setCodigo(e.target.value.toUpperCase())}
                placeholder="Ex.: K7QF-M3XA"
                maxLength={20}
                autoComplete="off"
                spellCheck={false}
                className="campo-codigo"
              />
            )}
          </Campo>
          <button type="submit" className="botao botao-primario" disabled={consultando}>
            {consultando ? <Icone nome="carregando" className="girando" /> : <Icone nome="buscar" />}
            {consultando ? "Consultando…" : "Consultar"}
          </button>
        </form>

        {erro && (
          <div className="cartao-corpo">
            <div className="erro-servidor" role="alert">
              <Icone nome="alerta" />
              <span>{erro}</span>
            </div>
          </div>
        )}

        {cupom && (
          <div className="cartao-corpo validar-resultado">
            <p className={`situacao-cupom${cupom.usadoEm ? " usado" : " disponivel"}`} role="status">
              <Icone nome={cupom.usadoEm ? "alerta" : "sucesso"} />
              {cupom.usadoEm ? `Já usado em ${exibirDataHora(cupom.usadoEm)}` : "Disponível para uso"}
            </p>
            <dl className="dados-cadastro">
              <div>
                <dt>Código</dt>
                <dd className="numero">{cupom.codigo}</dd>
              </div>
              <div>
                <dt>Vantagem</dt>
                <dd>{cupom.vantagem}</dd>
              </div>
              <div>
                <dt>Aluno</dt>
                <dd>{cupom.aluno}</dd>
              </div>
              <div>
                <dt>Valor da troca</dt>
                <dd>{exibirMoedas(cupom.valor)}</dd>
              </div>
              <div>
                <dt>Trocado em</dt>
                <dd>{exibirDataHora(cupom.dataHora)}</dd>
              </div>
            </dl>
            {!cupom.usadoEm && (
              <button type="button" className="botao botao-primario" onClick={confirmarUso} disabled={confirmando}>
                {confirmando ? <Icone nome="carregando" className="girando" /> : <Icone nome="sucesso" />}
                {confirmando ? "Confirmando…" : "Confirmar uso"}
              </button>
            )}
          </div>
        )}
      </section>
    </>
  );
}
