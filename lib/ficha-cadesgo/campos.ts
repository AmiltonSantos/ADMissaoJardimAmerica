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
}

export const CAMPOS: Campo[] = [
  { chave: "nome", top: 196, left: 80, largura: 390 },

  { chave: "cpf", top: 250, left: 80, largura: 180 },
  { chave: "rg", top: 250, left: 265, largura: 215 },
  { chave: "orgao", top: 250, left: 485, largura: 125 },
  { chave: "data_expedicao", top: 250, left: 615, largura: 112 },

  { chave: "nascimento", top: 280, left: 80, largura: 180 },
  { chave: "naturalidade", top: 280, left: 265, largura: 215 },
  { chave: "estado", top: 280, left: 485, largura: 125 },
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
];

export const COLUNAS = CAMPOS.map((c) => c.chave);
