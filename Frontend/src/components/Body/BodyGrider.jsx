import { useContext } from 'react';
import { DataContext } from '../Context/DataContext';
import Glider from 'react-glider';
import 'glider-js/glider.min.css';
import { API_BASE_URL as Api } from '../../api/client';
import ErrorState from '../ErrorState/ErrorState';
import OptimizedImage from '../OptimizedImage/OptimizedImage';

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
              <OptimizedImage
                src={category.urlImagen}
                alt={category.titulo}
                displayWidth={440}
                // Glider cards: 250 px up to 1140 px wide screens, up to ~330 px above.
                sizes="(max-width: 1140px) 250px, 330px"
                // The first card is the largest element above the fold on mobile.
                priority={index === 0}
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
