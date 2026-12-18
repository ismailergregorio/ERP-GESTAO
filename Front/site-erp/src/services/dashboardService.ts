import { api } from './api';
import type { DashboardKpi, StockMovement } from '../types/dashboard';

// Dados demonstrativos até a conexão dos endpoints reais do dashboard.
export const dashboardService = {
  async getKpis(): Promise<DashboardKpi[]> {
    return [
      { label: 'Produtos cadastrados', value: '1.248', variation: '+5,2%', icon: 'package', tone: 'blue' },
      { label: 'Valor em estoque', value: 'R$ 284.590', variation: '+3,8%', icon: 'wallet', tone: 'cyan' },
      { label: 'Pedidos do mês', value: '356', variation: '+12,4%', icon: 'cart', tone: 'sage' },
      { label: 'Faturamento', value: 'R$ 82.450', variation: '+18,7%', icon: 'chart', tone: 'green' },
    ];
  },
  async getRecentMovements(): Promise<StockMovement[]> {
    return [
      { id: 1, product: 'Notebook Lenovo IdeaPad 3', movement: 'Entrada', quantity: '+ 10 un', date: '18/12/2026 10:24', status: 'Concluída' },
      { id: 2, product: 'Mouse Sem Fio Logitech M170', movement: 'Saída', quantity: '- 5 un', date: '18/12/2026 09:47', status: 'Processada' },
      { id: 3, product: 'Teclado USB Multilaser', movement: 'Entrada', quantity: '+ 20 un', date: '17/12/2026 16:32', status: 'Concluída' },
      { id: 4, product: 'Monitor LED 24” Full HD', movement: 'Saída', quantity: '- 2 un', date: '17/12/2026 14:05', status: 'Processada' },
    ];
  },
};
