import React, { useEffect, useState, useRef } from 'react';
import './quiz.css';

const Quiz = () => {
  const [questions, setQuestions] = useState([]);
  const [current, setCurrent] = useState(0);
  const [loading, setLoading] = useState(true);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const [muted, setMuted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(10);
  const [shuffledAnswers, setShuffledAnswers] = useState([]);
  const [userAnswers, setUserAnswers] = useState([]); // 🆕 Track answers

  const audioRef = useRef(null);
  const beepRef = useRef(null);

  // 🎨 10 Background images for 10 questions
  const backgrounds = [
    "https://images.unsplash.com/photo-1503264116251-35a269479413?auto=format&fit=crop&w=1600&q=80", // 1
    "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1600&q=80", // 2
    "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1600&q=80", // 3
    "https://images.unsplash.com/photo-1506748686214-e9df14d4d9d0?auto=format&fit=crop&w=1600&q=80", // 4
    "https://images.unsplash.com/photo-1526772662000-3f88f10405ff?auto=format&fit=crop&w=1600&q=80", // 5
    "https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=1600&q=80", // 6
    "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1600&q=80", // ✅ NEW 7
    "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1600&q=80", // 8
    "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1600&q=80", // 9
    "https://images.unsplash.com/photo-1465101162946-4377e57745c3?auto=format&fit=crop&w=1600&q=80"  // 10
  ];

  // 🎨 Change background & shuffle answers when question changes
  useEffect(() => {
    if (backgrounds[current]) {
      document.body.style.background = `linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.5)), 
        url('${backgrounds[current]}') no-repeat center center/cover`;
    }
    setTimeLeft(10);

    if (questions.length > 0) {
      const q = questions[current];
      const shuffled = [...q.incorrect_answers, q.correct_answer].sort(() => Math.random() - 0.5);
      setShuffledAnswers(shuffled);
    }
  }, [current, questions]);

  // 🎯 Timer countdown logic
useEffect(() => {
  if (timeLeft === 0 && !selected) {
    setSelected("⏭ Skipped");

    setUserAnswers((prev) => [
      ...prev,
      { question: questions[current].question, selected: "⏭ Skipped", correct: questions[current].correct_answer }
    ]);

    // ✅ Auto move after 1s, but directly handle here (no double call)
    if (current < questions.length - 1) {
      setTimeout(() => {
        setCurrent((prev) => prev + 1);
        setSelected(null);
        setTimeLeft(10);
      }, 1000);
    } else {
      setShowResult(true);
    }

    return;
  }

  if (timeLeft > 0) {
    const timerId = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timerId);
  }
}, [timeLeft, selected, current, questions]);

  // 🔔 Beep sound in last 3 seconds
  useEffect(() => {
    if (timeLeft > 0 && timeLeft <= 3 && beepRef.current && !muted) {
      beepRef.current.play();
    }
  }, [timeLeft, muted]);

  const [highScore, setHighScore] = useState(
    () => parseInt(localStorage.getItem("highScore")) || 0
  );
  const [previousScores, setPreviousScores] = useState(
    () => JSON.parse(localStorage.getItem("previousScores")) || []
  );

  // 🎵 Start background music after first user interaction
  const startMusic = () => {
    if (audioRef.current && !muted) {
      audioRef.current.volume = 0.5;
      audioRef.current.play().catch(() => {
        console.log("User interaction required to start music.");
      });
    }
  };

  // Fetch questions
  useEffect(() => {
    fetch("https://opentdb.com/api.php?amount=10&type=multiple")
      .then(res => res.json())
      .then(data => {
        if (data.results && data.results.length > 0) {
          setQuestions(data.results);
          setLoading(false);
        }
      })
      .catch(err => {
        console.error("Error fetching questions:", err);
        setLoading(false);
      });
  }, []);

  if (loading) return <h2>Loading Questions...</h2>;
  if (questions.length === 0) return <h2>No questions found.</h2>;

  const q = questions[current];

  const handleAnswerClick = (answer) => {
    startMusic();
    if (selected) return;
    setSelected(answer);
    if (answer === q.correct_answer) {
      setScore(score + 1);
    }

    // Save answer
    setUserAnswers((prev) => [
      ...prev,
      { question: q.question, selected: answer, correct: q.correct_answer }
    ]);
  };

  const handleNext = () => {
    startMusic();
    if (current < questions.length - 1) {
      setCurrent(current + 1);
      setSelected(null);
    } else {
      setShowResult(true);
    }
  };

  // 🎵 Toggle Mute/Unmute
  const toggleMute = () => {
    if (audioRef.current) {
      if (muted) {
        audioRef.current.muted = false;
        startMusic();
      } else {
        audioRef.current.muted = true;
      }
      if (beepRef.current) beepRef.current.muted = !muted;
      setMuted(!muted);
    }
  };

  if (showResult) {
    return (
      <>
        {/* 🎵 Background Music */}
        <audio 
  ref={audioRef} 
  loop={false} 
  onEnded={() => {
    if (audioRef.current) {
      audioRef.current.currentTime = 0; // rewind
      audioRef.current.play();          // play again
    }
  }}
>
  <source src="https://www.bensound.com/bensound-music/bensound-sweet.mp3" type="audio/mp3" />
</audio>

        <div className='container result'>
          <h1>🎉 Quiz Finished!</h1>
          <h2>Your Score: {score} / {questions.length}</h2>

          {/* 🆕 Detailed Answer Summary */}
          <div className="summary">
            {userAnswers.map((ans, index) => (
              <div key={index} style={{ margin: "10px 0", textAlign: "left" }}>
                <p><b>Q{index + 1}:</b> <span dangerouslySetInnerHTML={{ __html: ans.question }} /></p>
                <p>
                  Your Answer:{" "}
                  <span style={{ color: ans.selected === ans.correct ? "green" : "red" }}
                        dangerouslySetInnerHTML={{ __html: ans.selected }} />
                </p>
                {ans.selected !== ans.correct && (
                  <p>
                    Correct Answer:{" "}
                    <span style={{ color: "green" }} dangerouslySetInnerHTML={{ __html: ans.correct }} />
                  </p>
                )}
                <hr />
              </div>
            ))}
          </div>

          <button onClick={() => window.location.reload()}>Restart Quiz</button>
        </div>
      </>
    );
  }

  return (
    <>
      {/* 🎵 Background Music */}
      <audio ref={audioRef} loop>
        <source src="https://www.bensound.com/bensound-music/bensound-sweet.mp3" type="audio/mp3" />
      </audio>

      {/* 🔔 Beep Sound */}
      <audio ref={beepRef}>
        <source src="https://www.soundjay.com/buttons/sounds/beep-07.mp3" type="audio/mp3" />
      </audio>

      <div className='container'>
        {/* 🎚️ Mute/Unmute Button */}
        <button
          onClick={toggleMute}
          style={{
            position: "absolute",
            top: "15px",
            right: "30px",
            padding: "10px 15px",
            borderRadius: "8px",
            border: "none",
            backgroundColor: muted ? "#ff4d4d" : "#4caf50",
            color: "white",
            fontWeight: "bold",
            cursor: "pointer",
            boxShadow: "0px 4px 12px rgba(0,0,0,0.2)"
          }}
        >
          {muted ? "Unmute 🔇" : "Mute 🎵"}
        </button>

        <h1>Quiz App</h1>
        <hr />
        <h2 dangerouslySetInnerHTML={{ __html: q.question }} />

        {/* ✅ Timer with progress bar */}
        <div
          style={{
            fontSize: "18px",
            fontWeight: "bold",
            marginBottom: "5px",
            color: timeLeft <= 3 ? "#ff0000" : "#ff5722",
            animation: timeLeft <= 3 ? "blink 1s step-start infinite" : "none"
          }}
        >
          ⏱️ Time Left: {timeLeft}s
        </div>
        <div style={{ width: "100%", background: "#ddd", height: "10px", borderRadius: "6px", marginBottom: "15px" }}>
          <div
            style={{
              width: `${(timeLeft / 10) * 100}%`,
              height: "100%",
              background: timeLeft <= 3 ? "#ff4d4d" : "#4caf50",
              borderRadius: "6px",
              transition: "width 1s linear"
            }}
          ></div>
        </div>

        <ul>
          {shuffledAnswers.map((answer, i) => (
            <li
              key={i}
              onClick={() => handleAnswerClick(answer)}
              className={
                selected
                  ? answer === q.correct_answer
                    ? "correct"
                    : answer === selected
                    ? "wrong"
                    : ""
                : ""
              }
              dangerouslySetInnerHTML={{ __html: answer }}
            />
          ))}
        </ul>
        <button onClick={handleNext} disabled={!selected}>
          {current === questions.length - 1 ? "Finish" : "Next"}
        </button>
        <div className="index">
          {current + 1} of {questions.length} Questions
        </div>
      </div>
    </>
  );
};

export default Quiz;
