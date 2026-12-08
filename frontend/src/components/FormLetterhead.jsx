const HEADER_CITIES = [
  { name: 'BANGALORE', color: '#1d4ed8' },
  { name: 'MANGALORE', color: '#111827' },
  { name: 'BELGAUM', color: '#1d4ed8' },
  { name: 'HUBBALLI', color: '#111827' },
  { name: 'MYSORE', color: '#881337' },
  { name: 'KALABURAGI', color: '#1d4ed8' },
  { name: 'BELLARY', color: '#111827' },
  { name: 'BIDAR', color: '#111827' },
  { name: 'SHIVAMOGGA', color: '#881337' },
  { name: 'VIJAPURA', color: '#881337' },
  { name: 'HASSAN', color: '#1d4ed8' },
  { name: 'KARWAR', color: '#111827' },
  { name: 'RAICHUR', color: '#1d4ed8' },
];

export default function FormLetterhead() {
  return (
    <header className="snp-letterhead">
      <div className="snp-lh-spiritual">
        <span className="snp-lh-bless">JAI SAIRAM</span>
        <span className="snp-lh-soul" aria-hidden="true">
          <svg viewBox="0 0 48 60" className="snp-lh-sun-svg">
            {Array.from({ length: 20 }).map((_, idx) => {
              const angle = (idx * 2 * Math.PI) / 20;
              const x1 = 24 + Math.cos(angle) * 8;
              const y1 = 30 + Math.sin(angle) * 10;
              const x2 = 24 + Math.cos(angle) * 20;
              const y2 = 30 + Math.sin(angle) * 26;
              return (
                <line
                  key={idx}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="#b91c1c"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              );
            })}
            <ellipse cx="24" cy="30" rx="8.5" ry="10.5" fill="#b91c1c" />
          </svg>
          <span className="snp-lh-soul-text">Supreme Soul</span>
        </span>
        <span className="snp-lh-bless">OM SHANTHI</span>
      </div>

      <div className="snp-lh-brand-row">
        <div className="snp-lh-car-wrap">
          <img
            src="/assets/snp-car-logo.png"
            alt="SNP Logo"
            className="snp-lh-car-img"
          />
        </div>

        <div className="snp-lh-title-block">
          <h1 className="snp-lh-company">
            <span className="snp-lh-company-prefix">SNPNBC</span> CONSULTANT AND MANPOWER SERVICES
          </h1>
          <div className="snp-lh-office">
            OFFICE : VIJAYNAGAR AND RAJARAJESHWARINAGAR BANGALORE KARNATAKA 560098 MOB : 9611548655 , 9449647768.
          </div>
        </div>

        <div className="snp-lh-hands-wrap">
          <img
            src="/assets/snp-hands-logo.jpg"
            alt="SNP Community Logo"
            className="snp-lh-hands-img"
          />
        </div>
      </div>

      <div className="snp-lh-cities">
        {HEADER_CITIES.map((city) => (
          <span key={city.name} style={{ color: city.color }}>
            {city.name}
          </span>
        ))}
      </div>

      <div className="snp-lh-tagline">
        JOBS AND TRAVEL&apos;S INDIA&apos;S NO.1 SERVICE PROVIDER
      </div>

      <div className="snp-lh-footer-line">
        <span>GSTIN : 29AWAPC0195J1ZL</span>
        <span>HELPLINE MOBILE NO : 8884555775 OR 8884555776</span>
        <span>EMAIL ID : snpnbcgod@gmail.com</span>
        <span className="snp-lh-web">www.makecallsnp.com</span>
      </div>
    </header>
  );
}
