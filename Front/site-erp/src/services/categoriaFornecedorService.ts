
import { api } from "./api";
import type {
  CategoriaFornecedor,
  CreateCategoriaFornecedor,
} from "../types/categoriaFornecedor";

const resource = "/categorias-fornecedores";

export async function listarCategoriasFornecedores(): Promise<CategoriaFornecedor[]> {
  const response = await api.get<CategoriaFornecedor[]>(resource);
  return response.data;
}

export async function buscarCategoriaFornecedor(
  id: number
): Promise<CategoriaFornecedor> {
  const response = await api.get<CategoriaFornecedor>(`${resource}/${id}`);
  return response.data;
}

export async function criarCategoriaFornecedor(
  categoria: CreateCategoriaFornecedor
): Promise<CategoriaFornecedor> {
  const response = await api.post<CategoriaFornecedor>(resource, categoria);
  return response.data;
}

export async function atualizarCategoriaFornecedor(
  id: number,
  categoria: CreateCategoriaFornecedor
): Promise<CategoriaFornecedor> {
  const response = await api.put<CategoriaFornecedor>(
    `${resource}/${id}`,
    categoria
  );
  return response.data;
}

export async function inativarCategoriaFornecedor(id: number): Promise<void> {
  await api.delete(`${resource}/${id}`);
}
