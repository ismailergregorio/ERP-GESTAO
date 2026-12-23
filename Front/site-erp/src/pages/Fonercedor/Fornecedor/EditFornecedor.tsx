import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { useNavigate, NavLink, useParams } from "react-router-dom";
import { toast } from "react-toastify";

import {
  ArrowLeft,
  Save,
  Loader2,
  Building2,
  FileText,
  Plus,
  Upload,
  User,
  MapPin,
  FileCheck,
  Pencil,
} from "lucide-react";

import { PageHeader } from "../../../components/ui/PageHeader";
import { listarCategoriasFornecedores } from "../../../services/categoriaFornecedorService";

import {
  importarXmlFornecedor,
  buscarFornecedor,
  atualizarFornecedor,
} from "../../../services/fornecedorService";

import type { CategoriaFornecedor } from "../../../types/categoriaFornecedor";

import type {
  FornecedorForm,
  FornecedorPreview,
  CreateFornecedorRequest,
} from "../../../types/fornecedor";

import "./fornecedor.css"

type ModoCadastro = "manual" | "xml";

// Limites definidos conforme a tabela fornecedores do PostgreSQL.
const LIMITES_CAMPOS: Record<string, number> = {
  documento: 14,
  razaoSocial: 200,
  nomeFantasia: 200,
  inscricaoEstadual: 30,
  inscricaoMunicipal: 30,
  cnae: 10,
  cep: 8,
  logradouro: 200,
  numero: 30,
  complemento: 100,
  bairro: 100,
  municipio: 100,
  codigoIbge: 10,
  uf: 2,
  pais: 100,
  telefone: 30,
  email: 150,
  nomeContato: 150,
};

const formularioInicial: FornecedorForm = {
  documento: "",
  razaoSocial: "",
  nomeFantasia: "",
  inscricaoEstadual: "",
  inscricaoMunicipal: "",
  cnae: "",
  crt: 0,
  cep: "",
  logradouro: "",
  numero: "",
  complemento: "",
  bairro: "",
  municipio: "",
  codigoIbge: "",
  uf: "",
  pais: "Brasil",
  telefone: "",
  email: "",
  nomeContato: "",
  categoriaId: 0,
};

// Normaliza e limita os campos conforme o banco.
function normalizarCampo(nome: string, valor: string): string {
  let resultado = String(valor ?? "");

  // CPF/CNPJ, CEP, CNAE e código IBGE: somente números.
  if (
    ["documento", "cep", "cnae", "codigoIbge"].includes(nome)
  ) {
    resultado = resultado.replace(/\D/g, "");
  }

  // UF: somente letras e maiúsculas.
  if (nome === "uf") {
    resultado = resultado.replace(/[^a-zA-Z]/g, "").toUpperCase();
  }

  const limite = LIMITES_CAMPOS[nome];

  if (limite) {
    resultado = resultado.slice(0, limite);
  }

  return resultado;
}

