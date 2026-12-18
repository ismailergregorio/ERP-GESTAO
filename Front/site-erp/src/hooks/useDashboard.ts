import { useEffect, useState } from 'react';
import { dashboardService } from '../services/dashboardService';
import type { DashboardKpi, StockMovement } from '../types/dashboard';

export function useDashboard() {
  const [kpis, setKpis] = useState<DashboardKpi[]>([]);
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    Promise.all([dashboardService.getKpis(), dashboardService.getRecentMovements()])
      .then(([kpiData, movementData]) => { if (active) { setKpis(kpiData); setMovements(movementData); } })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  return { kpis, movements, loading };
}
