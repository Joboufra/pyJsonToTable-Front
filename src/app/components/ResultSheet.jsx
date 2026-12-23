import { useEffect, useMemo, useRef, useState } from 'react';
import { copyRows, downloadCsv, downloadExcel } from '../../lib/export';
import { isNumeric, selectRows, size, toGrid, toText } from '../../lib/table';

const PAGE = 300;

const UNITS = {
  table: ['fila', 'filas'],
  list: ['valor', 'valores'],
  record: ['campo', 'campos'],
};
const plural = (n, [one, many]) => `${n.toLocaleString('es')} ${n === 1 ? one : many}`;

function Cell({ node, numeric, onOpen, label }) {
  if (!node) return null;
  if (node.type === 'value') {
    return (
      <span className={`block w-max max-w-[42ch] whitespace-pre-wrap break-words ${numeric ? 'ml-auto' : ''}`}>{node.text}</span>
    );
  }
  const count = size(node);
  if (!count) return <span className="text-ink-soft">vacío</span>;

  const text = node.type === 'list' && node.items.every((n) => n.type === 'value') ? toText(node) : '';
  if (text && text.length <= 40) return <span className="whitespace-nowrap">{text}</span>;

  const summary = plural(count, UNITS[node.type]);
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`Abrir ${label}, ${summary}`}
      className="-my-1.5 block min-h-8 whitespace-nowrap font-medium text-ribbon underline decoration-ribbon/40 underline-offset-4 hover:text-ribbon-deep hover:decoration-current"
    >
      {summary}
    </button>
  );
}

