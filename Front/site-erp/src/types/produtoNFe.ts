
export interface ProdutoNFe {
  id: number;
  fornecedorId: number;
  razaoSocialFornecedor: string;
  codigoFornecedor: string;
  descricao: string;
  ean: string;
  ncm: string;
  cest: string;
  unidade: string;
  produtoId: number | null;
  ativo: boolean;
  dataCriacao: string;
  dataAtualizacao: string;
}

export interface VincularProdutoNFeRequest {
  produtoId: number;
}


export interface ProdutoNFePreviewItem {
  codigoFornecedor: string;
  descricao: string;
  ean: string;
  ncm: string;
  cest: string;
  cfop: string;
  unidade: string;
  quantidade: number;
  valorUnitario: number;
  valorTotal: number;
}

export interface ProdutoNFePreview {
  documentoFornecedor: string;
  razaoSocialFornecedor: string;
  numeroNota: string;
  serie: string;
  chaveAcesso: string;
  produtos: ProdutoNFePreviewItem[];
}

