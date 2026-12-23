# JsonToTable

Convierte un JSON en una tabla que puedes ordenar, filtrar y exportar. Pensada para revisar respuestas de APIs y conjuntos de datos sin salir del navegador.

**Demo:** [jsontotable.joboufra.es](https://jsontotable.joboufra.es/)

![Tabla de pedidos creada a partir de un JSON](docs/capturas/tabla.png)

## Características

- **Entrada:** pega el JSON, abre un archivo o suéltalo en el editor. También puedes formatearlo o cargar un ejemplo.
- **Datos anidados:** cada lista u objeto se abre como su propia tabla, con una ruta para volver.
- **Campos distintos:** los objetos de una lista se unen en una sola tabla aunque no tengan los mismos campos.
- **Búsqueda y orden:** busca en toda la tabla o en una columna y ordena pulsando la cabecera. La búsqueda ignora tildes y mayúsculas.
- **Exportación:** copia o descarga en CSV o Excel las filas visibles, con cabecera.
- **Errores localizados:** indica la línea y la columna donde falla el JSON.

## Capturas

### Inicio

![Pantalla de inicio con el editor vacío](docs/capturas/inicio.png)

### Datos anidados

![Líneas de un pedido abiertas como tabla](docs/capturas/datos-anidados.png)

### Errores

![Aviso de una coma sobrante, con su línea y columna](docs/capturas/error.png)

### Móvil

<img src="docs/capturas/movil.png" alt="Tabla en una pantalla de móvil" width="320">

## Tecnologías

- **Frontend:** [Next.js 16](https://nextjs.org/), [Tailwind CSS 3](https://tailwindcss.com/) y [SheetJS](https://sheetjs.com/) para generar los Excel.
- **Backend:** [Python](https://www.python.org/) y [FastAPI](https://fastapi.tiangolo.com/), en el repositorio [pyJsonToTable-backend](https://github.com/Joboufra/pyJsonToTable-backend).

## Puesta en marcha

Necesitas Node.js 20.9 o superior y el backend en ejecución.

1. Instala las dependencias:

   ```bash
   npm ci
   ```

2. Crea un archivo `.env.local` en la raíz:

   ```bash
   NEXT_PUBLIC_API_ENDPOINT=http://localhost:8000/api/pyJson2table/
   NEXT_PUBLIC_API_KEY=tu-clave
   ```

   La clave debe coincidir con la del backend. Las variables `NEXT_PUBLIC_` se incluyen en el JavaScript del navegador, así que cualquiera puede verlas: no uses una clave que proteja nada más.

3. Arranca la aplicación en [localhost:3000](http://localhost:3000):

   ```bash
   npm run dev
   ```

Para producción, `npm run build` genera la aplicación y `npm start` la sirve en el puerto 3002.

## Cómo funciona

El navegador valida el JSON y lo envía a la API, que lo devuelve como tabla HTML. El frontend convierte ese HTML en datos y dibuja la tabla con React, sin insertarlo en la página. La búsqueda, el orden y la exportación se hacen en el navegador.

| Ruta | Contenido |
| --- | --- |
| `src/app/page.jsx` | Página y estado principal |
| `src/app/components/` | Editor de JSON y hoja de resultados |
| `src/lib/` | Llamada a la API, validación, conversión a tabla y exportación |

## Notas adicionales

Este es un proyecto en continuo desarrollo, por lo que habrá características que se añadan y modifiquen en un futuro.
