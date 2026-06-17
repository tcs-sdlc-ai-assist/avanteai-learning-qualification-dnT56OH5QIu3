/**
 * Month abbreviations for date formatting.
 * @type {string[]}
 */
const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

/**
 * Pad a number to two digits.
 * @param {number} n
 * @returns {string}
 */
function pad(n) {
  return n < 10 ? `0${n}` : String(n);
}

/**
 * Format a date value as 'MMM DD, YYYY' (e.g. 'Jan 05, 2025').
 * @param {string|number|Date} date - A value parseable by the Date constructor.
 * @returns {string} Formatted date string, or empty string on invalid input.
 */
export function formatDate(date) {
  try {
    const d = new Date(date);
    if (Number.isNaN(d.getTime())) return '';
    return `${MONTHS[d.getMonth()]} ${pad(d.getDate())}, ${d.getFullYear()}`;
  } catch {
    return '';
  }
}

/**
 * Format a date value as 'MMM DD, YYYY HH:mm' (e.g. 'Jan 05, 2025 14:30').
 * @param {string|number|Date} date - A value parseable by the Date constructor.
 * @returns {string} Formatted date-time string, or empty string on invalid input.
 */
export function formatDateTime(date) {
  try {
    const d = new Date(date);
    if (Number.isNaN(d.getTime())) return '';
    return `${MONTHS[d.getMonth()]} ${pad(d.getDate())}, ${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  } catch {
    return '';
  }
}

/**
 * Format a numeric value as a percentage string (e.g. 85.3 → '85.3%').
 * @param {number} value - The numeric percentage value.
 * @returns {string} Formatted percentage string, or '0.0%' on invalid input.
 */
export function formatPercent(value) {
  const num = Number(value);
  if (Number.isNaN(num)) return '0.0%';
  return `${num.toFixed(1)}%`;
}

/**
 * Format an SLA countdown from a deadline date.
 * Returns a human-readable string like '2h 30m remaining' or 'Overdue by 1h 15m'.
 * @param {string|number|Date} deadline - The SLA deadline.
 * @returns {{ text: string, color: string }} Object with display text and color hint.
 */
export function formatSLACountdown(deadline) {
  try {
    const target = new Date(deadline);
    if (Number.isNaN(target.getTime())) {
      return { text: 'N/A', color: 'neutral' };
    }

    const now = new Date();
    const diffMs = target.getTime() - now.getTime();
    const absDiffMs = Math.abs(diffMs);

    const totalMinutes = Math.floor(absDiffMs / 60000);
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    let timeStr = '';
    if (hours > 0 && minutes > 0) {
      timeStr = `${hours}h ${minutes}m`;
    } else if (hours > 0) {
      timeStr = `${hours}h`;
    } else {
      timeStr = `${minutes}m`;
    }

    if (diffMs < 0) {
      return { text: `Overdue by ${timeStr}`, color: 'red' };
    }

    return { text: `${timeStr} remaining`, color: 'green' };
  } catch {
    return { text: 'N/A', color: 'neutral' };
  }
}

/**
 * Truncate text to a maximum length, appending an ellipsis if truncated.
 * @param {string} text - The text to truncate.
 * @param {number} maxLen - Maximum character length before truncation.
 * @returns {string} Truncated text with ellipsis, or original text if within limit.
 */
export function truncateText(text, maxLen) {
  if (typeof text !== 'string') return '';
  if (typeof maxLen !== 'number' || maxLen < 0) return text;
  if (text.length <= maxLen) return text;
  return `${text.slice(0, maxLen)}…`;
}
