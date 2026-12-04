// Unsigned JWT good enough for the client-side decoder (the API verifies real tokens).
export function fakeJwt({ id = 7, rol = 'Usuario-registrado', expInSeconds = 3600 } = {}) {
  const encode = (obj) =>
    btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(obj))))
      .replace(/=+$/, '')
      .replace(/\+/g, '-')
      .replace(/\//g, '_');
  const payload = {
    sub: 'ana@mail.com',
    id,
    nombre: 'Ana',
    apellido: 'García',
    rol: { nombre: rol },
    exp: Math.floor(Date.now() / 1000) + expInSeconds,
  };
  return `${encode({ alg: 'none' })}.${encode(payload)}.signature`;
}

export const product = (id, nombre) => ({
  id,
  nombre,
  direccion: `Calle ${id}`,
  categoria: { titulo: 'Hotel' },
  imagenes: [{ id: 1, titulo: 'frente1', urlImg: `img-${id}.jpg` }],
  caracteristicas: [],
});

export const booking = (id, productId, fechaInicio) => ({
  id,
  producto: { id: productId },
  fechaInicio,
  fechaFinal: fechaInicio,
  hora: '10:00',
  datosExtra: '',
  vacunado: true,
});
