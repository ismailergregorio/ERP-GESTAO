import {
  Plus,
  Search,
  Eye,
  Pencil,
} from "lucide-react";

import { PageHeader } from "../../components/ui/PageHeader";
import { NavLink, useNavigate } from "react-router-dom";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";

import { listarEntradas } from "../../services/entradaEstoqueService";
import type { EntradaEstoque } from "../../types/entradaEstoque";

import "./style.css";

export function EntradasPage() {
  const navigate = useNavigate();

  const [listaEntradas, setListaEntradas] = useState<EntradaEstoque[]>([]);
  const [loading, setLoading] = useState(false);
  const [pesquisa, setPesquisa] = useState("");

  const carregarEntradas = useCallback(async () => {
    try {
      setLoading(true);
      const entradas = await listarEntradas();
      setListaEntradas(entradas);
    } catch (error) {
      console.error("Erro ao carregar entradas:", error);
      toast.error("Erro ao carregar entradas.");
    } finally {
      setLoading(false);
    }
  }, []);

  function formatarMoeda(valor: number) {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(valor ?? 0);
  }

  function formatarData(data?: string | null) {
    if (!data) return "-";

    const dataFormatada = new Date(data);

    if (Number.isNaN(dataFormatada.getTime())) return "-";

    return dataFormatada.toLocaleDateString("pt-BR");
  }

  function formatarTipo(tipo: string) {
    const tipos: Record<string, string> = {
      COM_NF: "Com NF",
      SEM_NF: "Sem NF",
    };

    return tipos[tipo] ?? tipo;
  }

  const entradasFiltradas = useMemo(() => {
    const termo = pesquisa.toLowerCase().trim();

    if (!termo) return listaEntradas;

    return listaEntradas.filter((entrada) =>
      [
        String(entrada.id),
        entrada.tipoEntrada,
        formatarTipo(entrada.tipoEntrada),
        formatarMoeda(entrada.valorTotal),
        formatarData(entrada.dataCriacao),
        entrada.numeroNf ?? "",
        entrada.fornecedorNome ?? "",
      ].some((campo) => campo.toLowerCase().includes(termo))
    );
  }, [listaEntradas, pesquisa]);

  useEffect(() => {
    carregarEntradas();
  }, [carregarEntradas]);

  return (
    <>
      <PageHeader
        title="Entradas"
        description="Gerencie as entradas de produtos do seu estoque."
        action={
          <NavLink to="/createEntrada" className="primary-button">
            <Plus size={17} />
            Nova entrada
          </NavLink>
        }
      />

      <section className="panel listing-panel">
        <div className="list-toolbar">
          <label className="filter-search">
            <Search size={17} />
            <input
              value={pesquisa}
              onChange={(e) => setPesquisa(e.target.value)}
              placeholder="Pesquisar entrada..."
            />
          </label>

          <span className="muted-label">
            {entradasFiltradas.length} registros
          </span>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID Entrada</th>
                <th>Fornecedor</th>
                <th>Valor da entrada</th>
                <th>Data da entrada</th>
                <th>Tipo de entrada</th>
                <th>Nota fiscal</th>
                <th>Itens</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={9} className="empty-cell">
                    Carregando entradas...
                  </td>
                </tr>
              ) : entradasFiltradas.length === 0 ? (
                <tr>
                  <td colSpan={9} className="empty-cell">
                    Nenhuma entrada encontrada.
                  </td>
                </tr>
              ) : (
                entradasFiltradas.map((entrada) => (
                  <tr key={entrada.id}>
                    <td>
                      <strong>#{entrada.id}</strong>
                    </td>

                    <td>{entrada.fornecedorNome || "-"}</td>

                    <td>
                      <strong>{formatarMoeda(entrada.valorTotal)}</strong>
                    </td>

                    <td>{formatarData(entrada.dataEmissao || entrada.dataCriacao)}</td>

                    <td>
                      <span className="status-pill done">
                        {formatarTipo(entrada.tipoEntrada)}
                      </span>
                    </td>

                    <td>{entrada.numeroNf || "-"}</td>

                    <td>{entrada.quantidadeItens}</td>

                    <td>
                      <span className={`status-pill ${entrada.ativo ? "done" : ""}`}>
                        {entrada.ativo ? "Ativa" : "Cancelada"}
                      </span>
                    </td>

                    <td>
                      <div className="entry-actions">
                        <button
                          type="button"
                          className="row-action"
                          title="Visualizar entrada"
                          onClick={() =>
                            navigate(`/visualizarEntrada/${entrada.id}`)
                          }
                        >
                          <Eye size={16} />
                        </button>

                        <button
                          type="button"
                          className="row-action"
                          title="Editar entrada"
                          disabled={!entrada.ativo}
                          onClick={() =>
                            navigate(`/editEntrada/${entrada.id}`)
                          }
                        >
                          <Pencil size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}