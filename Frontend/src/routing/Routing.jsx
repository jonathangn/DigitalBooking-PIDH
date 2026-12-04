import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import Home from '../pages/Home/Home';
// Page styles stay in the main stylesheet: several pages share classes defined in
// another page's file (e.g. .header-product), so the cascade must not depend on which
// page chunk loaded first. Only the JavaScript is split per route.
import '../pages/Login/Login.scss';
import '../pages/SignUp/SignUp.scss';
import Layout from '../components/Layout/index';
import 'leaflet/dist/leaflet.css';
import '../pages/Product/Product.scss';
import '../pages/Product/Product.css';
import '../pages/Booking/Booking.scss';
import '../pages/AdminProduct/AdminProduct.scss';
import '../pages/Reservations/Reservations.scss';
import '../pages/NotFound/NotFound.scss';
import '../pages/Forbidden/Forbidden.scss';
import Guardian from '../components/Guardian/Guardian';
import ErrorBoundary from '../components/ErrorBoundary/ErrorBoundary';
import Loader from '../components/Loader/Loader';

// Home ships in the main bundle; every other page (and its dependencies, such as
// Leaflet on the product page) is downloaded only when the user navigates to it.
const Login = lazy(() => import('../pages/Login/Login'));
const SignUp = lazy(() => import('../pages/SignUp/SignUp'));
const Product = lazy(() => import('../pages/Product/Product'));
const Booking = lazy(() => import('../pages/Booking/Booking'));
const AdminProduct = lazy(() => import('../pages/AdminProduct/AdminProduct'));
const Reservations = lazy(() => import('../pages/Reservations/Reservations'));
const NotFound = lazy(() => import('../pages/NotFound/NotFound'));
const Forbidden = lazy(() => import('../pages/Forbidden/Forbidden'));

function Routing() {
  return (
    <>
      <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <ErrorBoundary>
          <Layout>
            <Suspense fallback={<Loader />}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<SignUp />} />
                <Route path="/productos/:id" element={<Product />} />
                <Route
                  path="/productos/:id/reserva"
                  element={
                    <Guardian>
                      <Booking />
                    </Guardian>
                  }
                />
                <Route
                  path="/admin"
                  element={
                    <Guardian adminOnly>
                      <AdminProduct />
                    </Guardian>
                  }
                />
                <Route
                  path="/reservations"
                  element={
                    <Guardian>
                      <Reservations />
                    </Guardian>
                  }
                />
                <Route path="/403" element={<Forbidden />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </Layout>
        </ErrorBoundary>
      </Router>
    </>
  );
}

export default Routing;
