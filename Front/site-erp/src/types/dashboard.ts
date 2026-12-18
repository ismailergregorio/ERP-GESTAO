export interface DashboardKpi {
  label: string;
  value: string;
  variation: string;
  icon: 'package' | 'wallet' | 'cart' | 'chart';
  tone: 'blue' | 'cyan' | 'sage' | 'green';
}

export interface StockMovement {
  id: number;
  product: string;
  movement: 'Entrada' | 'Saída';
  quantity: string;
  date: string;
  status: 'Concluída' | 'Processada';
}
