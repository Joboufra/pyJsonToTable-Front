"use client";

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import AboutDialog from './components/AboutDialog';
import JsonEditor from './components/JsonEditor';
import ResultSheet from './components/ResultSheet';
import { convert, ConvertError } from '../lib/convert';
import { describeJsonError } from '../lib/json';
import sample from '../lib/sample';

export default function Home() {
  const [input, setInput] = useState('');
  const [result, setResult] = useState(null); // { id, root }
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [editorOpen, setEditorOpen] = useState(true);
  const textareaRef = useRef(null);
  const sheetRef = useRef(null);

  const changeInput = (text) => {
    setInput(text);
    setError('');
  };

  const createTable = async (text = input) => {
    if (loading) return;
    if (!text.trim()) {
      setError('Pega un JSON o abre un archivo para crear la tabla.');
      textareaRef.current?.focus();
      return;
    }

    let json;
    try {
      json = JSON.parse(text);
    } catch {
      const { message, index, line, column } = describeJsonError(text);
      setError(`${message}. Línea ${line}, columna ${column}.`);
      textareaRef.current?.focus();
      textareaRef.current?.setSelectionRange(index, index + 1);
      return;
    }

    setError('');
    setLoading(true);
    try {
      const root = await convert(json);
      setResult((previous) => ({ id: (previous?.id ?? 0) + 1, root }));
    } catch (e) {
      setError(e instanceof ConvertError ? e.message : 'No se ha podido crear la tabla. Vuelve a intentarlo.');
    } finally {
      setLoading(false);
    }
  };

  // Atajo oculto: Ctrl + Mayús + S rellena el editor con el ejemplo.
  useEffect(() => {
    const fillSample = (e) => {
      if (e.ctrlKey && e.shiftKey && e.code === 'KeyS') {
        e.preventDefault(); // evita la captura de pantalla del navegador
        setInput(sample);
        setError('');
      }
    };
    window.addEventListener('keydown', fillSample);
    return () => window.removeEventListener('keydown', fillSample);
  }, []);

  // En móvil la hoja queda debajo del editor.
  useEffect(() => {
    if (result && !window.matchMedia('(min-width: 1024px)').matches) sheetRef.current?.scrollIntoView();
  }, [result]);

  const showEditor = editorOpen || !result;

  return (
    <div className="flex min-h-dvh flex-col lg:h-dvh">
      <header className="flex flex-wrap items-center justify-between gap-x-4 px-4 py-3 sm:px-6">
        <p className="flex items-center gap-3 text-lg font-bold">
          <Image src="/logo.webp" alt="" width={32} height={32} priority />
          JSON to Table
        </p>
        <div className="-mr-3 flex items-center">
          {result && (
            <button type="button" className="btn btn-desk hidden lg:inline-flex" aria-expanded={showEditor} aria-controls="editor" onClick={() => setEditorOpen(!editorOpen)}>
              {showEditor ? 'Ocultar el JSON' : 'Mostrar el JSON'}
            </button>
          )}
          <AboutDialog />
        </div>
      </header>

      <main className="flex min-h-0 flex-1 flex-col gap-6 lg:flex-row lg:gap-0">
        <section
          id="editor"
          aria-label="Entrada"
          className={`flex flex-col px-4 pb-2 sm:px-6 lg:w-[26rem] lg:shrink-0 lg:pb-6 xl:w-[30rem] ${showEditor ? '' : 'lg:hidden'}`}
        >
          <JsonEditor
            value={input}
            onChange={changeInput}
            onConvert={() => createTable()}
            onExample={() => {
              changeInput(sample);
              createTable(sample);
            }}
            error={error}
            loading={loading}
            textareaRef={textareaRef}
          />
        </section>

        <section
          ref={sheetRef}
          aria-label="Resultado"
          aria-busy={loading}
          className={`sheet flex min-w-0 flex-1 flex-col ${showEditor ? '' : 'lg:ml-6'}`}
        >
          {result ? (
            <div key={result.id} className="sheet-body feed flex max-h-dvh min-h-0 flex-1 flex-col lg:max-h-none">
              <h1 className="sr-only">Tabla creada a partir de tu JSON</h1>
              <ResultSheet root={result.root} />
            </div>
          ) : (
            <div className="sheet-body blank-bands flex min-h-[26rem] flex-1 flex-col">
              <div className="bg-paper px-6 pb-12 pt-12 sm:px-12 lg:pt-[14vh]">
                <h1 className="max-w-[13ch] text-5xl font-extrabold leading-[0.98] tracking-tight [font-stretch:112%] sm:text-6xl xl:text-7xl">
                  Pega un JSON y léelo como tabla
                </h1>
                <p className="mt-6 max-w-[52ch] text-lg leading-relaxed text-ink-soft">
                  Ordena por cualquier columna, busca un valor, abre los datos anidados y llévatelo todo a CSV o Excel.
                </p>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
