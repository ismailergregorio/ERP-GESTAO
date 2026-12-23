
import { api } from "./api";

import type {
  Fornecedor,
  FornecedorPreview,
  CreateFornecedorRequest,
  FornecedorForm,
} from "../types/fornecedor";

export async function importarXmlFornecedor(
  arquivo: File
): Promise<FornecedorPreview> {
  const formData = new FormData();

  formData.append("arquivo", arquivo, arquivo.name);

  const response = await api.post<FornecedorPreview>(
    "/fornecedores/xml/preview",
    formData,
    {
      headers: {
        "Content-Type": undefined,
      },
    }
  );

  return response.data;
}


export async function criarFornecedor(
  dadosFornecedor: CreateFornecedorRequest
): Promise<Fornecedor> {
  const response = await api.post<Fornecedor>(
    "/fornecedores",
    dadosFornecedor
  );

  return response.data;
}

export async function listarFornecedores(): Promise<Fornecedor[]> {
  const response = await api.get<Fornecedor[]>("/fornecedores");
  return response.data;
}

export async function buscarFornecedor(id: number): Promise<Fornecedor> {
  const response = await api.get<Fornecedor>(`/fornecedores/${id}`);
  return response.data;
}

export async function atualizarFornecedor(
  id: number,
  dadosFornecedor: FornecedorForm
): Promise<Fornecedor> {
  const response = await api.put<Fornecedor>(
    `/fornecedores/${id}`,
    dadosFornecedor
  );

  return response.data;
}

export async function inativarFornecedor(id: number): Promise<void> {
  await api.delete(`/fornecedores/${id}`);
}
