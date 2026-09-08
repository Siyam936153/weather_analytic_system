import "./weatherAnimation.css";

function WeatherAnimation({ type }) {
  if (!type) return null;

  const t = type.toLowerCase();

  if (t.includes("sun") || t.includes("clear"))
    return <div className="sun"></div>;

  if (t.includes("cloud"))
    return <div className="cloud"></div>;

  if (t.includes("rain"))
    return <div className="rain"></div>;

  if (t.includes("wind"))
  return (
    <div className="wind">
      <span></span>
      <span></span>
      <span></span>
    </div>
  );

  return null;
}

export default WeatherAnimation;
