import { Fragment, useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { IoIosArrowBack } from 'react-icons/io';
import getRouteForAction from '../../utils/navigation';
import './Reservations.scss';
import { Context } from '../../context/Context';
import { MdLocationOn } from 'react-icons/md';
import { toast } from 'react-hot-toast';
import Modal from '../../utils/Modal';
import ErrorState from '../../components/ErrorState/ErrorState';
import Loader from '../../components/Loader/Loader';
import { http, normalizeError } from '../../api/client';
import { optimizedImage } from '../../utils/image';

function Reservations() {
  const { decodedToken } = useContext(Context);

  const navigate = useNavigate();

  function handleNavAction(evento) {
    navigate(getRouteForAction(evento));
  }

  const [productos, setProductos] = useState([]);
  const [reserva, setReserva] = useState([]);
  const [reservaError, setReservaError] = useState(null);
  const [pendingCancel, setPendingCancel] = useState(null);
  const [loading, setLoading] = useState(true);
  const hayReserva = reserva.length > 0 && productos.length > 0;

  async function getReserva() {
    if (!decodedToken?.id) return;
    setReservaError(null);
    try {
      const reservas = await http.get(`reservas/usuario/${decodedToken.id}`);
      // One request per distinct product, in parallel (a user can book the same product twice).
      const productIds = [...new Set(reservas.map((r) => r.producto.id))];
      const products = await Promise.all(productIds.map((id) => http.get(`productos/${id}`)));
      setReserva(reservas);
      setProductos(products);
    } catch (err) {
      setReservaError(normalizeError(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch, state set after await
    getReserva();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- refetch when the session changes
  }, [decodedToken]);

  async function confirmarCancelacion() {
    const id = pendingCancel;
    try {
      await http.delete(`reservas/${id}`);
      const remaining = reserva.filter((r) => r.id !== id);
      setReserva(remaining);
      setProductos((prev) => prev.filter((p) => remaining.some((r) => r.producto.id === p.id)));
      toast.success('Tu reserva ha sido cancelada.');
    } catch {
      toast.error('No se pudo cancelar la reserva. Intentalo nuevamente.');
    } finally {
      setPendingCancel(null);
    }
  }

  if (loading && decodedToken?.id) {
    return <Loader />;
  }

  if (reservaError) {
    return (
      <>
        <div className="header-product">
          <div>
            <h1>Mis reservas</h1>
          </div>
          <Link to="/" aria-label="Volver al inicio">
            <IoIosArrowBack />
          </Link>
        </div>
        <ErrorState error={reservaError} onRetry={getReserva} />
      </>
    );
  }

  if (!hayReserva) {
    return (
      <>
        <div className="header-product">
          <div>
            <h1>Mis reservas</h1>
          </div>
          <Link to="/" aria-label="Volver al inicio">
            <IoIosArrowBack />
          </Link>
        </div>
        <div className="reservation">
          <div className="reservation-container">
            <div className="reservation-image-container">
              <div className="reservation-image"></div>
            </div>
            <div className="reservation-text-container">
              <h1>Acá vas a encontrar tus reservas</h1>
              <div className="bottom-text-reservation">
                <h3>Utilizá los filtros del home para encontrar tu estadía ideal.</h3>
                <button onClick={() => handleNavAction()}>Ir al Home</button>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  } else {
    return (
      <>
        <div className="header-product">
          <div>
            <h1>Mis reservas</h1>
          </div>
          <Link to="/" aria-label="Volver al inicio">
            <IoIosArrowBack />
          </Link>
        </div>
        <div className="reservas">
          <div className="reservas-container">
            {productos.map((p) => {
              const reservasProducto = reserva.filter((r) => r.producto.id === p.id);
              const imagenFrente =
                p.imagenes?.find((item) => item.titulo === 'frente1') ?? p.imagenes?.[0];
              return (
                <div key={p.id} className="reservas-items-container">
                  <section className="reserva-item">
                    <div className="info-reserva">
                      <div className="text-container-reserva">
                        <h1>{p.nombre}</h1>
                        <div className="location-reserva">
                          <MdLocationOn />
                          <h4 role="none">{p.direccion}</h4>
                        </div>
                        {reservasProducto.map((r) => {
                          return (
                            <Fragment key={r.id}>
                              <div className="check-reserva">
                                <h4 role="none">
                                  Check-in:{r.fechaInicio} | {r.hora}
                                </h4>
                                <hr />
                                <h4 role="none">Check-out: {r.fechaFinal}</h4>
                              </div>
                              <div className="datos-extra-reserva">
                                <h4 role="none">Datos extras:</h4>
                                <h4 role="none">&quot;{r.datosExtra}&quot;</h4>
                                <h4 role="none">
                                  {r.vacunado
                                    ? 'Usted indicó que se encuentra vacunado contra el COVID-19'
                                    : 'Usted indicó que no se encuentra vacunado contra el COVID-19'}
                                </h4>
                              </div>
                            </Fragment>
                          );
                        })}
                        <div className="caracteristicas-reserva">
                          {p.caracteristicas &&
                            p.caracteristicas.map((c) => {
                              return (
                                <img
                                  key={c.id ?? c.nombre}
                                  src={c.icono}
                                  alt={c.nombre}
                                  loading="lazy"
                                  width="42"
                                  height="42"
                                />
                              );
                            })}
                        </div>
                      </div>
                      <div className="imagen-container-reserva">
                        <div
                          className="imagen-reserva"
                          style={{
                            backgroundImage: `url('${optimizedImage(imagenFrente?.urlImg, 800) ?? ''}')`,
                          }}
                        ></div>
                      </div>
                    </div>
                  </section>
                  <div className="btn-reserva-container">
                    <Link to={`/productos/${p.id}`} className="producto">
                      Ver más detalle del producto
                    </Link>
                    <button
                      className="cancelar"
                      onClick={() => setPendingCancel(reservasProducto[0].id)}
                    >
                      Cancelar reserva
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <Modal modalActive={pendingCancel !== null}>
          <div className="modal-confirm">
            <h3>¿Está seguro de cancelar su reserva?</h3>
            <p>Se le cobrará el costo de cancelación de acuerdo al producto.</p>
            <div className="modal-confirm-buttons">
              <button className="modal-confirm-back" onClick={() => setPendingCancel(null)}>
                Volver
              </button>
              <button className="modal-confirm-cancel" onClick={confirmarCancelacion}>
                Cancelar reserva
              </button>
            </div>
          </div>
        </Modal>
      </>
    );
  }
}

export default Reservations;
