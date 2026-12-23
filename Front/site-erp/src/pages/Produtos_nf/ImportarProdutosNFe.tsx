
import { useRef, useState, type ChangeEvent } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  ArrowLeft,
  Upload,
  FileText,
  FileCheck,
  Package,
  Trash2,
  CheckCircle,
  Loader2,
  RefreshCw,
} from "lucide-react";

import { PageHeader } from "../../components/ui/PageHeader";
import {
  importarXmlProdutosNFePreview,
  importarXmlProdutosNFe,
} from "../../services/produtoNFeService";

import type {
  ProdutoNFePreview,
  ProdutoNFePreviewItem,
} from "../../types/produtoNFe";

import "./style.css"

export default function ImportarProdutosNFe() {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);

  const [arquivo, setArquivo] = useState<File | null>(null);
  const [preview, setPreview] = useState<ProdutoNFePreview | null>(null);

  const [carregandoPreview, setCarregandoPreview] = useState(false);
  const [importando, setImportando] = useState(false);

  function handleSelecionarArquivo(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const selecionado = event.target.files?.[0];

    if (!selecionado) return;

    if (!selecionado.name.toLowerCase().endsWith(".xml")) {
      toast.error("Selecione um arquivo XML válido.");
      event.target.value = "";
      return;
    }

    setArquivo(selecionado);
    setPreview(null);
  }

  function removerArquivo() {
    setArquivo(null);
    setPreview(null);

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  async function handleVisualizarPreview() {
    if (!arquivo) {
      toast.warning("Selecione um arquivo XML primeiro.");
      return;
    }

    try {
      setCarregandoPreview(true);

      const resultado = await importarXmlProdutosNFePreview(arquivo);

      if (!resultado.produtos || resultado.produtos.length === 0) {
        setPreview(null);
        toast.warning("Nenhum produto foi encontrado neste XML.");
        return;
      }

      setPreview(resultado);
      toast.success("Prévia do XML carregada com sucesso.");
    } catch (error) {
      console.error("Erro ao visualizar XML:", error);
      toast.error("Não foi possível processar o XML. Verifique o arquivo.");
      setPreview(null);
    } finally {
      setCarregandoPreview(false);
    }
  }

  async function handleImportar() {
    if (!arquivo || !preview) {
      toast.warning("Visualize o XML antes de confirmar a importação.");
      return;
    }

    const confirmar = window.confirm(
      `Deseja importar ${preview.produtos.length} produto(s) da NF-e ${preview.numeroNota}?`
    );

    if (!confirmar) return;

    try {
      setImportando(true);

      const resultado = await importarXmlProdutosNFe(arquivo);

      toast.success(
        `${resultado.length} produto(s) importado(s) com sucesso!`
      );

      navigate("/produtosNFe");
    } catch (error) {
      console.error("Erro ao importar produtos:", error);
      toast.error("Não foi possível importar os produtos do XML.");
    } finally {
      setImportando(false);
    }
  }

  function formatarMoeda(valor: number) {
    return Number(valor || 0).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }

  function formatarQuantidade(valor: number) {
    return Number(valor || 0).toLocaleString("pt-BR", {
      maximumFractionDigits: 4,
    });
  }

  return (
    <div className="page-container">
      <PageHeader
        title="Importar produtos da NF-e"
        description="Importe os produtos de uma nota fiscal eletrônica para o ERP."
      />

      <div className="import-nfe-container">
        {/* Etapas */}
        <div className="import-nfe-steps">
          <div className="import-nfe-step active">
            <div className="import-nfe-step-number">1</div>
            <div>
              <strong>Selecionar XML</strong>
              <span>Enviar arquivo da NF-e</span>
            </div>
          </div>

          <div className={`import-nfe-step ${preview ? "active" : ""}`}>
            <div className="import-nfe-step-number">
              {preview ? <CheckCircle size={17} /> : "2"}
            </div>
            <div>
              <strong>Conferir produtos</strong>
              <span>Visualizar dados extraídos</span>
            </div>
          </div>

          <div className="import-nfe-step">
            <div className="import-nfe-step-number">3</div>
            <div>
              <strong>Confirmar importação</strong>
              <span>Enviar dados para o ERP</span>
            </div>
          </div>
        </div>

        {/* Seleção do XML */}
        <section className="import-nfe-card">
          <div className="import-nfe-section-title">
            <div className="import-nfe-title-icon">
              <FileText size={20} />
            </div>

            <div>
              <h3>Arquivo da nota fiscal</h3>
              <p>Selecione o XML que contém os produtos da NF-e.</p>
            </div>
          </div>

          <div className="import-nfe-upload">
            <div className="import-nfe-upload-icon">
              <Upload size={30} />
            </div>

            <strong>Selecione o arquivo XML da NF-e</strong>

            <span>
              Escolha um arquivo XML salvo no seu computador.
            </span>

            <input
              ref={inputRef}
              type="file"
              accept=".xml,application/xml,text/xml"
              onChange={handleSelecionarArquivo}
              hidden
            />

            <button
              type="button"
              className="cp-button"
              onClick={() => inputRef.current?.click()}
              disabled={carregandoPreview || importando}
            >
              <Upload size={17} />
              Selecionar arquivo
            </button>
          </div>

          {arquivo && (
            <div className="import-nfe-file">
              <div className="import-nfe-file-icon">
                <FileCheck size={22} />
              </div>

              <div className="import-nfe-file-info">
                <strong>{arquivo.name}</strong>
                <span>
                  {(arquivo.size / 1024).toFixed(2)} KB
                </span>
              </div>

              <button
                type="button"
                className="import-nfe-remove"
                onClick={removerArquivo}
                disabled={carregandoPreview || importando}
                title="Remover arquivo"
              >
                <Trash2 size={18} />
              </button>
            </div>
          )}

          <div className="import-nfe-actions">
            <button
              type="button"
              className="cp-cancel"
              onClick={() => navigate("/produtosNFe")}
            >
              <ArrowLeft size={17} />
              Voltar
            </button>

            <button
              type="button"
              className="cp-button"
              onClick={handleVisualizarPreview}
              disabled={!arquivo || carregandoPreview || importando}
            >
              {carregandoPreview ? (
                <>
                  <Loader2 size={17} className="import-nfe-spinner" />
                  Processando XML...
                </>
              ) : (
                <>
                  <FileCheck size={17} />
                  Visualizar produtos
                </>
              )}
            </button>
          </div>
        </section>

        {/* Resultado da prévia */}
        {preview && (
          <section className="import-nfe-card import-nfe-result">
            <div className="import-nfe-section-title">
              <div className="import-nfe-title-icon success">
                <CheckCircle size={20} />
              </div>

              <div>
                <h3>Prévia da importação</h3>
                <p>
                  Confira os dados extraídos antes de enviar ao servidor.
                </p>
              </div>
            </div>

            {/* Dados da nota */}
            <div className="import-nfe-info-grid">
              <div className="import-nfe-info-item">
                <span>Fornecedor</span>
                <strong>{preview.razaoSocialFornecedor || "-"}</strong>
              </div>

              <div className="import-nfe-info-item">
                <span>CNPJ / CPF</span>
                <strong>{preview.documentoFornecedor || "-"}</strong>
              </div>

              <div className="import-nfe-info-item">
                <span>Número da nota</span>
                <strong>{preview.numeroNota || "-"}</strong>
              </div>

              <div className="import-nfe-info-item">
                <span>Série</span>
                <strong>{preview.serie || "-"}</strong>
              </div>

              <div className="import-nfe-info-item import-nfe-full">
                <span>Chave de acesso</span>
                <strong>{preview.chaveAcesso || "-"}</strong>
              </div>
            </div>

            {/* Produtos */}
            <div className="import-nfe-products-header">
              <div>
                <h3>
                  <Package size={19} />
                  Produtos encontrados
                </h3>
                <span>
                  {preview.produtos.length} produto(s) identificado(s) no XML
                </span>
              </div>
            </div>

            <div className="table-wrap">
              <table className="import-nfe-table">
                <thead>
                  <tr>
                    <th>Código</th>
                    <th>Descrição</th>
                    <th>EAN</th>
                    <th>NCM</th>
                    <th>CFOP</th>
                    <th>Unidade</th>
                    <th>Quantidade</th>
                    <th>Valor unitário</th>
                    <th>Valor total</th>
                  </tr>
                </thead>

                <tbody>
                  {preview.produtos.map(
                    (produto: ProdutoNFePreviewItem, index: number) => (
                      <tr key={`${produto.codigoFornecedor}-${index}`}>
                        <td>{produto.codigoFornecedor || "-"}</td>
                        <td>
                          <strong>{produto.descricao || "-"}</strong>
                        </td>
                        <td>{produto.ean || "-"}</td>
                        <td>{produto.ncm || "-"}</td>
                        <td>{produto.cfop || "-"}</td>
                        <td>{produto.unidade || "-"}</td>
                        <td>{formatarQuantidade(produto.quantidade)}</td>
                        <td>{formatarMoeda(produto.valorUnitario)}</td>
                        <td>
                          <strong>{formatarMoeda(produto.valorTotal)}</strong>
                        </td>
                      </tr>
                    )
                  )}
                </tbody>
              </table>
            </div>

            <div className="import-nfe-total">
              <div>
                <span>Quantidade de produtos</span>
                <strong>{preview.produtos.length}</strong>
              </div>

              <div>
                <span>Valor total dos produtos</span>
                <strong>
                  {formatarMoeda(
                    preview.produtos.reduce(
                      (total, produto) =>
                        total + Number(produto.valorTotal || 0),
                      0
                    )
                  )}
                </strong>
              </div>
            </div>

            <div className="import-nfe-approval">
              <div className="import-nfe-approval-message">
                <CheckCircle size={20} />
                <div>
                  <strong>Confira os dados antes de aprovar</strong>
                  <span>
                    Ao confirmar, o XML será enviado para o servidor,
                    onde os produtos serão salvos ou atualizados.
                  </span>
                </div>
              </div>

              <div className="import-nfe-actions">
                <button
                  type="button"
                  className="cp-cancel"
                  onClick={handleVisualizarPreview}
                  disabled={carregandoPreview || importando}
                >
                  <RefreshCw size={17} />
                  Atualizar prévia
                </button>

                <button
                  type="button"
                  className="cp-save"
                  onClick={handleImportar}
                  disabled={importando || carregandoPreview}
                >
                  {importando ? (
                    <>
                      <Loader2 size={17} className="import-nfe-spinner" />
                      Importando...
                    </>
                  ) : (
                    <>
                      <CheckCircle size={17} />
                      Aprovar e importar produtos
                    </>
                  )}
                </button>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
