
export interface CategoriaFornecedor {
  id: number;
  nome: string;
  descricao: string;
  dataCriacao: string;
  dataAtualizacao: string;
  ativo: boolean;
}

export interface CreateCategoriaFornecedor {
  nome: string;
  descricao: string;
}
