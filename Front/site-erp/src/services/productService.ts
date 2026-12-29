
import { api } from "./api";
import type { Product, CreateProduct } from "../types/product";

const resource = "/produtos";

export async function listarProdutos(): Promise<Product[]> {
  const response = await api.get<Product[]>(resource);
  return response.data;
}

export async function buscarProduto(id: number): Promise<Product> {
  const response = await api.get<Product>(`${resource}/${id}`);
  return response.data;
}

export async function createProduct(
  produto: CreateProduct
): Promise<Product> {
  const response = await api.post<Product>(resource, produto);
  return response.data;
}

export async function atualizarProduto(
  id: number,
  produto: CreateProduct
): Promise<Product> {
  const response = await api.put<Product>(`${resource}/${id}`, produto);
  return response.data;
}
