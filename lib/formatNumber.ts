// Abbreviates numbers like 1,200 to 1.2K and 1,500,000 to 1.5M
export function formatCompactNumber(num: number): string {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
  }
  return num.toString();
}

// Formats numbers with commas like 11,890
export function formatExactNumber(num: number): string {
  return new Intl.NumberFormat('en-US').format(num);
}