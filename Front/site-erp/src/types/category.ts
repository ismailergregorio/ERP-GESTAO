export interface Category {
  id: number,
  nome: string,
  descricao: string,
  dataCriacao: Date,
  dataAtualizacao: Date,
  ativo: boolean
}

export interface CreateCategory{
  nome: string,
  descricao: string,
  ativo: true
}
