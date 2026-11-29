import { useState, type ReactNode } from "react";
import Icone, { type NomeIcone } from "./Icone";
import { podeAcessar, titulos, type Pagina } from "../rotas";
import type { Perfil, Usuario } from "../types";
import Avatar from "./Avatar";

const rotuloPerfil: Record<Perfil, string> = {
  aluno: "Aluno",
  professor: "Professor",
  empresa: "Empresa parceira",
};

type GrupoMenu = { secao: string; itens: { pagina: Pagina; rotulo: string; icone: NomeIcone }[] };

const MENU: GrupoMenu[] = [
  {
    secao: "Geral",
    itens: [
      { pagina: "visao-geral", rotulo: "Visão geral", icone: "painel" },
      { pagina: "empresas", rotulo: "Empresas parceiras", icone: "empresa" },
    ],
  },
  {
    secao: "Moedas",
    itens: [
      { pagina: "enviar-moedas", rotulo: "Enviar moedas", icone: "enviar" },
      { pagina: "extrato", rotulo: "Extrato", icone: "livro" },
    ],
  },
  {
    secao: "Vantagens",
    itens: [
      { pagina: "vantagens", rotulo: "Vantagens", icone: "presente" },
      { pagina: "minhas-vantagens", rotulo: "Minhas vantagens", icone: "presente" },
      { pagina: "validar-cupom", rotulo: "Validar cupom", icone: "sucesso" },
    ],
  },
  { secao: "Conta", itens: [{ pagina: "meu-cadastro", rotulo: "Meu cadastro", icone: "editar" }] },
];

// Cada perfil vê só os itens que pode usar; grupos que ficam vazios somem
function menuDo(perfil: Perfil): GrupoMenu[] {
  return MENU.map((grupo) => ({ ...grupo, itens: grupo.itens.filter((i) => podeAcessar(i.pagina, perfil)) })).filter(
    (grupo) => grupo.itens.length > 0,
  );
}

interface Props {
  pagina: Pagina;
  servidorOnline: boolean | null;
  usuario: Usuario;
  aoSair: () => void;
  children: ReactNode;
}

export default function Layout({ pagina, servidorOnline, usuario, aoSair, children }: Props) {
  // Guarda em qual página o menu (celular) foi aberto: ao trocar de página ele fecha sozinho
  const [menuAbertoEm, setMenuAbertoEm] = useState<Pagina | null>(null);
  const menuAberto = menuAbertoEm === pagina;
  const setMenuAberto = (aberto: boolean) => setMenuAbertoEm(aberto ? pagina : null);

  const status =
    servidorOnline === null
      ? { classe: "verificando", texto: "Conectando ao servidor…" }
      : servidorOnline
        ? { classe: "online", texto: "Servidor online" }
        : { classe: "offline", texto: "Servidor indisponível" };

  return (
    <div className={`app${menuAberto ? " menu-aberto" : ""}`}>
      <aside className="barra-lateral">
        <a href="#/" className="marca" onClick={() => setMenuAberto(false)}>
          <span className="marca-logo">
            <Icone nome="moeda" tamanho={20} />
          </span>
          <span>
            <strong>Moeda Estudantil</strong>
            <small>Sistema de mérito</small>
          </span>
        </a>

        <nav className="menu" aria-label="Navegação principal">
          {menuDo(usuario.perfil).map((grupo) => (
            <div key={grupo.secao} className="menu-grupo">
              <span className="menu-secao">{grupo.secao}</span>
              {grupo.itens.map((item) => (
                <a
                  key={item.pagina}
                  href={item.pagina === "visao-geral" ? "#/" : `#/${item.pagina}`}
                  className={`menu-item${pagina === item.pagina ? " ativo" : ""}`}
                  aria-current={pagina === item.pagina ? "page" : undefined}
                  onClick={() => setMenuAberto(false)}
                >
                  <Icone nome={item.icone} />
                  {item.rotulo}
                </a>
              ))}
            </div>
          ))}
        </nav>

        <div className="barra-lateral-rodape">
          <span className={`status status-${status.classe}`}>
            <span className="status-ponto" />
            {status.texto}
          </span>
          <small>Versão 1.0 · Lab. de Projeto de Software</small>
        </div>
      </aside>

      <div className="fundo-menu" onClick={() => setMenuAberto(false)} />

      <div className="conteudo">
        <header className="barra-topo">
          <button
            type="button"
            className="botao-icone botao-menu"
            onClick={() => setMenuAberto(true)}
            aria-label="Abrir menu"
          >
            <Icone nome="menu" />
          </button>
          <nav className="trilha" aria-label="Você está em">
            <span>Moeda Estudantil</span>
            <Icone nome="proximo" tamanho={14} />
            <strong>{titulos[pagina]}</strong>
          </nav>
          <div className="topo-direita">
            <span className="data-hoje">
              {new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })}
            </span>
            <div className="usuario-logado">
              <Avatar nome={usuario.nome} />
              <div>
                <strong>{usuario.nome}</strong>
                <small>{rotuloPerfil[usuario.perfil]}</small>
              </div>
            </div>
            <button type="button" className="botao-icone com-borda" onClick={aoSair} title="Sair" aria-label="Sair">
              <Icone nome="sair" tamanho={16} />
            </button>
          </div>
        </header>
        <main className="principal">{children}</main>
      </div>
    </div>
  );
}
