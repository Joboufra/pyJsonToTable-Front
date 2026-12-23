import { useRef } from 'react';

const REPOS = [
  ['Código de la web', 'https://github.com/Joboufra/pyJsonToTable-Front'],
  ['Código de la API', 'https://github.com/Joboufra/pyJsonToTable-backend'],
];

export default function AboutDialog() {
  const dialogRef = useRef(null);

  return (
    <>
      <button type="button" className="btn btn-desk" aria-haspopup="dialog" onClick={() => dialogRef.current.showModal()}>
        Sobre la app
      </button>
      <dialog
        ref={dialogRef}
        aria-labelledby="about-title"
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close(); // clic en el fondo
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded bg-paper p-0 text-ink backdrop:bg-desk-deep/80"
      >
        <div className="flex flex-col gap-4 p-6">
          <div>
            <h2 id="about-title" className="text-xl font-semibold">JSON to Table</h2>
            <p className="text-sm text-ink-soft">Versión 2.0.0, por Jose Boullosa</p>
          </div>
          <p className="leading-relaxed">
            Convierte un JSON en una tabla que puedes ordenar, filtrar y exportar. Todo el código se puede consultar en GitHub:
          </p>
          <ul>
            {REPOS.map(([label, href]) => (
              <li key={href}>
                <a href={href} target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center font-medium text-ribbon underline decoration-ribbon/40 underline-offset-4 hover:text-ribbon-deep hover:decoration-current">
                  {label}
                </a>
              </li>
            ))}
          </ul>
          <button type="button" className="btn btn-paper self-end" onClick={() => dialogRef.current.close()}>
            Cerrar
          </button>
        </div>
      </dialog>
    </>
  );
}
