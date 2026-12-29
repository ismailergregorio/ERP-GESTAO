import { useEffect, useMemo, useState } from "react";
import { NavLink } from "react-router-dom";
import { toast } from "react-toastify";

import { Plus, Search, Pencil, Building2, Loader2, Power } from "lucide-react";

import { PageHeader } from "../../components/ui/PageHeader";

import {
  listarDepartamentos,
  inativarDepartamento,
} from "../../services/departamentoService";

import type { Departamento } from "../../types/departamento";

export default function DepartamentosPage() {
  const [departamentos, setDepartamentos] = useState<Departamento[]>([]);
  const [busca, setBusca] = useState("");
  const [loading, setLoading] = useState(true);
  const [processando, setProcessando] = useState<number | null>(null);

  useEffect(() => {
    carregarDepartamentos();
  }, []);

  async function carregarDepartamentos() {
    try {
      setLoading(true);
      const dados = await listarDepartamentos();
      setDepartamentos(dados);
    } catch (error) {
      console.error("Erro ao carregar departamentos:", error);
      toast.error("Erro ao carregar departamentos.");
    } finally {
      setLoading(false);
    }
  }

  const departamentosFiltrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();

    if (!termo) return departamentos;

    return departamentos.filter(
      (departamento) =>
        departamento.nome.toLowerCase().includes(termo) ||
        departamento.descricao?.toLowerCase().includes(termo) ||
        String(departamento.id).includes(termo),
    );
  }, [departamentos, busca]);

  async function handleInativar(departamento: Departamento) {
    const confirmar = window.confirm(
      `Deseja realmente inativar o departamento "${departamento.nome}"?`,
    );

    if (!confirmar) return;

    try {
      setProcessando(departamento.id);

      await inativarDepartamento(departamento.id);

      toast.success("Departamento inativado com sucesso!");

      await carregarDepartamentos();
    } catch (error) {
      console.error("Erro ao inativar departamento:", error);
      toast.error("Não foi possível inativar o departamento.");
    } finally {
      setProcessando(null);
    }
  }

  return (
    <>
      <PageHeader
        title="Departamentos"
        description="Gerencie os departamentos da empresa."
        action={
          <NavLink to="/departamento/createDepartamento" className="primary-button">
            <Plus size={17} />
            Novo departamento
          </NavLink>
        }
      />

      <div className="panel listing-panel">
        <div className="list-toolbar">
          <div>
            <h2>Departamentos cadastrados</h2>
            <span className="muted-label">
              {departamentos.length} departamento(s) cadastrado(s)
            </span>
          </div>

          <div className="filter-search">
            <Search size={17} />
            <input
              type="text"
              placeholder="Buscar departamento..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Departamento</th>
                <th>Descrição</th>
                <th>Status</th>
                <th>Data de criação</th>
                <th>Ações</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="empty-cell">
                    <Loader2 className="animate-spin" size={22} />
                    Carregando departamentos...
                  </td>
                </tr>
              ) : departamentosFiltrados.length === 0 ? (
                <tr>
                  <td colSpan={6} className="empty-cell">
                    Nenhum departamento encontrado.
                  </td>
                </tr>
              ) : (
                departamentosFiltrados.map((departamento) => (
                  <tr key={departamento.id}>
                    <td>#{departamento.id}</td>

                    <td>
                      <div className="product-cell">
                        <div className="product-mini">
                          <Building2 size={18} />
                        </div>
                        <strong>{departamento.nome}</strong>
                      </div>
                    </td>

                    <td>{departamento.descricao || "—"}</td>

                    <td>
                      <span
                        className={`status-pill ${
                          departamento.ativo ? "active" : "inactive"
                        }`}
                      >
                        {departamento.ativo ? "Ativo" : "Inativo"}
                      </span>
                    </td>

                    <td>
                      {departamento.dataCriacao
                        ? new Date(departamento.dataCriacao).toLocaleDateString(
                            "pt-BR",
                          )
                        : "—"}
                    </td>

                    <td>
                      <div className="table-actions">
                        <NavLink
                          to={`/departamento/editDepartamento/${departamento.id}`}
                          className="row-action"
                          title="Editar departamento"
                        >
                          <Pencil size={17} />
                        </NavLink>

                        {departamento.ativo && (
                          <button
                            type="button"
                            className="row-action danger"
                            title="Inativar departamento"
                            disabled={processando === departamento.id}
                            onClick={() => handleInativar(departamento)}
                          >
                            {processando === departamento.id ? (
                              <Loader2 size={17} className="animate-spin" />
                            ) : (
                              <Power size={17} />
                            )}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
