import { expect, test } from 'bun:test';
import { paymentMatchesOrder, validOrderId } from './paymentValidation';
test('400 rupees plus 3 percent is charged as 41200 paise', () => {
  expect(paymentMatchesOrder({order_id:'order_1',status:'captured',currency:'INR',amount:41200},'order_1',412)).toBe(true);
  expect(paymentMatchesOrder({order_id:'order_1',status:'captured',currency:'INR',amount:40000},'order_1',412)).toBe(false);
});
test('an unrelated payment cannot approve an order', () => {
  expect(paymentMatchesOrder({order_id:'order_other',status:'captured',currency:'INR',amount:41200},'order_1',412)).toBe(false);
});
test('uncaptured payments cannot release stock', () => {
  expect(paymentMatchesOrder({order_id:'order_1',status:'authorized',currency:'INR',amount:41200},'order_1',412)).toBe(false);
});
test('reject malformed order identifiers', () => {
  expect(validOrderId('3a5ea0c6-0b0c-4b73-8577-9ec68be4dbb6')).toBe(true);
  expect(validOrderId('arbitrary-order')).toBe(false);
});
