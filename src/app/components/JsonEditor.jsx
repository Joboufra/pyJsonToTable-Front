import { useRef, useState } from 'react';

export default function JsonEditor({ value, onChange, onConvert, onExample, error, loading, textareaRef }) {
  const fileRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const readFile = async (file) => {
    if (file) onChange(await file.text());
  };

  const format = () => {
    try {
      onChange(JSON.stringify(JSON.parse(value), null, 2));
    } catch {
      onConvert(); // muestra dónde está el error
    }
  };

  return (
    <form
      className="flex min-h-0 flex-1 flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        onConvert();
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-2">
        <label htmlFor="json" className="text-lg font-semibold">
          Tu JSON
        </label>
        <div className="-mr-3 flex flex-wrap">
          <button type="button" className="btn btn-desk" onClick={() => fileRef.current.click()}>
            Abrir archivo
          </button>
          {value ? (
            <>
              <button type="button" className="btn btn-desk" onClick={format} disabled={loading}>
                Formatear
              </button>
              <button type="button" className="btn btn-desk" onClick={() => onChange('')}>
                Vaciar
              </button>
            </>
          ) : (
            <button type="button" className="btn btn-desk" onClick={onExample} disabled={loading}>
              Usar un ejemplo
            </button>
          )}
        </div>
        <input
          ref={fileRef}
          type="file"
          accept=".json,application/json"
          hidden
          onChange={(e) => {
            readFile(e.target.files[0]);
            e.target.value = '';
          }}
        />
      </div>

      <textarea
        id="json"
        ref={textareaRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
            e.preventDefault();
            onConvert();
          }
        }}
        onDragOver={(e) => {
          if (!e.dataTransfer.types.includes('Files')) return;
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          setDragging(false);
          if (!e.dataTransfer.files.length) return;
          e.preventDefault();
          readFile(e.dataTransfer.files[0]);
        }}
        placeholder="Pega aquí el JSON o suelta un archivo"
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        aria-invalid={Boolean(error)}
        aria-describedby={error ? 'json-error json-note' : 'json-note'}
        className={`min-h-[38vh] w-full flex-1 resize-none rounded border bg-desk-deep p-4 font-mono text-base leading-6 text-desk-text placeholder:text-desk-soft sm:text-sm lg:min-h-0 ${
          error ? 'border-alert' : dragging ? 'border-white' : 'border-desk-line'
        }`}
      />

      <div role="alert">
        {error && (
          <p id="json-error" className="text-sm leading-relaxed text-alert">
            {error}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={loading}
        className="btn min-h-12 bg-paper text-base font-semibold text-ink hover:bg-paper-band"
      >
        {loading ? 'Creando tabla…' : 'Crear tabla'}
      </button>
      <p id="json-note" className="text-sm leading-relaxed text-desk-soft">
        El JSON se envía a la API de conversión, que no lo guarda. También puedes pulsar Ctrl + Intro.
      </p>
    </form>
  );
}
