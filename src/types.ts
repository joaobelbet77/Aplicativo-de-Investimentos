export interface RegionReference {
  id: string;
  name: string;
  averageM2: number;
  description: string;
}

export interface StatementItem {
  id: string;
  monthIndex: number;
  monthName: string;
  initialBalance: number;
  yieldAmount: number;
  depositAmount: number;
  withdrawalAmount: number;
  finalBalance: number;
  isProjected: boolean;
}

export interface RedemptionRecord {
  id: string;
  date: string;
  amount: number;
  status: 'PENDENTE' | 'PROCESSADO' | 'CONCLUIDO';
  reason: string;
}

export type CalcMode = 'FV' | 'PV';
export type PVMode = 'SINGLE_FUTURE' | 'SERIES_PMT';
