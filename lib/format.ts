const eurFormatter = new Intl.NumberFormat('de-DE', {
  style: 'currency',
  currency: 'EUR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const eurSignedFormatter = new Intl.NumberFormat('de-DE', {
  style: 'currency',
  currency: 'EUR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
  signDisplay: 'always',
});

const eurCompactFormatter = new Intl.NumberFormat('de-DE', {
  style: 'currency',
  currency: 'EUR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

export function formatEUR(value: number): string {
  return eurFormatter.format(value);
}

export function formatEURSigned(value: number): string {
  return eurSignedFormatter.format(value).replace('+', '+ ').replace('-', '- ');
}

export function formatEURCompact(value: number): string {
  return eurCompactFormatter.format(value);
}

export function formatTimer(seconds: number): string {
  const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
  const secs = (seconds % 60).toString().padStart(2, '0');
  return `${mins}:${secs}`;
}

export function formatRelative(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const sameDay =
    now.getFullYear() === date.getFullYear() &&
    now.getMonth() === date.getMonth() &&
    now.getDate() === date.getDate();

  if (sameDay) {
    return `Today, ${date.toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
    })}`;
  }

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (
    yesterday.getFullYear() === date.getFullYear() &&
    yesterday.getMonth() === date.getMonth() &&
    yesterday.getDate() === date.getDate()
  ) {
    return 'Yesterday';
  }

  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays < 7) return `${diffDays} days ago`;

  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
  });
}

// ---------- Naira (Tidewater design) ----------
// Design rule: naira sign, tabular numbers, and an explicit + or - on every
// money movement. Example: formatNaira(2484350) -> "₦2,484,350.00",
// formatNairaSigned(-4800) -> "-₦4,800".
const ngnFormatter = new Intl.NumberFormat('en-NG', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const ngnWholeFormatter = new Intl.NumberFormat('en-NG', {
  maximumFractionDigits: 0,
});

export function formatNaira(value: number): string {
  const sign = value < 0 ? '-' : '';
  return `${sign}₦${ngnFormatter.format(Math.abs(value))}`;
}

/** Whole naira with a forced sign, for transaction rows: "+₦18,500", "-₦4,800". */
export function formatNairaSigned(value: number): string {
  const sign = value < 0 ? '-' : '+';
  return `${sign}₦${ngnWholeFormatter.format(Math.abs(value))}`;
}

/** Whole naira without a sign, for totals: "₦142,800". */
export function formatNairaWhole(value: number): string {
  return `₦${ngnWholeFormatter.format(Math.abs(value))}`;
}

/** Short naira for chart labels: "₦8,400", "₦142k", "₦1.2M". */
export function formatNairaCompact(value: number): string {
  const v = Math.abs(value);
  if (v >= 1_000_000) return `₦${(v / 1_000_000).toFixed(v >= 10_000_000 ? 0 : 1).replace(/\.0$/, '')}M`;
  if (v >= 10_000) return `₦${Math.round(v / 1000)}k`;
  return `₦${ngnWholeFormatter.format(v)}`;
}
