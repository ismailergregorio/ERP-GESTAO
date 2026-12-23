
export interface EntradaNFePreviewProduto {
 codigoFornecedor: string;
 descricao: string;
 ean: string;
 ncm: string;
 cest: string | null;
 cfop: string;
 unidade: string;
 quantidadeNota: number;
 valorUnitario: number;
 valorTotal: number;
 produtoNFeId: number | null;
 produtoId: number | null;
 produtoNome: string | null;
 produtoVinculado: boolean;
}

export interface EntradaNFePreview {
 documentoFornecedor: string;
 razaoSocialFornecedor: string;
 fornecedorId: number;
 fornecedorEncontrado: boolean;
 numeroNota: string;
 serie: string;
 chaveAcesso: string;
 valorTotal: number;
 quantidadeItens: number;
 chaveJaImportada: boolean;
 produtos: EntradaNFePreviewProduto[];
}

export interface EntradaNFeProdutoRequest {
 codigoFornecedor: string;
 produtoId: number;
 quantidadeRecebida: number;
}

export interface EntradaNFeFinalizarRequest {
 chaveAcesso: string;
 produtos: EntradaNFeProdutoRequest[];
}

export interface EntradaNFeFinalizada {
 sucesso: boolean;
 mensagem: string;
 id: number;
 tipoEntrada: string;
 numeroNf: string;
 serieNf: string;
 chaveAcesso: string;
 valorTotal: number;
 quantidadeItens: number;
 rateioStatus: string;
}

export interface EntradaEstoque {
 id: number;
 produtoId: number;
 produtoNome: string;
 produtoNFeId: number | null;
 codigoFornecedor: string;
 descricaoNota: string;
 quantidadeNota: number;
 quantidadeRecebida: number;
 unidade: string;
 valorUnitario: number;
 valorTotal: number;
 cfop: string;
 ncm: string;
}

export interface EntradaEstoque {
 id: number;
 tipoEntrada: string;
 fornecedorId: number | null;
 fornecedorNome: string | null;
 fornecedorDocumento: string | null;
 numeroNf: string | null;
 serieNf: string | null;
 chaveAcesso: string | null;
 dataEmissao: string | null;
 valorTotal: number;
 quantidadeItens: number;
 motivo: string | null;
 rateioStatus: string;
 dataCriacao: string;
 ativo: boolean;
 itens: EntradaEstoqueItem[];
}

export interface EntradaEstoqueItem {
 id: number;
 produtoId: number;
 produtoNome: string;
 produtoNFeId: number | null;
 codigoFornecedor: string;
 descricaoNota: string;
 quantidadeNota: number;
 quantidadeRecebida: number;
 unidade: string;
 valorUnitario: number;
 valorTotal: number;
 cfop: string;
 ncm: string;
}

export interface EntradaEstoqueAtualizacaoRequest {
 chaveAcesso: string;
 produtos: {
  codigoFornecedor: string;
  produtoId: number;
  quantidadeRecebida: number;
 }[];
}