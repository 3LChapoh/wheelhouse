import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { kes, icon } from '../api';

export default function VehicleCard({ v }) {
  const unavailable = v.status && v.status !== 'available';

  return (
    <motion.div
      className="vehicle-card-motion"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      whileHover={{ y: -5 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
    >
      <Link to={'/vehicle/' + v._id} className="card vehicle-card">
        <div className="card-img vehicle-card-img">
          {v.images?.[0] ? (
            <img src={v.images[0]} alt={v.title} loading="lazy" />
          ) : (
            <span>{icon(v.type)}</span>
          )}

          <div className="vehicle-card-shade" />

          <div className="vehicle-card-badges">
            {v.isCustom && (
              <em className="vehicle-badge vehicle-badge-gold">Custom build</em>
            )}
            {v.listing === 'rent' && (
              <em className="vehicle-badge">For rent</em>
            )}
            {v.listing === 'sale' && (
              <em className="vehicle-badge">For sale</em>
            )}
          </div>

          {v.isDemo && (
            <em className="vehicle-badge vehicle-badge-demo">DEMO STOCK</em>
          )}

          {unavailable && (
            <em className="vehicle-badge vehicle-badge-unavailable">
              {v.status}
            </em>
          )}

        </div>

        <div className="card-body vehicle-card-body">
          <div className="vehicle-card-heading">
            <h3>{v.title}</h3>
            <span className="vehicle-card-arrow" aria-hidden="true">↗</span>
          </div>

          <div className="vehicle-card-specs">
            {v.year && <span>{v.year}</span>}
            {v.make && <span>{v.make}</span>}
            {v.fuel && <span>{v.fuel}</span>}
          </div>

          <div className="vehicle-card-footer">
            <div className="vehicle-card-price">
              <span>{v.listing === 'rent' ? 'DAILY RATE' : 'PRICE'}</span>
              <strong>
                {kes(v.price)}
                {v.listing === 'rent' && <small> / day</small>}
              </strong>
            </div>
            <span className="vehicle-card-view">VIEW DETAILS</span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
