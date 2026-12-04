import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Provider } from '../context/Context';
import Guardian from '../components/Guardian/Guardian';
import Login from '../pages/Login/Login';
import { ApiError, http } from '../api/client';
import { fakeJwt } from './fixtures';

vi.mock('../api/client', async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, http: { ...actual.http, post: vi.fn() } };
});

function Where() {
  return <p data-testid="where">{useLocation().pathname}</p>;
}

function renderApp(initialPath) {
  return render(
    <Provider>
      <MemoryRouter initialEntries={[initialPath]}>
        <Routes>
          <Route path="/" element={<Where />} />
          <Route
            path="/login"
            element={
              <>
                <Where />
                <Login />
              </>
            }
          />
          <Route path="/403" element={<Where />} />
          <Route
            path="/reservations"
            element={
              <Guardian>
                <Where />
              </Guardian>
            }
          />
          <Route
            path="/admin"
            element={
              <Guardian adminOnly>
                <Where />
              </Guardian>
            }
          />
        </Routes>
      </MemoryRouter>
    </Provider>
  );
}

afterEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
});

describe('route guards', () => {
  test('a visitor is sent to /login', async () => {
    renderApp('/reservations');
    expect(await screen.findByTestId('where')).toHaveTextContent('/login');
  });

  test('a signed-in user can open a protected page', async () => {
    localStorage.setItem('token', fakeJwt());
    renderApp('/reservations');
    expect(await screen.findByTestId('where')).toHaveTextContent('/reservations');
  });

  test('a regular user is sent to /403 from the admin page', async () => {
    localStorage.setItem('token', fakeJwt());
    renderApp('/admin');
    expect(await screen.findByTestId('where')).toHaveTextContent('/403');
  });

  test('an admin can open the admin page', async () => {
    localStorage.setItem('token', fakeJwt({ rol: 'Administrador' }));
    renderApp('/admin');
    expect(await screen.findByTestId('where')).toHaveTextContent('/admin');
  });
});

describe('login', () => {
  function submit(email, password) {
    fireEvent.change(document.querySelector('input[name="email"]'), {
      target: { value: email },
    });
    fireEvent.change(document.querySelector('input[name="password"]'), {
      target: { value: password },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }));
  }

  test('valid credentials store the token and go home', async () => {
    const jwt = fakeJwt();
    http.post.mockResolvedValue({ jwt });
    renderApp('/login');

    submit('ana@mail.com', 'secret1');

    await waitFor(() => expect(screen.getByTestId('where')).toHaveTextContent(/^\/$/));
    expect(http.post).toHaveBeenCalledWith('authenticate', {
      email: 'ana@mail.com',
      password: 'secret1',
    });
    expect(localStorage.getItem('token')).toBe(jwt);
  });

  test('wrong credentials show a clear message and stay on /login', async () => {
    http.post.mockRejectedValue(new ApiError(401, 'Unauthorized'));
    renderApp('/login');

    submit('ana@mail.com', 'wrong');

    expect(await screen.findByText('Email o contraseña incorrectos.')).toBeInTheDocument();
    expect(screen.getByTestId('where')).toHaveTextContent('/login');
    expect(localStorage.getItem('token')).toBeNull();
  });
});
