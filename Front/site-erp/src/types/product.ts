
export interface CreateProduct {
  nome: string;
  idCategoria: number;
  quantMin: number;
  quantMax: number;
  possuiValidade: boolean;
}

export interface Product {
  id: number;
  nome: string;
  idCategoria: number;
  nomeCategoria: string;
  dataCriacao: string;
  dataAtualizacao: string;
  quantMin: number;
  quantMax: number;
  estoqueAtual: number;
  possuiValidade: boolean;
  ativo: boolean;
}

