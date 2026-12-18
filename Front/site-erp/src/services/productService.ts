
import { api } from "./api";
import type { Product, CreateProduct } from "../types/product";

const resource = "/produtos";

export async function listarProdutos(): Promise<Product[]> {
  const response = await api.get<Product[]>(resource);
  return response.data;
}

export async function createProduct(produto: CreateProduct): Promise<Product> {
  const response = await api.post<Product>(resource, produto);
  return response.data;
}
