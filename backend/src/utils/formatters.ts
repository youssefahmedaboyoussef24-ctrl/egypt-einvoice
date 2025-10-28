export function formatCurrency(amount: number, currency = 'EGP'): string {
    return new Intl.NumberFormat('ar-EG', {
        style: 'currency',
        currency
    }).format(amount);
}