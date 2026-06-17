import React, { useState, useMemo } from 'react';
import { 
  TrendingUp, 
  Coins, 
  Building, 
  DollarSign, 
  Calendar, 
  ArrowRightLeft, 
  Plus, 
  Trash2, 
  Info, 
  ChevronRight, 
  RefreshCw, 
  AlertTriangle, 
  Percent, 
  CheckCircle2, 
  HelpCircle,
  Code
} from 'lucide-react';
import { 
  formatCurrency, 
  formatPercent, 
  formatNumber, 
  calculateFutureValue, 
  calculatePresentValue, 
  generateStatement, 
  REGION_REFERENCES 
} from './utils';
import { CalcMode, PVMode, StatementItem, RedemptionRecord } from './types';
import CodeDisplay from './components/CodeDisplay';

export default function App() {
  // === Card 1: Capital Projection States (FV vs PV) ===
  const [calcMode, setCalcMode] = useState<CalcMode>('FV');
  const [showCodeProjection, setShowCodeProjection] = useState<boolean>(false);
  
  // Future Value Inputs
  const [fvPV, setFvPV] = useState<number>(50000);
  const [fvPMT, setFvPMT] = useState<number>(1500);
  const [fvRate, setFvRate] = useState<number>(1.05);
  const [fvPeriod, setFvPeriod] = useState<number>(24);

  // Present Value Inputs
  const [pvTargetMode, setPvTargetMode] = useState<PVMode>('SERIES_PMT');
  const [pvValue, setPvValue] = useState<number>(2500); // represents PMT if SERIES_PMT, or FV if SINGLE_FUTURE
  const [pvRate, setPvRate] = useState<number>(1.5);
  const [pvPeriod, setPvPeriod] = useState<number>(36);

  // === Card 2: Property Valuator States ===
  const [sqm, setSqm] = useState<number>(75);
  const [sqmPrice, setSqmPrice] = useState<number>(8450);
  const [selectedRegionId, setSelectedRegionId] = useState<string>('CE');
  const [showCodeProperty, setShowCodeProperty] = useState<boolean>(false);

  // === Active simulated card tracking (Cards 3 and 4) ===
  // Active fund initial conditions
  const activeInitialBalance = 50000;
  const activeRate = 1.05;
  const activeTermTotalMonths = 24;
  const activeElapsedMonths = 10; // Months 1-10 are past. Months 11-24 are the "Período Restante" (remaining)
  const activeMonthlyDeposit = 1500;
  const [showCodeStatement, setShowCodeStatement] = useState<boolean>(false);

  // Track user simulated redemptions (withdrawals) for specific months (11 to 24)
  const [redemptions, setRedemptions] = useState<RedemptionRecord[]>([
    { id: '1', date: 'Mês 12', amount: 8000, status: 'CONCLUIDO', reason: 'Conserto de Automóvel' },
    { id: '2', date: 'Mês 18', amount: 4500, status: 'CONCLUIDO', reason: 'Taxas Administrativas' }
  ]);

  // Form states to add a new redemption
  const [newRedemptionAmount, setNewRedemptionAmount] = useState<string>('5000');
  const [newRedemptionMonth, setNewRedemptionMonth] = useState<number>(14);
  const [newRedemptionReason, setNewRedemptionReason] = useState<string>('');
  const [validationError, setValidationError] = useState<string>('');
  const [successMessage, setSuccessMessage] = useState<string>('');

  // Auxiliary formula explainer show/hide
  const [showExplainer, setShowExplainer] = useState<boolean>(false);

  // Handle setting reference sqm price
  const handleSelectRegion = (regionId: string, avgPrice: number) => {
    setSelectedRegionId(regionId);
    setSqmPrice(avgPrice);
  };

  // Convert redemptions array to map [monthIndex] -> amount for the generator
  const redemptionsMap = useMemo(() => {
    const map: { [monthIndex: number]: number } = {};
    redemptions.forEach(r => {
      const match = r.date.match(/\d+/);
      if (match) {
        const monthNum = parseInt(match[0], 10);
        map[monthNum] = (map[monthNum] || 0) + r.amount;
      }
    });
    return map;
  }, [redemptions]);

  // Generate dynamic statement for remaining month periods (11 to 24)
  const statementData = useMemo(() => {
    return generateStatement(
      activeInitialBalance,
      activeRate,
      activeTermTotalMonths,
      activeElapsedMonths,
      activeMonthlyDeposit,
      redemptionsMap
    );
  }, [redemptionsMap]);

  // Calculate computed values for Future Value Projection
  const fvResult = useMemo(() => {
    return calculateFutureValue(fvPV, fvRate, fvPeriod, fvPMT);
  }, [fvPV, fvRate, fvPeriod, fvPMT]);

  // Calculate computed values for Present Value Discounting
  const pvResult = useMemo(() => {
    return calculatePresentValue(pvValue, pvRate, pvPeriod, pvTargetMode);
  }, [pvValue, pvRate, pvPeriod, pvTargetMode]);

  // Computed Real Estate Property Value
  const estimatedPropertyPrice = useMemo(() => {
    return sqm * sqmPrice;
  }, [sqm, sqmPrice]);

  // Dynamic Portfolio Stats (Card 5 & overall)
  const finalPortfolioBalance = useMemo(() => {
    if (statementData.length === 0) return 0;
    return statementData[statementData.length - 1].finalBalance;
  }, [statementData]);

  const totalRedemptionsRequested = useMemo(() => {
    return redemptions.reduce((sum, r) => sum + r.amount, 0);
  }, [redemptions]);

  const computedNetPatrimony = useMemo(() => {
    return finalPortfolioBalance + estimatedPropertyPrice;
  }, [finalPortfolioBalance, estimatedPropertyPrice]);

  const investmentHealthStatus = useMemo(() => {
    const ratio = totalRedemptionsRequested / (activeInitialBalance + activeMonthlyDeposit * (activeTermTotalMonths - activeElapsedMonths));
    if (ratio === 0) return { label: 'BAIXO', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' };
    if (ratio < 0.2) return { label: 'BAIXO', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' };
    if (ratio < 0.45) return { label: 'MODERADO', color: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20' };
    return { label: 'ELEVADO', color: 'text-red-400 bg-red-400/10 border-red-500/20' };
  }, [totalRedemptionsRequested]);

  // Action: Add redemption simulation
  const handleAddRedemption = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError('');
    setSuccessMessage('');

    const amt = parseFloat(newRedemptionAmount);
    if (isNaN(amt) || amt <= 0) {
      setValidationError('O valor de resgate precisa ser maior que zero.');
      return;
    }

    // Check balance in the requested target month to prevent withdrawing more than available
    const targetItem = statementData.find(item => item.monthIndex === newRedemptionMonth);
    if (!targetItem) {
      setValidationError('Mês de resgate fora do período restante (11 a 24).');
      return;
    }

    // Calculate how much is already withdrawn in that particular month
    const existingWithdrawalsForMonth = redemptionsMap[newRedemptionMonth] || 0;
    const availableBeforeThis = targetItem.initialBalance + targetItem.yieldAmount + targetItem.depositAmount - existingWithdrawalsForMonth;
    
    if (amt > availableBeforeThis) {
      setValidationError(
        `Saldo insuficiente no Mês ${newRedemptionMonth}. Disponível estimado para este mês: ${formatCurrency(availableBeforeThis)}`
      );
      return;
    }

    const newRec: RedemptionRecord = {
      id: Date.now().toString(),
      date: `Mês ${newRedemptionMonth}`,
      amount: amt,
      status: 'CONCLUIDO',
      reason: newRedemptionReason.trim() || 'Resgate Não Especificado'
    };

    setRedemptions(prev => [...prev, newRec]);
    setSuccessMessage(`Resgate de ${formatCurrency(amt)} no Mês ${newRedemptionMonth} simulado com sucesso!`);
    setNewRedemptionReason('');
    
    // Clear success message after 4s
    setTimeout(() => setSuccessMessage(''), 4000);
  };

  // Action: Delete redemption simulation
  const handleDeleteRedemption = (id: string) => {
    setRedemptions(prev => prev.filter(r => r.id !== id));
  };

  // Action: auto-inject property price as Financing target in Card 1
  const transferPropertyToFinancing = () => {
    setCalcMode('PV');
    setPvTargetMode('SINGLE_FUTURE');
    setPvValue(estimatedPropertyPrice);
    // Notify with a small banner effect or message
    setSuccessMessage(`Valor do Imóvel (${formatCurrency(estimatedPropertyPrice)}) transferido como Meta de Valor Presente!`);
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  // === Dynamic Code Generators for C# and JS ===
  const projectionCode = useMemo(() => {
    if (calcMode === 'FV') {
      const cs = `// Cálculo de Valor Futuro (C# / .NET)
// Parâmetros: PV=${fvPV}, PMT=${fvPMT}, Taxa=${fvRate}%, Período=${fvPeriod}m
public static double CalculateFutureValue(double pv, double pmt, double ratePercent, int months) 
{
    double i = ratePercent / 100.0;
    if (i == 0) return pv + (pmt * months);
    double compoundFactor = Math.Pow(1 + i, months);
    return (pv * compoundFactor) + (pmt * ((compoundFactor - 1) / i));
}

// Execução:
double finalValue = CalculateFutureValue(${fvPV}, ${fvPMT}, ${fvRate}, ${fvPeriod});
Console.WriteLine($"Valor Futuro Estimado: R$ {finalValue:F2}");`;

      const js = `// Cálculo de Valor Futuro (JavaScript ES6)
// Parâmetros: PV=${fvPV}, PMT=${fvPMT}, Taxa=${fvRate}%, Período=${fvPeriod}m
function calculateFutureValue(pv, pmt, ratePercent, months) {
  const i = ratePercent / 100;
  if (i === 0) return pv + (pmt * months);
  const compoundFactor = Math.pow(1 + i, months);
  return (pv * compoundFactor) + (pmt * ((compoundFactor - 1) / i));
}

// Executando com dados dinâmicos do formulário:
const finalValue = calculateFutureValue(${fvPV}, ${fvPMT}, ${fvRate}, ${fvPeriod});
console.log("Valor Futuro:", finalValue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }));`;

      return { cs, js };
    } else {
      const cs = `// Cálculo de Valor Presente / Financiamento (C# / .NET)
// Parâmetros: Alvo=${pvValue}, Taxa=${pvRate}%, Período=${pvPeriod}m, Parcelas=${pvTargetMode === 'SERIES_PMT' ? 'Sim' : 'Não'}
public static double CalculatePresentValue(double value, double ratePercent, int months, bool isAnnuity)
{
    double i = ratePercent / 100.0;
    if (i == 0) return isAnnuity ? (value * months) : value;
    if (isAnnuity) {
        return value * ((1 - Math.Pow(1 + i, -months)) / i);
    } else {
        return value / Math.Pow(1 + i, months);
    }
}

// Execução:
double presentValue = CalculatePresentValue(${pvValue}, ${pvRate}, ${pvPeriod}, ${pvTargetMode === 'SERIES_PMT' ? 'true' : 'false'});
Console.WriteLine($"Valor Presente Reservado: R$ {presentValue:F2}");`;

      const js = `// Cálculo de Valor Presente / Financiamento (JavaScript)
// Parâmetros: Alvo=${pvValue}, Taxa=${pvRate}%, Período=${pvPeriod}m, Parcelas=${pvTargetMode === 'SERIES_PMT' ? 'Sim' : 'Não'}
function calculatePresentValue(value, ratePercent, months, isAnnuity) {
  const i = ratePercent / 100;
  if (i === 0) return isAnnuity ? (value * months) : value;
  if (isAnnuity) {
    return value * ((1 - Math.pow(1 + i, -months)) / i);
  } else {
    return value / Math.pow(1 + i, months);
  }
}

// Executando com os dados do simulador:
const presentValue = calculatePresentValue(${pvValue}, ${pvRate}, ${pvPeriod}, ${pvTargetMode === 'SERIES_PMT' ? true : false});
console.log("Valor Presente Atualizado:", presentValue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }));`;

      return { cs, js };
    }
  }, [calcMode, fvPV, fvPMT, fvRate, fvPeriod, pvValue, pvRate, pvPeriod, pvTargetMode]);

  const propertyCode = useMemo(() => {
    const cs = `// Cálculo de Avaliação de Imóvel por m² (C#)
// Parâmetros: Área=${sqm}m², Preço M² de Referência=R$ ${sqmPrice}
public static double EstimatePropertyPrice(double sqm, double pricePerSqm) 
{
    return sqm * pricePerSqm;
}

// Execução:
double valorEstimado = EstimatePropertyPrice(${sqm}, ${sqmPrice});
Console.WriteLine($"Preço de mercado sugerido: R$ {valorEstimado:F2}");`;

    const js = `// Cálculo de Avaliação de Imóvel por m² (JavaScript ES6)
// Parâmetros: Área=${sqm}m², Preço M² de Referência=R$ ${sqmPrice}
function estimatePropertyPrice(sqm, pricePerSqm) {
  return sqm * pricePerSqm;
}

// Executando:
const valorEstimado = estimatePropertyPrice(${sqm}, ${sqmPrice});
console.log(\`Preço Estimado do Imóvel: R$ \${valorEstimado.toFixed(2)}\`);`;

    return { cs, js };
  }, [sqm, sqmPrice]);

  const statementCode = useMemo(() => {
    // Generate dictionary matching redemptions dictionary layout
    const formattedDictionary = Object.entries(redemptionsMap).length > 0 
      ? Object.entries(redemptionsMap).map(([m, val]) => `    { ${m}, ${val} }`).join(",\n")
      : "    // Nenhum resgate ativo programado para o período";

    const cs = `// Simulação de Extrato com juros e Resgates pontuais (C#)
// Configurações: Saldo Inicial no mês 10=R$ ${activeInitialBalance}, Aporte Mensal=R$ ${activeMonthlyDeposit}, Juros=${activeRate}% a.m.
using System;
using System.Collections.Generic;

public class InvestmentSimulator 
{
    public static void SimulateRemainingPeriod() 
    {
        double balance = ${activeInitialBalance};
        double rate = ${activeRate} / 100.0;
        double deposit = ${activeMonthlyDeposit};
        
        // Dicionário de resgates por mês (Mês -> Valor)
        var redemptions = new Dictionary<int, double>() {
        ${formattedDictionary}
        };

        for (int m = ${activeElapsedMonths + 1}; m <= ${activeTermTotalMonths}; m++) 
        {
            double interest = balance * rate;
            double withdrawal = redemptions.ContainsKey(m) ? redemptions[m] : 0.0;
            balance = Math.Max(0.0, balance + interest + deposit - withdrawal);
            Console.WriteLine($"Mês {m} - Saldo Final: R$ {balance:F2}");
        }
    }
}`;

    const js = `// Simulação de Extrato com juros e Resgates pontuais (JavaScript)
// Configurações: Saldo Inicial no mês 10=R$ ${activeInitialBalance}, Aporte Mensal=R$ ${activeMonthlyDeposit}, Juros=${activeRate}% a.m.
function simulateInvestment() {
  let balance = ${activeInitialBalance};
  const rate = ${activeRate} / 100;
  const deposit = ${activeMonthlyDeposit};
  
  // Mapa de resgastes (Mês -> Valor)
  const redemptions = ${JSON.stringify(redemptionsMap, null, 2)};

  for (let m = ${activeElapsedMonths + 1}; m <= ${activeTermTotalMonths}; m++) {
    const interest = balance * rate;
    const withdrawal = redemptions[m] || 0;
    balance = Math.max(0, balance + interest + deposit - withdrawal);
    console.log(\`Mês \${m} - Saldo Final: R$ \${balance.toFixed(2)}\`);
  }
}

simulateInvestment();`;

    return { cs, js };
  }, [redemptionsMap, activeInitialBalance, activeRate, activeMonthlyDeposit, activeElapsedMonths, activeTermTotalMonths]);

  return (
    <div className="w-full min-h-screen bg-slate-950 text-slate-200 flex flex-col font-sans transition-all duration-300">
      
      {/* Top Navigation Bar */}
      <nav className="h-16 border-b border-slate-800 bg-slate-900/50 flex items-center justify-between px-6 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-emerald-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20 transform hover:rotate-12 transition-transform duration-300">
            <Coins className="w-5 h-5 text-slate-950" />
          </div>
          <div className="flex flex-col">
            <span className="text-lg font-extrabold tracking-tight text-white select-none">
              NEXUS <span className="text-emerald-400">FINANCE</span>
            </span>
            <span className="text-[10px] text-slate-500 font-mono tracking-widest uppercase">Integração C# & JS</span>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs md:text-sm font-medium">
          <button 
            onClick={() => setShowExplainer(!showExplainer)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition font-sans"
          >
            <HelpCircle className="w-4 h-4" />
            <span className="hidden sm:inline">Explicar Fórmulas</span>
          </button>
          
          <div className="h-6 w-[1px] bg-slate-800 hidden sm:block"></div>
          
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 font-bold text-xs select-none">
              JB
            </div>
            <span className="text-slate-300 hidden md:inline text-xs">João B.</span>
          </div>
        </div>
      </nav>

      {/* Info Notice regarding Developer C# & JS support */}
      <div className="mx-6 mt-4 p-4 bg-slate-900/80 border border-emerald-500/20 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-lg">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400 mt-0.5 flex-shrink-0">
            <Code className="w-4 h-4 text-emerald-400" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Linguagens de Programação Integradas</h4>
            <p className="text-slate-400 text-xs mt-0.5 leading-relaxed">
              Todos os simuladores agora contam com exportadores automáticos em tempo real para <strong className="text-emerald-400">C# (.NET)</strong> e <strong className="text-emerald-400">JavaScript (Node/ES6)</strong>. Clique nos ícones de código para obter o algoritmo equivalente com suas variáveis atuais!
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <span className="text-[10px] bg-emerald-950 text-emerald-400 px-2 py-1 rounded border border-emerald-500/25 font-bold font-mono">C# (.CS)</span>
          <span className="text-[10px] bg-yellow-950/40 text-yellow-500 px-2 py-1 rounded border border-yellow-500/25 font-bold font-mono">JS (.JS)</span>
        </div>
      </div>

      {/* Formulas & Terms Panel (Sleek Collapsible banner) */}
      {showExplainer && (
        <div className="mx-6 mt-4 p-5 bg-slate-900 border border-slate-800 rounded-2xl animate-in fade-in duration-300 space-y-3">
          <div className="flex justify-between items-start">
            <h4 className="text-md font-bold text-white flex items-center gap-2 font-sans">
              <Info className="w-4 h-4 text-emerald-400" />
              Equações e Princípios Aplicados
            </h4>
            <button 
              onClick={() => setShowExplainer(false)}
              className="text-slate-500 hover:text-slate-300 text-xs font-bold font-sans"
            >
              Fechar ✕
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-slate-400">
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/60 font-sans">
              <span className="font-bold text-slate-200 block mb-1">1. Valor Futuro (VF)</span>
              <p className="font-mono text-emerald-400 mb-2">VF = (PV × (1 + i)ⁿ) + (PMT × (((1 + i)ⁿ - 1) / i))</p>
              <p>Projeta o montante acumulado considerando aporte inicial (PV) e contribuições mensais recorrentes (PMT) sob juros compostos (i).</p>
            </div>
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/60 font-sans">
              <span className="font-bold text-slate-200 block mb-1">2. Valor Presente (VP) de Financiamento</span>
              <p className="font-mono text-emerald-400 mb-2">VP = PMT × ((1 - (1 + i)⁻ⁿ) / i)</p>
              <p>Desconta as parcelas futuras (PMT) trazidas a valor presente pela taxa de juros praticada, informando a contrapartida real à vista do financiamento.</p>
            </div>
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/60 font-sans">
              <span className="font-bold text-slate-200 block mb-1">3. Avaliação Imobiliária Regional</span>
              <p className="font-mono text-emerald-400 mb-2">Valor = Área (m²) × Preço M² da Zona</p>
              <p>Utiliza coeficientes estatísticos baseados no mercado brasileiro para calcular estimativas precisas de valorização e viabilidade de aquisição.</p>
            </div>
          </div>
        </div>
      )}

      {/* Success Notification Alert */}
      {successMessage && (
        <div className="mx-6 mt-4 p-4 bg-emerald-950 border border-emerald-500/30 text-emerald-400 rounded-xl flex items-center gap-2 text-xs md:text-sm animate-pulse font-sans">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Main Bento Grid layout */}
      <main className="flex-grow p-6 grid grid-cols-1 md:grid-cols-12 auto-rows-auto gap-4">
        
        {/* ========================================================= */}
        {/* BENTO CARD 1: Projeção de Capital (FV vs PV Calculator)   */}
        {/* ========================================================= */}
        <section className="md:col-span-8 md:row-span-3 bg-slate-900 rounded-3xl border border-slate-800 p-6 flex flex-col justify-between shadow-xl">
          <div>
            <div className="flex flex-col sm:flex-row justify-between items-start gap-3 mb-6">
              <div>
                <div className="flex items-center gap-2.5">
                  <h2 className="text-xl md:text-2xl font-black text-white tracking-tight flex items-center gap-2 font-sans">
                    <TrendingUp className="w-5 h-5 text-emerald-400" />
                    Projeção de Capital
                  </h2>
                  <button
                    onClick={() => setShowCodeProjection(!showCodeProjection)}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold border transition ${
                      showCodeProjection 
                        ? 'bg-emerald-500 text-slate-950 border-emerald-400' 
                        : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                    }`}
                    title="Toggle C# / JS Code"
                  >
                    <Code className="w-3.5 h-3.5" />
                    <span>VER CÓDIGO</span>
                  </button>
                </div>
                <p className="text-slate-400 text-xs md:text-sm mt-1 font-sans">
                  Calcule Valor Futuro (VF) ou Valor Presente (VP) de transações e aportes
                </p>
              </div>
              
              {/* Simulator Switch */}
              <div className="flex bg-slate-950 p-1.5 rounded-2xl border border-slate-800/80 font-sans">
                <button 
                  onClick={() => setCalcMode('FV')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all duration-300 tracking-tight ${
                    calcMode === 'FV' 
                      ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/10' 
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  VALOR FUTURO (VF)
                </button>
                <button 
                  onClick={() => setCalcMode('PV')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all duration-300 tracking-tight ${
                    calcMode === 'PV' 
                      ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/10' 
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  VALOR PRESENTE (VP)
                </button>
              </div>
            </div>

            {/* Simulated Form Fields */}
            {calcMode === 'FV' ? (
              // VALUE FUTURE (VF) INPUTS
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-6 font-sans">
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase tracking-wider text-slate-500 font-bold block">
                    Aporte Inicial (PV)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-xs font-mono">R$</span>
                    <input 
                      type="number" 
                      value={fvPV}
                      onChange={(e) => setFvPV(Math.max(0, parseFloat(e.target.value) || 0))}
                      className="w-full bg-slate-950 border border-slate-800/80 rounded-xl py-2.5 pl-9 pr-3 text-white text-sm font-semibold focus:outline-none focus:border-emerald-500 transition-colors"
                      placeholder="0,00"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase tracking-wider text-slate-500 font-bold block">
                    Aportes Mensais (PMT)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-xs font-mono">R$</span>
                    <input 
                      type="number" 
                      value={fvPMT}
                      onChange={(e) => setFvPMT(Math.max(0, parseFloat(e.target.value) || 0))}
                      className="w-full bg-slate-950 border border-slate-800/80 rounded-xl py-2.5 pl-9 pr-3 text-white text-sm font-semibold focus:outline-none focus:border-emerald-500 transition-colors"
                      placeholder="0,00"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase tracking-wider text-slate-500 font-bold block">
                    Taxa de Juros (% a.m.)
                  </label>
                  <div className="relative">
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 text-xs font-semibold">%</span>
                    <input 
                      type="number" 
                      step="0.01"
                      value={fvRate}
                      onChange={(e) => setFvRate(Math.max(0, parseFloat(e.target.value) || 0))}
                      className="w-full bg-slate-950 border border-slate-800/80 rounded-xl py-2.5 pl-3 pr-8 text-white text-sm font-semibold focus:outline-none focus:border-emerald-500 transition-colors"
                      placeholder="1.0"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase tracking-wider text-slate-500 font-bold block">
                    Período (Meses)
                  </label>
                  <input 
                    type="number" 
                    value={fvPeriod}
                    onChange={(e) => setFvPeriod(Math.max(1, parseInt(e.target.value, 10) || 0))}
                    className="w-full bg-slate-950 border border-slate-800/80 rounded-xl py-2.5 px-3 text-white text-sm font-semibold focus:outline-none focus:border-emerald-500 transition-colors"
                    placeholder="12"
                  />
                </div>
              </div>
            ) : (
              // VALUE PRESENT (VP) INPUTS
              <div className="space-y-4 mb-6 font-sans">
                <div className="flex bg-slate-950/80 p-1 rounded-xl border border-slate-800/50 w-full sm:w-fit mb-2">
                  <button 
                    onClick={() => {
                      setPvTargetMode('SERIES_PMT');
                      setPvValue(2500); 
                    }}
                    className={`flex-1 sm:flex-none px-3 py-1.5 rounded-lg text-[10px] font-bold tracking-tight uppercase transition-all duration-200 ${
                      pvTargetMode === 'SERIES_PMT' 
                        ? 'bg-slate-800 text-emerald-400' 
                        : 'text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    Parcelas Reincidentes (Financiamento)
                  </button>
                  <button 
                    onClick={() => {
                      setPvTargetMode('SINGLE_FUTURE');
                      setPvValue(150000); 
                    }}
                    className={`flex-1 sm:flex-none px-3 py-1.5 rounded-lg text-[10px] font-bold tracking-tight uppercase transition-all duration-200 ${
                      pvTargetMode === 'SINGLE_FUTURE' 
                        ? 'bg-slate-800 text-emerald-400' 
                        : 'text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    Lump-Sum Único (Meta Futura)
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase tracking-wider text-slate-500 font-bold block">
                      {pvTargetMode === 'SERIES_PMT' ? 'Valor da Parcela (PMT)' : 'Valor Alvo Futuro (FV)'}
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-xs font-mono">R$</span>
                      <input 
                        type="number" 
                        value={pvValue}
                        onChange={(e) => setPvValue(Math.max(0, parseFloat(e.target.value) || 0))}
                        className="w-full bg-slate-950 border border-slate-800/80 rounded-xl py-2.5 pl-9 pr-3 text-white text-sm font-semibold focus:outline-none focus:border-emerald-500 transition-colors"
                        placeholder="0,00"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase tracking-wider text-slate-500 font-bold block">
                      Taxa do Financiamento (% a.m.)
                    </label>
                    <div className="relative">
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 text-xs font-semibold">%</span>
                      <input 
                        type="number" 
                        step="0.01"
                        value={pvRate}
                        onChange={(e) => setPvRate(Math.max(0, parseFloat(e.target.value) || 0))}
                        className="w-full bg-slate-950 border border-slate-800/80 rounded-xl py-2.5 pl-3 pr-8 text-white text-sm font-semibold focus:outline-none focus:border-emerald-500 transition-colors"
                        placeholder="1.5"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase tracking-wider text-slate-500 font-bold block">
                      Meses das Parcelas / Financiamento
                    </label>
                    <input 
                      type="number" 
                      value={pvPeriod}
                      onChange={(e) => setPvPeriod(Math.max(1, parseInt(e.target.value, 10) || 0))}
                      className="w-full bg-slate-950 border border-slate-800/80 rounded-xl py-2.5 px-3 text-white text-sm font-semibold focus:outline-none focus:border-emerald-500 transition-colors"
                      placeholder="36"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Interactive display of C# / JS Code */}
          {showCodeProjection && (
            <div className="mb-4">
              <CodeDisplay 
                title={calcMode === 'FV' ? 'Função Matemática - Valor Futuro' : 'Função Matemática - Valor Presente'} 
                csCode={projectionCode.cs} 
                jsCode={projectionCode.js} 
              />
            </div>
          )}

          {/* Results Box */}
          <div className="mt-4 flex-1 bg-gradient-to-br from-emerald-500/5 to-slate-950 rounded-2xl border border-emerald-500/25 p-5 flex flex-col items-center justify-center text-center relative overflow-hidden">
            {/* Soft decorative glow */}
            <div className="absolute -right-24 -bottom-24 w-48 h-48 bg-emerald-500/10 blur-3xl rounded-full"></div>
            
            {calcMode === 'FV' ? (
              <div className="font-sans">
                <span className="text-emerald-400 text-[10px] font-bold tracking-widest uppercase mb-1 flex items-center justify-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-400"></div>
                  Valor Futuro Projetado
                </span>
                <span className="text-3xl md:text-5xl font-black text-white tracking-tight animate-fade-in block">
                  {formatCurrency(fvResult.finalAmount)}
                </span>
                <div className="flex flex-wrap items-center justify-center gap-4 mt-3 text-xs text-slate-400">
                  <span>Aportado: <strong className="text-slate-300 font-semibold">{formatCurrency(fvResult.totalInvested)}</strong></span>
                  <div className="w-1.5 h-1.5 rounded-full bg-slate-800"></div>
                  <span className="text-emerald-400 font-medium">Juros acumulados: {formatCurrency(fvResult.totalInterest)}</span>
                </div>
              </div>
            ) : (
              <div className="font-sans">
                <span className="text-emerald-400 text-[10px] font-bold tracking-widest uppercase mb-1 flex items-center justify-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-400"></div>
                  Valor Presente Atual (VP)
                </span>
                <span className="text-3xl md:text-5xl font-black text-white tracking-tight block">
                  {formatCurrency(pvResult.presentValue)}
                </span>
                <div className="flex flex-wrap items-center justify-center gap-4 mt-3 text-xs text-slate-400">
                  <span>Custo Bruto Futuro: <strong className="text-slate-300 font-semibold">{formatCurrency(pvResult.totalCostObserved)}</strong></span>
                  <div className="w-1.5 h-1.5 rounded-full bg-slate-800"></div>
                  <span className="text-emerald-400 font-medium">Desconto de Juros: {formatCurrency(pvResult.discountBenefit)}</span>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* ========================================================= */}
        {/* BENTO CARD 2: Avaliação Imobiliária (Real Estate Evaluator)*/}
        {/* ========================================================= */}
        <section className="md:col-span-4 md:row-span-4 bg-slate-900 rounded-3xl border border-slate-800 p-6 flex flex-col justify-between shadow-xl">
          <div>
            <div className="flex justify-between items-center mb-1">
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-white tracking-tight flex items-center gap-2 font-sans">
                  <Building className="w-5 h-5 text-emerald-400" />
                  Avaliação de Imóvel
                </h3>
                <button
                  onClick={() => setShowCodeProperty(!showCodeProperty)}
                  className={`p-1.5 rounded-md border transition ${
                    showCodeProperty 
                      ? 'bg-emerald-500 text-slate-950 border-emerald-400' 
                      : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                  }`}
                  title="Toggle C# / JS Code"
                >
                  <Code className="w-3.5 h-3.5" />
                </button>
              </div>
              <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded-md font-mono">
                M² Ref
              </span>
            </div>
            <p className="text-xs text-slate-400 mb-5 leading-relaxed font-sans">
              Carregue referências nacionais de m² por zona ou informe valores personalizados.
            </p>

            {/* Area & m2 Inputs */}
            <div className="space-y-3 mb-5 font-sans">
              <div className="p-3.5 bg-slate-950 rounded-2xl border border-slate-800/80">
                <label className="text-[10px] uppercase text-slate-500 font-bold block mb-1">
                  Área do Imóvel (M²)
                </label>
                <div className="flex items-center gap-2">
                  <input 
                    type="number" 
                    value={sqm} 
                    onChange={(e) => setSqm(Math.max(1, parseFloat(e.target.value) || 0))}
                    className="w-full bg-transparent text-xl font-bold text-white outline-none"
                  />
                  <span className="text-slate-500 font-bold text-xs uppercase font-mono">m²</span>
                </div>
              </div>

              <div className="p-3.5 bg-slate-950 rounded-2xl border border-slate-800/80">
                <label className="text-[10px] uppercase text-slate-500 font-bold block mb-1">
                  Valor do M² Comercial
                </label>
                <div className="flex items-center">
                  <span className="text-slate-500 font-semibold mr-1.5 text-sm font-mono">R$</span>
                  <input 
                    type="number" 
                    value={sqmPrice}
                    onChange={(e) => {
                      setSqmPrice(Math.max(0, parseFloat(e.target.value) || 0));
                      setSelectedRegionId('CUSTOM');
                    }}
                    className="w-full bg-transparent text-xl font-bold text-emerald-400 outline-none"
                  />
                  <span className="text-slate-400 text-xs font-mono ml-1">/m²</span>
                </div>
              </div>
            </div>

            {/* Dynamic code panel if requested */}
            {showCodeProperty && (
              <div className="mb-4">
                <CodeDisplay 
                  title="Cálculo de Avaliação em M²" 
                  csCode={propertyCode.cs} 
                  jsCode={propertyCode.js} 
                />
              </div>
            )}

            {/* Quick reference region picker */}
            <label className="text-[10px] uppercase text-slate-500 font-bold block mb-2.5 font-sans">
              Tabela de Referência da Região
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-1 gap-2 mb-4 max-h-[150px] overflow-y-auto pr-1">
              {REGION_REFERENCES.map((reg) => (
                <button
                  key={reg.id}
                  onClick={() => handleSelectRegion(reg.id, reg.averageM2)}
                  className={`p-2.5 rounded-xl border text-left transition-all duration-200 flex flex-col justify-between ${
                    selectedRegionId === reg.id
                      ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-400'
                      : 'bg-slate-950 border-slate-800/60 hover:border-slate-700 text-slate-300'
                  }`}
                >
                  <div className="flex justify-between items-center w-full font-sans">
                    <span className="text-xs font-bold text-white">{reg.name}</span>
                    <span className="text-xs font-mono font-bold leading-none bg-slate-900/60 px-1.5 py-0.5 rounded border border-slate-800">
                      R$ {formatNumber(reg.averageM2, 0)}
                    </span>
                  </div>
                  <span className="text-[9px] text-slate-400 mt-1 line-clamp-1 block leading-tight font-sans">
                    {reg.description}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3 font-sans">
            <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800">
              <span className="block text-[10px] text-slate-500 font-bold uppercase mb-1">
                Valor de Mercado Estimado
              </span>
              <span className="text-2xl font-black text-white tracking-tight">
                {formatCurrency(estimatedPropertyPrice)}
              </span>
            </div>

            {/* Action button: Apply current value into investment simulation target */}
            <button
              onClick={transferPropertyToFinancing}
              className="w-full py-3 px-4 bg-slate-800 hover:bg-slate-700 hover:text-emerald-400 transition-colors text-slate-300 rounded-xl font-bold text-xs uppercase flex items-center justify-center gap-1.5 shadow"
            >
              <ArrowRightLeft className="w-4 h-4 text-emerald-400" />
              Simular Financiamento Imobiliário
            </button>
          </div>
        </section>

        {/* ========================================================= */}
        {/* BENTO CARD 3: Extrato do Período Restante (Statement)     */}
        {/* ========================================================= */}
        <section className="md:col-span-4 md:row-span-3 bg-slate-900 rounded-3xl border border-slate-800 p-6 flex flex-col justify-between shadow-xl">
          <div className="flex flex-col h-full justify-between">
            <div>
              <div className="flex justify-between items-center mb-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-bold text-white tracking-tight flex items-center gap-2 font-sans">
                    <Calendar className="w-5 h-5 text-emerald-400" />
                    Extrato Programado
                  </h3>
                  <button
                    onClick={() => setShowCodeStatement(!showCodeStatement)}
                    className={`p-1.5 rounded-md border transition ${
                      showCodeStatement 
                        ? 'bg-emerald-500 text-slate-950 border-emerald-400' 
                        : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                    }`}
                    title="Toggle C# / JS Code"
                  >
                    <Code className="w-3.5 h-3.5" />
                  </button>
                </div>
                <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded font-bold font-mono uppercase tracking-wide">
                  Meses 11-24
                </span>
              </div>
              <p className="text-xs text-slate-400 mb-6 font-sans">
                Histórico e projeção de saldos mensais incluindo saques (resgates) e depósitos.
              </p>

              {/* Dynamic code panel if requested */}
              {showCodeStatement && (
                <div className="mb-4">
                  <CodeDisplay 
                    title="Loop de Extrato & Resgates" 
                    csCode={statementCode.cs} 
                    jsCode={statementCode.js} 
                  />
                </div>
              )}

              {/* Scrollable list of months */}
              <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                {statementData.map((item) => {
                  const isWithdrawn = item.withdrawalAmount > 0;
                  return (
                    <div 
                      key={item.id} 
                      className={`p-3 rounded-xl border flex flex-col gap-1.5 transition-all ${
                        isWithdrawn 
                          ? 'bg-amber-950/20 border-amber-500/20' 
                          : 'bg-slate-950 border-slate-805/40 hover:border-slate-800'
                      }`}
                    >
                      <div className="flex justify-between items-center font-sans">
                        <span className="text-xs font-bold text-white flex items-center gap-1">
                          <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                          Mês {item.monthIndex} ({item.monthName})
                        </span>
                        <span className="text-xs font-mono font-bold text-slate-200">
                          {formatCurrency(item.finalBalance)}
                        </span>
                      </div>
                      
                      <div className="flex justify-between text-[10px] text-slate-500 font-sans">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span>Início: {formatCurrency(item.initialBalance)}</span>
                          <span>•</span>
                          <span className="text-emerald-500 font-medium">Rend.: +{formatCurrency(item.yieldAmount)}</span>
                          <span>•</span>
                          <span className="text-slate-400">Aporte: +{formatCurrency(item.depositAmount)}</span>
                        </div>
                        
                        {isWithdrawn && (
                          <span className="text-amber-500 font-bold uppercase tracking-tight">
                            -{formatCurrency(item.withdrawalAmount)} resgatado
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Quick summary item of ending balance */}
            <div className="mt-4 pt-3 border-t border-slate-800/80 flex justify-between items-center text-xs text-slate-400 font-sans">
              <span>Saldo Projetado Residual:</span>
              <span className="font-mono font-extrabold text-white text-sm">
                {formatCurrency(finalPortfolioBalance)}
              </span>
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* BENTO CARD 4: Resgate Imediato (Redemption Simulation)    */}
        {/* ========================================================= */}
        <section className="md:col-span-4 md:row-span-3 bg-indigo-600 rounded-3xl p-6 flex flex-col justify-between text-white shadow-xl hover:shadow-indigo-500/10 transition-shadow">
          <div>
            <div className="flex justify-between items-start mb-2 font-sans">
              <h3 className="text-lg font-bold">Resgates de Cota</h3>
              <span className="text-[10px] bg-indigo-700 text-indigo-100 px-2.5 py-0.5 rounded-full font-bold">
                Portfólio Ativo
              </span>
            </div>
            <p className="text-indigo-100/70 text-xs leading-relaxed mb-4 font-sans">
              Realize o resgate de lucros ou amortização. A projeção de saldos atualizará imediatamente.
            </p>

            {/* List of active simulation redemptions */}
            <div className="space-y-1.5 max-h-[140px] overflow-y-auto mb-4 bg-indigo-700/30 p-2.5 rounded-2xl border border-indigo-500/25">
              <span className="text-[10px] uppercase font-bold tracking-wider text-indigo-200 block mb-1 font-sans">
                Resgates Simulados ({redemptions.length})
              </span>
              {redemptions.length === 0 ? (
                <span className="text-xs text-indigo-200/60 block py-2 italic text-center font-sans">Nenhum resgate ativo programado.</span>
              ) : (
                redemptions.map(r => (
                  <div key={r.id} className="flex justify-between items-center text-xs bg-indigo-950/40 p-2 rounded-lg border border-indigo-500/10 font-sans">
                    <div className="flex flex-col">
                      <span className="font-bold">{r.date} — {formatCurrency(r.amount)}</span>
                      <span className="text-[10px] text-indigo-200 block line-clamp-1 italic">{r.reason}</span>
                    </div>
                    <button 
                      onClick={() => handleDeleteRedemption(r.id)}
                      className="p-1 hover:bg-indigo-800 rounded transition text-indigo-300 hover:text-white"
                      title="Remover Resgate"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Validation Display */}
            {validationError && (
              <div className="p-2 mb-3 bg-red-900/65 border border-red-500/20 text-red-100 rounded-lg text-[11px] flex items-center gap-1.5 font-sans animate-bounce">
                <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
                <span>{validationError}</span>
              </div>
            )}

            {/* Insert redemption interactive form */}
            <form onSubmit={handleAddRedemption} className="space-y-3.5 font-sans">
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <span className="text-[9px] uppercase font-bold text-indigo-200">Mês do Resgate</span>
                  <select 
                    value={newRedemptionMonth}
                    onChange={(e) => setNewRedemptionMonth(parseInt(e.target.value, 10))}
                    className="w-full bg-indigo-900/60 border border-indigo-500/30 rounded-xl px-2.5 py-1.5 text-xs font-semibold focus:outline-none focus:border-white"
                  >
                    {Array.from({ length: 14 }, (_, i) => 11 + i).map(m => (
                      <option key={m} value={m} className="bg-indigo-950 text-white">Mês {m}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <span className="text-[9px] uppercase font-bold text-indigo-200">Valor (R$)</span>
                  <input 
                    type="number"
                    value={newRedemptionAmount}
                    onChange={(e) => setNewRedemptionAmount(e.target.value)}
                    className="w-full bg-indigo-900/60 border border-indigo-500/30 rounded-xl px-2.5 py-1.5 text-xs font-semibold focus:outline-none focus:border-white"
                    placeholder="0,00"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-[9px] uppercase font-bold text-indigo-200 block">Finalidade / Motivo</span>
                <input 
                  type="text"
                  value={newRedemptionReason}
                  onChange={(e) => setNewRedemptionReason(e.target.value)}
                  className="w-full bg-indigo-900/60 border border-indigo-500/30 rounded-xl px-2.5 py-1.5 text-xs text-white placeholder-indigo-200/50 focus:outline-none focus:border-white"
                  placeholder="Ex: Pagar documentação, viagem"
                />
              </div>

              <button 
                type="submit"
                className="w-full bg-white text-indigo-700 hover:bg-slate-100 transition-colors font-black py-2.5 rounded-xl text-xs uppercase shadow-md flex items-center justify-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                Agendar Resgate
              </button>
            </form>
          </div>
        </section>

        {/* ========================================================= */}
        {/* BENTO CARD 5: Consolidado Global de Ativos (Footer Stats)  */}
        {/* ========================================================= */}
        <section className="md:col-span-4 md:row-span-2 bg-slate-900 rounded-3xl border border-slate-800 p-6 flex flex-col justify-between shadow-xl">
          <div className="font-sans">
            <span className="text-slate-500 text-[10px] uppercase font-mono tracking-widest block mb-4">
              Ativos Consolidados
            </span>
            <div className="grid grid-cols-3 gap-2">
              <div className="text-left">
                <span className="block text-[9px] text-slate-500 font-bold mb-1">RESERVA INVES.</span>
                <span className="text-sm md:text-md font-bold text-white uppercase block truncate">
                  {formatCurrency(finalPortfolioBalance)}
                </span>
              </div>
              <div className="text-left border-l border-slate-800 pl-3">
                <span className="block text-[9px] text-slate-500 font-bold mb-1">CUSTO IMÓVEL</span>
                <span className="text-sm md:text-md font-bold text-white uppercase block truncate">
                  {formatCurrency(estimatedPropertyPrice)}
                </span>
              </div>
              <div className="text-left border-l border-slate-800 pl-3">
                <span className="block text-[9px] text-slate-500 font-bold mb-1">RISCO S/ FUNDO</span>
                <span className={`text-xs font-black inline-block px-2 py-0.5 rounded tracking-wider uppercase font-mono ${investmentHealthStatus.color.split(' ')[0]} ${investmentHealthStatus.color.split(' ')[1]}`}>
                  {investmentHealthStatus.label}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-800/80 flex items-center justify-between font-sans">
            <div>
              <span className="text-[10px] text-slate-500 block uppercase font-bold tracking-wider">Patrimônio Líquido Residual Estimado</span>
              <span className="text-xl md:text-2xl font-black text-white hover:text-emerald-400 transition-colors">
                {formatCurrency(computedNetPatrimony)}
              </span>
            </div>
            <div className="w-8 h-8 rounded-full bg-slate-950 flex items-center justify-center border border-slate-800">
              <RefreshCw className="w-4 h-4 text-slate-500 animate-spin-slow" />
            </div>
          </div>
        </section>

      </main>

      {/* Auxiliary Footer Credit */}
      <footer className="h-10 mt-6 border-t border-slate-900 bg-slate-950/60 flex items-center justify-center text-[10px] text-slate-500 font-mono tracking-wide">
        Nexus Finance © 2026 • Ferramenta Digital de Simulação Financeira
      </footer>
    </div>
  );
}
