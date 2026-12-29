
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from "react";

import { useNavigate, NavLink } from "react-router-dom";
import { toast } from "react-toastify";

import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  FileText,
  Upload,
  Package,
  Search,
  Loader2,
  X,
  AlertCircle,
  Building2,
  ClipboardCheck,
  RefreshCw,
} from "lucide-react";

import { PageHeader } from "../../components/ui/PageHeader";

import {
  analisarEntradaNFe,
  finalizarEntradaNFe,
} from "../../services/entradaEstoqueService";

import type { Product } from "../../types/product";

import type {
  EntradaNFePreview,
  EntradaNFePreviewProduto,
  EntradaNFeFinalizarRequest,
  EntradaNFeFinalizada,
} from "../../types/entradaEstoque";

import "./CreateEntradaNFe.css";
import { listarProdutos } from "../../services/productService";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

type ProdutoEntrada = EntradaNFePreviewProduto & {
  produtoSelecionadoId: number | null;
  quantidadeRecebida: number;
  dataValidade: string;
};

const etapas = [
  { numero: 1, titulo: "Selecionar XML", descricao: "Envio do arquivo" },
  { numero: 2, titulo: "Conferir NF-e", descricao: "Dados da nota" },
  { numero: 3, titulo: "Vincular produtos", descricao: "Produtos e quantidades" },
  { numero: 4, titulo: "Finalizar", descricao: "Revisão da entrada" },
];

