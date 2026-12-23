
import { useState, type FormEvent } from "react";
import { toast } from "react-toastify";
import {
  ArrowLeft,
  Save,
  Loader2,
  Building2,
  FileText,
  Plus,
} from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { PageHeader } from "../../../components/ui/PageHeader";

import { criarCategoriaFornecedor } from "../../../services/categoriaFornecedorService";
import type { CreateCategoriaFornecedor } from "../../../types/categoriaFornecedor";

export default function CreateCategoriaFornecedor() {
  const navigate = useNavigate();

  const [salvando, setSalvando] = useState(false);

  const [form, setForm] = useState<CreateCategoriaFornecedor>({
    nome: "",
    descricao: "",
  });

  function handleChange(
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    const { name, value } = event.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form.nome.trim()) {
      toast.warning("Informe o nome da categoria.");
      return;
    }

    if (!form.descricao.trim()) {
      toast.warning("Informe a descrição da categoria.");
      return;
    }

    try {
      setSalvando(true);

      const payload: CreateCategoriaFornecedor = {
        nome: form.nome.trim(),
        descricao: form.descricao.trim(),
      };

      await criarCategoriaFornecedor(payload);

      toast.success("Categoria de fornecedor cadastrada com sucesso!");
      navigate("/categoriasFornecedores");
    } catch (error) {
      console.error("Erro ao cadastrar categoria de fornecedor:", error);
      toast.error("Erro ao cadastrar categoria de fornecedor.");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Categorias de Fornecedores"
        description="Cadastre e organize as categorias dos seus fornecedores."
        action={
          <NavLink
            to="/categoriasFornecedores"
            className="primary-button"
          >
            <Plus size={17} />
            Listar categorias
          </NavLink>
        }
      />

      <div className="create-produto">
        <div className="cp-header">
          <div className="cp-icon">
            <Building2 size={27} />
          </div>

          <div>
            <h1>Nova Categoria de Fornecedor</h1>
            <p>Cadastre uma nova categoria no ERP.</p>
          </div>
        </div>

        <form className="cp-card" onSubmit={handleSubmit}>
          <div className="cp-section">
            <Building2 size={19} />
            Informações da categoria
          </div>

          <div className="cp-grid">
            <div className="cp-field cp-full">
              <label>Nome da categoria *</label>

              <input
                type="text"
                name="nome"
                placeholder="Digite o nome da categoria"
                value={form.nome}
                onChange={handleChange}
                maxLength={150}
                required
              />
            </div>

            <div className="cp-field cp-full">
              <label>
                <FileText size={14} style={{ display: "inline" }} />
                {" "}Descrição *
              </label>

              <textarea
                name="descricao"
                placeholder="Descreva a categoria de fornecedor"
                value={form.descricao}
                onChange={handleChange}
                rows={4}
                maxLength={500}
                required
              />
            </div>
          </div>

          <div className="cp-actions">
            <button
              type="button"
              className="cp-button cp-cancel"
              onClick={() => navigate("/categoriasFornecedores")}
              disabled={salvando}
            >
              <ArrowLeft size={17} />
              Cancelar
            </button>

            <button
              type="submit"
              className="cp-button cp-save"
              disabled={salvando}
            >
              {salvando ? (
                <>
                  <Loader2 size={17} />
                  Salvando...
                </>
              ) : (
                <>
                  <Save size={17} />
                  Salvar categoria
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
