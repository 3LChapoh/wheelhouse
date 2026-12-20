import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api, kes, icon, WHATSAPP } from '../api';

export default function VehicleDetail() {
  const { id } = useParams();
  const [v, setV] = useState(null);
  const [err, setErr] = useState(false);
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    setV(null);
    setErr(false);
    setActiveImage(0);

    api('/vehicles/' + id)
      .then(setV)
      .catch(() => setErr(true));
  }, [id]);

  if (err) {
    return (
      <div className="wrap empty">
        Vehicle not found. <Link to="/inventory">Back to inventory</Link>
      </div>
    );
  }

  if (!v) return <div className="wrap empty">Loading…</div>;

  const images = (v.images || []).filter(Boolean);
  const selectedImage = images[activeImage] || images[0];

  const rows = [
    ['Type', v.type],
    ['Year', v.year],
    ['Make', v.make],
    ['Model', v.model],
    ['Fuel', v.fuel],
    ['Transmission', v.transmission],
    ['Mileage', v.mileage && v.mileage.toLocaleString() + ' km'],
    ['Status', v.status]
  ].filter(r => r[1]);

  const msg = encodeURIComponent(
    'Hi Wheelhouse, I am interested in: ' + v.title
  );

  return (
    <section>
      <div className="wrap detail vehicle-detail-layout">
        <div className="vehicle-gallery">
          <div className="vehicle-gallery-main">
            {selectedImage ? (
              <img
                src={selectedImage}
                alt={v.title + ' — image ' + (activeImage + 1)}
              />
            ) : (
              <span className="vehicle-gallery-fallback">
                {icon(v.type)}
              </span>
            )}

            {v.isDemo && (
              <span className="vehicle-gallery-demo">DEMO STOCK</span>
            )}

            {images.length > 1 && (
              <span className="vehicle-gallery-counter">
                {activeImage + 1} / {images.length}
              </span>
            )}
          </div>

          {images.length > 1 && (
            <div className="vehicle-gallery-thumbnails" aria-label="Vehicle photos">
              {images.map((src, index) => (
                <button
                  key={src + index}
                  type="button"
                  className={
                    'vehicle-gallery-thumb' +
                    (activeImage === index ? ' active' : '')
                  }
                  onClick={() => setActiveImage(index)}
                  aria-label={'Show vehicle photo ' + (index + 1)}
                  aria-pressed={activeImage === index}
                >
                  <img src={src} alt="" loading="lazy" />
                </button>
              ))}
            </div>
          )}

          {images.length === 1 && (
            <p className="vehicle-gallery-hint">
              More vehicle photos can be added to this listing.
            </p>
          )}
        </div>

        <div className="vehicle-detail-info">
          <h1>{v.title}</h1>

          <div className="price">
            {kes(v.price)}
            {v.listing === 'rent' && <small> /day</small>}
          </div>

          {v.isDemo && (
            <div className="demo-notice">
              DEMO VEHICLE — Stock photographs and specifications are
              illustrative. This is not a confirmed available vehicle.
            </div>
          )}

          {v.description && <p className="muted">{v.description}</p>}

          <table className="specs">
            <tbody>
              {rows.map(([k, val]) => (
                <tr key={k}>
                  <td>{k}</td>
                  <td>{val}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="actions">
            <a
              className="btn"
              href={'https://wa.me/' + WHATSAPP + '?text=' + msg}
              target="_blank"
              rel="noreferrer"
            >
              WhatsApp enquiry
            </a>
            <Link className="btn ghost" to="/inventory">
              ← Back
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
