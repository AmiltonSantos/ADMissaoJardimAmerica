import { estados } from "@/components/cadastro/data/estados";
import { normalizarChave } from "./excel";

// Posições dos campos sobre public/ficha-cadesgo/ficha.png.
// Valores em px CSS de uma página A4 (794 x 1123 px), os mesmos do template.html
// do projeto original (ficha-cadesgo); o PDF converte para pontos (px * 0,75).
// `largura` é o espaço livre até a próxima coluna: textos maiores têm a fonte reduzida.

export interface Campo {
  /** Nome da coluna na planilha (cabeçalho normalizado) */
  chave: string;
  top: number;
  left: number;
  largura: number;
  /** Ajusta o valor antes de escrever no PDF */
  formatar?: (valor: string) => string;
}

// "GO" -> "GOIÁS"; valor que não é sigla conhecida (ex.: nome já por extenso) fica como está.
// Corta em 16 caracteres para caber na célula: "MATO GROSSO DO SUL" -> "MATO GROSSO DO S"
const nomeEstado = (valor: string) =>
  (estados.find((e) => e.sigla === valor.trim().toUpperCase())?.nome ?? valor).trim().slice(0, 16);

// Campos de múltipla escolha: marca "X" dentro do "( )" da opção escolhida.
// Fonte única das opções: o formulário monta os botões a partir daqui.
// x/y = centro do parêntese em px CSS; a planilha casa pelo valor normalizado (acento/caixa).
export interface Marca {
  opcao: string;
  x: number;
  y: number;
}

export const MARCAS: Record<string, Marca[]> = {
  escolaridade: [
    { opcao: "FUNDAMENTAL", x: 85.5, y: 521.5 },
    { opcao: "FUNDAMENTAL INCOMPLETO", x: 85.5, y: 536.3 },
    { opcao: "MÉDIO", x: 312.2, y: 521.5 },
    { opcao: "MÉDIO INCOMPLETO", x: 312.2, y: 536.3 },
    { opcao: "SUPERIOR", x: 492.1, y: 521.5 },
    { opcao: "SUPERIOR INCOMPLETO", x: 492.1, y: 536.3 },
  ],
  curso: [
    { opcao: "BÁSICO", x: 105.3, y: 575.3 },
    { opcao: "AVANÇADO", x: 210.4, y: 575.3 },
    { opcao: "BACHAREL", x: 336.5, y: 575.3 },
  ],
  // Ordem hierárquica: cada cargo tem também as consagrações dos anteriores
  obreiro: [
    { opcao: "DIÁCONO", x: 123.3, y: 765.5 },
    { opcao: "PRESBÍTERO", x: 285.9, y: 765.5 },
    { opcao: "EVANGELISTA", x: 451.7, y: 765.5 },
    { opcao: "PASTOR", x: 627.9, y: 765.5 },
  ],
};

export const opcoesDe = (grupo: string) => MARCAS[grupo].map((m) => m.opcao);

export const CARGOS = opcoesDe("obreiro");

/** Colunas de consagração do cargo: data_consagracao_diacono / local_consagracao_diacono */
export const colunasConsagracao = (cargo: string) => {
  const chave = normalizarChave(cargo);
  return { data: `data_consagracao_${chave}`, local: `local_consagracao_${chave}` };
};

export const CAMPOS: Campo[] = [
  { chave: "nome", top: 196, left: 80, largura: 390 },

  { chave: "cpf", top: 250, left: 80, largura: 180 },
  { chave: "rg", top: 250, left: 265, largura: 215 },
  { chave: "orgao", top: 250, left: 485, largura: 125 },
  { chave: "data_expedicao", top: 250, left: 615, largura: 112 },

  { chave: "nascimento", top: 280, left: 80, largura: 180 },
  { chave: "naturalidade", top: 280, left: 265, largura: 215 },
  { chave: "estado", top: 280, left: 485, largura: 125, formatar: nomeEstado },
  { chave: "profissao", top: 280, left: 615, largura: 112 },

  { chave: "pai", top: 310, left: 80, largura: 295 },
  { chave: "mae", top: 310, left: 385, largura: 345 },

  { chave: "estado_civil", top: 338, left: 80, largura: 115 },
  { chave: "esposa", top: 338, left: 210, largura: 260 },
  { chave: "data_nasc_esposa", top: 338, left: 485, largura: 125 },
  { chave: "data_casamento", top: 338, left: 615, largura: 112 },

  { chave: "cidade", top: 388, left: 80, largura: 335 },
  { chave: "estado2", top: 388, left: 430, largura: 128 },
  { chave: "cep", top: 388, left: 575, largura: 150 },

  { chave: "rua", top: 417, left: 80, largura: 335 },
  { chave: "bairro", top: 417, left: 560, largura: 168 },

  { chave: "telefone", top: 449, left: 80, largura: 210 },
  { chave: "celular", top: 449, left: 550, largura: 178 },

  { chave: "email", top: 478, left: 80, largura: 335 },

  { chave: "batismo_agua", top: 575, left: 470, largura: 105 },
  { chave: "batismo_espirito_santos", top: 575, left: 600, largura: 128 },

  // Dados eclesiásticos: uma linha por cargo, 30px abaixo da anterior
  ...CARGOS.flatMap((cargo, i) => {
    const { data, local } = colunasConsagracao(cargo);
    return [
      { chave: data, top: 798 + i * 30, left: 80, largura: 200 },
      { chave: local, top: 798 + i * 30, left: 298, largura: 425 },
    ];
  }),
];

// Linha "______, ___ de ______ de ____" acima das assinaturas: texto centralizado em cada risco
export const LOCAL_DATA = {
  top: 915,
  cidade: { left: 111, largura: 240 },
  dia: { left: 357, largura: 77 },
  mes: { left: 452, largura: 161 },
  ano: { left: 631, largura: 89 },
};

export const COLUNAS = [...CAMPOS.map((c) => c.chave), ...Object.keys(MARCAS)];
