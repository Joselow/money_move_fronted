import type { TransactionItem } from '@/interfaces';
import { EXPORT_COLUMNS, mapTransactionToExportRow } from './transactionExport';
import { formatExportDate } from '@/utils/date';

function escapeTsvCell(value: string | number): string {
  return String(value).replace(/\t/g, ' ').replace(/\r?\n/g, ' ');
}

function getTsvExportRows(transactionsList: TransactionItem[]) {
  return transactionsList
    .map((transaction) => ({
      ...mapTransactionToExportRow(transaction),
      FECHA: formatExportDate(transaction.date),
    }))
    .toReversed();
}

export function buildTransactionsTsv(transactionsList: TransactionItem[]): string {
  const rows = getTsvExportRows(transactionsList);

  return rows
    .map((row) => EXPORT_COLUMNS.map((column) => escapeTsvCell(row[column])).join('\t'))
    .join('\n');
}

export async function copyTransactionsToClipboard(transactionsList: TransactionItem[]): Promise<boolean> {
  if (!transactionsList.length) {
    return false;
  }

  const tsv = buildTransactionsTsv(transactionsList);

  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(tsv);
    return true;
  }

  const textarea = document.createElement('textarea');
  textarea.value = tsv;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();

  try {
    return document.execCommand('copy');
  } finally {
    document.body.removeChild(textarea);
  }
}
