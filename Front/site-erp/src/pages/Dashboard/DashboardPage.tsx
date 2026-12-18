import Highcharts from "highcharts";
import HighchartsReact from "highcharts-react-official";
import {
  ArrowDown,
  ArrowUp,
  BarChart3,
  Boxes,
  CalendarDays,
  ChartColumnIncreasing,
  CircleDollarSign,
  ClipboardList,
  Package,
  ShoppingCart,
} from "lucide-react";
import { PageHeader } from "../../components/ui/PageHeader";
import type { DashboardKpi } from "../../types/dashboard";

const iconMap = {
  package: Package,
  wallet: CircleDollarSign,
  cart: ShoppingCart,
  chart: ChartColumnIncreasing,
};
const salesOptions: Highcharts.Options = {
  chart: {
    type: "column",
    height: 270,
    backgroundColor: "transparent",
    style: { fontFamily: "Inter, sans-serif" },
  },
  title: { text: undefined },
  credits: { enabled: false },
  legend: {
    align: "right",
    itemStyle: { color: "#52627a", fontWeight: "500" },
  },
  xAxis: {
    categories: [
      "Jan",
      "Fev",
      "Mar",
      "Abr",
      "Mai",
      "Jun",
      "Jul",
      "Ago",
      "Set",
      "Out",
      "Nov",
      "Dez",
    ],
    lineColor: "#dce3eb",
    tickColor: "#dce3eb",
    labels: { style: { color: "#63738a" } },
  },
  yAxis: {
    title: { text: undefined },
    gridLineColor: "#e9eef3",
    labels: { style: { color: "#63738a" } },
  },
  plotOptions: {
    column: { borderRadius: 4, pointPadding: 0.08, groupPadding: 0.12 },
  },
  series: [
    {
      type: "column",
      name: "Vendas",
      color: "#2E5B8B",
      data: [28, 33, 39, 43, 45, 55, 49, 64, 70, 75, 85, 96],
    },
    {
      type: "column",
      name: "Meta",
      color: "#1C9DAE",
      data: [21, 29, 35, 50, 42, 49, 58, 57, 58, 70, 76, 83],
    },
  ],
};
const stockOptions: Highcharts.Options = {
  chart: { type: "pie", height: 270, backgroundColor: "transparent" },
  title: { text: undefined },
  credits: { enabled: false },
  tooltip: { pointFormat: "<b>{point.percentage:.1f}%</b>" },
  plotOptions: {
    pie: {
      innerSize: "65%",
      borderWidth: 3,
      borderColor: "#fff",
      dataLabels: { enabled: false },
      showInLegend: true,
    },
  },
  legend: {
    align: "right",
    verticalAlign: "middle",
    layout: "vertical",
    itemMarginBottom: 12,
    itemStyle: { color: "#52627a", fontWeight: "500" },
  },
  series: [
    {
      type: "pie",
      name: "Estoque",
      data: [
        { name: "Eletrônicos", y: 38.5, color: "#2E5B8B" },
        { name: "Informática", y: 22.1, color: "#1C9DAE" },
        { name: "Acessórios", y: 18.6, color: "#93ACA4" },
        { name: "Outros", y: 20.8, color: "#12AC70" },
      ],
    },
  ],
};
function KpiCard({ item }: { item: DashboardKpi }) {
  const Icon = iconMap[item.icon];
  return (
    <article className={`kpi-card tone-${item.tone}`}>
      <div className="kpi-icon">
        <Icon size={23} />
      </div>
      <div className="kpi-content">
        <span>{item.label}</span>
        <strong>{item.value}</strong>
        <small>
          <span className="positive">
            <ArrowUp size={13} />
            {item.variation}
          </span>{" "}
          em relação ao mês anterior
        </small>
      </div>
    </article>
  );
}
export function DashboardPage() {
  // const { kpis, movements, loading } = useDashboard();
  return (
    <>
      <PageHeader
        title="Visão geral"
        description="Acompanhe os indicadores do seu negócio."
      />
      {/* <section className="kpi-grid">
        {kpis.map((item) => (
          <KpiCard key={item.label} item={item} />
        ))}
      </section> */}
      <section className="charts-grid">
        <article className="panel">
          <div className="panel-heading">
            <div>
              <BarChart3 size={20} />
              <h2>Vendas mensais</h2>
            </div>
          </div>
          <HighchartsReact highcharts={Highcharts} options={salesOptions} />
        </article>
        <article className="panel">
          <div className="panel-heading">
            <div>
              <Boxes size={20} />
              <h2>Distribuição de estoque</h2>
            </div>
          </div>
          <div className="donut-wrap">
            <HighchartsReact highcharts={Highcharts} options={stockOptions} />
            <div className="donut-center">
              <strong>1.248</strong>
              <span>Produtos</span>
            </div>
          </div>
        </article>
      </section>
      <section className="panel movements-panel">
        <div className="panel-heading">
          <div>
            <ClipboardIcon />
            <h2>Movimentações recentes</h2>
          </div>
          <button className="text-button">
            Ver todas <ArrowUp size={14} />
          </button>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Produto</th>
                <th>Tipo de movimentação</th>
                <th>Quantidade</th>
                <th>Data</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {/* {loading ? (
                <tr>
                  <td colSpan={5} className="empty-cell">
                    Carregando movimentações...
                  </td>
                </tr>
              ) : (
                movements.map((m) => (
                  <tr key={m.id}>
                    <td className="product-cell">
                      <span className="product-mini">
                        <Package size={17} />
                      </span>
                      {m.product}
                    </td>
                    <td>
                      <span
                        className={`movement-pill ${m.movement === "Entrada" ? "entry" : "exit"}`}
                      >
                        {m.movement === "Entrada" ? (
                          <ArrowUp size={14} />
                        ) : (
                          <ArrowDown size={14} />
                        )}{" "}
                        {m.movement}
                      </span>
                    </td>
                    <td>{m.quantity}</td>
                    <td>
                      <span className="date-cell">
                        <CalendarDays size={15} />
                        {m.date}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`status-pill ${m.status === "Concluída" ? "done" : "processed"}`}
                      >
                        {m.status}
                      </span>
                    </td>
                  </tr>
                ))
              )} */}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
function ClipboardIcon() {
  return <ClipboardList size={20} />;
}
