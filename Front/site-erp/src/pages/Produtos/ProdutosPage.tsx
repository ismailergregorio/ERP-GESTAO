import { Plus, Search, Package, Power, CalendarDays } from "lucide-react";
import { PageHeader } from "../../components/ui/PageHeader";
import { NavLink } from "react-router-dom";
import "./style.css";
import { useEffect, useState } from "react";
import type { Product } from "../../types/product";
import { listarProdutos } from "../../services/productService";
import { toast } from "react-toastify";

export function ProdutosPage() {
  const [listaProducty, setlistaProducty] = useState<Product[]>([]);
  const [Loading, setLoading] = useState(false);

  async function listaProdutos() {
    try {
      setLoading(true);
      const produtos = await listarProdutos();
      setlistaProducty(produtos);
    } catch (error) {
      console.error("Erro ao carregar produtos:", error);
      toast.error("Erro ao carregar produtos.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    listaProdutos();
  }, []);

  return (
    <>
      <PageHeader
        title="Produtos"
        description="Gerencie o catálogo de produtos do seu negócio."
        action={
          <NavLink to="/createProduto" className="primary-button">
            <Plus size={17} />
            Novo produto
          </NavLink>
        }
      />

      <section className="panel listing-panel">
        <div className="list-toolbar">
          <label className="filter-search">
            <Search size={17} />
            <input placeholder="Pesquisar produto..." />
          </label>

          <span className="muted-label">{listaProducty.length} registros</span>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Produto</th>
                <th>Estoque atual</th>
                <th>Estoque mínimo</th>
                <th>Estoque máximo</th>
                <th>Possui validade</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>

            <tbody>
              {Loading ? (
                <tr>
                  <td colSpan={7} className="empty-cell">
                    Carregando produtos...
                  </td>
                </tr>
              ) : listaProducty.length === 0 ? (
                <tr>
                  <td colSpan={7} className="empty-cell">
                    Nenhum produto encontrado.
                  </td>
                </tr>
              ) : (
                listaProducty.map((p) => (
                  <tr key={p.id}>
                    <td className="product-cell">
                      <span className="product-mini">
                        <Package size={17} />
                      </span>
                      <strong>{p.nome}</strong>
                    </td>

                    <td>{p.estoqueAtual}</td>
                    <td>{p.quantMin}</td>
                    <td>{p.quantMax}</td>

                    <td>
                      <span
                        className={`status-pill ${
                          p.possuiValidade ? "done" : "inactive"
                        }`}
                      >
                        <CalendarDays size={13} />
                        {p.possuiValidade ? "Sim" : "Não"}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`status-pill ${
                          p.ativo ? "done" : "inactive"
                        }`}
                      >
                        {p.ativo ? "Ativo" : "Inativo"}
                      </span>
                    </td>

                    <td>
                      <button
                        className="row-action"
                        title="Inativar produto"
                        disabled={!p.ativo}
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
