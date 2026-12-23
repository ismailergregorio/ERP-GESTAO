
import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  Boxes,
  ChartNoAxesCombined,
  ChevronDown,
  ClipboardList,
  House,
  Layers3,
  Package,
  Settings,
  ShoppingCart,
  Truck,
  Users,
  Wallet,
  Menu,
  X,
} from "lucide-react";

import "./sideBar.css";

const links = [
  {
    to: "/",
    label: "Dashboard",
    icon: House,
    end: true,
  },
  {
    label: "Produtos",
    icon: Package,
    children: [
      { to: "/produtos", label: "Listar produtos" },
      { to: "/categorias", label: "Categorias Produtos" },
    ],
  },
  {
    label: "Nfe",
    icon: Truck,
    children: [
      { to: "/produtosNFe", label: "Produtos NFe" },
    ],
  },
  {
    label: "Estoque",
    icon: Boxes,
    children: [
      { to: "/estoque", label: "Visão geral" },
      { to: "/estoque/entradas", label: "Entradas" },
      { to: "/estoque/saidas", label: "Saídas" },
      { to: "/estoque/movimentacoes", label: "Movimentações" },
    ],
  },
  {
    label: "Compras",
    icon: ShoppingCart,
    children: [
      { to: "/compras", label: "Pedidos de compra" },
      { to: "/compras/fornecedores", label: "Fornecedores" },
    ],
  },
  {
    to: "/clientes",
    label: "Clientes",
    icon: Users,
  },
  {
    to: "/fornecedores",
    label: "Fornecedores",
    icon: Truck,
    children: [
      { to: "/categoriasFornecedores", label: "Listar Categorias Fornecedor" },
      { to: "/fornecedor", label: "Listar Fornecedor" },
    ],
  },
  {
    label: "Financeiro",
    icon: Wallet,
    children: [
      { to: "/financeiro", label: "Visão geral" },
      { to: "/financeiro/contas-pagar", label: "Contas a pagar" },
      { to: "/financeiro/contas-receber", label: "Contas a receber" },
    ],
  },
  {
    to: "/relatorios",
    label: "Relatórios",
    icon: ChartNoAxesCombined,
  },
  {
    to: "/configuracoes",
    label: "Configurações",
    icon: Settings,
  },
];

export function Sidebar() {
  const location = useLocation();

  const [expanded, setExpanded] = useState<string[]>([]);
  const [mobileOpen, setMobileOpen] = useState(false);

  function toggleMenu(label: string) {
    setExpanded((prev) =>
      prev.includes(label)
        ? prev.filter((item) => item !== label)
        : [...prev, label]
    );
  }

  function closeMobileMenu() {
    setMobileOpen(false);
  }

  return (
    <>
      {/* Botão mobile */}
      <button
        type="button"
        className="sidebar-mobile-toggle"
        onClick={() => setMobileOpen((prev) => !prev)}
        aria-label={mobileOpen ? "Fechar menu" : "Abrir menu"}
        aria-expanded={mobileOpen}
      >
        {mobileOpen ? <X size={23} /> : <Menu size={23} />}
      </button>

      {/* Fundo escuro */}
      {mobileOpen && (
        <div
          className="sidebar-overlay"
          onClick={closeMobileMenu}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}
      >
        <div className="brand">
          <Layers3 size={34} />
          <span>
            ERP <b>V2</b>
          </span>
        </div>

        <nav>
          {links.map(({ to, label, icon: Icon, end, children }) => {
            const hasChildren = !!children?.length;

            const isChildActive = children?.some(
              (child) =>
                location.pathname === child.to ||
                (child.to !== "/" &&
                  location.pathname.startsWith(child.to + "/"))
            );

            const isOpen =
              expanded.includes(label) || !!isChildActive;

            if (!hasChildren) {
              return (
                <NavLink
                  key={to}
                  to={to!}
                  end={end}
                  onClick={closeMobileMenu}
                  className={({ isActive }) =>
                    `nav-link ${isActive ? "active" : ""}`
                  }
                >
                  <Icon size={20} />
                  <span>{label}</span>
                </NavLink>
              );
            }

            return (
              <div className="nav-group" key={label}>
                <button
                  type="button"
                  className={`nav-link nav-parent ${
                    isChildActive ? "active" : ""
                  }`}
                  onClick={() => toggleMenu(label)}
                  aria-expanded={isOpen}
                >
                  <Icon size={20} />
                  <span>{label}</span>

                  <ChevronDown
                    size={16}
                    className={`nav-chevron ${
                      isOpen ? "rotated" : ""
                    }`}
                  />
                </button>

                <div
                  className={`submenu ${
                    isOpen ? "submenu-open" : ""
                  }`}
                >
                  {children!.map((child) => (
                    <NavLink
                      key={child.to}
                      to={child.to}
                      end
                      onClick={closeMobileMenu}
                      className={({ isActive }) =>
                        `submenu-link ${
                          isActive ? "active" : ""
                        }`
                      }
                    >
                      <span className="submenu-dot" />
                      {child.label}
                    </NavLink>
                  ))}
                </div>
              </div>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <ClipboardList size={17} />
          Gestão inteligente
        </div>
      </aside>
    </>
  );
}
