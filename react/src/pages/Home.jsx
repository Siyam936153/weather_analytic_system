import "./Home.css";

function Home({ onLoginClick }) {
  return (
    <div className="home-wrapper">
      <div className="home-card animate-in">
        <span className="home-badge">☀ Weather Analytic System</span>
        <h1>Know the sky before you step outside</h1>
        <p>
          Track live weather conditions, browse historical records, and manage
          city data — all from one clean dashboard.
        </p>
        <button className="home-cta" onClick={onLoginClick}>
          Get Started →
        </button>
      </div>
    </div>
  );
}

export default Home;
