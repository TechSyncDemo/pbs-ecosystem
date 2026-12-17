export function validOrderId(value: unknown): value is string {
  return typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}
export function paymentMatchesOrder(payment: { order_id?: string; status?: string; amount?: number; currency?: string }, orderId: string, amountInr: number): boolean {
  return payment.order_id === orderId && payment.status === 'captured' && payment.currency === 'INR'
    && payment.amount === Math.round(amountInr * 100);
}
