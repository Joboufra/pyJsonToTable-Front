// Localiza el primer error de un JSON. Los mensajes de JSON.parse cambian según
// el navegador y no siempre traen la posición, así que la calculamos aquí.
const STRING = /"(?:[^"\\\u0000-\u001f]|\\(?:["\\/bfnrt]|u[0-9a-fA-F]{4}))*"/y;
const LITERAL = /(?:-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?|true|false|null)(?![\w.+-])/y;

class JsonError extends Error {
  constructor(message, index) {
    super(message);
    this.index = index;
  }
}

function scan(text) {
  let i = 0;
  const fail = (message, at = i) => {
    throw new JsonError(at >= text.length ? 'El JSON termina antes de tiempo' : message, at);
  };
  const space = () => {
    while (/[ \t\r\n]/.test(text[i] ?? '')) i++;
  };
  const match = (regex) => {
    regex.lastIndex = i;
    const found = regex.exec(text);
    if (found) i += found[0].length;
    return Boolean(found);
  };
  const string = (message) => {
    if (match(STRING)) return;
    if (text[i] === "'") fail('Usa comillas dobles en lugar de simples');
    if (text[i] === '"') fail('Este texto no está bien cerrado o contiene un carácter no permitido');
    fail(message);
  };
  const members = (close, member) => {
    i++;
    space();
    if (text[i] === close) return i++;
    for (;;) {
      member();
      space();
      if (text[i] === close) return i++;
      if (text[i] !== ',') fail(`Falta una coma o un «${close}»`);
      const comma = i++;
      space();
      if (text[i] === close) fail('Sobra esta coma', comma);
    }
  };
  const value = () => {
    space();
    if (text[i] === '{') {
      members('}', () => {
        string('Falta el nombre del campo entre comillas dobles');
        space();
        if (text[i] !== ':') fail('Faltan los dos puntos después del nombre del campo');
        i++;
        value();
      });
    } else if (text[i] === '[') {
      members(']', value);
    } else if (!match(LITERAL)) {
      string('Este valor no es válido');
    }
  };
  value();
  space();
  if (i < text.length) fail('Sobra contenido después del JSON');
}

export function describeJsonError(text) {
  let message = 'El JSON no es válido';
  let index = 0;
  try {
    scan(text);
  } catch (error) {
    if (error instanceof JsonError) ({ message, index } = error);
  }
  const before = text.slice(0, index).split('\n');
  return { message, index, line: before.length, column: before.at(-1).length + 1 };
}
