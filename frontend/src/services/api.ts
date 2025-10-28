import { PeriodComparison, ReportPeriod } from '../types/reports';

export async function fetchSalesReport(period: ReportPeriod, startDate: Date, endDate: Date): Promise<PeriodComparison> {
  const response = await fetch(`/api/reports/sales?period=${period}&start=${startDate.toISOString()}&end=${endDate.toISOString()}`);
  
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  
  return await response.json();
}

export async function validateDocument(documentData: any) {
  const response = await fetch('/api/documents/validate', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(documentData)
  });
  
  if (!response.ok) {
    throw new Error(`Validation failed: ${response.statusText}`);
  }
  
  return await response.json();
}

export async function signDocument(documentData: any) {
  const response = await fetch('/api/documents/sign', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(documentData)
  });
  
  if (!response.ok) {
    throw new Error(`Signing failed: ${response.statusText}`);
  }
  
  return await response.json();
}

export async function submitDocument(documentData: any) {
  const response = await fetch('/api/documents/submit', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(documentData)
  });
  
  if (!response.ok) {
    throw new Error(`Submission failed: ${response.statusText}`);
  }
  
  return await response.json();
}