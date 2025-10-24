import { useEffect, useState } from "react";
import axios from "axios";
import Leaderboard from "./Leaderboard";

function Quiz() {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [showNameInput, setShowNameInput] = useState(false);
  const [name, setName] = useState("");
  const [leaderboard, setLeaderboard] = useState(() =>
    JSON.parse(localStorage.getItem("leaderboard") || "[]")
  );
  const [difficulty, setDifficulty] = useState("");
  const [selectDifficulty, setSelectDifficulty] = useState(true);

  const [timeLeft, setTimeLeft] = useState(10);
  const QUESTION_TIME = 10;

  const [shuffledAnswers, setShuffledAnswers] = useState([]);

  const fetchQuestions = (diff = "easy") => {
    setLoading(true);
    axios
      .get(`https://opentdb.com/api.php?amount=5&category=18&difficulty=${diff}&type=multiple`)
      .then((res) => {
        setQuestions(res.data.results);
        setLoading(false);
        setCurrent(0);
        setScore(0);
        setSelected(null);
        setGameOver(false);
        setShowNameInput(false);
        setSelectDifficulty(false);
        setName("");
      });
  };

  useEffect(() => {
    setSelectDifficulty(true);
  }, []);

  useEffect(() => {
    if (!selected && !gameOver) {
      setTimeLeft(QUESTION_TIME);
      const timer = setInterval(() => {
        setTimeLeft((t) => {
          if (t <= 1) {
            clearInterval(timer);
            handleSelect(null);
          }
          return t - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [current, selected, gameOver]);

  useEffect(() => {
    if (questions.length && !gameOver) {
      const q = questions[current];
      const answers = [...q.incorrect_answers, q.correct_answer];
      for (let i = answers.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [answers[i], answers[j]] = [answers[j], answers[i]];
      }
      setShuffledAnswers(answers);
    }
  }, [questions, current, gameOver]);

  if (selectDifficulty) {
    return (
      <div className="card">
        <h2>Válassz nehézségi szintet!</h2>
        <button onClick={() => { setDifficulty("easy"); fetchQuestions("easy"); }}>Easy</button>
        <button onClick={() => { setDifficulty("medium"); fetchQuestions("medium"); }}>Medium</button>
        <button onClick={() => { setDifficulty("hard"); fetchQuestions("hard"); }}>Hard</button>
      </div>
    );
  }

  if (loading) return <div>Betöltés...</div>;
  if (!questions.length) return <div>Nincsenek kérdések.</div>;

  const q = questions[current];

  function handleSelect(ans) {
    if (selected) return;
    setSelected(ans);
    if (ans && ans === q.correct_answer) setScore((s) => s + 1);
  }

  function handleNext() {
    if (current === questions.length - 1) {
      setGameOver(true);
      setShowNameInput(true);
    } else {
      setSelected(null);
      setCurrent((idx) => idx + 1);
    }
  }

  function handleSaveName() {
    if (!name) return;
    const newEntry = { name, score };
    const updated = [newEntry, ...leaderboard]
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);
    setLeaderboard(updated);
    localStorage.setItem("leaderboard", JSON.stringify(updated));
    setShowNameInput(false);
  }

  return (
    <div className="card">
      {!gameOver ? (
        <>
          {}
          <div className="progress-bar">
            <div
              key={current}
              className={`progress ${timeLeft < 4 ? "danger" : ""}`}
              style={{
                animation: `countdown ${QUESTION_TIME}s linear forwards`
              }}
            />
          </div>

          <p style={{ margin: 0, fontSize: "0.95rem" }}>Idő: {timeLeft} mp</p>
          <div
            dangerouslySetInnerHTML={{ __html: q.question }}
            style={{ marginBottom: 20 }}
          />

          {shuffledAnswers.map((ans, i) => {
            let bg = "";
            if (selected) {
              if (ans === q.correct_answer) bg = "#2ecc40";
              else if (ans === selected) bg = "#ff3c41";
            }
            return (
              <button
                key={i}
                style={bg ? { background: bg, margin: "10px auto" } : { margin: "10px auto" }}
                onClick={() => handleSelect(ans)}
                disabled={!!selected}
              >
                <span dangerouslySetInnerHTML={{ __html: ans }} />
              </button>
            );
          })}

          {selected && (
            <button style={{ marginTop: 30 }} onClick={handleNext}>
              {current === questions.length - 1 ? "VÉGE" : "Következő kérdés"}
            </button>
          )}

          <div style={{ marginTop: 20 }}>
            Pontszám: {score} / {questions.length}
          </div>
        </>
      ) : (
        <>
          <h2>VÉGE!</h2>
          <p>Az eredményed: {score} / {questions.length}</p>
          {showNameInput ? (
            <>
              <input
                placeholder="Név"
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={{ marginRight: 10 }}
              />
              <button onClick={handleSaveName}>Elment</button>
            </>
          ) : (
            <>
              <button onClick={() => { setSelectDifficulty(true); setName(""); }}>
                Új játék
              </button>
              <Leaderboard scores={leaderboard} />
            </>
          )}
        </>
      )}
    </div>
  );
}

export default Quiz;
