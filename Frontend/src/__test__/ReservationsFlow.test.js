import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Provider } from '../context/Context';
import Reservations from '../pages/Reservations/Reservations';
import { http } from '../api/client';
import { booking, fakeJwt, product } from './fixtures';

vi.mock('../api/client', async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, http: { ...actual.http, get: vi.fn(), delete: vi.fn() } };
});

const products = { 1: product(1, 'Hotel Andino'), 2: product(2, 'Cabaña del Lago') };

function renderReservations() {
  return render(
    <Provider>
      <MemoryRouter>
        <Reservations />
      </MemoryRouter>
    </Provider>
  );
}

beforeEach(() => {
  // The confirmation modal renders into #portal, like in index.html.
  if (!document.getElementById('portal')) {
    const portal = document.createElement('div');
    portal.id = 'portal';
    document.body.appendChild(portal);
  }
  localStorage.setItem('token', fakeJwt({ id: 7 }));
  http.get.mockImplementation((path) => {
    if (path === 'reservas/usuario/7') {
      return Promise.resolve([
        booking(10, 1, '2026-12-20'),
        booking(11, 1, '2027-01-05'),
        booking(12, 2, '2027-02-01'),
      ]);
    }
    const id = Number(path.split('/')[1]);
    return Promise.resolve(products[id]);
  });
});

afterEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
});

test('loads each booked product once, in parallel, and lists every booking', async () => {
  renderReservations();

  expect(await screen.findByText('Hotel Andino')).toBeInTheDocument();
  expect(screen.getByText('Cabaña del Lago')).toBeInTheDocument();
  expect(screen.getAllByText(/Check-in:/)).toHaveLength(3);

  const productCalls = http.get.mock.calls.filter(([p]) => p.startsWith('productos/'));
  expect(productCalls.map(([p]) => p).sort()).toEqual(['productos/1', 'productos/2']);
});

test('cancelling a booking removes it without reloading the page', async () => {
  http.delete.mockResolvedValue(null);
  renderReservations();
  await screen.findByText('Cabaña del Lago');

  const cards = screen.getAllByRole('button', { name: 'Cancelar reserva' });
  fireEvent.click(cards[1]); // Cabaña del Lago
  const confirm = await screen
    .findByText('¿Está seguro de cancelar su reserva?')
    .then((el) => el.parentElement.querySelector('.modal-confirm-cancel'));
  fireEvent.click(confirm);

  await waitFor(() => expect(http.delete).toHaveBeenCalled());
  await waitFor(() => expect(screen.queryByText('Cabaña del Lago')).not.toBeInTheDocument());
  expect(http.delete).toHaveBeenCalledWith('reservas/12');
  expect(screen.getByText('Hotel Andino')).toBeInTheDocument();
});

test('shows an error with retry when bookings cannot be loaded', async () => {
  http.get.mockRejectedValueOnce(Object.assign(new Error('down'), { status: 'NETWORK' }));
  renderReservations();
  expect(await screen.findByRole('button', { name: /reintentar/i })).toBeInTheDocument();
});
