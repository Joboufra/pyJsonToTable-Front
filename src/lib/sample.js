const sample = [
  { pedido: 1041, cliente: 'Lucía Ferreiro', ciudad: 'Vigo', fecha: '2026-03-02', total: 86.4, etiquetas: ['regalo'], lineas: [{ producto: 'Cafetera italiana', unidades: 1, precio: 32.5 }, { producto: 'Café de Colombia 1 kg', unidades: 2, precio: 26.95 }] },
  { pedido: 1042, cliente: 'Andrés Molina', ciudad: 'Sevilla', fecha: '2026-03-02', total: 14.9, etiquetas: [], lineas: [{ producto: 'Filtros de papel', unidades: 2, precio: 7.45 }] },
  { pedido: 1043, cliente: 'Nerea Etxeberria', ciudad: 'Bilbao', fecha: '2026-03-03', total: 219, etiquetas: ['urgente', 'empresa'], lineas: [{ producto: 'Molinillo eléctrico', unidades: 1, precio: 189 }, { producto: 'Báscula', unidades: 1, precio: 30 }], factura: { nif: 'B00000000', razon: 'Taller Norte SL' } },
  { pedido: 1044, cliente: 'Pau Vidal', ciudad: 'Girona', fecha: '2026-03-04', total: 53.9, etiquetas: ['suscripción'], lineas: [{ producto: 'Café de Etiopía 1 kg', unidades: 2, precio: 26.95 }] },
  { pedido: 1045, cliente: 'Carmen Otero', ciudad: 'A Coruña', fecha: '2026-03-04', total: 9.5, etiquetas: [], lineas: [{ producto: 'Cepillo de limpieza', unidades: 1, precio: 9.5 }] },
  { pedido: 1046, cliente: 'Iván Robles', ciudad: 'Madrid', fecha: '2026-03-05', total: 145, etiquetas: ['empresa'], lineas: [{ producto: 'Hervidor de cuello de cisne', unidades: 2, precio: 72.5 }], factura: { nif: 'B00000001', razon: 'Estudio Robles SL' } },
  { pedido: 1047, cliente: 'Marta Sanchis', ciudad: 'Valencia', fecha: '2026-03-06', total: 32.5, etiquetas: ['regalo'], lineas: [{ producto: 'Cafetera italiana', unidades: 1, precio: 32.5 }] },
  { pedido: 1048, cliente: 'Hugo Prieto', ciudad: 'Oviedo', fecha: '2026-03-07', total: 80.85, etiquetas: ['suscripción'], lineas: [{ producto: 'Café de Colombia 1 kg', unidades: 3, precio: 26.95 }] },
];

export default JSON.stringify(sample, null, 2);
