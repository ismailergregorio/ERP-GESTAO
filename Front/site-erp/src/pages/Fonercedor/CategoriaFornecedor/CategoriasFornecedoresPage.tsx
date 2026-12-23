
import { NavLink } from "react-router-dom";
import { PageHeader } from "../../../components/ui/PageHeader";
import { Building2, Plus, Power, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";

import type { CategoriaFornecedor } from "../../../types/categoriaFornecedor";
import {
  listarCategoriasFornecedores,
  inativarCategoriaFornecedor,
} from "../../../services/categoriaFornecedorService";

export function CategoriasFornecedoresPage() {
  const [listaCategorias, setListaCategorias] = useState<CategoriaFornecedor[]>([]);
  const [loading, setLoading] = useState(true);
  const [pesquisa, setPesquisa] = useState("");

  async function carregarCategorias() {
    try {
      setLoading(true);

      const categorias = await listarCategoriasFornecedores();
      setListaCategorias(categorias);
    } catch (error) {
      console.error("Erro ao carregar categorias de fornecedores:", error);
      toast.error("Erro ao carregar categorias de fornecedores.");
    } finally {
      setLoading(false);
    }
  }

  async function handleInativar(id: number, nome: string) {
    const confirmar = window.confirm(
      `Deseja realmente inativar a categoria "${nome}"?`
    );

    if (!confirmar) return;

    try {
      await inativarCategoriaFornecedor(id);

      toast.success("Categoria inativada com sucesso!");
      await carregarCategorias();
    } catch (error) {
      console.error("Erro ao inativar categoria:", error);
      toast.error("Erro ao inativar categoria.");
    }
  }

  const categoriasFiltradas = useMemo(() => {
    const termo = pesquisa.toLowerCase().trim();

    if (!termo) return listaCategorias;

    return listaCategorias.filter(
      (categoria) =>
        categoria.nome.toLowerCase().includes(termo) ||
        categoria.descricao.toLowerCase().includes(termo)
    );
  }, [listaCategorias, pesquisa]);

  useEffect(() => {
    carregarCategorias();
  }, []);

  return (
    <>
      <PageHeader
        title="Categorias de Fornecedores"
        description="Gerencie as categorias utilizadas para classificar seus fornecedores."
        action={
          <NavLink
            to="/createCategoriaFornecedor"
            className="primary-button"
          >
            <Plus size={17} />
            Nova Categoria
          </NavLink>
        }
      />

      <section className="panel listing-panel">
        <div className="list-toolbar">
          <label className="filter-search">
            <Search size={17} />

            <input
              type="text"
              placeholder="Pesquisar categoria..."
              value={pesquisa}
              onChange={(event) => setPesquisa(event.target.value)}
            />
          </label>

          <span className="muted-label">
            {categoriasFiltradas.length} registros
          </span>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Nome</th>
                <th>Descrição</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={4} className="empty-cell">
                    Carregando categorias...
                  </td>
                </tr>
              ) : categoriasFiltradas.length === 0 ? (
                <tr>
                  <td colSpan={4} className="empty-cell">
                    Nenhuma categoria encontrada.
                  </td>
                </tr>
              ) : (
                categoriasFiltradas.map((categoria) => (
                  <tr key={categoria.id}>
                    <td className="product-cell">
                      <span className="product-mini">
                        <Building2 size={17} />
                      </span>

                      <strong>{categoria.nome}</strong>
                    </td>

                    <td>{categoria.descricao}</td>

                    <td>
                      <span
                        className={`status-pill ${
                          categoria.ativo ? "done" : "inactive"
                        }`}
                      >
                        {categoria.ativo ? "Ativo" : "Inativo"}
                      </span>
                    </td>

                    <td>
                      <button
                        type="button"
                        className="row-action"
                        title="Inativar categoria"
                        disabled={!categoria.ativo}
                        onClick={() =>
                          handleInativar(categoria.id, categoria.nome)
                        }
                      >
                        <Power size={16} />
                      </button>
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
