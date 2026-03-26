const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// AI move endpoint
app.post('/api/move', (req, res) => {
  const { board, player, difficulty } = req.body;

  if (!board || !player) {
    return res.status(400).json({ error: 'board and player are required' });
  }

  let position;
  if (difficulty === 'easy') {
    position = getRandomMove(board);
  } else {
    position = getBestMove(board, player);
  }

  res.json({ position });
});

function getRandomMove(board) {
  const available = board.reduce((acc, cell, i) => {
    if (!cell) acc.push(i);
    return acc;
  }, []);
  return available[Math.floor(Math.random() * available.length)];
}

function getBestMove(board, player) {
  const opponent = player === 'X' ? 'O' : 'X';
  let bestScore = -Infinity;
  let bestMove = null;

  for (let i = 0; i < 9; i++) {
    if (!board[i]) {
      board[i] = player;
      const score = minimax(board, 0, false, player, opponent);
      board[i] = null;
      if (score > bestScore) {
        bestScore = score;
        bestMove = i;
      }
    }
  }
  return bestMove;
}

function minimax(board, depth, isMaximizing, player, opponent) {
  const winner = checkWinner(board);
  if (winner === player) return 10 - depth;
  if (winner === opponent) return depth - 10;
  if (board.every(cell => cell !== null)) return 0;

  if (isMaximizing) {
    let best = -Infinity;
    for (let i = 0; i < 9; i++) {
      if (!board[i]) {
        board[i] = player;
        best = Math.max(best, minimax(board, depth + 1, false, player, opponent));
        board[i] = null;
      }
    }
    return best;
  } else {
    let best = Infinity;
    for (let i = 0; i < 9; i++) {
      if (!board[i]) {
        board[i] = opponent;
        best = Math.min(best, minimax(board, depth + 1, true, player, opponent));
        board[i] = null;
      }
    }
    return best;
  }
}

function checkWinner(board) {
  const lines = [
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,4,8],[2,4,6]
  ];
  for (const [a,b,c] of lines) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return board[a];
    }
  }
  return null;
}

// Health check
app.get('/healthcheck', (req, res) => {
  res.status(200).send('OK');
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Tic Tac Toe running on http://0.0.0.0:${PORT}`);
});
