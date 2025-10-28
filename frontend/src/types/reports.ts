export interface SalesData {
  date: string;
  totalSales: number;
  totalTax: number;
  invoiceCount: number;
  averageValue: number;
}

export interface PeriodComparison {
  currentPeriod: SalesData[];
  previousPeriod: SalesData[];
  percentageChange: {
    totalSales: number;
    invoiceCount: number;
    averageValue: number;
  };
}

export type ReportPeriod = 'daily' | 'weekly' | 'monthly';