export default function CreateEntradaNFe() {
  const navigate = useNavigate();
  const inputArquivoRef = useRef<HTMLInputElement>(null);

  const [etapa, setEtapa] = useState(1);

  const [arquivo, setArquivo] = useState<File | null>(null);
  const [arrastando, setArrastando] = useState(false);

  const [preview, setPreview] = useState<EntradaNFePreview | null>(null);
  const [produtos, setProdutos] = useState<ProdutoEntrada[]>([]);
  const [produtosERP, setProdutosERP] = useState<Product[]>([]);

  const [buscaProduto, setBuscaProduto] = useState("");
  const [itemSelecionado, setItemSelecionado] = useState<string | null>(null);

  const [carregandoProdutos, setCarregandoProdutos] = useState(true);
  const [analisando, setAnalisando] = useState(false);
  const [finalizando, setFinalizando] = useState(false);

  const [resultado, setResultado] =
    useState<EntradaNFeFinalizada | null>(null);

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

  function validarArquivo(file: File): boolean {
    if (!file.name.toLowerCase().endsWith(".xml")) {
      toast.warning("Selecione um arquivo XML válido.");
      return false;
    }

    if (file.size > MAX_FILE_SIZE) {
      toast.warning("O arquivo XML deve ter no máximo 5 MB.");
      return false;
    }

    return true;
  }

  function selecionarArquivo(file: File | undefined) {
    if (!file) return;

    if (!validarArquivo(file)) return;

    setArquivo(file);
    setPreview(null);
    setProdutos([]);
    setResultado(null);
    setEtapa(1);
  }

  function handleArquivo(event: ChangeEvent<HTMLInputElement>) {
    selecionarArquivo(event.target.files?.[0]);
    event.target.value = "";
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setArrastando(false);

    selecionarArquivo(event.dataTransfer.files?.[0]);
  }

  async function analisarXML() {
    if (!arquivo) {
      toast.warning("Selecione o arquivo XML da NF-e.");
      return;
    }

    try {
      setAnalisando(true);

      const dados = await analisarEntradaNFe(arquivo);

      if (!dados.fornecedorEncontrado) {
        toast.error("Fornecedor não encontrado no cadastro do ERP.");
        setPreview(dados);
        return;
      }

      if (dados.chaveJaImportada) {
        toast.error("Esta NF-e já foi utilizada em uma entrada.");
        setPreview(dados);
        return;
      }

      setPreview(dados);

      const produtosConvertidos: ProdutoEntrada[] = dados.produtos.map(
        (item) => {
          const produtoAtivo = produtosERP.find(
            (produto) =>
              produto.id === item.produtoId && produto.ativo
          );

          return {
            ...item,
            produtoSelecionadoId: produtoAtivo?.id ?? null,
            quantidadeRecebida: item.quantidadeNota,
            dataValidade: "",
          };
        }
      );

      setProdutos(produtosConvertidos);
      setEtapa(2);

      toast.success("NF-e analisada com sucesso!");
    } catch (error) {
      console.error("Erro ao analisar XML:", error);

      toast.error(obterMensagemErro(error, "Erro ao analisar a NF-e."));
    } finally {
      setAnalisando(false);
    }
  }

  function obterMensagemErro(error: unknown, padrao: string): string {
    const erro = error as {
      response?: {
        data?: {
          message?: string;
          mensagem?: string;
        };
      };
    };

    return (
      erro.response?.data?.message ||
      erro.response?.data?.mensagem ||
      padrao
    );
  }

  function atualizarProduto(
    codigoFornecedor: string,
    alteracoes: Partial<ProdutoEntrada>
  ) {
    setProdutos((anteriores) =>
      anteriores.map((produto) =>
        produto.codigoFornecedor === codigoFornecedor
          ? { ...produto, ...alteracoes }
          : produto
      )
    );
  }

  function vincularProduto(
    codigoFornecedor: string,
    produtoId: number
  ) {
    const produto = produtosERP.find(
      (item) => item.id === produtoId && item.ativo
    );

    if (!produto) {
      toast.warning("Selecione um produto ativo.");
      return;
    }

    atualizarProduto(codigoFornecedor, {
      produtoSelecionadoId: produto.id,
    });

    setItemSelecionado(null);
    setBuscaProduto("");

    toast.success("Produto vinculado com sucesso.");
  }

  const produtosVinculados = useMemo(
    () =>
      produtos.filter((produto) => {
        const selecionado = produtosERP.find(
          (item) => item.id === produto.produtoSelecionadoId
        );

        return selecionado?.ativo === true;
      }).length,
    [produtos, produtosERP]
  );

  const produtosPendentes = produtos.length - produtosVinculados;

  const totalRecebido = useMemo(
    () =>
      produtos.reduce(
        (total, produto) => total + produto.quantidadeRecebida,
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

  function validarEtapaProdutos(): boolean {
    if (produtos.length === 0) {
      toast.warning("A NF-e não possui produtos para vincular.");
      return false;
    }

    const semVinculo = produtos.some((produto) => {
      const selecionado = produtosERP.find(
        (item) => item.id === produto.produtoSelecionadoId
      );

      return !selecionado || !selecionado.ativo;
    });

    if (semVinculo) {
      toast.warning("Vincule todos os produtos antes de continuar.");
      return false;
    }

    const quantidadeInvalida = produtos.some(
      (produto) =>
        !Number.isFinite(produto.quantidadeRecebida) ||
        produto.quantidadeRecebida < 0
    );

    if (quantidadeInvalida) {
      toast.warning("Informe quantidades recebidas válidas.");
      return false;
    }

    const validadeAusente = produtos.some((item) => {
      const produto = produtosERP.find((p) => p.id === item.produtoSelecionadoId);
      return produto?.possuiValidade && !item.dataValidade;
    });

    if (validadeAusente) {
      toast.warning("Informe a data de validade de todos os produtos que possuem validade.");
      return false;
    }

    return true;
  }

  function irParaRevisao() {
    if (!validarEtapaProdutos()) return;

    setEtapa(4);
  }

  async function confirmarEntrada() {
    if (!arquivo || !preview) {
      toast.error("Não foi possível identificar a NF-e.");
      return;
    }

    if (!validarEtapaProdutos()) return;

    const request: EntradaNFeFinalizarRequest = {
      chaveAcesso: preview.chaveAcesso,
      produtos: produtos.map((produto) => ({
        codigoFornecedor: produto.codigoFornecedor,
        produtoId: produto.produtoSelecionadoId!,
        quantidadeRecebida: produto.quantidadeRecebida,
        ...(produtosERP.find((p) => p.id === produto.produtoSelecionadoId)?.possuiValidade
          ? { dataValidade: produto.dataValidade }
          : {}),
      })),
    };

    try {
      setFinalizando(true);

      const resposta = await finalizarEntradaNFe(arquivo, request);

      setResultado(resposta);

      toast.success("Entrada de estoque realizada com sucesso!");
    } catch (error) {
      console.error("Erro ao finalizar entrada:", error);

      toast.error(
        obterMensagemErro(error, "Não foi possível finalizar a entrada.")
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

  function formatarMoeda(valor: number): string {
    return valor.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }

  function formatarDocumento(documento: string): string {
    return documento || "-";
  }

  if (resultado) {
    return (
      <>
        <PageHeader
          title="Entrada de estoque"
          description="Resultado da operação de entrada de NF-e."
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
                <span>Nota fiscal</span>
                <strong>{resultado.numeroNf}</strong>
              </div>

              <div>
                <span>Valor total</span>
                <strong>{formatarMoeda(resultado.valorTotal)}</strong>
              </div>

              <div>
                <span>Quantidade de itens</span>
                <strong>{resultado.quantidadeItens}</strong>
              </div>

              <div>
                <span>Rateio</span>
                <strong>{resultado.rateioStatus}</strong>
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
        description="Registre entradas de produtos através de uma NF-e."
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
            <h1>Nova entrada com NF-e</h1>
            <p>
              Siga as etapas para registrar a entrada dos produtos no estoque.
            </p>
          </div>

          <span className="entrada-tag">
            <FileText size={15} />
            Entrada com NF-e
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
                {etapa > item.numero ? (
                  <Check size={17} />
                ) : (
                  item.numero
                )}
              </div>

              <div className="entrada-step-info">
                <strong>{item.titulo}</strong>
                <span>{item.descricao}</span>
              </div>
            </div>
          ))}
        </div>

        {/* ETAPA 1 - SELECIONAR XML */}
        {etapa === 1 && (
          <section className="entrada-card">
            <div className="entrada-section-title">
              <div className="entrada-section-icon">
                <Upload size={20} />
              </div>

              <div>
                <h2>Selecionar arquivo XML</h2>
                <p>Importe o arquivo XML da nota fiscal eletrônica.</p>
              </div>
            </div>

            <div
              className={`entrada-upload ${
                arrastando ? "drag-active" : ""
              }`}
              onDragOver={(event) => {
                event.preventDefault();
                setArrastando(true);
              }}
              onDragLeave={() => setArrastando(false)}
              onDrop={handleDrop}
              onClick={() => inputArquivoRef.current?.click()}
            >
              <input
                ref={inputArquivoRef}
                type="file"
                accept=".xml,text/xml,application/xml"
                onChange={handleArquivo}
                hidden
              />

              <div className="entrada-upload-icon">
                <Upload size={30} />
              </div>

              <h3>Arraste o arquivo XML até aqui</h3>

              <p>ou clique para localizar no seu computador</p>

              <span>Formato XML • Tamanho máximo de 5 MB</span>
            </div>

            {arquivo && (
              <div className="entrada-file">
                <div className="entrada-file-icon">
                  <FileText size={23} />
                </div>

                <div className="entrada-file-info">
                  <strong>{arquivo.name}</strong>
                  <span>
                    {(arquivo.size / 1024).toFixed(2)} KB
                  </span>
                </div>

                <button
                  type="button"
                  className="entrada-icon-button"
                  onClick={() => {
                    setArquivo(null);
                    setPreview(null);
                    setProdutos([]);
                  }}
                  title="Remover arquivo"
                >
                  <X size={18} />
                </button>
              </div>
            )}

            <div className="entrada-info">
              <AlertCircle size={18} />

              <span>
                A análise do XML não registra a entrada nem altera o estoque.
                Isso só acontece após a confirmação da última etapa.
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
                onClick={analisarXML}
                disabled={!arquivo || analisando}
              >
                {analisando ? (
                  <>
                    <Loader2 className="spin" size={18} />
                    Analisando...
                  </>
                ) : (
                  <>
                    Analisar NF-e
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </div>
          </section>
        )}

        {/* ETAPA 2 - CONFERIR NF-E */}
        {etapa === 2 && preview && (
          <section className="entrada-card">
            <div className="entrada-section-title">
              <div className="entrada-section-icon">
                <FileText size={20} />
              </div>

              <div>
                <h2>Conferir dados da NF-e</h2>
                <p>Confira os dados extraídos do arquivo XML.</p>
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
                  <strong>{preview.razaoSocialFornecedor}</strong>
                </div>

                <div className="entrada-data-item">
                  <span>CNPJ / CPF</span>
                  <strong>
                    {formatarDocumento(preview.documentoFornecedor)}
                  </strong>
                </div>

                <div className="entrada-data-item">
                  <span>ID do fornecedor</span>
                  <strong>{preview.fornecedorId}</strong>
                </div>

                <div className="entrada-data-item">
                  <span>Situação no ERP</span>
                  <strong className="entrada-status-success">
                    <CheckCircle2 size={15} />
                    Encontrado
                  </strong>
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
                  <strong>{preview.numeroNota}</strong>
                </div>

                <div className="entrada-data-item">
                  <span>Série</span>
                  <strong>{preview.serie}</strong>
                </div>

                <div className="entrada-data-item">
                  <span>Quantidade de itens</span>
                  <strong>{preview.quantidadeItens}</strong>
                </div>

                <div className="entrada-data-item">
                  <span>Valor total</span>
                  <strong>{formatarMoeda(preview.valorTotal)}</strong>
                </div>

                <div className="entrada-data-item entrada-data-full">
                  <span>Chave de acesso</span>
                  <strong className="entrada-chave">
                    {preview.chaveAcesso}
                  </strong>
                </div>
              </div>
            </div>

            <div className="entrada-info">
              <AlertCircle size={18} />

              <span>
                Confira os dados da nota antes de prosseguir para o vínculo
                dos produtos.
              </span>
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
                onClick={() => setEtapa(3)}
                disabled={carregandoProdutos}
              >
                {carregandoProdutos ? (
                  <>
                    <Loader2 className="spin" size={18} />
                    Carregando produtos...
                  </>
                ) : (
                  <>
                    Continuar
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </div>
          </section>
        )}

        {/* ETAPA 3 - VINCULAR PRODUTOS */}
        {etapa === 3 && (
          <section className="entrada-card">
            <div className="entrada-section-title">
              <div className="entrada-section-icon">
                <Package size={20} />
              </div>

              <div>
                <h2>Vincular produtos e informar recebimento</h2>
                <p>
                  Relacione os itens da nota aos produtos cadastrados no ERP.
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
            </div>

            {carregandoProdutos ? (
              <div className="entrada-loading">
                <Loader2 className="spin" size={24} />
                Carregando produtos do ERP...
              </div>
            ) : (
              <div className="entrada-products">
                {produtos.map((item, index) => {
                  const produtoVinculado = produtosERP.find(
                    (produto) =>
                      produto.id === item.produtoSelecionadoId
                  );

                  return (
                    <div
                      className="entrada-product-card"
                      key={`${item.codigoFornecedor}-${index}`}
                    >
                      <div className="entrada-product-header">
                        <div className="entrada-product-number">
                          {index + 1}
                        </div>

                        <div className="entrada-product-description">
                          <strong>{item.descricao}</strong>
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
                          <span>EAN</span>
                          <strong>{item.ean || "-"}</strong>
                        </div>

                        <div>
                          <span>NCM</span>
                          <strong>{item.ncm || "-"}</strong>
                        </div>

                        <div>
                          <span>Unidade</span>
                          <strong>{item.unidade}</strong>
                        </div>

                        <div>
                          <span>Quantidade na NF</span>
                          <strong>{item.quantidadeNota}</strong>
                        </div>

                        <div>
                          <span>Valor unitário</span>
                          <strong>
                            {formatarMoeda(item.valorUnitario)}
                          </strong>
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
                                onClick={() =>
                                  setItemSelecionado(
                                    item.codigoFornecedor
                                  )
                                }
                              >
                                Alterar
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              className="entrada-select-product-button"
                              onClick={() =>
                                setItemSelecionado(item.codigoFornecedor)
                              }
                            >
                              <Search size={17} />
                              Selecionar produto do ERP
                            </button>
                          )}

                          {itemSelecionado === item.codigoFornecedor && (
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
                                        vincularProduto(
                                          item.codigoFornecedor,
                                          produto.id
                                        )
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
                              atualizarProduto(item.codigoFornecedor, {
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
                                atualizarProduto(item.codigoFornecedor, {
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
                disabled={carregandoProdutos || produtos.length === 0}
              >
                Revisar entrada
                <ArrowRight size={18} />
              </button>
            </div>
          </section>
        )}

        {/* ETAPA 4 - REVISÃO */}
        {etapa === 4 && preview && (
          <section className="entrada-card">
            <div className="entrada-section-title">
              <div className="entrada-section-icon">
                <ClipboardCheck size={20} />
              </div>

              <div>
                <h2>Revisar entrada de estoque</h2>
                <p>
                  Confira as informações antes de confirmar a operação.
                </p>
              </div>
            </div>

            <div className="entrada-review">
              <div className="entrada-review-header">
                <div>
                  <span>Fornecedor</span>
                  <strong>{preview.razaoSocialFornecedor}</strong>
                </div>

                <div>
                  <span>Documento</span>
                  <strong>{preview.documentoFornecedor}</strong>
                </div>
              </div>

              <div className="entrada-review-grid">
                <div>
                  <span>Nota fiscal</span>
                  <strong>{preview.numeroNota}</strong>
                </div>

                <div>
                  <span>Série</span>
                  <strong>{preview.serie}</strong>
                </div>

                <div>
                  <span>Valor total da NF</span>
                  <strong>{formatarMoeda(preview.valorTotal)}</strong>
                </div>

                <div>
                  <span>Total de produtos</span>
                  <strong>{produtos.length}</strong>
                </div>

                <div>
                  <span>Produtos vinculados</span>
                  <strong>{produtosVinculados}</strong>
                </div>

                <div>
                  <span>Quantidade recebida</span>
                  <strong>{totalRecebido}</strong>
                </div>
              </div>

              <div className="entrada-review-table">
                <div className="entrada-review-table-header">
                  <span>Produto ERP</span>
                  <span>Quantidade recebida</span>
                  <span>Validade</span>
                  <span>Valor na NF</span>
                </div>

                {produtos.map((item, index) => {
                  const produto = produtosERP.find(
                    (p) => p.id === item.produtoSelecionadoId
                  );

                  return (
                    <div
                      className="entrada-review-table-row"
                      key={`${item.codigoFornecedor}-${index}`}
                    >
                      <strong>{produto?.nome || "Não vinculado"}</strong>
                      <span>{item.quantidadeRecebida}</span>
                      <span>{produto?.possuiValidade ? (item.dataValidade || "Não informada") : "—"}</span>
                      <span>{formatarMoeda(item.valorTotal)}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="entrada-info">
              <AlertCircle size={18} />

              <span>
                Ao confirmar, o backend registrará a entrada e atualizará
                o estoque. Essa operação não deve ser interrompida.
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
                    <CheckCircle2 size={18} />
                    Confirmar entrada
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
