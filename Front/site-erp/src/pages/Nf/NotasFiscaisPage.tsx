import { useEffect, useMemo, useState } from "react";
import {
  Search,
  FileText,
  Eye,
  X,
  Loader2,
  Package,
  Building2,
  CalendarDays,
  Hash,
  RefreshCw,
} from "lucide-react";
import { toast } from "react-toastify";

import { PageHeader } from "../../components/ui/PageHeader";

import "./style.css";
import {
  buscarNotaFiscal,
  listarItensNotaFiscal,
  listarNotasFiscais,
  type NotaFiscal,
  type NotaFiscalItem,
} from "../../types/notasFiscaisService";

export default function NotasFiscaisPage() {
  const [notas, setNotas] = useState<NotaFiscal[]>([]);
  const [busca, setBusca] = useState("");

  const [notaSelecionada, setNotaSelecionada] = useState<NotaFiscal | null>(
    null,
  );

  const [itens, setItens] = useState<NotaFiscalItem[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [carregandoDetalhes, setCarregandoDetalhes] = useState(false);

  useEffect(() => {
    carregarNotas();
  }, []);

  async function carregarNotas() {
    try {
      setCarregando(true);
      const dados = await listarNotasFiscais();
      setNotas(dados);
    } catch (error) {
      console.error(error);
      toast.error("Não foi possível carregar as notas fiscais.");
    } finally {
      setCarregando(false);
    }
  }

  async function visualizarNota(id: number) {
    try {
      setCarregandoDetalhes(true);
      setNotaSelecionada(null);
      setItens([]);

      const [nota, produtos] = await Promise.all([
        buscarNotaFiscal(id),
        listarItensNotaFiscal(id),
      ]);

      setNotaSelecionada(nota);
      setItens(produtos);
    } catch (error) {
      console.error(error);
      toast.error("Não foi possível consultar a nota fiscal.");
    } finally {
      setCarregandoDetalhes(false);
    }
  }

  const notasFiltradas = useMemo(() => {
    const termo = busca.toLowerCase().trim();

    if (!termo) return notas;

    return notas.filter((nota) => {
      const fornecedor =
        nota.fornecedorNome || nota.razaoSocialFornecedor || "";

      return (
        String(nota.id).includes(termo) ||
        String(nota.numeroNf).toLowerCase().includes(termo) ||
        fornecedor.toLowerCase().includes(termo) ||
        String(nota.chaveAcesso || "").includes(termo)
      );
    });
  }, [notas, busca]);

  function formatarMoeda(valor?: number) {
    return Number(valor || 0).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }

  function formatarData(data?: string) {
    if (!data) return "-";

    const dataFormatada = new Date(data);

    if (Number.isNaN(dataFormatada.getTime())) return data;

    return dataFormatada.toLocaleDateString("pt-BR");
  }

  function obterFornecedor(nota: NotaFiscal) {
    return nota.fornecedorNome || nota.razaoSocialFornecedor || "-";
  }

  function obterStatus(nota: NotaFiscal) {
    return nota.status || "Ativa";
  }

  return (
    <>
      <PageHeader
        title="Notas Fiscais"
        description="Consulte as notas fiscais efetivamente lançadas no estoque."
      />

      <div className="nf-page">
        <div className="nf-panel">
          <div className="nf-toolbar">
            <div className="nf-search">
              <Search size={18} />

              <input
                type="text"
                placeholder="Pesquisar por NF, fornecedor ou chave de acesso..."
                value={busca}
                onChange={(event) => setBusca(event.target.value)}
              />
            </div>

            <div className="nf-toolbar-right">
              <span>{notasFiltradas.length} registro(s)</span>

              <button
                className="nf-refresh"
                onClick={carregarNotas}
                title="Atualizar"
              >
                <RefreshCw size={16} />
              </button>
            </div>
          </div>

          <div className="nf-table-wrap">
            <table className="nf-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nota fiscal</th>
                  <th>Fornecedor</th>
                  <th>Data de entrada</th>
                  <th>Valor total</th>
                  <th>Itens</th>
                  <th>Status</th>
                  <th>Ações</th>
                </tr>
              </thead>

              <tbody>
                {carregando ? (
                  <tr>
                    <td colSpan={8} className="nf-empty">
                      <Loader2 className="nf-spin" size={22} />
                      Carregando notas fiscais...
                    </td>
                  </tr>
                ) : notasFiltradas.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="nf-empty">
                      <FileText size={25} />
                      Nenhuma nota fiscal encontrada.
                    </td>
                  </tr>
                ) : (
                  notasFiltradas.map((nota) => (
                    <tr key={nota.id}>
                      <td>#{nota.id}</td>

                      <td>
                        <div className="nf-number">
                          <FileText size={17} />
                          <strong>{nota.numeroNf || "-"}</strong>
                          {nota.serieNf && <small>Série {nota.serieNf}</small>}
                        </div>
                      </td>

                      <td>{obterFornecedor(nota)}</td>

                      <td>
                        {formatarData(nota.dataEntrada || nota.dataCriacao)}
                      </td>

                      <td className="nf-value">
                        {formatarMoeda(nota.valorTotal)}
                      </td>

                      <td>{nota.quantidadeItens ?? 0}</td>

                      <td>
                        <span
                          className={`nf-status ${
                            obterStatus(nota).toLowerCase() === "ativa"
                              ? "active"
                              : "inactive"
                          }`}
                        >
                          {obterStatus(nota)}
                        </span>
                      </td>

                      <td>
                        <button
                          className="nf-action"
                          title="Visualizar nota fiscal"
                          onClick={() => visualizarNota(nota.id)}
                        >
                          <Eye size={17} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {carregandoDetalhes && (
        <div className="nf-modal-overlay">
          <div className="nf-modal-loading">
            <Loader2 className="nf-spin" size={30} />
            <span>Carregando dados da nota fiscal...</span>
          </div>
        </div>
      )}

      {notaSelecionada && (
        <div
          className="nf-modal-overlay"
          onClick={() => setNotaSelecionada(null)}
        >
          <div
            className="nf-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="nf-modal-header">
              <div>
                <div className="nf-modal-title-icon">
                  <FileText size={21} />
                </div>

                <div>
                  <h2>Nota Fiscal nº {notaSelecionada.numeroNf}</h2>
                  <p>Detalhes da entrada fiscal</p>
                </div>
              </div>

              <button
                className="nf-close"
                onClick={() => setNotaSelecionada(null)}
              >
                <X size={21} />
              </button>
            </div>

            <div className="nf-modal-content">
              <section className="nf-detail-section">
                <h3>
                  <Building2 size={18} />
                  Dados do fornecedor
                </h3>

                <div className="nf-detail-grid">
                  <div>
                    <span>Razão social</span>
                    <strong>{obterFornecedor(notaSelecionada)}</strong>
                  </div>

                  <div>
                    <span>CNPJ / CPF</span>
                    <strong>
                      {notaSelecionada.documentoFornecedor ||
                        notaSelecionada.fornecedorDocumento ||
                        "-"}
                    </strong>
                  </div>
                </div>
              </section>

              <section className="nf-detail-section">
                <h3>
                  <Hash size={18} />
                  Identificação da NF-e
                </h3>

                <div className="nf-detail-grid">
                  <div>
                    <span>Número</span>
                    <strong>{notaSelecionada.numeroNf || "-"}</strong>
                  </div>

                  <div>
                    <span>Série</span>
                    <strong>{notaSelecionada.serieNf || "-"}</strong>
                  </div>

                  <div className="nf-detail-full">
                    <span>Chave de acesso</span>
                    <strong className="nf-key">
                      {notaSelecionada.chaveAcesso || "-"}
                    </strong>
                  </div>

                  <div>
                    <span>Data de entrada</span>
                    <strong>
                      <CalendarDays size={15} />
                      {formatarData(
                        notaSelecionada.dataEntrada ||
                          notaSelecionada.dataCriacao,
                      )}
                    </strong>
                  </div>

                  <div>
                    <span>Valor total</span>
                    <strong>{formatarMoeda(notaSelecionada.valorTotal)}</strong>
                  </div>
                </div>
              </section>

              <section className="nf-detail-section">
                <h3>
                  <Package size={18} />
                  Produtos da nota ({itens.length})
                </h3>

                <div className="nf-items-table-wrap">
                  <table className="nf-items-table">
                    <thead>
                      <tr>
                        <th>Código</th>
                        <th>Nome do produto</th>
                        <th>Quantidade</th>
                        <th>Valor unitário</th>
                        <th>Total</th>
                      </tr>
                    </thead>

                    <tbody>
                      {itens.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="nf-empty">
                            Nenhum item encontrado.
                          </td>
                        </tr>
                      ) : (
                        itens.map((item, index) => (
                          <tr key={item.id ?? index}>
                            <td>{item.codigoFornecedor || "-"}</td>
                            <td><strong>{item.produtoNome || "Produto não identificado"}</strong></td>
                            <td>
                              {item.quantidadeRecebida ?? item.quantidade ?? 0}
                            </td>
                            <td>{formatarMoeda(item.valorUnitario)}</td>
                            <td>{formatarMoeda(item.valorTotal)}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>

            <div className="nf-modal-footer">
              <button
                className="nf-button-close"
                onClick={() => setNotaSelecionada(null)}
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
