import { NavLink, useNavigate } from "react-router-dom";
import {
  Building2,
  Plus,
  Power,
  Search,
  Pencil,
} from "lucide-react";

import { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";

import type { Fornecedor } from "../../../types/fornecedor";

import {
  listarFornecedores,
  inativarFornecedor,
} from "../../../services/fornecedorService";

import { PageHeader } from "../../../components/ui/PageHeader";

export function FornecedoresPage() {
  const navigate = useNavigate();

  const [listaFornecedores, setListaFornecedores] = useState<Fornecedor[]>([]);
  const [loading, setLoading] = useState(true);
  const [pesquisa, setPesquisa] = useState("");

  async function carregarFornecedores() {
    try {
      setLoading(true);

      const fornecedores = await listarFornecedores();
      setListaFornecedores(fornecedores);
    } catch (error) {
      console.error("Erro ao carregar fornecedores:", error);
      toast.error("Erro ao carregar fornecedores.");
    } finally {
      setLoading(false);
    }
  }

  async function handleInativar(id: number, nome: string) {
    const confirmar = window.confirm(
      `Deseja realmente inativar o fornecedor "${nome}"?`
    );

    if (!confirmar) return;

    try {
      await inativarFornecedor(id);

      toast.success("Fornecedor inativado com sucesso!");

      await carregarFornecedores();
    } catch (error) {
      console.error("Erro ao inativar fornecedor:", error);
      toast.error("Erro ao inativar fornecedor.");
    }
  }

  function handleEditar(id: number) {
    navigate(`/editFornecedor/${id}`);
  }

  const fornecedoresFiltrados = useMemo(() => {
    const termo = pesquisa.toLowerCase().trim();

    if (!termo) return listaFornecedores;

    return listaFornecedores.filter((fornecedor) =>
      [
        fornecedor.documento,
        fornecedor.razaoSocial,
        fornecedor.nomeFantasia,
        fornecedor.categoriaNome,
      ].some((campo) => campo?.toLowerCase().includes(termo))
    );
  }, [listaFornecedores, pesquisa]);

  useEffect(() => {
    carregarFornecedores();
  }, []);

  return (
    <>
      <PageHeader
        title="Fornecedores"
        description="Gerencie os fornecedores cadastrados no seu negócio."
        action={
          <NavLink to="/createFornecedor" className="primary-button">
            <Plus size={17} />
            Novo Fornecedor
          </NavLink>
        }
      />

      <section className="panel listing-panel">
        <div className="list-toolbar">
          <label className="filter-search">
            <Search size={17} />

            <input
              type="text"
              placeholder="Pesquisar fornecedor..."
              value={pesquisa}
              onChange={(event) => setPesquisa(event.target.value)}
            />
          </label>

          <span className="muted-label">
            {fornecedoresFiltrados.length} registros
          </span>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Fornecedor</th>
                <th>CNPJ / CPF</th>
                <th>Nome fantasia</th>
                <th>Categoria</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="empty-cell">
                    Carregando fornecedores...
                  </td>
                </tr>
              ) : fornecedoresFiltrados.length === 0 ? (
                <tr>
                  <td colSpan={6} className="empty-cell">
                    Nenhum fornecedor encontrado.
                  </td>
                </tr>
              ) : (
                fornecedoresFiltrados.map((fornecedor) => (
                  <tr key={fornecedor.id}>
                    <td className="product-cell">
                      <span className="product-mini">
                        <Building2 size={17} />
                      </span>

                      <strong>{fornecedor.razaoSocial}</strong>
                    </td>

                    <td>{fornecedor.documento || "-"}</td>

                    <td>{fornecedor.nomeFantasia || "-"}</td>

                    <td>{fornecedor.categoriaNome || "-"}</td>

                    <td>
                      <span
                        className={`status-pill ${
                          fornecedor.ativo ? "done" : "inactive"
                        }`}
                      >
                        {fornecedor.ativo ? "Ativo" : "Inativo"}
                      </span>
                    </td>

                    <td>
                      <div className="table-actions">
                        <button
                          type="button"
                          className="row-action"
                          title="Editar fornecedor"
                          onClick={() => handleEditar(fornecedor.id)}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          className="row-action"
                          title="Inativar fornecedor"
                          disabled={!fornecedor.ativo}
                          onClick={() =>
                            handleInativar(
                              fornecedor.id,
                              fornecedor.razaoSocial
                            )
                          }
                        >
                          <Power size={16} />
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