"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { XIcon } from "lucide-react";
import { estados } from "@/components/cadastro/data/estados";
import { CARGOS, COLUNAS, colunasConsagracao, opcoesDe } from "@/lib/ficha-cadesgo/campos";
import { normalizarChave, type Membro } from "@/lib/ficha-cadesgo/excel";
import { mascaraCep, mascaraCpf, mascaraData, mascaraTelefone } from "@/lib/mascaras";

// Mesmo visual dos campos do /cadastro (a cor da borda é aplicada à parte para o estado de erro)
const inputBase =
  "w-full border rounded-xl p-4 mt-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-primary transition";
const bordaNormal = "border-gray-200 dark:border-gray-600 focus:border-primary";
const bordaErro = "border-red-500";

const labelClass = "block text-sm font-medium text-gray-700 dark:text-white mb-1";

const vazio = (): Membro => Object.fromEntries(COLUNAS.map((c) => [c, ""]));

type Tipo = "texto" | "cpf" | "data" | "cep" | "telefone" | "email" | "uf" | "opcoes";

interface Campo {
  nome: string;
  label: string;
  tipo?: Tipo;
  obrigatorio?: boolean;
  /** Ocupa a linha inteira no grid de 2 colunas */
  largo?: boolean;
  /** Botões de escolha única (tipo "opcoes") */
  opcoes?: string[];
  /** Condição para o campo aparecer; escondido, ele é limpo ao salvar */
  visivelSe?: (dados: Membro) => boolean;
}

const casado = (d: Membro) => d.estado_civil === "CASADO(A)";

// Cada cargo mostra a consagração dele e de todos os anteriores (CARGOS está em ordem hierárquica)
const camposConsagracao: Campo[] = CARGOS.flatMap((cargo, i) => {
  const { data, local } = colunasConsagracao(cargo);
  const visivelSe = (d: Membro) => CARGOS.indexOf(d.obreiro) >= i;
  return [
    { nome: data, label: `Data consagração ${cargo}`, tipo: "data" as const, visivelSe },
    { nome: local, label: `Local da consagração ${cargo}`, visivelSe },
  ];
});

const config: Record<
  Exclude<Tipo, "uf" | "opcoes">,
  {
    formatar: (valor: string) => string;
    placeholder?: string;
    inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
    valido?: RegExp;
    erro?: string;
  }
> = {
  texto: { formatar: (v) => v.toUpperCase() },
  cpf: {
    formatar: mascaraCpf,
    placeholder: "000.000.000-00",
    inputMode: "numeric",
    valido: /^\d{3}\.\d{3}\.\d{3}-\d{2}$/,
    erro: "CPF deve ter 11 dígitos",
  },
  data: {
    formatar: mascaraData,
    placeholder: "dd/mm/aaaa",
    inputMode: "numeric",
    valido: /^(0[1-9]|[12]\d|3[01])\/(0[1-9]|1[0-2])\/\d{4}$/,
    erro: "Data no formato dd/mm/aaaa",
  },
  cep: {
    formatar: mascaraCep,
    placeholder: "00000-000",
    inputMode: "numeric",
    valido: /^\d{5}-\d{3}$/,
    erro: "CEP deve ter 8 dígitos",
  },
  telefone: {
    formatar: mascaraTelefone,
    placeholder: "(00) 00000-0000",
    inputMode: "tel",
    valido: /^\(\d{2}\) \d{4,5}-\d{4}$/,
    erro: "Telefone com DDD",
  },
  email: {
    formatar: (v) => v.toLowerCase(),
    placeholder: "nome@email.com",
    inputMode: "email",
    valido: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    erro: "E-mail inválido",
  },
};

