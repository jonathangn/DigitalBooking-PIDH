// In-memory fake of the Digital Booking API, wired into Playwright's network layer.

function base64Url(obj) {
  return Buffer.from(JSON.stringify(obj)).toString('base64url');
}

export function fakeJwt({ id = 7, rol = 'Usuario-registrado' } = {}) {
  const payload = {
    sub: 'ana@mail.com',
    id,
    nombre: 'Ana',
    apellido: 'García',
    rol: { nombre: rol },
    exp: Math.floor(Date.now() / 1000) + 3600,
  };
  return `${base64Url({ alg: 'none' })}.${base64Url(payload)}.signature`;
}

const product = (id, nombre, ciudad) => ({
  id,
  nombre,
  descripcion: `Una estadía tranquila en ${ciudad}.`,
  direccion: `Calle ${id} #10-20`,
  latitud: 6.25,
  longitud: -75.56,
  categoria: { id: 1, titulo: 'Hotel' },
  ubicacion: { id, ciudad, pais: 'Colombia' },
  imagenes: [
    { id: 2, titulo: 'interior', urlImg: '/images/logo.png' },
    { id: 1, titulo: 'frente1', urlImg: '/images/logo.png' },
  ],
  caracteristicas: [],
  politicas: [],
  puntuaciones: [{ valor: '5' }, { valor: '4' }],
  reservas: [],
});

export async function mockApi(page) {
  const state = {
    products: [product(1, 'Hotel Andino', 'Medellín'), product(2, 'Cabaña del Lago', 'Guatapé')],
    bookings: [
      {
        id: 10,
        producto: { id: 1 },
        fechaInicio: '2027-01-10',
        fechaFinal: '2027-01-12',
        hora: '10:00',
        datosExtra: '',
        vacunado: true,
      },
      {
        id: 11,
        producto: { id: 2 },
        fechaInicio: '2027-02-01',
        fechaFinal: '2027-02-03',
        hora: '15:00',
        datosExtra: '',
        vacunado: true,
      },
    ],
    deleted: [],
  };

  const json = (route, body, status = 200) =>
    route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });

  // No third-party traffic (map tiles, fonts) in tests.
  await page.route(/^https?:\/\/(?!localhost)/, (route) => route.abort());

  await page.route('**/api/**', async (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname.replace(/^.*\/api\//, '');
    const method = request.method();

    if (method === 'POST' && path === 'authenticate') {
      const { password } = request.postDataJSON();
      return password === 'secret1'
        ? json(route, { jwt: fakeJwt() })
        : json(route, 'Bad credentials', 401);
    }
    if (method === 'GET' && path === 'productos') return json(route, state.products);
    if (method === 'GET' && path.startsWith('productos/')) {
      const found = state.products.find((p) => p.id === Number(path.split('/')[1]));
      return found ? json(route, found) : json(route, 'Not found', 404);
    }
    if (method === 'GET' && path === 'categorias')
      return json(route, [{ id: 1, titulo: 'Hotel', descripcion: '', urlImg: '/images/logo.png' }]);
    if (method === 'GET' && path === 'ubicaciones')
      return json(route, [{ id: 1, ciudad: 'Medellín', pais: 'Colombia' }]);
    if (method === 'GET' && path === 'reservas') return json(route, state.bookings);
    if (method === 'GET' && path.startsWith('reservas/usuario/')) {
      if (!request.headers().authorization) return json(route, 'Unauthorized', 401);
      return json(route, state.bookings);
    }
    if (method === 'DELETE' && path.startsWith('reservas/')) {
      const id = Number(path.split('/')[1]);
      state.deleted.push(id);
      state.bookings = state.bookings.filter((b) => b.id !== id);
      return json(route, null, 204);
    }
    return json(route, [], 200);
  });

  return state;
}
