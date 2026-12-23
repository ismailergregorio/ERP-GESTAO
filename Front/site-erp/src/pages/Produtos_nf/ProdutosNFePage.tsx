
import { useEffect, useMemo, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  FileSpreadsheet,
  Plus,
  Search,
  Pencil,
  Power,
  RefreshCw,
  Link2,
  Package,
} from "lucide-react";

import { PageHeader } from "../../components/ui/PageHeader";
import { listarProdutosNFe, desativarProdutoNFe } from "../../services/produtoNFeService";
import type { ProdutoNFe } from "../../types/produtoNFe";
import "./style.css"

export default function ProdutosNFePage() {
  const navigate = useNavigate();

  const [produtos, setProdutos] = useState<ProdutoNFe[]>([]);
  const [busca, setBusca] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [processandoId, setProcessandoId] = useState<number | null>(null);

  async function carregarProdutos() {
    try {
      setCarregando(true);

      const dados = await listarProdutosNFe();
      setProdutos(dados);
    } catch (error) {
      console.error("Erro ao carregar produtos das NF-e:", error);
      toast.error("Não foi possível carregar os produtos das NF-e.");
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarProdutos();
  }, []);

  const produtosFiltrados = useMemo(() => {
    const termo = busca.toLowerCase().trim();

    if (!termo) return produtos;

    return produtos.filter((produto) =>
      [
        produto.codigoFornecedor,
        produto.descricao,
        produto.ean,
        produto.ncm,
        produto.cest,
        produto.razaoSocialFornecedor,
      ]
        .filter(Boolean)
        .some((campo) => String(campo).toLowerCase().includes(termo))
    );
  }, [produtos, busca]);

  async function handleDesativar(produto: ProdutoNFe) {
    const confirmar = window.confirm(
      `Deseja realmente desativar o produto "${produto.descricao}"?`
    );

    if (!confirmar) return;

    try {
      setProcessandoId(produto.id);

      await desativarProdutoNFe(produto.id);

      toast.success("Produto desativado com sucesso.");

      await carregarProdutos();
    } catch (error) {
      console.error("Erro ao desativar produto:", error);
      toast.error("Não foi possível desativar o produto.");
    } finally {
      setProcessandoId(null);
    }
  }

  const totalVinculados = produtos.filter(
    (produto) => produto.produtoId != null
  ).length;

  const totalPendentes = produtos.filter(
    (produto) => produto.produtoId == null
  ).length;

  return (
    <div className="page-container">
      <PageHeader
        title="Produtos das NF-e"
        description="Consulte e gerencie os produtos importados das notas fiscais."
      />

      <div className="listing-panel">
        <div className="list-toolbar">
          <div className="filter-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Pesquisar por descrição, código, EAN ou fornecedor..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
          </div>

          <div className="toolbar-actions">
            <button
              type="button"
              className="row-action"
              onClick={carregarProdutos}
              title="Atualizar listagem"
              disabled={carregando}
            >
              <RefreshCw size={17} />
            </button>

            <NavLink
              to="/importarProdutosNFe"
              className="cp-button"
            >
              <Plus size={18} />
              Importar XML
            </NavLink>
          </div>
        </div>

        <div className="nfe-summary">
          <div className="nfe-summary-card">
            <div className="nfe-summary-icon">
              <Package size={21} />
            </div>
            <div>
              <span>Total de produtos</span>
              <strong>{produtos.length}</strong>
            </div>
          </div>

          <div className="nfe-summary-card">
            <div className="nfe-summary-icon linked">
              <Link2 size={21} />
            </div>
            <div>
              <span>Produtos vinculados</span>
              <strong>{totalVinculados}</strong>
            </div>
          </div>

          <div className="nfe-summary-card">
            <div className="nfe-summary-icon pending">
              <FileSpreadsheet size={21} />
            </div>
            <div>
              <span>Pendentes de vínculo</span>
              <strong>{totalPendentes}</strong>
            </div>
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Código</th>
                <th>Descrição do produto</th>
                <th>Fornecedor</th>
                <th>EAN</th>
                <th>NCM</th>
                <th>Unidade</th>
                <th>Vínculo ERP</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>

            <tbody>
              {carregando ? (
                <tr>
                  <td colSpan={9} className="empty-cell">
                    Carregando produtos...
                  </td>
                </tr>
              ) : produtosFiltrados.length === 0 ? (
                <tr>
                  <td colSpan={9} className="empty-cell">
                    {busca
                      ? "Nenhum produto encontrado para essa pesquisa."
                      : "Nenhum produto de NF-e cadastrado."}
                  </td>
                </tr>
              ) : (
                produtosFiltrados.map((produto) => (
                  <tr key={produto.id}>
                    <td>
                      <strong>{produto.codigoFornecedor || "-"}</strong>
                    </td>

                    <td>
                      <div className="product-cell">
                        <div className="product-mini">
                          <Package size={17} />
                        </div>
                        <div>
                          <strong>{produto.descricao}</strong>
                          <span>ID: {produto.id}</span>
                        </div>
                      </div>
                    </td>

                    <td>{produto.razaoSocialFornecedor || "-"}</td>

                    <td>{produto.ean || "-"}</td>

                    <td>{produto.ncm || "-"}</td>

                    <td>{produto.unidade || "-"}</td>

                    <td>
                      {produto.produtoId != null ? (
                        <span className="nfe-link-status linked">
                          <Link2 size={14} />
                          Vinculado
                        </span>
                      ) : (
                        <span className="nfe-link-status pending">
                          Pendente
                        </span>
                      )}
                    </td>

                    <td>
                      <span
                        className={`status-pill ${
                          produto.ativo ? "active" : "inactive"
                        }`}
                      >
                        {produto.ativo ? "Ativo" : "Inativo"}
                      </span>
                    </td>

                    <td>
                      <div className="nfe-actions">
                        <button
                          type="button"
                          className="row-action"
                          title="Vincular ao produto do ERP"
                          onClick={() =>
                            navigate(`/vincularProdutoNFe/${produto.id}`)
                          }
                          disabled={!produto.ativo}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          className="row-action danger"
                          title="Desativar produto"
                          onClick={() => handleDesativar(produto)}
                          disabled={
                            !produto.ativo ||
                            processandoId === produto.id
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

        {!carregando && (
          <div className="listing-footer">
            <span>
              Exibindo {produtosFiltrados.length} de {produtos.length} produtos
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