// Una vista por nivel: al abrir una celda se monta otra con sus propios filtros.
function Level({ node, trail, onOpen, onGo }) {
  const [query, setQuery] = useState('');
  const [column, setColumn] = useState(-1);
  const [sort, setSort] = useState(null);
  const [limit, setLimit] = useState(PAGE);
  const [notice, setNotice] = useState('');
  const currentRef = useRef(null);

  useEffect(() => currentRef.current?.focus({ preventScroll: true }), []);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(''), 3000);
    return () => clearTimeout(timer);
  }, [notice]);

  const { columns, rows, numeric } = useMemo(() => {
    const grid = toGrid(node);
    const list = grid.rows.map((cells, i) => ({ number: i + 1, cells, texts: cells.map(toText) }));
    return {
      columns: grid.columns,
      rows: list,
      numeric: grid.columns.map((_, c) => {
        const filled = list.filter((row) => row.texts[c]);
        return filled.length > 0 && filled.every((row) => isNumeric(row.texts[c]));
      }),
    };
  }, [node]);

  const visible = useMemo(() => selectRows(rows, { query, column, sort }), [rows, query, column, sort]);
  const filtered = visible.length !== rows.length;

  const toggleSort = (c) =>
    setSort((s) => (s?.column !== c ? { column: c, descending: false } : s.descending ? null : { column: c, descending: true }));

  const run = async (action, done) => {
    try {
      await action([columns, ...visible.map((row) => row.texts)]);
      setNotice(done);
    } catch {
      setNotice('No se ha podido completar. Vuelve a intentarlo.');
    }
  };

  const nameOf = (row, c) => {
    if (node.type === 'record') return row.texts[0];
    if (node.type === 'list') return `Elemento ${row.number}`;
    return `${columns[c]} (fila ${row.number})`;
  };

  return (
    <>
      <div className="flex flex-col gap-4 px-4 pb-4 pt-5 sm:px-6">
        <nav aria-label="Nivel del JSON">
          <ol className="flex flex-wrap items-baseline gap-x-2 text-xl font-semibold">
            {trail.map((step, i) => (
              <li key={i} className="flex items-baseline gap-x-2 break-all">
                {i > 0 && <span aria-hidden="true" className="font-normal text-ink-soft">/</span>}
                {i < trail.length - 1 ? (
                  <button type="button" onClick={() => onGo(i)} className="min-h-8 text-ribbon underline decoration-ribbon/40 underline-offset-4 hover:decoration-current">
                    {step.label}
                  </button>
                ) : (
                  <span ref={currentRef} tabIndex={-1} aria-current="location" className="outline-none">
                    {step.label}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="search"
            aria-label="Buscar en la tabla"
            placeholder="Buscar en la tabla"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setLimit(PAGE);
            }}
            className="field min-w-0 flex-1 basis-48"
          />
          {columns.length > 1 && (
            <select
              aria-label="Columna en la que buscar"
              value={column}
              onChange={(e) => setColumn(Number(e.target.value))}
              className="field min-w-0 max-w-full flex-1 basis-40 sm:max-w-56"
            >
              <option value={-1}>Todas las columnas</option>
              {columns.map((name, i) => (
                <option key={i} value={i}>{name}</option>
              ))}
            </select>
          )}
          <div className="flex w-full flex-wrap gap-2 sm:w-auto">
            <button type="button" className="btn btn-paper flex-1" disabled={!visible.length} onClick={() => run(copyRows, 'Copiado')}>
              Copiar
            </button>
            <button type="button" className="btn btn-paper flex-1" disabled={!visible.length} onClick={() => run(downloadCsv, 'CSV descargado')}>
              Descargar CSV
            </button>
            <button type="button" className="btn btn-paper flex-1" disabled={!visible.length} onClick={() => run(downloadExcel, 'Excel descargado')}>
              Descargar Excel
            </button>
          </div>
        </div>
      </div>

      {visible.length ? (
        <div
          role="region"
          aria-label="Tabla"
          tabIndex={0}
          className="min-h-0 flex-1 overflow-auto border-y border-paper-rule focus-visible:-outline-offset-2"
        >
          <table className="w-full border-separate border-spacing-0 text-left text-sm tabular-nums">
            <thead>
              <tr>
                <th scope="col" className="sticky left-0 top-0 z-20 border-b border-ink bg-paper px-3 text-right font-normal text-ink-soft">
                  <span className="sr-only">Número de fila</span>
                </th>
                {columns.map((name, c) => {
                  const active = sort?.column === c;
                  return (
                    <th
                      key={c}
                      scope="col"
                      aria-sort={active ? (sort.descending ? 'descending' : 'ascending') : undefined}
                      className="sticky top-0 z-10 border-b border-ink bg-paper p-0"
                    >
                      <button
                        type="button"
                        onClick={() => toggleSort(c)}
                        title="Ordenar"
                        className={`group flex min-h-11 w-full items-center gap-1.5 whitespace-nowrap px-3 font-semibold hover:bg-paper-band focus-visible:-outline-offset-2 ${numeric[c] ? 'flex-row-reverse' : ''}`}
                      >
                        {name}
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 10 6"
                          className={`h-1.5 w-2.5 shrink-0 fill-ribbon ${active ? (sort.descending ? '' : 'rotate-180') : 'opacity-0 group-hover:opacity-40'}`}
                        >
                          <path d="M0 0h10L5 6z" />
                        </svg>
                      </button>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {visible.slice(0, limit).map((row) => (
                <tr key={row.number} className="group/row odd:bg-paper-band even:bg-paper">
                  <th scope="row" className="sticky left-0 bg-inherit px-3 py-2.5 text-right align-top font-normal text-ink-soft">
                    {row.number}
                  </th>
                  {row.cells.map((cell, c) => (
                    <td key={c} className={`px-3 py-2.5 align-top ${numeric[c] ? 'text-right' : ''}`}>
                      <Cell node={cell} numeric={numeric[c]} label={nameOf(row, c)} onOpen={() => onOpen({ label: nameOf(row, c), node: cell })} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="flex min-h-48 flex-1 flex-col items-start justify-center gap-3 border-y border-paper-rule px-4 sm:px-6">
          {rows.length ? (
            <>
              <p className="text-lg">Ninguna fila contiene «{query.trim()}».</p>
              <button type="button" className="btn btn-paper" onClick={() => { setQuery(''); setColumn(-1); }}>
                Quitar el filtro
              </button>
            </>
          ) : (
            <p className="text-lg">Este JSON es válido, pero no contiene datos.</p>
          )}
        </div>
      )}

      <div className="flex min-h-14 flex-wrap items-center justify-between gap-x-4 px-4 py-2 text-sm text-ink-soft sm:px-6">
        <p role="status">
          {filtered
            ? `${visible.length.toLocaleString('es')} de ${plural(rows.length, UNITS.table)}`
            : `${plural(rows.length, UNITS.table)}, ${plural(columns.length, ['columna', 'columnas'])}`}
          {notice && <span className="ml-3 font-medium text-ink">{notice}</span>}
        </p>
        {visible.length > limit && (
          <button type="button" className="btn btn-paper" onClick={() => setLimit(limit + PAGE)}>
            Mostrar más (vas por {limit.toLocaleString('es')})
          </button>
        )}
      </div>
    </>
  );
}

function initialTrail(root) {
  const trail = [{ label: 'Tabla', node: root }];
  // { "items": [...] }: el único contenido está dentro, así que se abre directamente.
  if (root.type === 'record' && root.entries.length === 1 && size(root.entries[0][1])) {
    trail.push({ label: root.entries[0][0], node: root.entries[0][1] });
  }
  return trail;
}

export default function ResultSheet({ root }) {
  const [trail, setTrail] = useState(() => initialTrail(root));
  return (
    <Level
      key={trail.map((step) => step.label).join('\n')}
      node={trail.at(-1).node}
      trail={trail}
      onOpen={(step) => setTrail([...trail, step])}
      onGo={(i) => setTrail(trail.slice(0, i + 1))}
    />
  );
}
