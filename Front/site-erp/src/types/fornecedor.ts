export interface Fornecedor {
  id: number;
  documento: string;
  razaoSocial: string;
  nomeFantasia: string;
  inscricaoEstadual: string;
  inscricaoMunicipal: string | null;
  cnae: string;
  crt: number;
  cep: string;
  logradouro: string;
  numero: string;
  complemento: string | null;
  bairro: string;
  municipio: string;
  codigoIbge: string;
  uf: string;
  pais: string;
  telefone: string;
  email: string | null;
  nomeContato: string | null;
  categoriaId: number;
  categoriaNome: string;
  ativo: boolean;
  dataCriacao: string;
  dataAtualizacao: string;
}

export interface FornecedorForm {
  documento: string;
  razaoSocial: string;
  nomeFantasia: string;
  inscricaoEstadual: string;
  inscricaoMunicipal: string;
  cnae: string;
  crt: number;
  cep: string;
  logradouro: string;
  numero: string;
  complemento: string;
  bairro: string;
  municipio: string;
  codigoIbge: string;
  uf: string;
  pais: string;
  telefone: string;
  email: string;
  nomeContato: string;
  categoriaId: number;
}

/**
 * Dados retornados pela leitura do XML.
 * A categoria é definida posteriormente no formulário.
 */
export interface FornecedorPreview
  extends Omit<FornecedorForm, "categoriaId"> {
  inscricaoMunicipal: string | null;
  complemento: string | null;
  email: string | null;
  nomeContato: string | null;
}

/**
 * Dados enviados para cadastro ou atualização.
 */
export type CreateFornecedorRequest = FornecedorForm;