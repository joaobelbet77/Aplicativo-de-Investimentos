import { RegionReference, StatementItem } from './types';

// Standard currency formatter for Brazilian Real (BRL)
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

// Percent formatter
export function formatPercent(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'percent',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value / 100);
}

// Number formatter
export function formatNumber(value: number, decimals: number = 2): string {
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

// Default standard regional m^2 references
export const REGION_REFERENCES: RegionReference[] = [
  { id: 'ZS', name: 'Zona Sul / Nobre', averageM2: 12500, description: 'Região de alta valorização, infraestrutura completa e alto padrão.' },
  { id: 'CE', name: 'Centro / Comercial', averageM2: 8450, description: 'Excelente localização comercial, de fácil acesso e tráfego elevado.' },
  { id: 'ZO', name: 'Zona Oeste / Residencial', averageM2: 7200, description: 'Bairros residenciais novos e em expansão, com condomínios fechados.' },
  { id: 'ZN', name: 'Zona Norte', averageM2: 5600, description: 'Área residencial tradicional e bem consolidada com forte comércio local.' },
  { id: 'ZL', name: 'Zona Leste', averageM2: 4800, description: 'Alta densidade demográfica, grande potencial de valorização futura.' },
];

/**
 * Calculates Future Value (Valor Futuro)
 * FV = PV * (1 + i)^n + PMT * [((1 + i)^n - 1) / i]
 * i is monthly decimal rate, n is period in months
 */
export function calculateFutureValue(
  pv: number,
  monthlyRatePercent: number,
  months: number,
  pmt: number = 0
): {
  finalAmount: number;
  totalInvested: number;
  totalInterest: number;
} {
  const i = monthlyRatePercent / 100;
  const n = Math.max(0, months);

  let finalAmount = 0;
  const totalInvested = pv + pmt * n;

  if (i === 0) {
    finalAmount = totalInvested;
  } else {
    const compoundFactor = Math.pow(1 + i, n);
    const pvTerm = pv * compoundFactor;
    const pmtTerm = pmt * ((compoundFactor - 1) / i);
    finalAmount = pvTerm + pmtTerm;
  }

  const totalInterest = Math.max(0, finalAmount - totalInvested);

  return {
    finalAmount,
    totalInvested,
    totalInterest,
  };
}

/**
 * Calculates Present Value (Valor Presente)
 * Option 1: PV of a single lump sum in the future (PV = FV / (1 + i)^n)
 * Option 2: PV of an installment / annuity (PV = PMT * [(1 - (1 + i)^-n) / i])
 */
export function calculatePresentValue(
  targetValue: number, // either FV or the PMT (installment)
  monthlyRatePercent: number,
  months: number,
  mode: 'SINGLE_FUTURE' | 'SERIES_PMT'
): {
  presentValue: number;
  totalCostObserved: number;
  discountBenefit: number;
} {
  const i = monthlyRatePercent / 100;
  const n = Math.max(0, months);

  let presentValue = 0;
  let totalCostObserved = 0;

  if (mode === 'SINGLE_FUTURE') {
    totalCostObserved = targetValue;
    if (i === 0) {
      presentValue = targetValue;
    } else {
      presentValue = targetValue / Math.pow(1 + i, n);
    }
  } else {
    // SERIES_PMT (targetValue is PMT / interest installment)
    totalCostObserved = targetValue * n;
    if (i === 0) {
      presentValue = totalCostObserved;
    } else {
      presentValue = targetValue * ((1 - Math.pow(1 + i, -n)) / i);
    }
  }

  const discountBenefit = Math.max(0, totalCostObserved - presentValue);

  return {
    presentValue,
    totalCostObserved,
    discountBenefit,
  };
}

/**
 * Generates statement entries for remaining period.
 * Takes mid-term redemptions (withdrawals) into account at specified month index.
 */
export function generateStatement(
  initialBalance: number,
  monthlyRatePercent: number,
  totalMonths: number,
  elapsedMonths: number,
  monthlyDeposit: number = 0,
  redemptionsByMonth: { [monthIndex: number]: number } = {}
): StatementItem[] {
  const statement: StatementItem[] = [];
  let currentBalance = initialBalance;
  const rate = monthlyRatePercent / 100;

  // Let's assume we start simulating from the remaining period.
  // We list all remaining months up to the total limit (e.g. 24 or 36 months total).
  const startMonth = elapsedMonths + 1;

  const monthNames = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  const currentDate = new Date();

  for (let m = startMonth; m <= totalMonths; m++) {
    const initialOfPeriod = currentBalance;
    const yieldAmount = initialOfPeriod * rate;
    const depositAmount = monthlyDeposit;
    const withdrawalAmount = redemptionsByMonth[m] || 0;

    const finalBalance = Math.max(0, initialOfPeriod + yieldAmount + depositAmount - withdrawalAmount);

    // Calculate simulated date
    const simDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + (m - elapsedMonths), 1);
    const label = `${monthNames[simDate.getMonth()]}/${simDate.getFullYear().toString().substring(2)}`;

    statement.push({
      id: `stmt-${m}`,
      monthIndex: m,
      monthName: label,
      initialBalance: initialOfPeriod,
      yieldAmount,
      depositAmount,
      withdrawalAmount,
      finalBalance,
      isProjected: m > elapsedMonths + 1, // First remaining is immediate, others are future projections
    });

    currentBalance = finalBalance;
  }

  return statement;
}
