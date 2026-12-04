import { render, within } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Body from '../components/Body/Body';
import { DataContext } from '../components/Context/DataContext';

const readyContext = {
  dataReady: true,
  settled: { products: true, categories: true, cities: true },
  products: [],
  categories: [],
  cities: [],
  setFilter: () => {},
  dateRange: [null, null],
  startDate: null,
  endDate: null,
  startDates: [],
  endDates: [],
  categoriesError: null,
  productsError: null,
  retry: () => {},
};

const renderBody = (context = readyContext) =>
  render(
    <BrowserRouter>
      <DataContext.Provider value={context}>
        <Body />
      </DataContext.Provider>
    </BrowserRouter>
  );

let component = null;

beforeEach(() => {
  component = renderBody();
  expect(component.container).toBeInTheDocument();
});

test('Renderizado mensaje de bienvenida', () => {
  expect(component.getByText('Busca ofertas en hoteles, casas y mucho más')).toBeInTheDocument();
});

test('Renderizado de botón de búsqueda', () => {
  expect(component.getByText('Buscar')).toBeInTheDocument();
});

test('Renderizado de un único loader mientras cargan las categorías', () => {
  const loading = renderBody({
    ...readyContext,
    dataReady: false,
    settled: { products: false, categories: false, cities: false },
  });
  expect(loading.getAllByText('Cargando datos...')).toHaveLength(1);
});

test('El buscador se muestra sin esperar a los datos', () => {
  const loading = renderBody({
    ...readyContext,
    dataReady: false,
    settled: { products: false, categories: false, cities: false },
  });
  expect(loading.getAllByText('Buscar').length).toBeGreaterThan(0);
});

test('Las categorías se muestran antes que los productos', () => {
  const partial = renderBody({
    ...readyContext,
    dataReady: false,
    categories: [{ id: 1, titulo: 'Hotel', descripcion: '', urlImagen: 'https://i.example/h.jpg' }],
    settled: { products: false, categories: true, cities: false },
  });
  const view = within(partial.container);
  const img = view.getByAltText('Hotel');
  expect(img.getAttribute('src')).toContain('https://wsrv.nl/?url=https%3A%2F%2Fi.example%2Fh.jpg');
  expect(img.getAttribute('fetchpriority')).toBe('high');
  expect(view.queryByText('Recomendaciones')).toBeNull();
});
