export function calculateMonthlyPayment(
  principal: number,
  annualRatePct: number,
  termMonths: number
): number {
  const r = annualRatePct / 100 / 12;
  if (r === 0) return principal / termMonths;
  return (principal * r * Math.pow(1 + r, termMonths)) / (Math.pow(1 + r, termMonths) - 1);
}

export function calculateAmortization(
  principal: number,
  annualRatePct: number,
  termMonths: number
) {
  const monthlyPayment = calculateMonthlyPayment(principal, annualRatePct, termMonths);
  const totalRepayment = monthlyPayment * termMonths;
  const totalInterest = totalRepayment - principal;
  return { monthlyPayment, totalRepayment, totalInterest };
}

export interface AmortizationRow {
  month: number;
  date: Date;
  payment: number;
  principal: number;
  interest: number;
  balance: number;
}

export function generateSchedule(
  principal: number,
  annualRatePct: number,
  termMonths: number,
  startDate: Date = new Date()
): AmortizationRow[] {
  const monthly = calculateMonthlyPayment(principal, annualRatePct, termMonths);
  const r = annualRatePct / 100 / 12;
  let balance = principal;
  const rows: AmortizationRow[] = [];
  for (let i = 1; i <= termMonths; i++) {
    const interest = balance * r;
    const principalPart = monthly - interest;
    balance = balance - principalPart;
    const date = new Date(startDate);
    date.setMonth(date.getMonth() + i);
    rows.push({
      month: i,
      date,
      payment: monthly,
      principal: principalPart,
      interest,
      balance: Math.max(0, balance),
    });
  }
  return rows;
}
