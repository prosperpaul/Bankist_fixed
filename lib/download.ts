/** Save text as a file in the browser's downloads. */
export function downloadFile(filename: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

/** A CSV cell, quoted when it holds a comma, quote or line break. */
export const csvCell = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);

type Row = { date: Date; merchant: string; category: string; reference?: string; amount: number };

/** Transactions as CSV (oldest first), for Excel or Google Sheets. */
export function transactionsCsv(rows: Row[]) {
  const day = (d: Date) => d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  return [
    ['Date', 'Description', 'Category', 'Reference', 'Money in', 'Money out'].join(','),
    ...[...rows]
      .sort((a, b) => a.date.getTime() - b.date.getTime())
      .map(t =>
        [
          day(t.date),
          csvCell(t.merchant),
          t.category,
          t.reference ?? '',
          t.amount > 0 ? t.amount.toFixed(2) : '',
          t.amount < 0 ? (-t.amount).toFixed(2) : '',
        ].join(','),
      ),
  ].join('\n');
}
