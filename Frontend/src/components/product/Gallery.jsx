import { useState } from 'react';
import 'swiper/css';
import { Autoplay } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';
import { IoIosArrowDropleftCircle, IoIosArrowDroprightCircle } from 'react-icons/io';
import Modal from '../../utils/Modal';
import OptimizedImage from '../OptimizedImage/OptimizedImage';
import { optimizedImage } from '../../utils/image';

function Gallery({ images }) {
  const items = images || [];
  const gallery = items.map((img) => img.urlImg);
  const mainImg = gallery[0];
  const [mainImgM, setMainImgM] = useState(gallery[0]);
  const [modalActive, setModalActive] = useState(false);

  const GalleryR = items.slice(1, 5);
  const len = gallery.length;

  const toggleModal = () => {
    setModalActive(!modalActive);
  };

  const nextImg = () => {
    let index = gallery.indexOf(mainImgM);
    if (index === len - 1) {
      setMainImgM(gallery[0]);
    } else {
      setMainImgM(gallery[index + 1]);
    }
  };

  const prevImg = () => {
    let index = gallery.indexOf(mainImgM);
    if (index === 0) {
      setMainImgM(gallery[len - 1]);
    } else {
      setMainImgM(gallery[index - 1]);
    }
  };

  return (
    <>
      <div className="wrapper">
        <OptimizedImage
          src={mainImg}
          alt=""
          className="main-block"
          displayWidth={800}
          priority
          width="800"
          height="600"
        />

        <div className="random">
          {GalleryR.map((img, index) => (
            <OptimizedImage
              key={index}
              src={img.urlImg}
              alt=""
              className="img-next"
              displayWidth={400}
              width="400"
              height="300"
            />
          ))}

          <button id="modal-gallery" className="" onClick={toggleModal}>
            ver más
          </button>
        </div>
      </div>

      <div className="swiper-container">
        <Swiper
          modules={[Autoplay]}
          spaceBetween={0}
          centeredSlides={true}
          autoplay={{
            delay: 3000,
            disableOnInteraction: false,
          }}
          loop={true}
          className="mySwiper"
        >
          {gallery.map((img, index) => (
            <SwiperSlide key={index}>
              <OptimizedImage
                src={img}
                alt=""
                className="img-swiper"
                displayWidth={800}
                width="800"
                height="600"
              />
              <div className="swiper-slide-text">
                <h2>
                  {index + 1} / {items.length}
                </h2>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>

      <Modal modalActive={modalActive} toggle={toggleModal}>
        <div className="modal-container">
          <div className="g-container">
            <button id="modal-gallery" className="modal-gallery-x" onClick={toggleModal}>
              X
            </button>
            <img
              src={optimizedImage(mainImgM, 1200)}
              alt=""
              className="main-img"
              width="800"
              height="600"
            />

            <span className="arrows">
              <IoIosArrowDropleftCircle className="left-aw" onClick={prevImg} />
              <IoIosArrowDroprightCircle className="right-aw" onClick={nextImg} />
            </span>
            <div className="counter-gallery">
              <br />
              <span>{gallery.indexOf(mainImgM) + 1}</span>
              <span>/</span>
              <span>{items.length}</span>
            </div>

            <div className="carousel">
              {gallery.map((img, index) => (
                <img
                  style={{ cursor: 'pointer' }}
                  key={index}
                  src={optimizedImage(img, 300)}
                  alt=""
                  className="img-next"
                  onClick={() => setMainImgM(img)}
                  loading="lazy"
                  width="150"
                  height="112"
                />
              ))}
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
}

export default Gallery;
