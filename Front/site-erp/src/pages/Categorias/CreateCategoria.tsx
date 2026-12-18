
import { useState, type FormEvent } from "react";
import { toast } from "react-toastify";
import {
  ArrowLeft,
  Save,
  Loader2,
  PackagePlus,
  Boxes,
  FileText,
  Plus,
} from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { PageHeader } from "../../components/ui/PageHeader";
import { createCategory } from "../../services/categoryService";
import type { CreateCategory } from "../../types/category";

export default function CreateCategoria() {
  const navigate = useNavigate();

  const [salvando, setSalvando] = useState(false);

  const [form, setForm] = useState<CreateCategory>({
    nome: "",
    descricao: "",
    ativo: true,
  });

  function handleChange(
    event: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) {
    const { name, value } = event.target;

    setForm((prev) => ({
      ...prev,
      [name]: name === "ativo" ? value === "true" : value,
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

      const payload: CreateCategory = {
        nome: form.nome.trim(),
        descricao: form.descricao.trim(),
        ativo: form.ativo,
      };

      await createCategory(payload);

      toast.success("Categoria cadastrada com sucesso!");
      navigate("/categorias");
    } catch (error) {
      console.error("Erro ao cadastrar categoria:", error);

      toast.error("Erro ao cadastrar categoria.");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Categorias"
        description="Gerencie as categorias de produtos do seu negócio."
        action={
          <NavLink to="/categorias" className="primary-button">
            <Plus size={17} />
            Listar categorias
          </NavLink>
        }
      />

      <div className="create-produto">
        <div className="cp-header">
          <div className="cp-icon">
            <PackagePlus size={27} />
          </div>

          <div>
            <h1>Nova Categoria</h1>
            <p>Cadastre uma nova categoria no ERP.</p>
          </div>
        </div>

        <form className="cp-card" onSubmit={handleSubmit}>
          <div className="cp-section">
            <Boxes size={19} />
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
                placeholder="Descreva a categoria"
                value={form.descricao}
                onChange={handleChange}
                rows={4}
                maxLength={500}
                required
              />
            </div>

            <div className="cp-field cp-full">
              <label>Status da categoria *</label>

              <select
                name="ativo"
                value={String(form.ativo)}
                onChange={handleChange}
              >
                <option value="true">Ativo</option>
                <option value="false">Inativo</option>
              </select>
            </div>
          </div>

          <div className="cp-actions">
            <button
              type="button"
              className="cp-button cp-cancel"
              onClick={() => navigate("/categorias")}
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