export default function EditFornecedor() {
  const navigate = useNavigate();

  const { id } = useParams<{ id: string }>();
  const fornecedorId = Number(id);

  const [modoCadastro, setModoCadastro] = useState<ModoCadastro>("manual");

  const [form, setForm] = useState<FornecedorForm>({
    ...formularioInicial,
  });

  const [categorias, setCategorias] = useState<CategoriaFornecedor[]>([]);
  const [loadingCategorias, setLoadingCategorias] = useState(true);

  const [arquivo, setArquivo] = useState<File | null>(null);
  const [importando, setImportando] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [xmlImportado, setXmlImportado] = useState(false);

  // Carrega o fornecedor e as categorias ao abrir a página.
  useEffect(() => {
    if (!id || !Number.isInteger(fornecedorId) || fornecedorId <= 0) {
      toast.error("Identificador do fornecedor inválido.");
      navigate("/fornecedor");
      return;
    }

    carregarDados();
  }, [id]);

  async function carregarDados() {
    try {
      setLoadingCategorias(true);

      const [fornecedor, dadosCategorias] = await Promise.all([
        buscarFornecedor(fornecedorId),
        listarCategoriasFornecedores(),
      ]);

      // Preenche o formulário com os dados retornados pela API.
      setForm({
        documento: normalizarCampo("documento", fornecedor.documento ?? ""),
        razaoSocial: normalizarCampo("razaoSocial", fornecedor.razaoSocial ?? ""),
        nomeFantasia: normalizarCampo("nomeFantasia", fornecedor.nomeFantasia ?? ""),
        inscricaoEstadual: normalizarCampo(
          "inscricaoEstadual",
          fornecedor.inscricaoEstadual ?? ""
        ),
        inscricaoMunicipal: normalizarCampo(
          "inscricaoMunicipal",
          fornecedor.inscricaoMunicipal ?? ""
        ),
        cnae: normalizarCampo("cnae", fornecedor.cnae ?? ""),
        crt: Number(fornecedor.crt ?? 0),
        cep: normalizarCampo("cep", fornecedor.cep ?? ""),
        logradouro: normalizarCampo("logradouro", fornecedor.logradouro ?? ""),
        numero: normalizarCampo("numero", fornecedor.numero ?? ""),
        complemento: normalizarCampo("complemento", fornecedor.complemento ?? ""),
        bairro: normalizarCampo("bairro", fornecedor.bairro ?? ""),
        municipio: normalizarCampo("municipio", fornecedor.municipio ?? ""),
        codigoIbge: normalizarCampo("codigoIbge", fornecedor.codigoIbge ?? ""),
        uf: normalizarCampo("uf", fornecedor.uf ?? ""),
        pais: normalizarCampo("pais", fornecedor.pais ?? "Brasil"),
        telefone: normalizarCampo("telefone", fornecedor.telefone ?? ""),
        email: normalizarCampo("email", fornecedor.email ?? ""),
        nomeContato: normalizarCampo("nomeContato", fornecedor.nomeContato ?? ""),
        categoriaId: Number(fornecedor.categoriaId ?? 0),
      });

      // Mantém também a categoria atual caso ela esteja inativa.
      setCategorias(
        dadosCategorias.filter(
          (categoria) =>
            categoria.ativo || categoria.id === fornecedor.categoriaId
        )
      );
    } catch (error) {
      console.error("Erro ao carregar fornecedor:", error);

      const mensagem = (
        error as {
          response?: {
            data?: {
              message?: string;
            };
          };
        }
      )?.response?.data?.message;

      toast.error(mensagem || "Não foi possível carregar os dados do fornecedor.");

      navigate("/fornecedor");
    } finally {
      setLoadingCategorias(false);
    }
  }

  // Importa o XML e normaliza todos os campos recebidos.
  async function carregarXml(event: ChangeEvent<HTMLInputElement>) {
    const arquivoSelecionado = event.target.files?.[0];

    if (!arquivoSelecionado) return;

    if (!arquivoSelecionado.name.toLowerCase().endsWith(".xml")) {
      toast.warning("Selecione um arquivo XML válido.");
      event.target.value = "";
      return;
    }

    try {
      setArquivo(arquivoSelecionado);
      setImportando(true);
      setXmlImportado(false);

      const dados: FornecedorPreview =
        await importarXmlFornecedor(arquivoSelecionado);

      setForm((prev) => ({
        ...prev,

        documento: normalizarCampo("documento", dados.documento ?? ""),
        razaoSocial: normalizarCampo("razaoSocial", dados.razaoSocial ?? ""),
        nomeFantasia: normalizarCampo("nomeFantasia", dados.nomeFantasia ?? ""),

        inscricaoEstadual: normalizarCampo(
          "inscricaoEstadual",
          dados.inscricaoEstadual ?? ""
        ),

        inscricaoMunicipal: normalizarCampo(
          "inscricaoMunicipal",
          dados.inscricaoMunicipal ?? ""
        ),

        cnae: normalizarCampo("cnae", dados.cnae ?? ""),
        crt: Number(dados.crt ?? 0),
        cep: normalizarCampo("cep", dados.cep ?? ""),
        logradouro: normalizarCampo("logradouro", dados.logradouro ?? ""),
        numero: normalizarCampo("numero", dados.numero ?? ""),
        complemento: normalizarCampo("complemento", dados.complemento ?? ""),
        bairro: normalizarCampo("bairro", dados.bairro ?? ""),
        municipio: normalizarCampo("municipio", dados.municipio ?? ""),
        codigoIbge: normalizarCampo("codigoIbge", dados.codigoIbge ?? ""),
        uf: normalizarCampo("uf", dados.uf ?? ""),
        pais: normalizarCampo("pais", dados.pais ?? "Brasil"),
        telefone: normalizarCampo("telefone", dados.telefone ?? ""),
        email: normalizarCampo("email", dados.email ?? ""),
        nomeContato: normalizarCampo("nomeContato", dados.nomeContato ?? ""),

        // A categoria continua sendo selecionada pelo usuário.
        categoriaId: prev.categoriaId,
      }));

      setXmlImportado(true);

      toast.success("Dados extraídos do XML com sucesso!");
    } catch (error) {
      console.error("Erro ao importar XML:", error);

      const mensagem = (
        error as {
          response?: {
            data?: {
              message?: string;
            };
          };
        }
      )?.response?.data?.message;

      toast.error(mensagem || "Não foi possível extrair os dados do XML.");

      setArquivo(null);
      setXmlImportado(false);
    } finally {
      setImportando(false);
      event.target.value = "";
    }
  }

  // Atualiza os campos aplicando os limites e as regras de cada um.
  function handleChange(
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) {
    const { name, value } = event.target;

    setForm((prev) => ({
      ...prev,
      [name]:
        name === "categoriaId" || name === "crt"
          ? Number(value)
          : normalizarCampo(name, value),
    }));
  }

  // Alterna entre cadastro manual e importação XML sem apagar os dados atuais.
  function alterarModo(modo: ModoCadastro) {
    setModoCadastro(modo);
    setArquivo(null);
    setXmlImportado(false);
  }

  // Valida os dados antes de atualizar.
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const documento = normalizarCampo(
      "documento",
      String(form.documento ?? "")
    );

    const cep = normalizarCampo("cep", String(form.cep ?? ""));
    const uf = normalizarCampo("uf", String(form.uf ?? ""));

    const razaoSocial = String(form.razaoSocial ?? "").trim();
    const logradouro = String(form.logradouro ?? "").trim();
    const municipio = String(form.municipio ?? "").trim();
    const email = String(form.email ?? "").trim();

    // Documento obrigatório.
    if (!documento) {
      toast.warning("Informe o CNPJ ou CPF do fornecedor.");
      return;
    }

    // CPF possui 11 dígitos e CNPJ possui 14.
    if (documento.length !== 11 && documento.length !== 14) {
      toast.warning(
        "O CPF deve possuir 11 dígitos ou o CNPJ 14 dígitos."
      );
      return;
    }

    // Razão social obrigatória.
    if (!razaoSocial) {
      toast.warning("Informe a razão social.");
      return;
    }

    if (razaoSocial.length > 200) {
      toast.warning("A razão social permite no máximo 200 caracteres.");
      return;
    }

    // Categoria obrigatória.
    if (!form.categoriaId) {
      toast.warning("Selecione uma categoria para o fornecedor.");
      return;
    }

    // Endereço obrigatório.
    if (!cep || !logradouro || !municipio) {
      toast.warning("Preencha os dados principais do endereço.");
      return;
    }

    // CEP deve possuir 8 dígitos.
    if (cep.length !== 8) {
      toast.warning("O CEP deve possuir exatamente 8 dígitos.");
      return;
    }

    // UF, quando informada, deve possuir duas letras.
    if (uf && uf.length !== 2) {
      toast.warning("A UF deve possuir exatamente 2 letras.");
      return;
    }

    // Validação do e-mail.
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.warning("Informe um endereço de e-mail válido.");
      return;
    }

    try {
      setSalvando(true);

      // Monta o JSON com os dados normalizados.
      const payload: CreateFornecedorRequest = {
        documento,
        razaoSocial,

        nomeFantasia: normalizarCampo(
          "nomeFantasia",
          String(form.nomeFantasia ?? "").trim()
        ),

        inscricaoEstadual: normalizarCampo(
          "inscricaoEstadual",
          String(form.inscricaoEstadual ?? "").trim()
        ),

        inscricaoMunicipal: normalizarCampo(
          "inscricaoMunicipal",
          String(form.inscricaoMunicipal ?? "").trim()
        ),

        cnae: normalizarCampo("cnae", String(form.cnae ?? "")),

        crt: Number(form.crt ?? 0),

        cep,
        logradouro,

        numero: normalizarCampo(
          "numero",
          String(form.numero ?? "").trim()
        ),

        complemento: normalizarCampo(
          "complemento",
          String(form.complemento ?? "").trim()
        ),

        bairro: normalizarCampo(
          "bairro",
          String(form.bairro ?? "").trim()
        ),

        municipio,

        codigoIbge: normalizarCampo(
          "codigoIbge",
          String(form.codigoIbge ?? "")
        ),

        uf,

        pais: normalizarCampo(
          "pais",
          String(form.pais ?? "").trim()
        ),

        telefone: normalizarCampo(
          "telefone",
          String(form.telefone ?? "").trim()
        ),

        email: normalizarCampo("email", email),

        nomeContato: normalizarCampo(
          "nomeContato",
          String(form.nomeContato ?? "").trim()
        ),

        categoriaId: Number(form.categoriaId),
      };

      // Atualiza o fornecedor existente.
      await atualizarFornecedor(fornecedorId, payload);

      toast.success("Fornecedor atualizado com sucesso!");

      navigate("/fornecedor");
    } catch (error) {
      console.error("Erro ao atualizar fornecedor:", error);

      const mensagem = (
        error as {
          response?: {
            data?: {
              message?: string;
            };
          };
        }
      )?.response?.data?.message;

      toast.error(mensagem || "Erro ao atualizar fornecedor.");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Editar fornecedor"
        description="Atualize os dados cadastrais do fornecedor."
        action={
          <NavLink to="/fornecedores" className="primary-button">
            <Plus size={17} />
            Listar fornecedores
          </NavLink>
        }
      />

      <div className="create-produto">
        <div className="cp-header">
          <div className="cp-icon">
            <Building2 size={27} />
          </div>

          <div>
            <h1>Editar Fornecedor</h1>
            <p>
              Atualize os dados do fornecedor ou importe informações de uma
              NF-e.
            </p>
          </div>
        </div>

        <form className="cp-card" onSubmit={handleSubmit}>
          {/* Forma de cadastro */}
          <div className="cp-section">
            <FileCheck size={19} />
            Forma de cadastro
          </div>

          <div className="supplier-mode-options">
            <button
              type="button"
              className={`supplier-mode-card ${
                modoCadastro === "manual" ? "selected" : ""
              }`}
              onClick={() => alterarModo("manual")}
              disabled={salvando || importando}
            >
              <Pencil size={23} />
              <strong>Cadastro manual</strong>
              <span>Preencher os dados do fornecedor.</span>
            </button>

            <button
              type="button"
              className={`supplier-mode-card ${
                modoCadastro === "xml" ? "selected" : ""
              }`}
              onClick={() => alterarModo("xml")}
              disabled={salvando || importando}
            >
              <Upload size={23} />
              <strong>Importar XML</strong>
              <span>Extrair automaticamente os dados da NF-e.</span>
            </button>
          </div>

          {/* Importação XML */}
          {modoCadastro === "xml" && (
            <div className="supplier-xml-area">
              <div className="supplier-xml-info">
                <FileText size={23} />

                <div>
                  <strong>Importação de Nota Fiscal</strong>
                  <p>
                    Selecione o arquivo XML da NF-e para preencher os dados
                    automaticamente.
                  </p>
                </div>
              </div>

              <label className="supplier-upload">
                <Upload size={20} />

                <span>
                  {arquivo ? arquivo.name : "Selecionar arquivo XML"}
                </span>

                <input
                  type="file"
                  accept=".xml,text/xml,application/xml"
                  onChange={carregarXml}
                  disabled={importando || salvando}
                />
              </label>

              {importando && (
                <div className="supplier-import-status">
                  <Loader2 size={17} />
                  Extraindo dados do XML...
                </div>
              )}

              {xmlImportado && (
                <div className="supplier-import-status success">
                  <FileCheck size={17} />
                  XML importado. Confira e edite os dados abaixo.
                </div>
              )}
            </div>
          )}

          {/* Dados cadastrais */}
          <div className="cp-section">
            <Building2 size={19} />
            Dados cadastrais
          </div>

          <div className="cp-grid">
            <div className="cp-field">
              <label>CNPJ / CPF *</label>
              <input
                name="documento"
                value={form.documento}
                onChange={handleChange}
                placeholder="Digite CPF ou CNPJ"
                maxLength={14}
                inputMode="numeric"
                required
              />
            </div>

            <div className="cp-field">
              <label>Razão social *</label>
              <input
                name="razaoSocial"
                value={form.razaoSocial}
                onChange={handleChange}
                placeholder="Razão social do fornecedor"
                maxLength={200}
                required
              />
            </div>

            <div className="cp-field">
              <label>Nome fantasia</label>
              <input
                name="nomeFantasia"
                value={form.nomeFantasia}
                onChange={handleChange}
                placeholder="Nome fantasia"
                maxLength={200}
              />
            </div>

            <div className="cp-field">
              <label>Inscrição estadual</label>
              <input
                name="inscricaoEstadual"
                value={form.inscricaoEstadual}
                onChange={handleChange}
                placeholder="Inscrição estadual"
                maxLength={30}
              />
            </div>

            <div className="cp-field">
              <label>Inscrição municipal</label>
              <input
                name="inscricaoMunicipal"
                value={form.inscricaoMunicipal}
                onChange={handleChange}
                placeholder="Inscrição municipal"
                maxLength={30}
              />
            </div>

            <div className="cp-field">
              <label>CNAE</label>
              <input
                name="cnae"
                value={form.cnae}
                onChange={handleChange}
                placeholder="Código CNAE"
                maxLength={10}
                inputMode="numeric"
              />
            </div>

            <div className="cp-field">
              <label>CRT</label>
              <select
                name="crt"
                value={form.crt}
                onChange={handleChange}
              >
                <option value={0}>Selecione o CRT</option>
                <option value={1}>1 - Simples Nacional</option>
                <option value={2}>
                  2 - Simples Nacional - excesso de sublimite
                </option>
                <option value={3}>3 - Regime Normal</option>
              </select>
            </div>

            <div className="cp-field">
              <label>Categoria do fornecedor *</label>
              <select
                name="categoriaId"
                value={form.categoriaId}
                onChange={handleChange}
                required
                disabled={loadingCategorias}
              >
                <option value={0}>
                  {loadingCategorias
                    ? "Carregando categorias..."
                    : "Selecione uma categoria"}
                </option>

                {categorias.map((categoria) => (
                  <option key={categoria.id} value={categoria.id}>
                    {categoria.nome}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Endereço */}
          <div className="cp-section">
            <MapPin size={19} />
            Endereço do fornecedor
          </div>

          <div className="cp-grid">
            <div className="cp-field">
              <label>CEP *</label>
              <input
                name="cep"
                value={form.cep}
                onChange={handleChange}
                placeholder="CEP"
                maxLength={8}
                inputMode="numeric"
                required
              />
            </div>

            <div className="cp-field">
              <label>Logradouro *</label>
              <input
                name="logradouro"
                value={form.logradouro}
                onChange={handleChange}
                placeholder="Rua, avenida..."
                maxLength={200}
                required
              />
            </div>

            <div className="cp-field">
              <label>Número</label>
              <input
                name="numero"
                value={form.numero}
                onChange={handleChange}
                placeholder="Número"
                maxLength={30}
              />
            </div>

            <div className="cp-field">
              <label>Complemento</label>
              <input
                name="complemento"
                value={form.complemento}
                onChange={handleChange}
                placeholder="Sala, galpão..."
                maxLength={100}
              />
            </div>

            <div className="cp-field">
              <label>Bairro</label>
              <input
                name="bairro"
                value={form.bairro}
                onChange={handleChange}
                placeholder="Bairro"
                maxLength={100}
              />
            </div>

            <div className="cp-field">
              <label>Município *</label>
              <input
                name="municipio"
                value={form.municipio}
                onChange={handleChange}
                placeholder="Cidade"
                maxLength={100}
                required
              />
            </div>

            <div className="cp-field">
              <label>Código IBGE</label>
              <input
                name="codigoIbge"
                value={form.codigoIbge}
                onChange={handleChange}
                placeholder="Código IBGE"
                maxLength={10}
                inputMode="numeric"
              />
            </div>

            <div className="cp-field">
              <label>UF</label>
              <input
                name="uf"
                value={form.uf}
                onChange={handleChange}
                placeholder="UF"
                maxLength={2}
              />
            </div>

            <div className="cp-field">
              <label>País</label>
              <input
                name="pais"
                value={form.pais}
                onChange={handleChange}
                placeholder="País"
                maxLength={100}
              />
            </div>
          </div>

          {/* Contato */}
          <div className="cp-section">
            <User size={19} />
            Informações de contato
          </div>

          <div className="cp-grid">
            <div className="cp-field">
              <label>Telefone</label>
              <input
                name="telefone"
                value={form.telefone}
                onChange={handleChange}
                placeholder="Telefone"
                maxLength={30}
              />
            </div>

            <div className="cp-field">
              <label>E-mail</label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="contato@fornecedor.com.br"
                maxLength={150}
              />
            </div>

            <div className="cp-field cp-full">
              <label>Nome do contato</label>
              <input
                name="nomeContato"
                value={form.nomeContato}
                onChange={handleChange}
                placeholder="Nome da pessoa de contato"
                maxLength={150}
              />
            </div>
          </div>

          {/* Ações */}
          <div className="cp-actions">
            <button
              type="button"
              className="cp-button cp-cancel"
              onClick={() => navigate("/fornecedor")}
              disabled={salvando || importando}
            >
              <ArrowLeft size={17} />
              Cancelar
            </button>

            <button
              type="submit"
              className="cp-button cp-save"
              disabled={salvando || importando || loadingCategorias}
            >
              {salvando ? (
                <>
                  <Loader2 size={17} />
                  Atualizando...
                </>
              ) : (
                <>
                  <Save size={17} />
                  Atualizar fornecedor
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
