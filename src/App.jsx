import { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import './App.css';
import { getBestMove } from './aiLogic';

function calculateWinner(squares) {
  const lines = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
  ];
  for (let i = 0; i < lines.length; i++) {
    const [a, b, c] = lines[i];
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return squares[a];
    }
  }
  return null;
}

function App() {
  const [gameStarted, setGameStarted] = useState(false);
  const [names, setNames] = useState({ p1: 'Player 1', p2: 'AI' });
  const [tempNames, setTempNames] = useState({ p1: '', p2: '' });
  
  const [history, setHistory] = useState([Array(9).fill(null)]);
  const [currentMove, setCurrentMove] = useState(0);
  const [gameMode, setGameMode] = useState('AI');
  const [difficulty, setDifficulty] = useState('Hard');
  const [playerSymbol, setPlayerSymbol] = useState('X');
  const [scores, setScores] = useState({ human: 0, ai: 0, draws: 0 });
  
  const currentBoard = history[currentMove];
  const isXNext = currentMove % 2 === 0;
  const winner = calculateWinner(currentBoard);
  const isPlayerTurn = (isXNext && playerSymbol === 'X') || (!isXNext && playerSymbol === 'O');

  useEffect(() => {
    if (winner) {
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: winner === playerSymbol ? ['#38bdf8'] : ['#f43f5e']
      });

      setScores(prev => ({
        ...prev,
        [winner === playerSymbol ? 'human' : (gameMode === 'AI' ? 'ai' : 'human')]: 
          prev[winner === playerSymbol ? 'human' : (gameMode === 'AI' ? 'ai' : 'human')] + 1
      }));
    } else if (currentMove === 9 && !winner) {
      setScores(prev => ({ ...prev, draws: prev.draws + 1 }));
    }
  }, [winner, currentMove, gameMode, playerSymbol]);

  useEffect(() => {
    if (gameMode === 'AI' && !isPlayerTurn && !winner && currentMove < 9) {
      const timer = setTimeout(() => {
        let move;
        if (difficulty === 'Hard') {
          move = getBestMove([...currentBoard]);
        } else {
          const empty = currentBoard.map((v, i) => v === null ? i : null).filter(v => v !== null);
          move = empty[Math.floor(Math.random() * empty.length)];
        }
        
        const nextBoard = [...currentBoard];
        nextBoard[move] = isXNext ? 'X' : 'O';
        const nextHistory = [...history.slice(0, currentMove + 1), nextBoard];
        setHistory(nextHistory);
        setCurrentMove(nextHistory.length - 1);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [isXNext, currentBoard, currentMove, difficulty, gameMode, history, winner, isPlayerTurn]);

  const handlePlay = (index) => {
    if (currentBoard[index] || winner) return;
    if (gameMode === 'AI' && !isPlayerTurn) return;

    const nextBoard = [...currentBoard];
    nextBoard[index] = isXNext ? 'X' : 'O';
    const nextHistory = [...history.slice(0, currentMove + 1), nextBoard];
    setHistory(nextHistory);
    setCurrentMove(nextHistory.length - 1);
  };

  const resetGame = () => {
    setHistory([Array(9).fill(null)]);
    setCurrentMove(0);
  };

  if (!gameStarted) {
    return (
      <div className="setup-overlay">
        <div className="setup-popup">
          <h2>Game Setup</h2>
          <input placeholder="Enter Player 1 Name" onChange={(e) => setTempNames({...tempNames, p1: e.target.value})} />
          {gameMode === 'Friend' && <input placeholder="Enter Player 2 Name" onChange={(e) => setTempNames({...tempNames, p2: e.target.value})} />}
          <button className="play-again-btn" onClick={() => { setNames({ p1: tempNames.p1 || 'Player 1', p2: tempNames.p2 || (gameMode === 'AI' ? 'AI' : 'Player 2') }); setGameStarted(true); }}>Start Game</button>
        </div>
      </div>
    );
  }

  return (
    <div className="game-wrapper">
      <h1 className="game-title">TIC TAC TOE</h1>
      
      <div className="scoreboard">
        <div className="score-item"><span>{scores.human}</span><br />{names.p1}</div>
        <div className="score-item"><span>{scores.draws}</span><br />Draws</div>
        <div className="score-item"><span>{scores.ai}</span><br />{names.p2}</div>
      </div>
      
      <div className="controls">
        <select value={gameMode} onChange={(e) => { setGameMode(e.target.value); resetGame(); }}>
          <option value="AI">VS AI</option>
          <option value="Friend">VS Friend</option>
        </select>
        {gameMode === 'AI' && (
          <>
            <select value={playerSymbol} onChange={(e) => { setPlayerSymbol(e.target.value); resetGame(); }}>
              <option value="X">Play as X</option>
              <option value="O">Play as O</option>
            </select>
            <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
              <option value="Easy">Easy</option>
              <option value="Hard">Hard</option>
            </select>
          </>
        )}
      </div>

      {winner && (
        <div className="win-overlay">
          <div className="win-popup">
            <h2>{winner === playerSymbol ? `${names.p1} Wins!` : `${names.p2} Wins!`}</h2>
            <button className="play-again-btn" onClick={resetGame}>Play Again</button>
          </div>
        </div>
      )}

      <div className="game-container">
        {currentBoard.map((value, index) => {
          const isPlayerSymbol = value === playerSymbol;
          return (
            <div 
              key={index} 
              className={`square ${value ? (isPlayerSymbol ? 'player-color' : 'opponent-color') : ''}`} 
              onClick={() => handlePlay(index)}
            >
              {value}
            </div>
          );
        })}
      </div>
      
      <button className="undo-btn" onClick={() => setCurrentMove(Math.max(0, currentMove - (gameMode === 'AI' ? 2 : 1)))} disabled={currentMove === 0 || winner}>Undo Move</button>
    </div>
  );
}

export default App;