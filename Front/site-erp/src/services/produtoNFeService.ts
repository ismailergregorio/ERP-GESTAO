
import { api } from "./api";
import type {
  ProdutoNFe,
  ProdutoNFePreview,
  VincularProdutoNFeRequest,
} from "../types/produtoNFe";

export async function importarXmlProdutosNFePreview(
  arquivo: File
): Promise<ProdutoNFePreview> {
  const formData = new FormData();

  formData.append("arquivo", arquivo, arquivo.name);

  const response = await api.post<ProdutoNFePreview>(
    "/produtos-nfe/xml/preview",
    formData,
    {
      headers: {
        "Content-Type": undefined,
      },
    }
  );

  return response.data;
}

export async function importarXmlProdutosNFe(
  arquivo: File
): Promise<ProdutoNFe[]> {
  const formData = new FormData();

  formData.append("arquivo", arquivo, arquivo.name);

  const response = await api.post<ProdutoNFe[]>(
    "/produtos-nfe/xml/importar",
    formData,
    {
      headers: {
        "Content-Type": undefined,
      },
    }
  );

  return response.data;
}

export async function listarProdutosNFe(): Promise<ProdutoNFe[]> {
  const response = await api.get<ProdutoNFe[]>("/produtos-nfe");
  return response.data;
}

export async function listarProdutosNFeFornecedor(
  fornecedorId: number
): Promise<ProdutoNFe[]> {
  const response = await api.get<ProdutoNFe[]>(
    `/produtos-nfe/fornecedor/${fornecedorId}`
  );
  return response.data;
}

export async function buscarProdutoNFe(id: number): Promise<ProdutoNFe> {
  const response = await api.get<ProdutoNFe>(`/produtos-nfe/${id}`);
  return response.data;
}

export async function vincularProdutoNFe(
  id: number,
  dados: VincularProdutoNFeRequest
): Promise<ProdutoNFe> {
  const response = await api.put<ProdutoNFe>(
    `/produtos-nfe/${id}/vincular`,
    dados
  );

  return response.data;
}

export async function desativarProdutoNFe(id: number): Promise<void> {
  await api.delete(`/produtos-nfe/${id}`);
}
