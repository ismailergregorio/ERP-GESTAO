import { Navigate, Route, Routes } from "react-router-dom";
import { DashboardPage } from "../pages/Dashboard/DashboardPage";
import { ProdutosPage } from "../pages/Produtos/ProdutosPage";
import { CategoriasPage } from "../pages/Categorias/CategoriasPage";
import { PageHeader } from "../components/ui/PageHeader";
import CreateProduto from "../pages/Produtos/CreateProduto";
import CreateCategoria from "../pages/Categorias/CreateCategoria";
function ComingSoon({ name }: { name: string }) {
  return (
    <>
      <PageHeader
        title={name}
        description={`Área de ${name.toLowerCase()} do ERP V2.`}
      />
      <section className="panel empty-state">
        <p>Este módulo será implementado na próxima etapa.</p>
      </section>
    </>
  );
}
export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<DashboardPage />} />
      <Route path="/produtos" element={<ProdutosPage />} />
      <Route path="/categorias" element={<CategoriasPage />} />
      <Route path="/estoque" element={<ComingSoon name="Estoque" />} />
      <Route path="/compras" element={<ComingSoon name="Compras" />} />
      <Route path="/clientes" element={<ComingSoon name="Clientes" />} />
      <Route
        path="/fornecedores"
        element={<ComingSoon name="Fornecedores" />}
      />
      <Route path="/financeiro" element={<ComingSoon name="Financeiro" />} />
      <Route path="/relatorios" element={<ComingSoon name="Relatórios" />} />
      <Route
        path="/configuracoes"
        element={<ComingSoon name="Configurações" />}
      />
      <Route
        path="/createProduto" element={<CreateProduto/>}
      />
      <Route
        path="/createCategoria" element={<CreateCategoria/>}
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
