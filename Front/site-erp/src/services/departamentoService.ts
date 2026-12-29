
import { api } from "./api";
import type {
 Departamento,
 DepartamentoRequest,
} from "../types/departamento";

export async function listarDepartamentos(): Promise<Departamento[]> {
 const response = await api.get<Departamento[]>("/departamentos");
 return response.data;
}

export async function buscarDepartamento(
 id: number
): Promise<Departamento> {
 const response = await api.get<Departamento>(`/departamentos/${id}`);
 return response.data;
}

export async function criarDepartamento(
 dados: DepartamentoRequest
): Promise<Departamento> {
 const response = await api.post<Departamento>("/departamentos", dados);
 return response.data;
}

export async function atualizarDepartamento(
 id: number,
 dados: DepartamentoRequest
): Promise<Departamento> {
 const response = await api.put<Departamento>(
  `/departamentos/${id}`,
  dados
 );
 return response.data;
}

export async function inativarDepartamento(id: number): Promise<void> {
 await api.patch(`/departamentos/${id}/inativar`);
}
