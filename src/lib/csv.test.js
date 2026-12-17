import { describe, expect, test } from 'bun:test';
import { csvCell } from './csv';
describe('spreadsheet export safety', () => {
  test('student formulas are neutralized', () => {
    expect(csvCell('=HYPERLINK("https://example.com")')).toBe('"\'=HYPERLINK(""https://example.com"")"');
    expect(csvCell('  +SUM(1,2)')).toBe('"\'  +SUM(1,2)"');
    expect(csvCell('\t@SUM(1,2)')).toBe('"\'\t@SUM(1,2)"');
  });
  test('quotes and commas cannot create a second malicious cell', () => {
    expect(csvCell('Student",=1+1')).toBe('"Student"",=1+1"');
    expect(csvCell('Ayush Manoj Shinde')).toBe('"Ayush Manoj Shinde"');
  });
});
