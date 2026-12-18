import { NavLink } from "react-router-dom";
import { PageHeader } from "../../components/ui/PageHeader";
import { Package, Plus, Power, Search } from "lucide-react";
import { useEffect, useState } from "react";
import type { Category } from "../../types/category";
import { listarCategorias } from "../../services/categoryService";

export function CategoriasPage() {
  const [listaCategoria, setListaCategoria] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  async function carregarCategorias() {
    try {
      setLoading(true);
      const categorias = await listarCategorias();
      setListaCategoria(categorias);
    } catch (error) {
      console.error("Erro ao carregar categorias:", error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    carregarCategorias();
  }, []);

  return (
    <>
      <PageHeader
        title="Categoria Produto"
        description="Gerencie as categorias de produtos"
        action={
          <NavLink to="/createCategoria" className="primary-button">
            <Plus size={17} />
            Nova Categoria
          </NavLink>
        }
      />

      <section className="panel listing-panel">
        <div className="list-toolbar">
          <label className="filter-search">
            <Search size={17} />
            <input placeholder="Pesquisar categoria..." />
          </label>

          <span className="muted-label">
            {listaCategoria.length} registros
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
              ) : listaCategoria.length === 0 ? (
                <tr>
                  <td colSpan={4} className="empty-cell">
                    Nenhuma categoria encontrada.
                  </td>
                </tr>
              ) : (
                listaCategoria.map((categoria) => (
                  <tr key={categoria.id}>
                    <td className="product-cell">
                      <span className="product-mini">
                        <Package size={17} />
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
                        className="row-action"
                        title="Inativar categoria"
                        disabled={!categoria.ativo}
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