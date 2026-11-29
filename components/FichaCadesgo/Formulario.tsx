"use client";

import { useState } from "react";
import { estados } from "@/components/cadastro/data/estados";
import { COLUNAS } from "@/lib/ficha-cadesgo/campos";
import type { Membro } from "@/lib/ficha-cadesgo/excel";

const inputClass =
  "block w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-dark px-3 py-2 text-sm text-gray-700 dark:text-gray-300 focus:border-primary focus:outline-none";

const vazio = (): Membro => Object.fromEntries(COLUNAS.map((c) => [c, ""]));

const maiusculo = (valor: string) => valor.toUpperCase();
const minusculo = (valor: string) => valor.toLowerCase();

// 00000000000 -> 000.000.000-00
const mascaraCpf = (valor: string) =>
  valor
    .replace(/\D/g, "")
    .slice(0, 11)
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2");

// 00000000 -> 00/00/0000
const mascaraData = (valor: string) =>
  valor
    .replace(/\D/g, "")
    .slice(0, 8)
    .replace(/(\d{2})(\d)/, "$1/$2")
    .replace(/(\d{2})(\d)/, "$1/$2");

// 00000000 -> 00000-000
const mascaraCep = (valor: string) =>
  valor
    .replace(/\D/g, "")
    .slice(0, 8)
    .replace(/(\d{5})(\d)/, "$1-$2");

// (00) 0000-0000 ou (00) 00000-0000
const mascaraTelefone = (valor: string) => {
  const d = valor.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d.replace(/(\d{1,2})/, "($1");
  if (d.length <= 10) return d.replace(/(\d{2})(\d{0,4})(\d{0,4})/, "($1) $2-$3").replace(/-$/, "");
  return d.replace(/(\d{2})(\d{5})(\d{4})/, "($1) $2-$3");
};

const padraoData = "(0[1-9]|[12]\\d|3[01])/(0[1-9]|1[0-2])/\\d{4}";

const data = {
  formatar: mascaraData,
  inputMode: "numeric" as const,
  placeholder: "dd/mm/aaaa",
  pattern: padraoData,
  title: "Data no formato dd/mm/aaaa",
};

const telefone = {
  formatar: mascaraTelefone,
  inputMode: "tel" as const,
  placeholder: "(00) 00000-0000",
  pattern: "\\(\\d{2}\\) \\d{4,5}-\\d{4}",
  title: "Telefone com DDD",
};

const estadosCivis = ["SOLTEIRO(A)", "CASADO(A)", "DIVORCIADO(A)", "VIÚVO(A)", "UNIÃO ESTÁVEL"];

interface Props {
  /** Membro para editar; vazio cria um novo */
  inicial?: Membro;
  onSalvar: (membro: Membro) => void;
  onCancelar: () => void;
}

