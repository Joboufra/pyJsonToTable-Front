import { isNumeric } from './table';

const FILE = 'JsonToTable';
const EXCEL_CELL_LIMIT = 32767;

export function toCsv(matrix) {
  const cell = (text) => (/[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text);
  return matrix.map((row) => row.map(cell).join(',')).join('\r\n');
}

export function downloadCsv(matrix) {
  // El BOM hace que Excel reconozca los acentos.
  const url = URL.createObjectURL(new Blob(['\ufeff', toCsv(matrix)], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `${FILE}.csv`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Solo pasa a número lo que se conserva idéntico: "00123" o un id largo siguen siendo texto.
export const toCell = (text) =>
  isNumeric(text) && String(Number(text)) === text ? Number(text) : text.slice(0, EXCEL_CELL_LIMIT);

export async function downloadExcel([header, ...rows]) {
  const XLSX = await import('@e965/xlsx');
  const sheet = XLSX.utils.aoa_to_sheet([header, ...rows.map((row) => row.map(toCell))]);
  const book = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(book, sheet, 'JsonToTable');
  XLSX.writeFile(book, `${FILE}.xlsx`);
}

export async function copyRows(matrix) {
  const text = matrix.map((row) => row.map((t) => t.replace(/[\t\r\n]+/g, ' ')).join('\t')).join('\n');
  if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(text);
  // Sin HTTPS no hay API de portapapeles.
  const area = document.createElement('textarea');
  area.value = text;
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  const copied = document.execCommand('copy');
  area.remove();
  if (!copied) throw new Error('No se pudo copiar');
}
