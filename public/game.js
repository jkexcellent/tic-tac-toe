(() => {
  // State
  let board = Array(9).fill(null);
  let currentPlayer = 'X';
  let gameMode = 'human';
  let difficulty = 'easy';
  let gameActive = true;
  let scores = { X: 0, O: 0, draws: 0 };
  let aiThinking = false;

  // DOM
  const cells = document.querySelectorAll('.cell');
  const statusEl = document.getElementById('status');
  const scoreX = document.getElementById('score-x');
  const scoreO = document.getElementById('score-o');
  const scoreDraws = document.getElementById('score-draws');
  const newGameBtn = document.getElementById('new-game');
  const modeBtns = document.querySelectorAll('.mode-btn');
  const diffBtns = document.querySelectorAll('.diff-btn');
  const diffSelector = document.getElementById('difficulty-selector');
  const themeToggle = document.getElementById('theme-toggle');

  const WINNING_LINES = [
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,4,8],[2,4,6]
  ];

  // Theme
  function initTheme() {
    const saved = localStorage.getItem('ttt-theme') || 'dark';
    document.documentElement.setAttribute('data-theme', saved);
    themeToggle.textContent = saved === 'dark' ? '🌙' : '☀️';
  }

  themeToggle.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('ttt-theme', next);
    themeToggle.textContent = next === 'dark' ? '🌙' : '☀️';
  });

  // Mode selector
  modeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      modeBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      gameMode = btn.dataset.mode;
      diffSelector.classList.toggle('hidden', gameMode !== 'ai');
      resetGame();
    });
  });

  // Difficulty selector
  diffBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      diffBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      difficulty = btn.dataset.diff;
      resetGame();
    });
  });

  // Cell clicks
  cells.forEach(cell => {
    cell.addEventListener('click', () => {
      const index = parseInt(cell.dataset.index);
      if (board[index] || !gameActive || aiThinking) return;
      makeMove(index);
    });
  });

  newGameBtn.addEventListener('click', resetGame);

  function makeMove(index) {
    board[index] = currentPlayer;
    const cell = cells[index];
    cell.textContent = currentPlayer;
    cell.classList.add('taken', currentPlayer.toLowerCase(), 'pop');

    const result = checkGameEnd();
    if (result) return;

    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    updateStatus();

    // AI move
    if (gameMode === 'ai' && currentPlayer === 'O' && gameActive) {
      aiThinking = true;
      statusEl.textContent = 'AI thinking...';
      setTimeout(() => requestAiMove(), 350);
    }
  }

  async function requestAiMove() {
    try {
      const res = await fetch('/api/move', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ board, player: 'O', difficulty })
      });
      const data = await res.json();
      aiThinking = false;
      if (data.position !== null && data.position !== undefined && gameActive) {
        makeMove(data.position);
      }
    } catch (err) {
      console.error('AI move failed:', err);
      aiThinking = false;
      // Fallback: pick random available
      const available = board.reduce((acc, c, i) => { if (!c) acc.push(i); return acc; }, []);
      if (available.length && gameActive) {
        makeMove(available[Math.floor(Math.random() * available.length)]);
      }
    }
  }

  function checkGameEnd() {
    // Check winner
    for (const [a, b, c] of WINNING_LINES) {
      if (board[a] && board[a] === board[b] && board[a] === board[c]) {
        gameActive = false;
        cells[a].classList.add('win');
        cells[b].classList.add('win');
        cells[c].classList.add('win');
        cells.forEach(cell => cell.classList.add('game-over'));
        const winner = board[a];
        scores[winner]++;
        updateScores();
        statusEl.textContent = `${winner} wins! 🎉`;
        return true;
      }
    }

    // Check draw
    if (board.every(cell => cell !== null)) {
      gameActive = false;
      cells.forEach(cell => cell.classList.add('game-over'));
      scores.draws++;
      updateScores();
      statusEl.textContent = "It's a draw! 🤝";
      return true;
    }

    return false;
  }

  function updateStatus() {
    statusEl.textContent = `${currentPlayer}'s turn`;
  }

  function updateScores() {
    scoreX.textContent = scores.X;
    scoreO.textContent = scores.O;
    scoreDraws.textContent = scores.draws;
  }

  function resetGame() {
    board = Array(9).fill(null);
    currentPlayer = 'X';
    gameActive = true;
    aiThinking = false;
    cells.forEach(cell => {
      cell.textContent = '';
      cell.className = 'cell';
    });
    updateStatus();
  }

  // Init
  initTheme();
  updateStatus();
})();
