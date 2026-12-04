import { http, ApiError } from '../api/client';
import * as auth from '../Helpers/auth';
import { productScore } from '../components/Body/BodyListing';

function mockFetch(status, body) {
  globalThis.fetch = vi.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    statusText: String(status),
    text: () => Promise.resolve(body === undefined ? '' : JSON.stringify(body)),
  });
}

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

describe('http client', () => {
  test('prefixes relative paths with the API base URL and parses JSON', async () => {
    mockFetch(200, [{ id: 1 }]);
    await expect(http.get('productos')).resolves.toEqual([{ id: 1 }]);
    expect(fetch).toHaveBeenCalledWith(
      '/api/productos',
      expect.objectContaining({ method: 'GET' })
    );
  });

  test('sends the JWT and a JSON body', async () => {
    localStorage.setItem('token', 'abc');
    mockFetch(201, { id: 7 });
    await http.post('reservas', { hora: '10' });
    const [, options] = fetch.mock.calls[0];
    expect(options.headers.Authorization).toBe('Bearer abc');
    expect(options.headers['Content-Type']).toBe('application/json');
    expect(options.body).toBe(JSON.stringify({ hora: '10' }));
  });

  test('rejects with ApiError carrying the response body', async () => {
    mockFetch(400, 'Este email ya esta asociada con una cuenta creada');
    const error = await http.post('usuarios', {}).catch((e) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(400);
    expect(error.data).toBe('Este email ya esta asociada con una cuenta creada');
  });

  test('logs out on 401 only when there was a session', async () => {
    const logout = vi.spyOn(auth, 'logout').mockImplementation(() => {});
    mockFetch(401);
    await http.post('authenticate', {}).catch(() => {});
    expect(logout).not.toHaveBeenCalled();

    localStorage.setItem('token', 'expired');
    await http.get('reservas/usuario/1').catch(() => {});
    expect(logout).toHaveBeenCalledTimes(1);
  });
});

describe('productScore', () => {
  test('returns null without ratings', () => {
    expect(productScore([])).toBeNull();
    expect(productScore(undefined)).toBeNull();
  });

  test('averages 1–5 ratings on a 10-point scale, per product', () => {
    expect(productScore([{ valor: '5' }, { valor: '4' }])).toBe(8);
    expect(productScore([{ valor: '2' }])).toBe(4);
  });
});
