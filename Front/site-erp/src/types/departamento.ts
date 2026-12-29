
export interface Departamento {
 id: number;
 nome: string;
 descricao: string;
 ativo: boolean;
 dataCriacao: string;
 dataAtualizacao: string;
}

export interface DepartamentoRequest {
 nome: string;
 descricao: string;
}
