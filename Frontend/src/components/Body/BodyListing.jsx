import { useContext } from 'react';
import { DataContext } from '../Context/DataContext';
import { Link } from 'react-router-dom';
import { GoLocation } from 'react-icons/go';
import { BsWifi } from 'react-icons/bs';
import { BiSwim } from 'react-icons/bi';
import ErrorState from '../ErrorState/ErrorState';
import OptimizedImage from '../OptimizedImage/OptimizedImage';

// Ratings are stored 1–5; the card shows them on a 10-point scale.
export function productScore(puntuaciones) {
  const values = (puntuaciones || []).map((p) => parseInt(p.valor, 10)).filter(Boolean);
  if (values.length === 0) return null;
  const average = values.reduce((sum, v) => sum + v, 0) / values.length;
  return Math.trunc(average) * 2;
}

function scoreLabel(score) {
  if (score === null) return 'Sin opiniones';
  return score >= 6 ? 'Muy bueno' : 'Regular';
}

function ProductCard({ product }) {
  const score = productScore(product.puntuaciones);
  const cover = product.imagenes?.[0]?.urlImg;
  const detailPath = `productos/${product.id}`;

  return (
    <li className="listing-card">
      <OptimizedImage
        src={cover}
        alt={product.nombre}
        displayWidth={440}
        // Full card width (~90vw) on phones up to 508 px, a fixed 240 px column above.
        sizes="(max-width: 508px) 90vw, 240px"
        width="400"
        height="300"
      />
      <p className="icon-img">🤍</p>
      <div className="listing-card-details">
        <div className="listing-card-header ">
          <h4 role="none">
            {product.categoria?.titulo}
            <span className="stars-icons"> ★★★★★ </span>
          </h4>
          <h2 aria-level={3}>{product.nombre}</h2>
        </div>
        <div className="review-container">
          <p className="review-number">{score ?? '–'}</p>
          <h5 role="none" className="review-text">
            {' '}
            {scoreLabel(score)}
          </h5>
        </div>

        <h4>
          <br />
          <GoLocation className="icons" />
          {'  A 940 m del centro  '}
          <Link to={detailPath}>MOSTRAR EN EL MAPA</Link>
          <p className="icons-amenities">
            <BsWifi className="icons" />
            <BiSwim className="icons" />
          </p>
          <br />
        </h4>

        <h5>
          {product.descripcion} <Link to={detailPath}>más...</Link>
        </h5>
        <Link to={detailPath} className="listing-card-button" type="button">
          Ver más
        </Link>
      </div>
    </li>
  );
}

const Listing = () => {
  const { products, productsError, retry } = useContext(DataContext);

  if (productsError) {
    return <ErrorState error={productsError} onRetry={() => retry('products')} />;
  }

  return (
    <div className="listing-container">
      <h2 className="listing-title">Recomendaciones</h2>
      <ul>
        {products?.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </ul>
    </div>
  );
};

export default Listing;