const passos: { titulo: string; campos: Campo[] }[] = [
  {
    titulo: "Identificação",
    campos: [
      { nome: "nome", label: "Nome completo", obrigatorio: true, largo: true },
      { nome: "cpf", label: "CPF", tipo: "cpf" },
      { nome: "rg", label: "Identidade (RG)" },
      { nome: "orgao", label: "Órgão expedidor" },
      { nome: "data_expedicao", label: "Data de expedição", tipo: "data" },
    ],
  },
  {
    titulo: "Dados pessoais",
    campos: [
      { nome: "nascimento", label: "Data de nascimento", tipo: "data" },
      { nome: "naturalidade", label: "Naturalidade (cidade onde nasceu)" },
      { nome: "estado", label: "Estado", tipo: "uf" },
      { nome: "profissao", label: "Profissão" },
    ],
  },
  {
    titulo: "Filiação",
    campos: [
      { nome: "pai", label: "Nome do pai", largo: true },
      { nome: "mae", label: "Nome da mãe", largo: true },
    ],
  },
  {
    titulo: "Estado civil",
    campos: [
      {
        nome: "estado_civil",
        label: "Estado civil",
        tipo: "opcoes",
        opcoes: ["SOLTEIRO(A)", "CASADO(A)", "DIVORCIADO(A)", "VIÚVO(A)"],
        largo: true,
      },
      { nome: "esposa", label: "Nome da esposa", largo: true, visivelSe: casado },
      {
        nome: "data_nasc_esposa",
        label: "Data de nascimento da esposa",
        tipo: "data",
        visivelSe: casado,
      },
      { nome: "data_casamento", label: "Data de casamento", tipo: "data", visivelSe: casado },
    ],
  },
  {
    titulo: "Endereço",
    campos: [
      { nome: "cep", label: "CEP", tipo: "cep" },
      { nome: "rua", label: "Av / Rua", largo: true },
      { nome: "bairro", label: "Bairro" },
      { nome: "cidade", label: "Cidade" },
      { nome: "estado2", label: "Estado", tipo: "uf" },
    ],
  },
  {
    titulo: "Contato",
    campos: [
      { nome: "telefone", label: "Fone residência", tipo: "telefone" },
      { nome: "celular", label: "Celular", tipo: "telefone" },
      { nome: "email", label: "E-mail", tipo: "email", largo: true },
    ],
  },
  {
    titulo: "Escolaridade",
    campos: [
      {
        nome: "escolaridade",
        label: "Escolaridade",
        tipo: "opcoes",
        opcoes: opcoesDe("escolaridade"),
        largo: true,
      },
    ],
  },
  {
    titulo: "Curso teológico",
    campos: [
      {
        nome: "curso",
        label: "Curso teológico",
        tipo: "opcoes",
        opcoes: opcoesDe("curso"),
        largo: true,
      },
    ],
  },
  {
    titulo: "Batismo",
    campos: [
      { nome: "batismo_agua", label: "Batismo nas águas", tipo: "data" },
      { nome: "batismo_espirito_santos", label: "Batismo no Espírito Santo", tipo: "data" },
    ],
  },
  {
    titulo: "Obreiro",
    campos: [
      {
        nome: "obreiro",
        label: "Obreiro",
        tipo: "opcoes",
        opcoes: CARGOS,
        largo: true,
      },
      ...camposConsagracao,
    ],
  },
];

const ufs = estados.map((e) => ({ valor: e.sigla, texto: `${e.sigla} - ${e.nome}` }));

const camposOpcoes = passos.flatMap((p) => p.campos).filter((c) => c.opcoes);

// Planilha pode trazer "casado(a)", "Diacono", "medio"...: troca pela opção oficial equivalente
// para o botão aparecer marcado e as condições (casado, cargo) funcionarem
function padronizarOpcoes(membro: Membro): Membro {
  const resultado = { ...membro };
  for (const { nome, opcoes = [] } of camposOpcoes) {
    const chave = normalizarChave(resultado[nome] ?? "");
    const oficial = chave && opcoes.find((o) => normalizarChave(o) === chave);
    if (oficial) resultado[nome] = oficial;
  }
  return resultado;
}

/** Mensagem de erro do campo, ou null se ok */
function erroCampo(campo: Campo, valor: string): string | null {
  const v = valor.trim();
  if (!v) return campo.obrigatorio ? "Campo obrigatório" : null;
  if (campo.tipo === "uf" || campo.tipo === "opcoes") return null;
  const { valido, erro } = config[campo.tipo ?? "texto"];
  return valido && !valido.test(v) ? erro ?? "Valor inválido" : null;
}

interface Props {
  /** Membro para editar; vazio cria um novo */
  inicial?: Membro;
  onSalvar: (membro: Membro) => void;
  onCancelar: () => void;
}

