import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { api, kes } from '../api';
import VehicleCard from '../components/VehicleCard';

function CategoryTile({ title, subtitle, link, image, number }) {
  return (
    <Link to={link} className="editorial-category">
      {image && <img src={image} alt="" loading="lazy" />}
      <div className="editorial-category-shade" />
      <span className="editorial-category-number">{number}</span>
      <div className="editorial-category-copy">
        <span>{subtitle}</span>
        <h3>{title}</h3>
        <b>Explore collection ↗</b>
      </div>
    </Link>
  );
}

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [custom, setCustom] = useState([]);
  const [cars, setCars] = useState([]);
  const [motorbikes, setMotorbikes] = useState([]);
  const [bicycles, setBicycles] = useState([]);

  useEffect(() => {
    api('/vehicles?featured=true')
      .then(data => setFeatured(data.vehicles || []))
      .catch(() => setFeatured([]));

    api('/vehicles?isCustom=true')
      .then(data => setCustom(data.vehicles || []))
      .catch(() => setCustom([]));

    api('/vehicles?type=car')
      .then(data => setCars(data.vehicles || []))
      .catch(() => setCars([]));

    api('/vehicles?type=motorbike')
      .then(data => setMotorbikes(data.vehicles || []))
      .catch(() => setMotorbikes([]));

    api('/vehicles?type=bicycle')
      .then(data => setBicycles(data.vehicles || []))
      .catch(() => setBicycles([]));
  }, []);

  const lead = featured[0] || cars[0] || motorbikes[0] || bicycles[0];
  const customLead = custom[0];

  return (
    <main className="editorial-home">

      {/* HERO */}
      <section className="editorial-hero">
        <div className="editorial-hero-copy">
          <span className="editorial-kicker">
            NAIROBI · MOBILITY · LIFESTYLE
          </span>

          <motion.h1
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            Find your<br />
            next <em>move.</em>
          </motion.h1>

          <p>
            From the open road to the city streets.
            Discover, customise and care for everything on wheels.
          </p>

          <div className="editorial-hero-actions">
            <Link to="/inventory" className="editorial-primary-link">
              Explore inventory <span>↗</span>
            </Link>
            <Link to="/services" className="editorial-secondary-link">
              Our services
            </Link>
          </div>

          <div className="editorial-hero-categories">
            <Link to="/inventory?type=car">01 / Cars</Link>
            <Link to="/inventory?type=motorbike">02 / Motorbikes</Link>
            <Link to="/inventory?type=bicycle">03 / Bicycles</Link>
          </div>
        </div>

        <div className="editorial-hero-visual">
          {lead?.images?.[0] ? (
            <img src={lead.images[0]} alt={lead.title} />
          ) : (
            <div className="editorial-hero-placeholder">W</div>
          )}

          <div className="editorial-hero-image-shade" />

          <span className="editorial-image-label">THE WHEELHOUSE EDITION</span>

          {lead && (
            <Link to={'/vehicle/' + lead._id} className="editorial-hero-vehicle">
              <span>FEATURED MACHINE</span>
              <strong>{lead.title}</strong>
              <b>{kes(lead.price)} ↗</b>
            </Link>
          )}

          <span className="editorial-hero-index">01 — 04</span>
        </div>
      </section>

      {/* FEATURED COLLECTION */}
      {featured.length > 0 && (
        <section className="editorial-featured">
          <div className="editorial-section-top">
            <div>
              <span className="editorial-kicker">CURATED FOR YOU</span>
              <h2>Worth a closer look<span>.</span></h2>
            </div>
            <Link to="/inventory">View all inventory ↗</Link>
          </div>

          <div className="editorial-featured-grid">
            {featured.slice(0, 3).map((v, i) => (
              <div className={i === 0 ? 'editorial-featured-lead' : ''} key={v._id}>
                <VehicleCard v={v} />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* CATEGORY DISCOVERY */}
      <section className="editorial-categories">
        <div className="editorial-category-intro">
          <span className="editorial-kicker">CHOOSE YOUR JOURNEY</span>
          <h2>One destination.<br /><em>Many ways to move.</em></h2>
          <p>
            Whether you need four wheels, two wheels or something
            completely your own, start exploring here.
          </p>
        </div>

        <div className="editorial-category-grid">
          <CategoryTile
            title="Cars & SUVs"
            subtitle="Comfort meets capability"
            link="/inventory?type=car"
            image={cars[0]?.images?.[0]}
            number="01"
          />
          <CategoryTile
            title="Motorbikes"
            subtitle="Made for the open road"
            link="/inventory?type=motorbike"
            image={motorbikes[0]?.images?.[0]}
            number="02"
          />
          <CategoryTile
            title="Bicycles"
            subtitle="Find your own pace"
            link="/inventory?type=bicycle"
            image={bicycles[0]?.images?.[0]}
            number="03"
          />
        </div>
      </section>

      {/* CUSTOM BUILDS */}
      {customLead && (
        <section className="editorial-custom">
          <div className="editorial-custom-visual">
            {customLead.images?.[0] ? (
              <img src={customLead.images[0]} alt={customLead.title} loading="lazy" />
            ) : (
              <div className="editorial-custom-placeholder">W</div>
            )}
            <span>MADE TO STAND APART</span>
          </div>

          <div className="editorial-custom-copy">
            <span className="editorial-kicker">BEYOND THE ORDINARY</span>
            <h2>Not just another ride. <em>Your kind of machine.</em></h2>
            <p>
              Explore distinctive custom builds for people who prefer
              character, individuality and a little more personality.
            </p>
            <Link to="/inventory?custom=true" className="editorial-primary-link">
              Discover custom builds <span>↗</span>
            </Link>
          </div>
        </section>
      )}

      {/* SERVICES */}
      <section className="editorial-services">
        <div>
          <span className="editorial-kicker">KEEP MOVING</span>
          <h2>Good machines deserve<br /><em>good care.</em></h2>
          <p>
            From a clean finish to regular servicing and repairs,
            let us help keep your machine ready for the road.
          </p>
        </div>

        <Link to="/services" className="editorial-service-link">
          Explore our services <span>↗</span>
        </Link>

        <div className="editorial-service-numbers">
          <span>01 / WASH</span>
          <span>02 / SERVICE</span>
          <span>03 / REPAIR</span>
          <span>04 / CUSTOMISE</span>
        </div>
      </section>

    </main>
  );
}
