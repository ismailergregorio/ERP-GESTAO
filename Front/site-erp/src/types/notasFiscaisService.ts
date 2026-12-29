import { api } from "../services/api";

export interface NotaFiscal {
  id: number;
  tipoEntrada: string;
  numeroNf: string;
  serieNf?: string;
  chaveAcesso?: string;
  fornecedorNome?: string;
  razaoSocialFornecedor?: string;
  documentoFornecedor?: string;
  fornecedorDocumento?: string;
  valorTotal: number;
  quantidadeItens: number;
  dataEntrada?: string;
  dataCriacao?: string;
  status?: string;
  rateioStatus?: string;
  itens?: NotaFiscalItem[];
}

export interface NotaFiscalItem {
  id?: number;
  codigoFornecedor?: string;
  descricao?: string;
  produtoNome?: string;
  quantidadeRecebida?: number;
  quantidade?: number;
  valorUnitario?: number;
  valorTotal?: number;
}

export async function listarNotasFiscais(): Promise<NotaFiscal[]> {
  const response = await api.get<NotaFiscal[]>("/entradas");

  return response.data.filter(
    (entrada) => entrada.tipoEntrada === "COM_NF"
  );
}

export async function buscarNotaFiscal(id: number): Promise<NotaFiscal> {
  const response = await api.get<NotaFiscal>(`/entradas/${id}`);
  return response.data;
}

export async function listarItensNotaFiscal(
  id: number
): Promise<NotaFiscalItem[]> {
  const response = await api.get<NotaFiscalItem[]>(
    `/entradas/${id}/itens`
  );

  return response.data;
}