export default function FormularioFicha({ inicial, onSalvar, onCancelar }: Props) {
  // Dados como chegaram (já padronizados), para comparar com o que o usuário alterou
  const [original] = useState<Membro>(() => padronizarOpcoes({ ...vazio(), ...inicial }));
  const [dados, setDados] = useState<Membro>(original);
  const [passo, setPasso] = useState(0);
  // Só mostra erro depois que o usuário tentou avançar
  const [tentou, setTentou] = useState(false);
  const alterado = useRef(false);
  // Clique só fecha se começou no fundo (evita fechar ao arrastar seleção de texto para fora)
  const cliqueNoFundo = useRef(false);

  const primeiro = passo === 0;
  const ultimo = passo === passos.length - 1;
  const atual = passos[passo];

  const set = (nome: string, valor: string) => {
    alterado.current = true;
    setDados((d) => ({ ...d, [nome]: valor }));
  };

  // Pede confirmação para não perder o que já foi digitado
  const fechar = () => {
    if (alterado.current && !confirm("Descartar os dados preenchidos?")) return;
    onCancelar();
  };
  // Ref mantém o listener de teclado estável mesmo com onCancelar novo a cada render do pai
  const fecharRef = useRef(fechar);
  fecharRef.current = fechar;

  // Campo condicional aparece se a condição bate, ou se veio preenchido da planilha
  // sem a condição (ex.: data de casamento sem estado civil) — para não perder o dado
  const visivel = (campo: Campo) =>
    !campo.visivelSe ||
    campo.visivelSe(dados) ||
    (!!original[campo.nome] && !campo.visivelSe(original));

  const passoValido = (i: number) =>
    passos[i].campos.filter(visivel).every((c) => !erroCampo(c, dados[c.nome] ?? ""));

  // Esc fecha e trava o scroll da página enquanto o dialog está aberto
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && fecharRef.current();
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, []);

  function irPara(i: number) {
    // Só deixa pular para frente se os passos no caminho estiverem válidos
    for (let p = passo; p < i; p++) {
      if (!passoValido(p)) {
        setPasso(p);
        setTentou(true);
        return;
      }
    }
    setPasso(i);
    setTentou(false);
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!passoValido(passo)) {
      setTentou(true);
      return;
    }
    if (!ultimo) {
      irPara(passo + 1);
      return;
    }
    const invalido = passos.findIndex((_, i) => !passoValido(i));
    if (invalido >= 0) {
      setPasso(invalido);
      setTentou(true);
      return;
    }
    // Limpa campos condicionais escondidos (ex.: data de diácono após trocar para pastor)
    const escondidos = new Set(
      passos.flatMap((p) => p.campos.filter((c) => !visivel(c)).map((c) => c.nome)),
    );
    // Remove espaços sobrando antes de salvar
    onSalvar(
      Object.fromEntries(
        Object.entries(dados).map(([k, v]) => [k, escondidos.has(k) ? "" : v.trim()]),
      ),
    );
  }

  function renderCampo(campo: Campo, foco: boolean) {
    const valor = dados[campo.nome] ?? "";
    const erro = tentou ? erroCampo(campo, valor) : null;
    const id = `ficha-${campo.nome}`;
    const grupo = campo.tipo === "opcoes";
    const titulo = (
      <>
        {campo.label}
        {campo.obrigatorio && <span className="text-red-500"> *</span>}
      </>
    );
    // Grupo de botões não tem input associado: usa aria-labelledby em vez de htmlFor
    const label = grupo ? (
      <span id={`${id}-label`} className={labelClass}>
        {titulo}
      </span>
    ) : (
      <label htmlFor={id} className={labelClass}>
        {titulo}
      </label>
    );
    const classeInput = `${inputBase} ${erro ? bordaErro : bordaNormal}`;
    const aria = {
      "aria-invalid": !!erro,
      "aria-describedby": erro ? `${id}-erro` : undefined,
    };

    let controle: React.ReactNode;
    if (grupo) {
      const lista = campo.opcoes ?? [];
      // Mantém valor vindo da planilha que não esteja na lista
      const opcoes = !valor || lista.includes(valor) ? lista : [valor, ...lista];
      controle = (
        <div role="group" aria-labelledby={`${id}-label`} className="flex flex-wrap gap-3 mt-2">
          {opcoes.map((opcao) => (
            <button
              key={opcao}
              type="button"
              aria-pressed={valor === opcao}
              onClick={() => set(campo.nome, valor === opcao ? "" : opcao)}
              className={`px-5 py-3 rounded-xl border text-sm font-medium transition ${
                valor === opcao
                  ? "bg-primary border-primary text-white"
                  : "border-gray-200 dark:border-gray-600 text-gray-700 dark:text-white hover:border-primary"
              }`}
            >
              {opcao}
            </button>
          ))}
        </div>
      );
    } else if (campo.tipo === "uf") {
      controle = (
        <select
          id={id}
          {...aria}
          value={valor}
          onChange={(e) => set(campo.nome, e.target.value)}
          className={classeInput}
        >
          <option value="">Selecione</option>
          {/* Mantém valor vindo da planilha que não esteja na lista */}
          {valor && !ufs.some((o) => o.valor === valor) && <option value={valor}>{valor}</option>}
          {ufs.map((o) => (
            <option key={o.valor} value={o.valor}>
              {o.texto}
            </option>
          ))}
        </select>
      );
    } else {
      const c = config[campo.tipo ?? "texto"];
      controle = (
        <input
          id={id}
          {...aria}
          type={campo.tipo === "email" ? "email" : "text"}
          inputMode={c.inputMode}
          placeholder={c.placeholder}
          autoFocus={foco}
          value={valor}
          onChange={(e) => set(campo.nome, c.formatar(e.target.value))}
          className={classeInput}
        />
      );
    }

    return (
      <div key={campo.nome} className={campo.largo ? "sm:col-span-2" : undefined}>
        {label}
        {controle}
        {erro && (
          <p id={`${id}-erro`} className="mt-1 text-xs text-red-500">
            {erro}
          </p>
        )}
      </div>
    );
  }

  const visiveis = atual.campos.filter(visivel);

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(e) => (cliqueNoFundo.current = e.target === e.currentTarget)}
      onClick={(e) => cliqueNoFundo.current && e.target === e.currentTarget && fechar()}
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="ficha-titulo"
        noValidate
        onSubmit={onSubmit}
        className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-dark p-8 shadow-lg"
      >
        <button
          type="button"
          onClick={fechar}
          aria-label="Fechar"
          className="absolute right-4 top-4 rounded-full p-2 text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/5 transition"
        >
          <XIcon className="w-5 h-5" />
        </button>

        <div className="flex items-center justify-center gap-3 mb-2">
          <Image
            src="/ficha-cadesgo/logo_cadesgo.png"
            alt="Logo CADESGO"
            width={48}
            height={48}
            className="h-12 w-12 rounded-full object-contain"
          />
          <h2 id="ficha-titulo" className="text-3xl font-bold text-dark dark:text-white">
            {inicial ? "Editar Ficha" : "Ficha CADESGO"}
          </h2>
        </div>
        <p className="text-center text-body-color text-sm mb-6">
          Passo {passo + 1} de {passos.length} &mdash; {atual.titulo}
        </p>

        <div className="flex justify-center gap-1 sm:gap-2 mb-8">
          {passos.map((p, i) => (
            <button
              key={i}
              type="button"
              onClick={() => irPara(i)}
              aria-label={`Passo ${i + 1}: ${p.titulo}`}
              className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center text-[10px] sm:text-xs font-medium transition flex-shrink-0 ${
                i < passo
                  ? "bg-primary text-white"
                  : i === passo
                  ? "bg-primary text-white ring-2 ring-primary ring-offset-2 dark:ring-offset-dark"
                  : "bg-gray-200 text-gray-500 dark:bg-gray-700"
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>

        {/* key reinicia o autoFocus a cada passo */}
        <div key={passo} className="grid gap-6 sm:grid-cols-2">
          {visiveis.map((campo, i) => renderCampo(campo, i === 0))}
        </div>

        <div className="flex gap-4 mt-10">
          <button
            type="button"
            onClick={() => {
              if (primeiro) return fechar();
              setPasso(passo - 1);
              setTentou(false);
            }}
            className="flex-1 border border-primary text-primary rounded-xl py-4 font-medium hover:bg-primary/5 transition"
          >
            {primeiro ? "Cancelar" : "Voltar"}
          </button>
          <button
            type="submit"
            className="flex-1 bg-primary text-white rounded-xl py-4 font-medium hover:bg-primary/90 transition"
          >
            {ultimo ? "Salvar e gerar PDF" : "Próximo"}
          </button>
        </div>
      </form>
    </div>
  );
}
