import { api } from "./api";

import type {
  EntradaNFePreview,
  EntradaNFeFinalizarRequest,
  EntradaNFeFinalizada,
  EntradaEstoque,
  EntradaEstoqueAtualizacaoRequest,
} from "../types/entradaEstoque";

export async function analisarEntradaNFe(
  arquivo: File
): Promise<EntradaNFePreview> {
  const formData = new FormData();

  formData.append("arquivo", arquivo, arquivo.name);

  const response = await api.post<EntradaNFePreview>(
    "/entradas/nfe/preview",
    formData,
    {
      headers: {
        "Content-Type": undefined,
      },
    }
  );

  return response.data;
}

export async function finalizarEntradaNFe(
  arquivo: File,
  dados: EntradaNFeFinalizarRequest
): Promise<EntradaNFeFinalizada> {
  const formData = new FormData();

  formData.append("arquivo", arquivo, arquivo.name);

  formData.append(
    "request",
    new Blob([JSON.stringify(dados)], {
      type: "application/json",
    })
  );

  const response = await api.post<EntradaNFeFinalizada>(
    "/entradas/nfe/finalizar",
    formData,
    {
      headers: {
        "Content-Type": undefined,
      },
    }
  );

  return response.data;
}

export async function listarEntradas(): Promise<EntradaEstoque[]> {
  const response = await api.get<EntradaEstoque[]>("/entradas");
  return response.data;
}

export async function buscarEntrada(
  id: number
): Promise<EntradaEstoque> {
  const response = await api.get<EntradaEstoque>(`/entradas/${id}`);
  return response.data;
}

export async function atualizarEntrada(
  id: number,
  dados: EntradaEstoqueAtualizacaoRequest
): Promise<EntradaEstoque> {
  const response = await api.put<EntradaEstoque>(
    `/entradas/${id}`,
    dados
  );

  return response.data;
}