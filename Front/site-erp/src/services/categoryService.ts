import { api } from './api';
import type { Category, CreateCategory } from '../types/category';

const resource = '/categorias';
export async function listarCategorias(): Promise<Category[]> {
  const response = await api.get<Category[]>(resource);
  return response.data;
}

export async function buscarCategoriaPorId(id: number): Promise<Category> {
  const response = await api.get<Category>(`${resource}/${id}`);
  return response.data;
}

export async function listarCategoriasAtivas(): Promise<Category[]> {
  const response = await api.get<Category[]>(resource);
  return response.data.filter(categoria => categoria.ativo);
}

export async function createCategory(categorio: CreateCategory): Promise<Category> {
  const response = await api.post<Category>(resource, categorio);
  return response.data;
}
