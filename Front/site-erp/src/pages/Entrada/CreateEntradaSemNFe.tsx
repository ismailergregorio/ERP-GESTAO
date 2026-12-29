import { useEffect, useMemo, useState } from "react";
import { useNavigate, NavLink } from "react-router-dom";
import { toast } from "react-toastify";

import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Package,
  Search,
  Loader2,
  X,
  AlertCircle,
  ClipboardCheck,
  Plus,
  Trash2,
  ShoppingCart,
  Boxes,
} from "lucide-react";

import { PageHeader } from "../../components/ui/PageHeader";

import { listarProdutos } from "../../services/productService";
import { finalizarEntradaSemNFe } from "../../services/entradaSemNFeService";

import type { Product } from "../../types/product";

import {
  motivosEntradaSemNFe,
  type MotivoEntradaSemNFe,
  type EntradaSemNFeRequest,
  type EntradaSemNFeResponse,
} from "../../types/entradaSemNFe";

import "./CreateEntradaNFe.css";
import "./CreateEntradaSemNFe.css";

interface ProdutoSelecionado {
  produto: Product;
  quantidadeRecebida: number;
  valorUnitario: number;
  dataValidade: string;
}

const etapas = [
  {
    numero: 1,
    titulo: "Motivo da entrada",
    descricao: "Identificação",
  },
  {
    numero: 2,
    titulo: "Selecionar produtos",
    descricao: "Produtos e quantidades",
  },
  {
    numero: 3,
    titulo: "Finalizar",
    descricao: "Revisão da entrada",
  },
];

