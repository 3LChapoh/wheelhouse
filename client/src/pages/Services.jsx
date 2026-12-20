import { useEffect, useState } from 'react';
import { api, kes } from '../api';

const categoryInfo = {
  wash: { title: 'Wash & Detailing', number: '01', intro: 'Keep your ride looking its best.' },
  servicing: { title: 'Servicing', number: '02', intro: 'Routine care for reliable performance.' },
  repair: { title: 'Repairs', number: '03', intro: 'Practical solutions to get you moving again.' },
  custom: { title: 'Custom Work', number: '04', intro: 'Personal touches and builds made your way.' }
};

const categoryOrder = ['wash', 'servicing', 'repair', 'custom'];

export default function Services() {
  const [list, setList] = useState(null);

  useEffect(() => {
    api('/services')
      .then(data => setList(Array.isArray(data) ? data : []))
      .catch(() => setList([]));
  }, []);

  if (!list) {
    return <div className="wrap empty">Loading services…</div>;
  }

  const groups = list.reduce((result, service) => {
    const category = service.category || 'other';
    (result[category] = result[category] || []).push(service);
    return result;
  }, {});

  const categories = [
    ...categoryOrder.filter(category => groups[category]),
    ...Object.keys(groups).filter(category => !categoryOrder.includes(category)).sort()
  ];

  return (
    <main className="services-page">
      <section className="services-intro">
        <div className="wrap">
          <div className="services-intro-copy">
            <span className="eyebrow">THE WHEELHOUSE WORKSHOP</span>
            <h1>Care for every <em>kind of ride.</em></h1>
            <p>
              From a quick clean to careful mechanical work, find the services
              that keep your wheels looking sharp and running smoothly.
            </p>
          </div>

          <div className="services-photo-grid">
            <article className="services-photo services-photo-wash">
              <img src="/images/car-wash.jpg" alt="Vehicle wash and detailing" />
              <div className="services-photo-caption">
                <span>01 / CLEAN</span>
                <strong>Fresh from every angle.</strong>
              </div>
            </article>

            <article className="services-photo services-photo-workshop">
              <img src="/images/workshop.jpg" alt="Automotive workshop" />
              <div className="services-photo-caption">
                <span>02 / MAINTAIN</span>
                <strong>Good care goes a long way.</strong>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section className="services-list-section">
        <div className="wrap">
          <div className="services-list-heading">
            <div>
              <span className="eyebrow">WHAT WE DO</span>
              <h2>Our services</h2>
            </div>
            <p>
              Straightforward service options for cars, motorbikes and bicycles.
            </p>
          </div>

          {list.length === 0 ? (
            <div className="empty">
              No services are currently available. Please check back soon.
            </div>
          ) : (
            <div className="services-categories">
              {categories.map((category, index) => {
                const info = categoryInfo[category] || {
                  title: category.charAt(0).toUpperCase() + category.slice(1),
                  number: String(index + 1).padStart(2, '0'),
                  intro: 'Explore our available service options.'
                };

                return (
                  <section className="service-category" key={category}>
                    <div className="service-category-heading">
                      <span className="service-category-number">{info.number}</span>
                      <div>
                        <h3>{info.title}</h3>
                        <p>{info.intro}</p>
                      </div>
                      <span className="service-category-count">
                        {String(groups[category].length).padStart(2, '0')} SERVICES
                      </span>
                    </div>

                    <div className="services-card-grid">
                      {groups[category].map(service => (
                        <article className="service-card" key={service._id}>
                          <div className="service-card-top">
                            <div className="service-card-title">
                              <h4>{service.name}</h4>
                              {service.isDemo && (
                                <span className="service-demo-tag">DEMO</span>
                              )}
                            </div>
                            <div className="service-price">
                              <span>FROM</span>
                              <strong>
                                {Number(service.price) > 0 ? kes(service.price) : 'Free'}
                              </strong>
                            </div>
                          </div>

                          {service.description && (
                            <p className="service-description">{service.description}</p>
                          )}

                          <div className="service-card-meta">
                            <span>
                              <span className="service-meta-label">FOR</span>
                              {(service.appliesTo || []).length
                                ? service.appliesTo.join(' · ')
                                : 'All vehicle types'}
                            </span>
                            <span>
                              <span className="service-meta-label">TIME</span>
                              {service.durationMins
                                ? `${service.durationMins} min`
                                : 'To be confirmed'}
                            </span>
                          </div>
                        </article>
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
