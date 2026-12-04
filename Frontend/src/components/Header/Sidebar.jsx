import { Link } from 'react-router-dom';
import { BsFacebook, BsTwitter, BsInstagram } from 'react-icons/bs';
import { FaLinkedinIn } from 'react-icons/fa';
import { useAuthHeader } from './useAuthHeader';

const SocialIcons = () => (
  <div className="icons">
    <BsFacebook />
    <FaLinkedinIn />
    <BsTwitter />
    <BsInstagram />
  </div>
);

function Sidebar({ sidebar, showSidebar, variant }) {
  const { decodedToken, closeSession } = useAuthHeader();

  const open = sidebar ? 'nav-menu active' : 'nav-menu';
  const isAuth = variant === 'user' || variant === 'admin';

  if (isAuth) {
    const target = variant === 'admin' ? '/admin' : '/reservations';
    const label = variant === 'admin' ? 'Administración' : 'Mis reservas';
    return (
      <div className={open}>
        <div className="nav-menu-items" onClick={showSidebar}>
          <ul className="upper-navbar">
            <li className="navbar-toggle">
              <button type="button" className="menu-bars" aria-label="Cerrar menú">
                X
              </button>
              <div className="avatar-mobile">
                <div className="avatar">
                  <h4 role="none">
                    {decodedToken?.nombre?.charAt(0).toUpperCase()}
                    {decodedToken?.apellido?.charAt(0).toUpperCase()}
                  </h4>
                </div>
                <h4 role="none" style={{ color: '#fff' }}>
                  Hola,{' '}
                </h4>
                <h4 role="none" style={{ color: '#fff' }}>
                  {decodedToken?.nombre} {decodedToken?.apellido}
                </h4>
              </div>
            </li>
          </ul>
          <ul>
            <li className="nav-text">
              <Link to={target}>{label}</Link>
            </li>
          </ul>
          <div className="navbar-footer">
            <div className="footer-icons">
              <button type="button" className="cerrar-sesion" onClick={closeSession}>
                ¿Deseas<span style={{ color: '#0b7a73' }}>cerrar sesión?</span>
              </button>
              <hr className="hr-nav" />
              <BsFacebook />
              <FaLinkedinIn />
              <BsTwitter />
              <BsInstagram />
            </div>
          </div>
        </div>
      </div>
    );
  }

  const links =
    variant === 'signup'
      ? [{ to: '/login', label: 'Iniciar sesión' }]
      : variant === 'login'
        ? [{ to: '/signup', label: 'Crear cuenta' }]
        : [
            { to: '/signup', label: 'Crear cuenta' },
            { to: '/login', label: 'Iniciar sesión' },
          ];

  return (
    <div className={open}>
      <div className="nav-menu-items" onClick={showSidebar}>
        <ul className="upper-navbar">
          <li className="navbar-toggle">
            <button type="button" className="menu-bars" aria-label="Cerrar menú">
              X
            </button>
            <h5>MENÚ</h5>
          </li>
        </ul>
        <ul>
          {links.map((link) => (
            <li key={link.label} className="nav-text">
              <Link to={link.to}>{link.label}</Link>
            </li>
          ))}
        </ul>
        <SocialIcons />
      </div>
    </div>
  );
}

export default Sidebar;
