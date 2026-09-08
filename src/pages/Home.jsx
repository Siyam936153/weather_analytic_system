import "./Home.css";

function Home({ onLoginClick }) {
  return (
    <div className="home-wrapper">
      <div className="home-card">
        <h1>Weather Analytic System</h1>
        <p>
          View and analyze weather information easily using modern web
          technologies.
        </p>

        <button onClick={onLoginClick}>
          Login
        </button>
      </div>
    </div>
  );
}

export default Home;

