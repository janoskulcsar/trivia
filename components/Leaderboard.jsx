function Leaderboard({ scores }) {
  if (!scores.length) return <div>Még nincsenek eredmények.</div>;
  return (
    <div>
      <h3>Leaderboard (Top 5)</h3>
      <ol style={{ padding: 0, textAlign: "left" }}>
        {scores.map(({ name, score }, idx) => (
          <li key={idx}>
            {name}: {score}
          </li>
        ))}
      </ol>
    </div>
  );
}

export default Leaderboard;
