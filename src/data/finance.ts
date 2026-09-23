// GERADO a partir de "Planilha Exemplo - Controle Financeiro.xlsx".
// Dados reais para validação. Em produção virão do backend.
export type FinTx = { id: string; title: string; date: string; value: string; positive: boolean; status: string };
export type FinCat = { name: string; value: number; pct: number; color: string };

export const financeKpis = {
  "balance": "R$ 43.640,54",
  "revenue": "R$ 161,3k",
  "expense": "R$ 117,6k",
  "toPayMonth": "R$ 31.954,14",
  "toPayTotal": "R$ 675.865,28"
};

// Jul e Ago são os meses REAIS da planilha (âncoras). Os meses anteriores são
// ilustrativos para dar forma aos gráficos até o backend fornecer o histórico.
export const financeCashflow: Record<'6' | '3' | '12', { labels: string[]; inc: number[]; exp: number[] }> = {
  "3": {
    "labels": ["Jun", "Jul", "Ago"],
    "inc": [81000, 74920, 86370],
    "exp": [61200, 45822, 71827]
  },
  "6": {
    "labels": ["Mar", "Abr", "Mai", "Jun", "Jul", "Ago"],
    "inc": [71200, 69500, 77300, 81000, 74920, 86370],
    "exp": [50100, 53400, 58900, 61200, 45822, 71827]
  },
  "12": {
    "labels": ["Set", "Out", "Nov", "Dez", "Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago"],
    "inc": [58200, 61500, 72300, 55400, 60100, 67800, 71200, 69500, 77300, 81000, 74920, 86370],
    "exp": [41000, 43800, 52600, 39900, 44200, 48700, 50100, 53400, 58900, 61200, 45822, 71827]
  }
};

export const financeCategories: FinCat[] = [
  {
    "name": "Combustivel",
    "value": 45659.55,
    "pct": 39,
    "color": "#3355FF"
  },
  {
    "name": "Financiamento",
    "value": 24354.14,
    "pct": 21,
    "color": "#FFB020"
  },
  {
    "name": "Salário Motorista",
    "value": 16200,
    "pct": 14,
    "color": "#12B76A"
  },
  {
    "name": "Impostos e Taxas",
    "value": 15450,
    "pct": 13,
    "color": "#F04438"
  },
  {
    "name": "Manutenção",
    "value": 6582.33,
    "pct": 6,
    "color": "#8AA0D6"
  },
  {
    "name": "Seguro",
    "value": 3800,
    "pct": 3,
    "color": "#7A5CFF"
  },
  {
    "name": "Outros",
    "value": 5603,
    "pct": 5,
    "color": "#00B8D9"
  }
];

export const financeTransactions: FinTx[] = [
  {
    "id": "t0",
    "title": "TAXA DA ANTT · Impostos e Taxas",
    "date": "31 de ago.",
    "value": "- R$ 250,00",
    "positive": false,
    "status": "Pago"
  },
  {
    "id": "t1",
    "title": "Sete Lagoas /Santana · Fretes",
    "date": "27 de ago.",
    "value": "+ R$ 5.100,00",
    "positive": true,
    "status": "Pago"
  },
  {
    "id": "t2",
    "title": "Sete Lagoas /Santana · Combustivel",
    "date": "27 de ago.",
    "value": "- R$ 1.990,66",
    "positive": false,
    "status": "Pago"
  },
  {
    "id": "t3",
    "title": "Santana / Betim · Fretes",
    "date": "26 de ago.",
    "value": "+ R$ 4.900,00",
    "positive": true,
    "status": "Pago"
  },
  {
    "id": "t4",
    "title": "Santana / Betim · Combustivel",
    "date": "26 de ago.",
    "value": "- R$ 644,00",
    "positive": false,
    "status": "Pago"
  },
  {
    "id": "t5",
    "title": "Sete Lagoas /Santana · Fretes",
    "date": "24 de ago.",
    "value": "+ R$ 5.100,00",
    "positive": true,
    "status": "Pago"
  },
  {
    "id": "t6",
    "title": "Sete Lagoas /Santana · Combustivel",
    "date": "24 de ago.",
    "value": "- R$ 1.911,00",
    "positive": false,
    "status": "Pago"
  },
  {
    "id": "t7",
    "title": "Lavagem do caminhão · Manutenção",
    "date": "24 de ago.",
    "value": "- R$ 200,00",
    "positive": false,
    "status": "Pago"
  },
  {
    "id": "t8",
    "title": "Santana / BH · Fretes",
    "date": "22 de ago.",
    "value": "+ R$ 4.900,00",
    "positive": true,
    "status": "Pago"
  },
  {
    "id": "t9",
    "title": "Santana / BH · Combustivel",
    "date": "22 de ago.",
    "value": "- R$ 644,00",
    "positive": false,
    "status": "Pago"
  },
  {
    "id": "t10",
    "title": "Sete Lagoas /Santana · Fretes",
    "date": "21 de ago.",
    "value": "+ R$ 5.100,00",
    "positive": true,
    "status": "Pago"
  },
  {
    "id": "t11",
    "title": "Sete Lagoas /Santana · Combustivel",
    "date": "21 de ago.",
    "value": "- R$ 1.978,80",
    "positive": false,
    "status": "Pago"
  },
  {
    "id": "t12",
    "title": "Santana / BH · Fretes",
    "date": "20 de ago.",
    "value": "+ R$ 4.900,00",
    "positive": true,
    "status": "Pago"
  },
  {
    "id": "t13",
    "title": "Santana / BH · Combustivel",
    "date": "20 de ago.",
    "value": "- R$ 700,00",
    "positive": false,
    "status": "Pago"
  },
  {
    "id": "t14",
    "title": "Sete Lagoas /Santana · Fretes",
    "date": "18 de ago.",
    "value": "+ R$ 5.100,00",
    "positive": true,
    "status": "Pago"
  },
  {
    "id": "t15",
    "title": "Sete Lagoas /Santana · Combustivel",
    "date": "18 de ago.",
    "value": "- R$ 1.917,00",
    "positive": false,
    "status": "Pago"
  }
];

export const financeExpenseTotal = 117649;
