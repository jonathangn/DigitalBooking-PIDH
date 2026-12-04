import { useContext } from 'react';
import { DataContext } from '../Context/DataContext';
import Glider from 'react-glider';
import 'glider-js/glider.min.css';
import { API_BASE_URL as Api } from '../../api/client';
import ErrorState from '../ErrorState/ErrorState';

import scrollTo from '../../utils/scrollTo';

function Grider() {
  const { categories, categoriesError, retry, setFilter } = useContext(DataContext);

  if (categoriesError) {
    return <ErrorState error={categoriesError} onRetry={() => retry('categories')} />;
  }

  return (
    <div className="grider-container">
      <h2>Buscar por tipo de alojamiento</h2>
      <div className="grider-card">
        <Glider draggable hasDots slidesToShow={'auto'}>
          {categories.map((category, index) => (
            <div
              key={category.id}
              className="grider-card-item"
              onClick={() => {
                scrollTo();
                setFilter(Api + `productos/categoria/${category.id}`);
              }}
            >
              <img
                src={category.urlImagen}
                alt={category.titulo}
                // The first card is the largest element above the fold on mobile:
                // fetch it right away instead of lazily. React 18 only passes the
                // lowercase attribute through to the DOM.
                loading={index === 0 ? 'eager' : 'lazy'}
                // eslint-disable-next-line react/no-unknown-property
                fetchpriority={index === 0 ? 'high' : 'auto'}
                width="400"
                height="300"
              />

              <div className="grider-card-details">
                <h3>{category.titulo}</h3>

                <p>{category.descripcion}</p>
              </div>
            </div>
          ))}
        </Glider>
      </div>
    </div>
  );
}

export default Grider;
