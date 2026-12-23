// La API devuelve HTML (json2table). Aquí se convierte en datos para poder
// ordenar, filtrar y exportar sin inyectar ese HTML en la página.
//
// Nodos: { type: 'value', text }
//        { type: 'list', items }
//        { type: 'record', entries: [[clave, nodo]] }
//        { type: 'table', columns, rows: [[nodo | null]] }

const escapeText = (text) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// json2table no escapa los valores: un texto como "<b>" se perdería por el camino.
export function escapeJson(value) {
  if (typeof value === 'string') return escapeText(value);
  if (typeof value === 'boolean') return String(value);
  if (Array.isArray(value)) return value.map(escapeJson);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [escapeText(k), escapeJson(v)]));
  }
  return value;
}

function parseTable(table) {
  const rows = Array.from(table.rows);
  const isGrid = rows.length > 0 && Array.from(rows[0].cells).every((c) => c.tagName === 'TH');
  if (isGrid) {
    return {
      type: 'table',
      columns: Array.from(rows[0].cells, (c) => c.textContent),
      rows: rows.slice(1).map((row) => Array.from(row.cells, parseNode)),
    };
  }
  return {
    type: 'record',
    entries: rows.map((row) => [row.cells[0].textContent, parseNode(row.cells[1])]),
  };
}

function parseList(ul) {
  const items = Array.from(ul.children, parseNode);
  // Objetos con campos distintos: la API los manda sueltos; se unen en una tabla.
  if (items.length && items.every((n) => n.type === 'record' && n.entries.length)) {
    const columns = [...new Set(items.flatMap((n) => n.entries.map(([key]) => key)))];
    const rows = items.map((n) => {
      const cells = new Map(n.entries);
      return columns.map((column) => cells.get(column) ?? null);
    });
    return { type: 'table', columns, rows };
  }
  return { type: 'list', items };
}

function parseNode(element) {
  const child = element.firstElementChild;
  if (child?.tagName === 'TABLE') return parseTable(child);
  if (child?.tagName === 'UL') return parseList(child);
  return { type: 'value', text: element.textContent };
}

// La petición envuelve el JSON en { data }, así que la raíz es siempre esa celda.
export function parseResponse(html) {
  const table = new DOMParser().parseFromString(html, 'text/html').querySelector('table');
  const cell = table?.rows[0]?.cells[1];
  if (!cell) throw new Error('Respuesta sin tabla');
  return parseNode(cell);
}

export function toGrid(node) {
  if (node.type === 'table') return node;
  if (node.type === 'list') return { columns: ['Valor'], rows: node.items.map((n) => [n]) };
  if (node.type === 'record') {
    return {
      columns: ['Campo', 'Valor'],
      rows: node.entries.map(([key, n]) => [{ type: 'value', text: key }, n]),
    };
  }
  return { columns: ['Valor'], rows: [[node]] };
}

export function size(node) {
  if (node.type === 'table') return node.rows.length;
  if (node.type === 'list') return node.items.length;
  if (node.type === 'record') return node.entries.length;
  return 0;
}

export function toText(node) {
  if (!node) return '';
  if (node.type === 'value') return node.text;
  if (node.type === 'list') return node.items.map(toText).join(', ');
  if (node.type === 'record') return node.entries.map(([k, n]) => `${k}: ${toText(n)}`).join('; ');
  return node.rows
    .map((row) => row.map((n, i) => `${node.columns[i]}: ${toText(n)}`).join('; '))
    .join(' | ');
}

const NUMBER = /^-?\d+(\.\d+)?([eE][+-]?\d+)?$/;
export const isNumeric = (text) => NUMBER.test(text);

const normalize = (text) =>
  text.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

const collator = new Intl.Collator('es', { numeric: true, sensitivity: 'base' });

function compare(a, b) {
  return isNumeric(a) && isNumeric(b) ? Number(a) - Number(b) : collator.compare(a, b);
}

// rows: [{ number, cells, texts }]. column === -1 busca en todas.
export function selectRows(rows, { query, column, sort }) {
  const term = normalize(query);
  const found = term
    ? rows.filter(({ texts }) =>
        (column === -1 ? texts : [texts[column]]).some((t) => normalize(t).includes(term)))
    : rows;
  if (!sort) return found;
  return [...found].sort((a, b) => {
    const x = a.texts[sort.column];
    const y = b.texts[sort.column];
    if (!x || !y) return Number(!x) - Number(!y); // los vacíos, siempre al final
    return sort.descending ? compare(y, x) : compare(x, y);
  });
}
