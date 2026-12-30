const wholePercent = new Intl.NumberFormat("en-AU", { style: "percent" });
const exactPercent = new Intl.NumberFormat("en-AU", { style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 1 });
const number = new Intl.NumberFormat("en-AU");

/** 0.547 becomes "55%". */
export const percent = (share: number) => wholePercent.format(share);

/** 0.0686 becomes "6.9%". */
export const percentWithDecimal = (share: number) => exactPercent.format(share);

/** 721039 becomes "721,039". */
export const count = (amount: number) => number.format(amount);
