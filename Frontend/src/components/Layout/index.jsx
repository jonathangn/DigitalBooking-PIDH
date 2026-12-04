import Footer from '../Footer/Footer';
import Header from '../Header/Header';
import OfflineBanner from '../OfflineBanner/OfflineBanner';

const Layout = ({ children, auth }) => {
  return (
    <>
      <OfflineBanner />
      <Header auth={auth} />
      <main>{children}</main>
      <Footer />
    </>
  );
};

export default Layout;
