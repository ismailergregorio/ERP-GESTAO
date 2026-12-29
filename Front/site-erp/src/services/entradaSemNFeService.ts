
import { api } from "./api";

import type {
 EntradaSemNFeRequest,
 EntradaSemNFeResponse,
} from "../types/entradaSemNFe";

export async function finalizarEntradaSemNFe(
 request: EntradaSemNFeRequest
): Promise<EntradaSemNFeResponse> {
 const response = await api.post<EntradaSemNFeResponse>(
  "/entradas/sem-nf",
  request
 );

 return response.data;
}
