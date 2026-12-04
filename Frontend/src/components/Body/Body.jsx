import { useContext } from 'react';
import Seeker from './BodySeeker';
import Grider from './BodyGrider';
import Listing from './BodyListing';
import { DataContext } from '../Context/DataContext';
import Loader from '../Loader/Loader';

import './Body.css';

function Body() {
  const { settled } = useContext(DataContext);

  // Each section renders as soon as its own request finishes, so the category photos
  // (the largest element on mobile) don't wait for the product list.
  return (
    <div className="body">
      <div className="body-container">
        <Seeker />
        {settled.categories ? <Grider /> : <Loader />}
        {settled.products && <Listing />}
      </div>
    </div>
  );
}

export default Body;
