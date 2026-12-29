import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";

import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileText,
  Package,
  Search,
  X,
  Loader2,
  Save,
  AlertCircle,
  Building2,
} from "lucide-react";

import { PageHeader } from "../../components/ui/PageHeader";

import {
  buscarEntrada,
  atualizarEntrada,
} from "../../services/entradaEstoqueService";

import { listarProdutos } from "../../services/productService";

import type { EntradaEstoque } from "../../types/entradaEstoque";
import type { Product } from "../../types/product";

import "./CreateEntradaNFe.css";

interface ProdutoEdicao {
  id: number;
  codigoFornecedor: string;
  descricaoNota: string;
  produtoId: number | null;
  quantidadeNota: number;
  quantidadeRecebida: number;
  dataValidade: string;
  unidade: string;
  valorUnitario: number;
  valorTotal: number;
  ncm: string;
  cfop: string;
}

export default function EditEntrada() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [entrada, setEntrada] = useState<EntradaEstoque | null>(null);
  const [produtos, setProdutos] = useState<ProdutoEdicao[]>([]);
  const [produtosERP, setProdutosERP] = useState<Product[]>([]);

  const [buscaProduto, setBuscaProduto] = useState("");
  const [itemSelecionado, setItemSelecionado] = useState<number | null>(null);

  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);

  const carregarDados = useCallback(async () => {
    if (!id || !Number.isInteger(Number(id)) || Number(id) <= 0) {
      toast.error("Identificação da entrada inválida.");
      navigate("/estoque/entradas");
      return;
    }

    try {
      setCarregando(true);

      const [dadosEntrada, dadosProdutos] = await Promise.all([
        buscarEntrada(Number(id)),
        listarProdutos(),
      ]);

      setEntrada(dadosEntrada);

      setProdutosERP(
        dadosProdutos.filter((produto) => produto.ativo)
      );

      setProdutos(
        (dadosEntrada.itens ?? []).map((item) => ({
          id: item.id,
          codigoFornecedor: item.codigoFornecedor,
          descricaoNota: item.descricaoNota,
          produtoId: item.produtoId ?? null,
          quantidadeNota: item.quantidadeNota,
          quantidadeRecebida: item.quantidadeRecebida,
          dataValidade: item.dataValidade ?? "",
          unidade: item.unidade,
          valorUnitario: item.valorUnitario,
          valorTotal: item.valorTotal,
          ncm: item.ncm,
          cfop: item.cfop,
        }))
      );
    } catch (error) {
      console.error("Erro ao carregar entrada:", error);
      toast.error("Não foi possível carregar os dados da entrada.");
    } finally {
      setCarregando(false);
    }
  }, [id, navigate]);

  useEffect(() => {
    carregarDados();
  }, [carregarDados]);

  const produtosVinculados = useMemo(() => {
    return produtos.filter((item) =>
      produtosERP.some(
        (produto) =>
          produto.id === item.produtoId && produto.ativo
      )
    ).length;
  }, [produtos, produtosERP]);

  const produtosPendentes = produtos.length - produtosVinculados;

  const totalRecebido = useMemo(
    () =>
      produtos.reduce(
        (total, item) => total + item.quantidadeRecebida,
        0
      ),
    [produtos]
  );

  const produtosFiltrados = useMemo(() => {
    const termo = buscaProduto.trim().toLowerCase();

    if (!termo) return produtosERP;

    return produtosERP.filter(
      (produto) =>
        produto.nome.toLowerCase().includes(termo) ||
        String(produto.id).includes(termo)
    );
  }, [buscaProduto, produtosERP]);

  function formatarMoeda(valor: number) {
    return (valor ?? 0).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }

  function formatarData(valor?: string | null) {
    if (!valor) return "-";

    const data = new Date(valor);

    return Number.isNaN(data.getTime())
      ? "-"
      : data.toLocaleDateString("pt-BR");
  }

  function atualizarProduto(
    itemId: number,
    alteracoes: Partial<ProdutoEdicao>
  ) {
    setProdutos((anteriores) =>
      anteriores.map((item) =>
        item.id === itemId
          ? { ...item, ...alteracoes }
          : item
      )
    );
  }

  function vincularProduto(itemId: number, produtoId: number) {
    const produto = produtosERP.find(
      (item) => item.id === produtoId && item.ativo
    );

    if (!produto) {
      toast.warning("Selecione um produto ativo.");
      return;
    }

    atualizarProduto(itemId, {
      produtoId: produto.id,
    });

    setItemSelecionado(null);
    setBuscaProduto("");

    toast.success("Produto vinculado com sucesso.");
  }

  function validarFormulario(): boolean {
    if (!entrada) {
      toast.error("Entrada não encontrada.");
      return false;
    }

    if (produtos.length === 0) {
      toast.warning("Esta entrada não possui produtos.");
      return false;
    }

    const produtoSemVinculo = produtos.some((item) => {
      const produto = produtosERP.find(
        (erp) => erp.id === item.produtoId && erp.ativo
      );

      return !produto;
    });

    if (produtoSemVinculo) {
      toast.warning("Vincule todos os produtos a produtos ativos do ERP.");
      return false;
    }

    const quantidadeInvalida = produtos.some(
      (item) =>
        !Number.isFinite(item.quantidadeRecebida) ||
        item.quantidadeRecebida < 0
    );

    if (quantidadeInvalida) {
      toast.warning("Informe quantidades recebidas válidas.");
      return false;
    }

    const validadeAusente = produtos.some((item) => {
      const produto = produtosERP.find((p) => p.id === item.produtoId);
      return produto?.possuiValidade && !item.dataValidade;
    });

    if (validadeAusente) {
      toast.warning("Informe a data de validade de todos os produtos que possuem validade.");
      return false;
    }

    if (!entrada.chaveAcesso) {
      toast.error("A entrada não possui chave de acesso.");
      return false;
    }

    return true;
  }

  async function salvarAlteracoes() {
    if (!entrada || salvando) return;

    if (!validarFormulario()) return;

    const dados = {
      chaveAcesso: entrada.chaveAcesso!,
      produtos: produtos.map((item) => ({
        codigoFornecedor: item.codigoFornecedor,
        produtoId: item.produtoId!,
        quantidadeRecebida: item.quantidadeRecebida,
        ...(produtosERP.find((p) => p.id === item.produtoId)?.possuiValidade
          ? { dataValidade: item.dataValidade }
          : {}),
      })),
    };

    try {
      setSalvando(true);

      await atualizarEntrada(entrada.id, dados);

      toast.success("Entrada atualizada com sucesso!");

      navigate(`/visualizarEntrada/${entrada.id}`);
    } catch (error) {
      console.error("Erro ao atualizar entrada:", error);

      const erro = error as {
        response?: {
          data?: {
            message?: string;
            mensagem?: string;
          };
        };
      };

      toast.error(
        erro.response?.data?.message ||
          erro.response?.data?.mensagem ||
          "Não foi possível atualizar a entrada."
      );
    } finally {
      setSalvando(false);
    }
  }

  if (carregando) {
    return (
      <div className="entrada-container">
        <div className="entrada-loading">
          <Loader2 className="spin" size={25} />
          Carregando dados da entrada...
        </div>
      </div>
    );
  }

  if (!entrada) {
    return (
      <div className="entrada-container">
        <div className="entrada-card">
          <h2>Entrada não encontrada</h2>
          <p>Não foi possível localizar os dados desta entrada.</p>

          <button
            className="entrada-btn entrada-btn-primary"
            onClick={() => navigate("/estoque/entradas")}
          >
            <ArrowLeft size={18} />
            Voltar para entradas
          </button>
        </div>
      </div>
    );
  }

  if (!entrada.ativo) {
    return (
      <div className="entrada-container">
        <div className="entrada-card">
          <h2>Entrada cancelada</h2>
          <p>Não é possível editar uma entrada que foi cancelada.</p>

          <button
            className="entrada-btn entrada-btn-primary"
            onClick={() => navigate("/estoque/entradas")}
          >
            <ArrowLeft size={18} />
            Voltar para entradas
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <PageHeader
        title={`Editar entrada #${entrada.id}`}
        description="Atualize os vínculos dos produtos e as quantidades recebidas."
      />

      <div className="entrada-container">
        <div className="entrada-header">
          <div>
            <h1>Editar entrada de estoque</h1>
            <p>
              Confira os dados da entrada e faça as alterações necessárias.
            </p>
          </div>

          <span className="entrada-tag">
            <FileText size={15} />
            {entrada.tipoEntrada === "COM_NF" ? "Entrada com NF-e" : "Entrada sem NF"}
          </span>
        </div>

        {/* DADOS DA ENTRADA */}
        <section className="entrada-card">
          <div className="entrada-section-title">
            <div className="entrada-section-icon">
              <FileText size={20} />
            </div>

            <div>
              <h2>Dados da entrada</h2>
              <p>Informações registradas na entrada de estoque.</p>
            </div>
          </div>

          <div className="entrada-data-section">
            <h3>
              <Building2 size={18} />
              Dados do fornecedor
            </h3>

            <div className="entrada-data-grid">
              <div className="entrada-data-item">
                <span>Razão social</span>
                <strong>{entrada.fornecedorNome || "-"}</strong>
              </div>

              <div className="entrada-data-item">
                <span>CNPJ / CPF</span>
                <strong>{entrada.fornecedorDocumento || "-"}</strong>
              </div>

              <div className="entrada-data-item">
                <span>ID do fornecedor</span>
                <strong>{entrada.fornecedorId ?? "-"}</strong>
              </div>
            </div>
          </div>

          <div className="entrada-data-section">
            <h3>
              <FileText size={18} />
              Dados da nota fiscal
            </h3>

            <div className="entrada-data-grid">
              <div className="entrada-data-item">
                <span>Número da NF</span>
                <strong>{entrada.numeroNf || "-"}</strong>
              </div>

              <div className="entrada-data-item">
                <span>Série</span>
                <strong>{entrada.serieNf || "-"}</strong>
              </div>

              <div className="entrada-data-item">
                <span>Data de emissão</span>
                <strong>{formatarData(entrada.dataEmissao)}</strong>
              </div>

              <div className="entrada-data-item">
                <span>Valor total</span>
                <strong>{formatarMoeda(entrada.valorTotal)}</strong>
              </div>

              <div className="entrada-data-item">
                <span>Data do registro</span>
                <strong>{formatarData(entrada.dataCriacao)}</strong>
              </div>

              <div className="entrada-data-item">
                <span>Quantidade de itens</span>
                <strong>{entrada.quantidadeItens}</strong>
              </div>

              <div className="entrada-data-item entrada-data-full">
                <span>Chave de acesso</span>
                <strong className="entrada-chave">
                  {entrada.chaveAcesso || "-"}
                </strong>
              </div>
            </div>
          </div>
        </section>

        {/* VÍNCULO DOS PRODUTOS */}
        <section className="entrada-card">
          <div className="entrada-section-title">
            <div className="entrada-section-icon">
              <Package size={20} />
            </div>

            <div>
              <h2>Produtos da entrada</h2>
              <p>
                Altere o produto vinculado ou a quantidade efetivamente recebida.
              </p>
            </div>
          </div>

          <div className="entrada-summary">
            <div>
              <span>Total de itens</span>
              <strong>{produtos.length}</strong>
            </div>

            <div>
              <span>Produtos vinculados</span>
              <strong>{produtosVinculados}</strong>
            </div>

            <div>
              <span>Pendentes</span>
              <strong className={produtosPendentes > 0 ? "text-warning" : ""}>
                {produtosPendentes}
              </strong>
            </div>

            <div>
              <span>Total recebido</span>
              <strong>{totalRecebido}</strong>
            </div>
          </div>

          {produtos.length === 0 ? (
            <div className="entrada-info">
              <AlertCircle size={18} />
              <span>Esta entrada não possui itens cadastrados.</span>
            </div>
          ) : (
            <div className="entrada-products">
              {produtos.map((item, index) => {
                const produtoVinculado = produtosERP.find(
                  (produto) =>
                    produto.id === item.produtoId && produto.ativo
                );

                return (
                  <div className="entrada-product-card" key={item.id}>
                    <div className="entrada-product-header">
                      <div className="entrada-product-number">
                        {index + 1}
                      </div>

                      <div className="entrada-product-description">
                        <strong>{item.descricaoNota}</strong>
                        <span>
                          Código fornecedor: {item.codigoFornecedor}
                        </span>
                      </div>

                      {produtoVinculado ? (
                        <span className="entrada-status-success">
                          <CheckCircle2 size={15} />
                          Vinculado
                        </span>
                      ) : (
                        <span className="entrada-status-warning">
                          <AlertCircle size={15} />
                          Pendente
                        </span>
                      )}
                    </div>

                    <div className="entrada-product-details">
                      <div>
                        <span>Unidade</span>
                        <strong>{item.unidade || "-"}</strong>
                      </div>

                      <div>
                        <span>NCM</span>
                        <strong>{item.ncm || "-"}</strong>
                      </div>

                      <div>
                        <span>CFOP</span>
                        <strong>{item.cfop || "-"}</strong>
                      </div>

                      <div>
                        <span>Quantidade na NF</span>
                        <strong>{item.quantidadeNota}</strong>
                      </div>

                      <div>
                        <span>Valor unitário</span>
                        <strong>{formatarMoeda(item.valorUnitario)}</strong>
                      </div>

                      <div>
                        <span>Valor total</span>
                        <strong>{formatarMoeda(item.valorTotal)}</strong>
                      </div>
                    </div>

                    <div className="entrada-product-link">
                      <div className="entrada-product-select">
                        <label>Produto do ERP</label>

                        {produtoVinculado ? (
                          <div className="entrada-selected-product">
                            <div>
                              <strong>{produtoVinculado.nome}</strong>
                              <span>ID: {produtoVinculado.id}</span>
                            </div>

                            <button
                              type="button"
                              onClick={() => {
                                setItemSelecionado(item.id);
                                setBuscaProduto("");
                              }}
                            >
                              Alterar
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            className="entrada-select-product-button"
                            onClick={() => {
                              setItemSelecionado(item.id);
                              setBuscaProduto("");
                            }}
                          >
                            <Search size={17} />
                            Selecionar produto do ERP
                          </button>
                        )}

                        {itemSelecionado === item.id && (
                          <div className="entrada-product-search">
                            <div className="entrada-search-field">
                              <Search size={17} />

                              <input
                                type="text"
                                placeholder="Pesquisar produto..."
                                value={buscaProduto}
                                onChange={(event) =>
                                  setBuscaProduto(event.target.value)
                                }
                                autoFocus
                              />

                              <button
                                type="button"
                                onClick={() => {
                                  setItemSelecionado(null);
                                  setBuscaProduto("");
                                }}
                              >
                                <X size={17} />
                              </button>
                            </div>

                            <div className="entrada-search-results">
                              {produtosFiltrados.length === 0 ? (
                                <p>Nenhum produto encontrado.</p>
                              ) : (
                                produtosFiltrados.map((produto) => (
                                  <button
                                    type="button"
                                    key={produto.id}
                                    onClick={() =>
                                      vincularProduto(item.id, produto.id)
                                    }
                                  >
                                    <span>{produto.nome}</span>
                                    <small>
                                      ID: {produto.id} • Estoque:{" "}
                                      {produto.estoqueAtual}
                                    </small>
                                  </button>
                                ))
                              )}
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="entrada-quantity-field">
                        <label>Quantidade recebida</label>

                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={item.quantidadeRecebida}
                          onChange={(event) =>
                            atualizarProduto(item.id, {
                              quantidadeRecebida:
                                event.target.value === ""
                                  ? 0
                                  : Number(event.target.value),
                            })
                          }
                        />
                      </div>

                      {produtoVinculado?.possuiValidade && (
                        <div className="entrada-validity-field">
                          <label>Data de validade *</label>
                          <input
                            type="date"
                            value={item.dataValidade}
                            onChange={(event) =>
                              atualizarProduto(item.id, {
                                dataValidade: event.target.value,
                              })
                            }
                          />
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="entrada-info">
            <AlertCircle size={18} />
            <span>
              Ao salvar, o sistema enviará as alterações ao backend. O estoque
              deve ser ajustado pelo backend conforme a diferença entre as
              quantidades anteriores e as novas quantidades recebidas.
            </span>
          </div>

          <div className="entrada-footer">
            <button
              type="button"
              className="entrada-btn entrada-btn-secondary"
              onClick={() => navigate(`/estoque/entradas`)}
              disabled={salvando}
            >
              <ArrowLeft size={18} />
              Cancelar
            </button>

            <button
              type="button"
              className="entrada-btn entrada-btn-primary"
              onClick={salvarAlteracoes}
              disabled={salvando || produtos.length === 0}
            >
              {salvando ? (
                <>
                  <Loader2 className="spin" size={18} />
                  Salvando alterações...
                </>
              ) : (
                <>
                  <Save size={18} />
                  Salvar alterações
                </>
              )}
            </button>
          </div>
        </section>
      </div>
    </>
  );
}