export default function CreateEntradaSemNFe() {
  const navigate = useNavigate();

  const [etapa, setEtapa] = useState(1);

  const [motivo, setMotivo] = useState<MotivoEntradaSemNFe | "">("");

  const [produtosERP, setProdutosERP] = useState<Product[]>([]);
  const [produtosSelecionados, setProdutosSelecionados] = useState<
    ProdutoSelecionado[]
  >([]);

  const [buscaProduto, setBuscaProduto] = useState("");
  const [quantidadeProduto, setQuantidadeProduto] = useState("1");
  const [valorProduto, setValorProduto] = useState("");

  const [produtoSelecionadoId, setProdutoSelecionadoId] = useState<
    number | null
  >(null);

  const [carregandoProdutos, setCarregandoProdutos] = useState(true);
  const [finalizando, setFinalizando] = useState(false);

  const [resultado, setResultado] = useState<EntradaSemNFeResponse | null>(
    null,
  );

  useEffect(() => {
    carregarProdutosERP();
  }, []);

  async function carregarProdutosERP() {
    try {
      setCarregandoProdutos(true);

      const dados = await listarProdutos();

      setProdutosERP(dados.filter((produto) => produto.ativo));
    } catch (error) {
      console.error("Erro ao carregar produtos:", error);
      toast.error("Não foi possível carregar os produtos do ERP.");
    } finally {
      setCarregandoProdutos(false);
    }
  }

  const produtosFiltrados = useMemo(() => {
    const termo = buscaProduto.trim().toLowerCase();

    const disponiveis = produtosERP.filter(
      (produto) =>
        !produtosSelecionados.some((item) => item.produto.id === produto.id),
    );

    if (!termo) return disponiveis;

    return disponiveis.filter(
      (produto) =>
        produto.nome.toLowerCase().includes(termo) ||
        String(produto.id).includes(termo),
    );
  }, [buscaProduto, produtosERP, produtosSelecionados]);

  const quantidadeTotal = useMemo(
    () =>
      produtosSelecionados.reduce(
        (total, item) => total + item.quantidadeRecebida,
        0,
      ),
    [produtosSelecionados],
  );

  const valorTotal = useMemo(
    () =>
      produtosSelecionados.reduce(
        (total, item) => total + item.quantidadeRecebida * item.valorUnitario,
        0,
      ),
    [produtosSelecionados],
  );

  function formatarMoeda(valor: number) {
    return valor.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }

  function adicionarProduto() {
    if (produtoSelecionadoId === null) {
      toast.warning("Selecione um produto do cadastro.");
      return;
    }

    const produto = produtosERP.find(
      (item) => item.id === produtoSelecionadoId,
    );

    if (!produto || !produto.ativo) {
      toast.error("Produto não encontrado ou inativo.");
      return;
    }

    const quantidade = Number(quantidadeProduto);
    const valor = Number(valorProduto.replace(",", "."));

    if (!Number.isInteger(quantidade) || quantidade <= 0) {
      toast.warning("Informe uma quantidade inteira maior que zero.");
      return;
    }

    if (!Number.isFinite(valor) || valor < 0) {
      toast.warning("Informe um valor unitário válido.");
      return;
    }

    setProdutosSelecionados((anteriores) => [
      ...anteriores,
      {
        produto,
        quantidadeRecebida: quantidade,
        valorUnitario: valor,
        dataValidade: "",
      },
    ]);

    setProdutoSelecionadoId(null);
    setBuscaProduto("");
    setQuantidadeProduto("1");
    setValorProduto("");

    toast.success("Produto adicionado à entrada.");
  }

  function atualizarProduto(
    produtoId: number,
    campo: "quantidadeRecebida" | "valorUnitario",
    valor: number,
  ) {
    setProdutosSelecionados((anteriores) =>
      anteriores.map((item) =>
        item.produto.id === produtoId ? { ...item, [campo]: valor } : item,
      ),
    );
  }

  function removerProduto(produtoId: number) {
    setProdutosSelecionados((anteriores) =>
      anteriores.filter((item) => item.produto.id !== produtoId),
    );
  }

  function validarProdutos(): boolean {
    if (produtosSelecionados.length === 0) {
      toast.warning("Adicione pelo menos um produto à entrada.");
      return false;
    }

    const invalido = produtosSelecionados.some(
      (item) =>
        !item.produto.ativo ||
        !Number.isInteger(item.quantidadeRecebida) ||
        item.quantidadeRecebida <= 0 ||
        !Number.isFinite(item.valorUnitario) ||
        item.valorUnitario < 0 ||
        (item.produto.possuiValidade && !item.dataValidade),
    );

    if (invalido) {
      toast.warning("Verifique as quantidades, valores e datas de validade dos produtos.");
      return false;
    }

    return true;
  }

  function continuarParaProdutos() {
    if (!motivo) {
      toast.warning("Selecione o motivo da entrada.");
      return;
    }

    setEtapa(2);
  }

  function irParaRevisao() {
    if (!validarProdutos()) return;

    setEtapa(3);
  }

  function obterNomeMotivo() {
    return (
      motivosEntradaSemNFe.find((item) => item.value === motivo)?.label || "-"
    );
  }

  async function confirmarEntrada() {
    if (!motivo || !validarProdutos()) return;

    const request: EntradaSemNFeRequest = {
      fornecedorId: null,
      motivo,
      produtos: produtosSelecionados.map((item) => ({
        produtoId: item.produto.id,
        quantidadeRecebida: item.quantidadeRecebida,
        valorUnitario: item.valorUnitario,
        ...(item.produto.possuiValidade
          ? { dataValidade: item.dataValidade }
          : {}),
      })),
    };

    try {
      setFinalizando(true);

      const resposta = await finalizarEntradaSemNFe(request);

      setResultado(resposta);

      toast.success("Entrada de estoque realizada com sucesso!");
    } catch (error) {
      console.error("Erro ao finalizar entrada:", error);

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
          "Não foi possível finalizar a entrada.",
      );
    } finally {
      setFinalizando(false);
    }
  }

  function voltar() {
    if (etapa > 1) {
      setEtapa((anterior) => anterior - 1);
    }
  }

  if (resultado) {
    return (
      <>
        <PageHeader
          title="Entrada de estoque"
          description="Resultado da operação de entrada sem NF-e."
        />

        <div className="entrada-container">
          <div className="entrada-success">
            <div className="entrada-success-icon">
              <CheckCircle2 size={48} />
            </div>

            <h2>Entrada realizada com sucesso!</h2>

            <p>{resultado.mensagem}</p>

            <div className="entrada-result-grid">
              <div>
                <span>Identificação</span>
                <strong>#{resultado.id}</strong>
              </div>

              <div>
                <span>Tipo de entrada</span>
                <strong>Sem NF-e</strong>
              </div>

              <div>
                <span>Motivo</span>
                <strong>
                  {motivosEntradaSemNFe.find(
                    (item) => item.value === resultado.motivo,
                  )?.label || resultado.motivo}
                </strong>
              </div>

              <div>
                <span>Valor total</span>
                <strong>{formatarMoeda(resultado.valorTotal)}</strong>
              </div>

              <div>
                <span>Quantidade de itens</span>
                <strong>{resultado.quantidadeItens}</strong>
              </div>
            </div>

            <div className="entrada-actions">
              <button
                className="entrada-btn entrada-btn-primary"
                onClick={() => navigate("/estoque/entradas")}
              >
                Ver entradas
              </button>

              <button
                className="entrada-btn entrada-btn-secondary"
                onClick={() => window.location.reload()}
              >
                Nova entrada
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Entrada de estoque"
        description="Registre a entrada de produtos sem documento fiscal."
        action={
          <NavLink to="/estoque/entradas" className="primary-button">
            <ArrowLeft size={17} />
            Listar entradas
          </NavLink>
        }
      />

      <div className="entrada-container">
        <div className="entrada-header">
          <div>
            <h1>Nova entrada sem NF-e</h1>
            <p>
              Selecione o motivo e os produtos para registrar a entrada no
              estoque.
            </p>
          </div>

          <span className="entrada-tag">
            <Package size={15} />
            Entrada sem NF-e
          </span>
        </div>

        <div className="entrada-steps">
          {etapas.map((item) => (
            <div
              key={item.numero}
              className={`entrada-step ${
                etapa === item.numero ? "active" : ""
              } ${etapa > item.numero ? "completed" : ""}`}
            >
              <div className="entrada-step-number">
                {etapa > item.numero ? <Check size={17} /> : item.numero}
              </div>

              <div className="entrada-step-info">
                <strong>{item.titulo}</strong>
                <span>{item.descricao}</span>
              </div>
            </div>
          ))}
        </div>

        {/* ETAPA 1 - MOTIVO */}

        {etapa === 1 && (
          <section className="entrada-card">
            <div className="entrada-section-title">
              <div className="entrada-section-icon">
                <ClipboardCheck size={20} />
              </div>

              <div>
                <h2>Motivo da entrada</h2>
                <p>
                  Informe por qual motivo os produtos estão retornando ou
                  entrando no estoque.
                </p>
              </div>
            </div>

            <div className="sem-nf-motivos">
              {motivosEntradaSemNFe.map((item) => (
                <button
                  type="button"
                  key={item.value}
                  className={`sem-nf-motivo-card ${
                    motivo === item.value ? "selected" : ""
                  }`}
                  onClick={() => setMotivo(item.value)}
                >
                  <div className="sem-nf-motivo-icon">
                    <Package size={22} />
                  </div>

                  <div>
                    <strong>{item.label}</strong>
                    <p>{item.description}</p>
                  </div>

                  <div className="sem-nf-radio">
                    {motivo === item.value && <Check size={15} />}
                  </div>
                </button>
              ))}
            </div>

            <div className="entrada-info">
              <AlertCircle size={18} />
              <span>
                Esta operação não utiliza XML nem número de nota fiscal. O
                estoque será atualizado somente após a confirmação.
              </span>
            </div>

            <div className="entrada-footer">
              <button
                className="entrada-btn entrada-btn-secondary"
                onClick={() => navigate("/estoque/entradas")}
              >
                Cancelar
              </button>

              <button
                className="entrada-btn entrada-btn-primary"
                onClick={continuarParaProdutos}
              >
                Continuar
                <ArrowRight size={18} />
              </button>
            </div>
          </section>
        )}

        {/* ETAPA 2 - PRODUTOS */}

        {etapa === 2 && (
          <section className="entrada-card">
            <div className="entrada-section-title">
              <div className="entrada-section-icon">
                <Boxes size={20} />
              </div>

              <div>
                <h2>Selecionar produtos</h2>
                <p>
                  Escolha os produtos cadastrados no ERP e informe as
                  quantidades e valores recebidos.
                </p>
              </div>
            </div>

            <div className="sem-nf-product-selector">
              <div className="sem-nf-search-area">
                <label>Pesquisar produto</label>

                <div className="sem-nf-search">
                  <Search size={18} />

                  <input
                    value={buscaProduto}
                    onChange={(event) => {
                      setBuscaProduto(event.target.value);
                      setProdutoSelecionadoId(null);
                    }}
                    placeholder="Digite o nome ou código do produto..."
                  />
                </div>

                {buscaProduto.trim() && produtoSelecionadoId === null && (
                  <div className="sem-nf-search-results">
                    {carregandoProdutos ? (
                      <p>Carregando produtos...</p>
                    ) : produtosFiltrados.length === 0 ? (
                      <p>Nenhum produto disponível encontrado.</p>
                    ) : (
                      produtosFiltrados.slice(0, 8).map((produto) => (
                        <button
                          type="button"
                          key={produto.id}
                          className={`sem-nf-product-option ${
                            produtoSelecionadoId === produto.id
                              ? "selected"
                              : ""
                          }`}
                          onClick={() => {
                            setProdutoSelecionadoId(produto.id);
                            setBuscaProduto(produto.nome);
                          }}
                        >
                          <div>
                            <strong>{produto.nome}</strong>
                            <span>
                              Código #{produto.id} · Estoque atual:{" "}
                              {produto.estoqueAtual}
                            </span>
                          </div>

                          <Check size={17} />
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>

              <div className="sem-nf-product-fields">
                <div>
                  <label>Quantidade recebida</label>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={quantidadeProduto}
                    onChange={(event) =>
                      setQuantidadeProduto(event.target.value)
                    }
                  />
                </div>

                <div>
                  <label>Valor unitário (R$)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={valorProduto}
                    onChange={(event) => setValorProduto(event.target.value)}
                    placeholder="0,00"
                  />
                </div>

                <button
                  type="button"
                  className="entrada-btn entrada-btn-primary sem-nf-add-button"
                  onClick={adicionarProduto}
                  disabled={carregandoProdutos}
                >
                  <Plus size={18} />
                  Adicionar
                </button>
              </div>
            </div>

            <div className="sem-nf-selected-header">
              <h3>
                <ShoppingCart size={18} />
                Produtos adicionados
              </h3>

              <span>{produtosSelecionados.length} produto(s)</span>
            </div>

            <div className="entrada-table-wrap">
              <table className="sem-nf-table">
                <thead>
                  <tr>
                    <th>Produto</th>
                    <th>Estoque atual</th>
                    <th>Quantidade</th>
                    <th>Valor unitário</th>
                    <th>Data de validade</th>
                    <th>Total</th>
                    <th>Ação</th>
                  </tr>
                </thead>

                <tbody>
                  {produtosSelecionados.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="sem-nf-empty">
                        Nenhum produto adicionado.
                      </td>
                    </tr>
                  ) : (
                    produtosSelecionados.map((item) => (
                      <tr key={item.produto.id}>
                        <td>
                          <strong>{item.produto.nome}</strong>
                          <small>#{item.produto.id}</small>
                        </td>

                        <td>{item.produto.estoqueAtual}</td>

                        <td>
                          <input
                            type="number"
                            min="1"
                            step="1"
                            value={item.quantidadeRecebida}
                            onChange={(event) =>
                              atualizarProduto(
                                item.produto.id,
                                "quantidadeRecebida",
                                Number(event.target.value),
                              )
                            }
                          />
                        </td>

                        <td>
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={item.valorUnitario}
                            onChange={(event) =>
                              atualizarProduto(
                                item.produto.id,
                                "valorUnitario",
                                Number(event.target.value),
                              )
                            }
                          />
                        </td>

                        <td>
                          {item.produto.possuiValidade ? (
                            <input
                              type="date"
                              value={item.dataValidade}
                              onChange={(event) =>
                                setProdutosSelecionados((anteriores) =>
                                  anteriores.map((produto) =>
                                    produto.produto.id === item.produto.id
                                      ? { ...produto, dataValidade: event.target.value }
                                      : produto,
                                  ),
                                )
                              }
                            />
                          ) : (
                            "—"
                          )}
                        </td>

                        <td className="sem-nf-total">
                          {formatarMoeda(
                            item.quantidadeRecebida * item.valorUnitario,
                          )}
                        </td>

                        <td>
                          <button
                            type="button"
                            className="sem-nf-remove"
                            title="Remover produto"
                            onClick={() => removerProduto(item.produto.id)}
                          >
                            <Trash2 size={17} />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="sem-nf-summary">
              <div>
                <span>Produtos diferentes</span>
                <strong>{produtosSelecionados.length}</strong>
              </div>

              <div>
                <span>Quantidade total</span>
                <strong>{quantidadeTotal}</strong>
              </div>

              <div>
                <span>Valor estimado</span>
                <strong>{formatarMoeda(valorTotal)}</strong>
              </div>
            </div>

            <div className="entrada-footer">
              <button
                className="entrada-btn entrada-btn-secondary"
                onClick={voltar}
              >
                <ArrowLeft size={18} />
                Voltar
              </button>

              <button
                className="entrada-btn entrada-btn-primary"
                onClick={irParaRevisao}
              >
                Revisar entrada
                <ArrowRight size={18} />
              </button>
            </div>
          </section>
        )}

        {/* ETAPA 3 - REVISÃO */}

        {etapa === 3 && (
          <section className="entrada-card">
            <div className="entrada-section-title">
              <div className="entrada-section-icon">
                <ClipboardCheck size={20} />
              </div>

              <div>
                <h2>Revisão da entrada</h2>
                <p>Confira as informações antes de atualizar o estoque.</p>
              </div>
            </div>

            <div className="entrada-data-section">
              <h3>
                <ClipboardCheck size={18} />
                Dados da operação
              </h3>

              <div className="entrada-data-grid">
                <div className="entrada-data-item">
                  <span>Tipo de entrada</span>
                  <strong>Entrada sem NF-e</strong>
                </div>

                <div className="entrada-data-item">
                  <span>Motivo</span>
                  <strong>{obterNomeMotivo()}</strong>
                </div>

                <div className="entrada-data-item">
                  <span>Quantidade de produtos</span>
                  <strong>{produtosSelecionados.length}</strong>
                </div>

                <div className="entrada-data-item">
                  <span>Quantidade total</span>
                  <strong>{quantidadeTotal}</strong>
                </div>

                <div className="entrada-data-item">
                  <span>Valor total</span>
                  <strong>{formatarMoeda(valorTotal)}</strong>
                </div>
              </div>
            </div>

            <div className="entrada-data-section">
              <h3>
                <Package size={18} />
                Produtos da entrada
              </h3>

              <div className="entrada-table-wrap">
                <table className="sem-nf-table">
                  <thead>
                    <tr>
                      <th>Produto</th>
                      <th>Quantidade</th>
                      <th>Valor unitário</th>
                      <th>Data de validade</th>
                      <th>Total</th>
                    </tr>
                  </thead>

                  <tbody>
                    {produtosSelecionados.map((item) => (
                      <tr key={item.produto.id}>
                        <td>{item.produto.nome}</td>
                        <td>{item.quantidadeRecebida}</td>
                        <td>{formatarMoeda(item.valorUnitario)}</td>
                        <td>{item.produto.possuiValidade ? (item.dataValidade || "Não informada") : "—"}</td>
                        <td className="sem-nf-total">
                          {formatarMoeda(
                            item.quantidadeRecebida * item.valorUnitario,
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="entrada-info">
              <AlertCircle size={18} />
              <span>
                Ao confirmar, a API registrará a entrada e atualizará o estoque
                dos produtos. Confira os dados antes de prosseguir.
              </span>
            </div>

            <div className="entrada-footer">
              <button
                className="entrada-btn entrada-btn-secondary"
                onClick={voltar}
                disabled={finalizando}
              >
                <ArrowLeft size={18} />
                Voltar
              </button>

              <button
                className="entrada-btn entrada-btn-primary"
                onClick={confirmarEntrada}
                disabled={finalizando}
              >
                {finalizando ? (
                  <>
                    <Loader2 className="spin" size={18} />
                    Registrando entrada...
                  </>
                ) : (
                  <>
                    Confirmar entrada
                    <CheckCircle2 size={18} />
                  </>
                )}
              </button>
            </div>
          </section>
        )}
      </div>
    </>
  );
}