export default function FormularioFicha({ inicial, onSalvar, onCancelar }: Props) {
  const [dados, setDados] = useState<Membro>(() => ({ ...vazio(), ...inicial }));

  const set = (nome: string, valor: string) => setDados((d) => ({ ...d, [nome]: valor }));

  const campo = (
    nome: string,
    label: string,
    {
      formatar = maiusculo,
      ...props
    }: React.InputHTMLAttributes<HTMLInputElement> & { formatar?: (valor: string) => string } = {},
  ) => (
    <div className="space-y-1">
      <label className="block text-sm font-medium text-gray-700 dark:text-white">{label}</label>
      <input
        type="text"
        {...props}
        value={dados[nome] ?? ""}
        onChange={(e) => set(nome, formatar(e.target.value))}
        className={inputClass}
      />
    </div>
  );

  const selecao = (nome: string, label: string, opcoes: { valor: string; texto: string }[]) => (
    <div className="space-y-1">
      <label className="block text-sm font-medium text-gray-700 dark:text-white">{label}</label>
      <select value={dados[nome] ?? ""} onChange={(e) => set(nome, e.target.value)} className={inputClass}>
        <option value="">Selecione...</option>
        {/* Mantém valor vindo da planilha que não esteja na lista */}
        {dados[nome] && !opcoes.some((o) => o.valor === dados[nome]) && (
          <option value={dados[nome]}>{dados[nome]}</option>
        )}
        {opcoes.map((o) => (
          <option key={o.valor} value={o.valor}>
            {o.texto}
          </option>
        ))}
      </select>
    </div>
  );

  const ufs = estados.map((e) => ({ valor: e.sigla, texto: `${e.sigla} - ${e.nome}` }));

  const secao = (titulo: string) => (
    <h3 className="border-b border-gray-200 dark:border-gray-700 pb-1 pt-2 text-sm font-bold uppercase text-primary">
      {titulo}
    </h3>
  );

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 p-4" onClick={onCancelar}>
      <form
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        onSubmit={(e) => {
          e.preventDefault();
          // Remove espaços sobrando antes de salvar
          onSalvar(Object.fromEntries(Object.entries(dados).map(([k, v]) => [k, v.trim()])));
        }}
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto space-y-4 rounded-2xl bg-white dark:bg-dark p-6 shadow-lg"
      >
        <h2 className="text-xl font-bold text-dark dark:text-white">
          {inicial ? "Editar Ficha" : "Dados da Ficha"}
        </h2>

        {campo("nome", "Nome", { required: true, autoFocus: true })}

        {secao("Dados pessoais")}
        <div className="grid gap-3 sm:grid-cols-2">
          {campo("cpf", "CPF", {
            formatar: mascaraCpf,
            inputMode: "numeric",
            placeholder: "000.000.000-00",
            pattern: "\\d{3}\\.\\d{3}\\.\\d{3}-\\d{2}",
            title: "CPF deve ter 11 dígitos",
          })}
          {campo("rg", "Identidade (RG)")}
          {campo("orgao", "Órgão expedidor")}
          {campo("data_expedicao", "Data de expedição", data)}
          {campo("nascimento", "Data de nascimento", data)}
          {campo("naturalidade", "Naturalidade (cidade onde nasceu)")}
          {selecao("estado", "Estado", ufs)}
          {campo("profissao", "Profissão")}
          {campo("pai", "Pai")}
          {campo("mae", "Mãe")}
          {selecao(
            "estado_civil",
            "Estado civil",
            estadosCivis.map((e) => ({ valor: e, texto: e })),
          )}
          {campo("esposa", "Esposa")}
          {campo("data_nasc_esposa", "Data nasc. esposa", data)}
          {campo("data_casamento", "Data de casamento", data)}
        </div>

        {secao("Endereço de correspondência")}
        <div className="grid gap-3 sm:grid-cols-2">
          {campo("cidade", "Cidade")}
          {selecao("estado2", "Estado", ufs)}
          {campo("cep", "CEP", {
            formatar: mascaraCep,
            inputMode: "numeric",
            placeholder: "00000-000",
            pattern: "\\d{5}-\\d{3}",
            title: "CEP deve ter 8 dígitos",
          })}
          {campo("rua", "Av / Rua")}
          {campo("bairro", "Bairro")}
          {campo("telefone", "Fone residência", telefone)}
          {campo("celular", "Celular", telefone)}
          {campo("email", "E-mail", { type: "email", formatar: minusculo })}
        </div>

        {secao("Batismo")}
        <div className="grid gap-3 sm:grid-cols-2">
          {campo("batismo_agua", "Batismo nas águas", data)}
          {campo("batismo_espirito_santos", "Batismo no Espírito Santo", data)}
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={onCancelar}
            className="flex-1 rounded-xl border border-gray-300 dark:border-gray-600 px-4 py-3 font-medium text-gray-700 dark:text-white transition"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="flex-1 rounded-xl bg-primary px-4 py-3 font-medium text-white hover:bg-primary/90 transition"
          >
            Salvar e gerar PDF
          </button>
        </div>
      </form>
    </div>
  );
}
