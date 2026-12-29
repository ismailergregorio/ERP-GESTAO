
export type MotivoEntradaSemNFe =
  | "COMPRA_SEM_NOTA_FISCAL"
  | "DEVOLUCAO_PRODUTO"
  | "AJUSTE_ESTOQUE"
  | "OUTROS";

export interface EntradaSemNFeProdutoRequest {
  produtoId: number;
  quantidadeRecebida: number;
  valorUnitario: number;
}

export interface EntradaSemNFeRequest {
  fornecedorId: number | null;
  motivo: MotivoEntradaSemNFe;
  produtos: EntradaSemNFeProdutoRequest[];
}

export interface EntradaSemNFeResponse {
  sucesso: boolean;
  mensagem: string;
  id: number;
  tipoEntrada: string;
  motivo: MotivoEntradaSemNFe;
  valorTotal: number;
  quantidadeItens: number;
}

export const motivosEntradaSemNFe = [
  {
    value: "COMPRA_SEM_NOTA_FISCAL",
    label: "Compra sem nota fiscal",
    description: "Entrada de produtos adquiridos sem documento fiscal.",
  },
  {
    value: "DEVOLUCAO_PRODUTO",
    label: "Devolução de produto",
    description: "Retorno de produtos ao estoque.",
  },
  {
    value: "AJUSTE_ESTOQUE",
    label: "Ajuste de estoque",
    description: "Correção ou regularização da quantidade em estoque.",
  },
  {
    value: "OUTROS",
    label: "Outros motivos",
    description: "Outras situações de entrada no estoque.",
  },
] as const;
