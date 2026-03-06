/**
 * Raumschach — 3D Space Chess (5×5×5)
 * Rules: https://www.chessvariants.org/3d.dir/3d5.html
 */

const PIECES = {
  K: { name: 'King', white: '♔', black: '♚' },
  Q: { name: 'Queen', white: '♕', black: '♛' },
  R: { name: 'Rook', white: '♖', black: '♜' },
  B: { name: 'Bishop', white: '♗', black: '♝' },
  N: { name: 'Knight', white: '♘', black: '♞' },
  U: { name: 'Unicorn', white: 'U', black: 'u' },
  P: { name: 'Pawn', white: '♙', black: '♟' }
};

const LEVEL_LABELS = ['A', 'B', 'C', 'D', 'E'];

// Rook directions: 6 faces (rank, file, level)
const ROOK_DIRS = [
  [0, 1, 0], [0, -1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]
];

// Bishop directions: 12 edges (diagonals in coordinal planes)
const BISHOP_DIRS = [
  [1, 1, 0], [1, -1, 0], [-1, 1, 0], [-1, -1, 0],
  [1, 0, 1], [1, 0, -1], [-1, 0, 1], [-1, 0, -1],
  [0, 1, 1], [0, 1, -1], [0, -1, 1], [0, -1, -1]
];

// Unicorn directions: 8 space diagonals (3D diagonals)
const UNICORN_DIRS = [
  [1, 1, 1], [1, 1, -1], [1, -1, 1], [1, -1, -1],
  [-1, 1, 1], [-1, 1, -1], [-1, -1, 1], [-1, -1, -1]
];

// Knight moves: (0,1,2) leap - 24 possible L-shaped moves in 3D
const KNIGHT_OFFSETS = [];
for (const [a, b, c] of [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]) {
  for (const sa of [-1, 1]) {
    for (const sb of [-1, 1]) {
      for (const sc of [-1, 1]) {
        KNIGHT_OFFSETS.push([a * sa, b * sb, c * sc]);
      }
    }
  }
}

function inBounds(z, x, y) {
  return z >= 0 && z < 5 && x >= 0 && x < 5 && y >= 0 && y < 5;
}

class RaumschachGame {
  constructor() {
    this.board = this.createEmptyBoard();
    this.currentPlayer = 'white';
    this.selectedCell = null;
    this.validMoves = [];
    this.moveHistory = [];
    this.gameOver = false;
    this.setupInitialPosition();
  }

  createEmptyBoard() {
    return Array(5).fill(null).map(() =>
      Array(5).fill(null).map(() => Array(5).fill(null))
    );
  }

  setupInitialPosition() {
    // Level A (z=0) - White: King, Rooks, Knights, Pawns
    this.setPiece(0, 0, 0, { type: 'R', color: 'white' });
    this.setPiece(0, 1, 0, { type: 'N', color: 'white' });
    this.setPiece(0, 2, 0, { type: 'K', color: 'white' });
    this.setPiece(0, 3, 0, { type: 'N', color: 'white' });
    this.setPiece(0, 4, 0, { type: 'R', color: 'white' });
    for (let x = 0; x < 5; x++) this.setPiece(0, x, 1, { type: 'P', color: 'white' });

    // Level B (z=1) - White: Queen, Bishops, Unicorns, Pawns
    this.setPiece(1, 0, 0, { type: 'B', color: 'white' });
    this.setPiece(1, 1, 0, { type: 'U', color: 'white' });
    this.setPiece(1, 2, 0, { type: 'Q', color: 'white' });
    this.setPiece(1, 3, 0, { type: 'B', color: 'white' });
    this.setPiece(1, 4, 0, { type: 'U', color: 'white' });
    for (let x = 0; x < 5; x++) this.setPiece(1, x, 1, { type: 'P', color: 'white' });

    // Level D (z=3) - Black: Queen, Bishops, Unicorns, Pawns
    this.setPiece(3, 0, 4, { type: 'B', color: 'black' });
    this.setPiece(3, 1, 4, { type: 'U', color: 'black' });
    this.setPiece(3, 2, 4, { type: 'Q', color: 'black' });
    this.setPiece(3, 3, 4, { type: 'B', color: 'black' });
    this.setPiece(3, 4, 4, { type: 'U', color: 'black' });
    for (let x = 0; x < 5; x++) this.setPiece(3, x, 3, { type: 'P', color: 'black' });

    // Level E (z=4) - Black: King, Rooks, Knights, Pawns
    this.setPiece(4, 0, 4, { type: 'R', color: 'black' });
    this.setPiece(4, 1, 4, { type: 'N', color: 'black' });
    this.setPiece(4, 2, 4, { type: 'K', color: 'black' });
    this.setPiece(4, 3, 4, { type: 'N', color: 'black' });
    this.setPiece(4, 4, 4, { type: 'R', color: 'black' });
    for (let x = 0; x < 5; x++) this.setPiece(4, x, 3, { type: 'P', color: 'black' });
  }

  setPiece(z, x, y, piece) {
    this.board[z][x][y] = piece;
  }

  getPiece(z, x, y) {
    if (!inBounds(z, x, y)) return null;
    return this.board[z][x][y];
  }

  getSlidingMoves(z, x, y, directions, piece) {
    const moves = [];
    for (const [dz, dx, dy] of directions) {
      for (let d = 1; d < 5; d++) {
        const nz = z + dz * d, nx = x + dx * d, ny = y + dy * d;
        if (!inBounds(nz, nx, ny)) break;
        const target = this.getPiece(nz, nx, ny);
        if (target) {
          if (target.color !== piece.color) moves.push([nz, nx, ny]);
          break;
        }
        moves.push([nz, nx, ny]);
      }
    }
    return moves;
  }

  getRookMoves(z, x, y, piece) {
    return this.getSlidingMoves(z, x, y, ROOK_DIRS, piece);
  }

  getBishopMoves(z, x, y, piece) {
    return this.getSlidingMoves(z, x, y, BISHOP_DIRS, piece);
  }

  getUnicornMoves(z, x, y, piece) {
    return this.getSlidingMoves(z, x, y, UNICORN_DIRS, piece);
  }

  getQueenMoves(z, x, y, piece) {
    return [
      ...this.getRookMoves(z, x, y, piece),
      ...this.getBishopMoves(z, x, y, piece),
      ...this.getUnicornMoves(z, x, y, piece)
    ];
  }

  getKingMoves(z, x, y, piece) {
    const moves = [];
    const dirs = [...ROOK_DIRS, ...BISHOP_DIRS, ...UNICORN_DIRS];
    for (const [dz, dx, dy] of dirs) {
      const nz = z + dz, nx = x + dx, ny = y + dy;
      if (!inBounds(nz, nx, ny)) continue;
      const target = this.getPiece(nz, nx, ny);
      if (!target || target.color !== piece.color) moves.push([nz, nx, ny]);
    }
    return moves;
  }

  getKnightMoves(z, x, y, piece) {
    const moves = [];
    for (const [dz, dx, dy] of KNIGHT_OFFSETS) {
      const nz = z + dz, nx = x + dx, ny = y + dy;
      if (!inBounds(nz, nx, ny)) continue;
      const target = this.getPiece(nz, nx, ny);
      if (!target || target.color !== piece.color) moves.push([nz, nx, ny]);
    }
    return moves;
  }

  getPawnMoves(z, x, y, piece) {
    const moves = [];
    const isWhite = piece.color === 'white';
    const dy = isWhite ? 1 : -1;
    const dz = isWhite ? 1 : -1;

    // Move forward (same level)
    const fwd = [z, x, y + dy];
    if (inBounds(...fwd) && !this.getPiece(...fwd)) moves.push(fwd);

    // Move up/down (next level) - only toward promotion
    const up = [z + dz, x, y];
    if (inBounds(...up) && !this.getPiece(...up)) moves.push(up);

    // Captures: diagonal forward, diagonal forward-up
    const captures = [
      [z, x - 1, y + dy], [z, x + 1, y + dy],
      [z + dz, x - 1, y], [z + dz, x + 1, y],
      [z + dz, x, y + dy]
    ];
    for (const [nz, nx, ny] of captures) {
      if (!inBounds(nz, nx, ny)) continue;
      const target = this.getPiece(nz, nx, ny);
      if (target && target.color !== piece.color) moves.push([nz, nx, ny]);
    }
    return moves;
  }

  getValidMoves(z, x, y) {
    const piece = this.getPiece(z, x, y);
    if (!piece || piece.color !== this.currentPlayer) return [];

    let moves = [];
    switch (piece.type) {
      case 'K': moves = this.getKingMoves(z, x, y, piece); break;
      case 'Q': moves = this.getQueenMoves(z, x, y, piece); break;
      case 'R': moves = this.getRookMoves(z, x, y, piece); break;
      case 'B': moves = this.getBishopMoves(z, x, y, piece); break;
      case 'N': moves = this.getKnightMoves(z, x, y, piece); break;
      case 'U': moves = this.getUnicornMoves(z, x, y, piece); break;
      case 'P': moves = this.getPawnMoves(z, x, y, piece); break;
    }

    return moves.filter(([nz, nx, ny]) => !this.wouldBeInCheck(z, x, y, nz, nx, ny));
  }

  findKing(color) {
    for (let z = 0; z < 5; z++) {
      for (let x = 0; x < 5; x++) {
        for (let y = 0; y < 5; y++) {
          const p = this.getPiece(z, x, y);
          if (p && p.type === 'K' && p.color === color) return [z, x, y];
        }
      }
    }
    return null;
  }

  isInCheck(color) {
    const kingPos = this.findKing(color);
    if (!kingPos) return false;
    const [kz, kx, ky] = kingPos;
    const enemy = color === 'white' ? 'black' : 'white';

    for (let z = 0; z < 5; z++) {
      for (let x = 0; x < 5; x++) {
        for (let y = 0; y < 5; y++) {
          const piece = this.getPiece(z, x, y);
          if (!piece || piece.color !== enemy) continue;
          const moves = this.getRawMoves(z, x, y, piece);
          if (moves.some(([mz, mx, my]) => mz === kz && mx === kx && my === ky))
            return true;
        }
      }
    }
    return false;
  }

  getRawMoves(z, x, y, piece) {
    switch (piece.type) {
      case 'K': return this.getKingMoves(z, x, y, piece);
      case 'Q': return this.getQueenMoves(z, x, y, piece);
      case 'R': return this.getRookMoves(z, x, y, piece);
      case 'B': return this.getBishopMoves(z, x, y, piece);
      case 'N': return this.getKnightMoves(z, x, y, piece);
      case 'U': return this.getUnicornMoves(z, x, y, piece);
      case 'P': return this.getPawnMoves(z, x, y, piece);
      default: return [];
    }
  }

  wouldBeInCheck(fromZ, fromX, fromY, toZ, toX, toY) {
    const piece = this.getPiece(fromZ, fromX, fromY);
    const captured = this.getPiece(toZ, toX, toY);
    this.setPiece(toZ, toX, toY, piece);
    this.setPiece(fromZ, fromX, fromY, null);
    const inCheck = this.isInCheck(piece.color);
    this.setPiece(fromZ, fromX, fromY, piece);
    this.setPiece(toZ, toX, toY, captured);
    return inCheck;
  }

  move(fromZ, fromX, fromY, toZ, toX, toY) {
    const piece = this.getPiece(fromZ, fromX, fromY);
    if (!piece) return false;

    const captured = this.getPiece(toZ, toX, toY);
    this.moveHistory.push({
      from: [fromZ, fromX, fromY],
      to: [toZ, toX, toY],
      piece,
      captured
    });

    this.setPiece(toZ, toX, toY, piece);
    this.setPiece(fromZ, fromX, fromY, null);

    // Pawn promotion (rank 5 for white, rank 1 for black)
    const pawn = this.getPiece(toZ, toX, toY);
    if (pawn && pawn.type === 'P') {
      if (pawn.color === 'white' && toY === 4) this.setPiece(toZ, toX, toY, { type: 'Q', color: 'white' });
      if (pawn.color === 'black' && toY === 0) this.setPiece(toZ, toX, toY, { type: 'Q', color: 'black' });
    }

    this.currentPlayer = this.currentPlayer === 'white' ? 'black' : 'white';
    this.selectedCell = null;
    this.validMoves = [];

    if (this.isInCheck(this.currentPlayer)) {
      const hasMoves = this.hasAnyValidMove();
      if (!hasMoves) this.gameOver = true;
    }
    return true;
  }

  hasAnyValidMove() {
    for (let z = 0; z < 5; z++) {
      for (let x = 0; x < 5; x++) {
        for (let y = 0; y < 5; y++) {
          if (this.getValidMoves(z, x, y).length > 0) return true;
        }
      }
    }
    return false;
  }

  undo() {
    if (this.moveHistory.length === 0) return false;
    const last = this.moveHistory.pop();
    this.setPiece(last.from[0], last.from[1], last.from[2], last.piece);
    this.setPiece(last.to[0], last.to[1], last.to[2], last.captured);
    this.currentPlayer = this.currentPlayer === 'white' ? 'black' : 'white';
    this.gameOver = false;
    this.selectedCell = null;
    this.validMoves = [];
    return true;
  }
}

// UI
class RaumschachUI {
  constructor() {
    this.game = new RaumschachGame();
    this.activeLevel = 0;
    this.init();
  }

  init() {
    this.levelsContainer = document.getElementById('levelsContainer');
    this.gameStatus = document.getElementById('gameStatus');
    this.levelTabs = document.getElementById('levelTabs');
    const lang = getDefaultLang();
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    this.setupLanguageSelector();
    this.createBoards();
    this.bindEvents();
    this.refreshTranslations();
    this.render();
    this.updateStatus();
  }

  setupLanguageSelector() {
    const select = document.getElementById('langSelect');
    const current = getDefaultLang();
    select.innerHTML = Object.entries(LANGUAGES).map(([code, { name, flag }]) =>
      `<option value="${code}" ${code === current ? 'selected' : ''}>${flag} ${name}</option>`
    ).join('');
  }

  refreshTranslations() {
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (key && t(key)) el.textContent = t(key);
    });
    document.querySelectorAll('.level-header').forEach((el, i) => {
      if (LEVEL_LABELS[i] !== undefined) el.textContent = `${t('level')} ${LEVEL_LABELS[i]}`;
    });
  }

  createBoards() {
    this.levelsContainer.innerHTML = '';
    for (let z = 0; z < 5; z++) {
      const levelDiv = document.createElement('div');
      levelDiv.className = `level-board level-3d ${z === this.activeLevel ? 'active' : ''}`;
      levelDiv.dataset.level = z;
      levelDiv.style.setProperty('--level-z', z);
      levelDiv.innerHTML = `
        <div class="level-header">${t('level')} ${LEVEL_LABELS[z]}</div>
        <div class="board">
          ${this.generateBoardHTML(z)}
        </div>
      `;
      this.levelsContainer.appendChild(levelDiv);
    }
  }

  generateBoardHTML(z) {
    let html = '';
    for (let y = 4; y >= 0; y--) {
      for (let x = 0; x < 5; x++) {
        const light = (z + x + y) % 2 === 0;
        const piece = this.game.getPiece(z, x, y);
        const symbol = piece ? (PIECES[piece.type][piece.color] || piece.type) : '';
        html += `
          <div class="cell ${light ? 'light' : 'dark'}" data-z="${z}" data-x="${x}" data-y="${y}">
            <span class="piece">${symbol}</span>
          </div>
        `;
      }
    }
    return html;
  }

  bindEvents() {
    this.levelsContainer.addEventListener('click', (e) => {
      const cell = e.target.closest('.cell');
      if (!cell) return;
      const z = +cell.dataset.z, x = +cell.dataset.x, y = +cell.dataset.y;
      this.handleCellClick(z, x, y);
    });

    document.getElementById('newGame').addEventListener('click', () => this.newGame());
    document.getElementById('undoMove').addEventListener('click', () => this.undo());

    document.getElementById('langSelect').addEventListener('change', (e) => {
      const code = e.target.value;
      setLanguage(code);
      document.documentElement.lang = code;
      document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
      this.refreshTranslations();
      this.createBoards();
      this.render();
      this.updateStatus();
    });

    this.levelTabs.addEventListener('click', (e) => {
      const tab = e.target.closest('.level-tab');
      if (!tab) return;
      this.activeLevel = +tab.dataset.level;
      document.querySelectorAll('.level-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      document.querySelectorAll('.level-board').forEach((b, i) => {
        b.classList.toggle('active', i === this.activeLevel);
      });
    });
  }

  handleCellClick(z, x, y) {
    if (this.game.gameOver) return;

    const piece = this.game.getPiece(z, x, y);
    if (this.game.selectedCell) {
      const [sz, sx, sy] = this.game.selectedCell;
      const isMove = this.game.validMoves.some(([mz, mx, my]) => mz === z && mx === x && my === y);
      if (isMove) {
        this.game.move(sz, sx, sy, z, x, y);
        this.render();
        this.updateStatus();
        return;
      }
    }

    if (piece && piece.color === this.game.currentPlayer) {
      this.game.selectedCell = [z, x, y];
      this.game.validMoves = this.game.getValidMoves(z, x, y);
    } else {
      this.game.selectedCell = null;
      this.game.validMoves = [];
    }
    this.render();
  }

  render() {
    document.querySelectorAll('.level-board').forEach((levelDiv, z) => {
      const board = levelDiv.querySelector('.board');
      board.innerHTML = this.generateBoardHTML(z);
      board.querySelectorAll('.cell').forEach(cell => {
        const cz = +cell.dataset.z, cx = +cell.dataset.x, cy = +cell.dataset.y;
        if (this.game.selectedCell && this.game.selectedCell[0] === cz && this.game.selectedCell[1] === cx && this.game.selectedCell[2] === cy) {
          cell.classList.add('selected');
        } else {
          cell.classList.remove('selected');
        }
        const isMove = this.game.validMoves.some(([mz, mx, my]) => mz === cz && mx === cx && my === cy);
        cell.classList.toggle('valid-move', isMove);
      });
    });
  }

  updateStatus() {
    if (this.game.gameOver) {
      const msg = this.game.currentPlayer === 'white' ? t('mateBlack') : t('mateWhite');
      this.gameStatus.textContent = msg;
      return;
    }
    const check = this.game.isInCheck(this.game.currentPlayer);
    const msg = this.game.currentPlayer === 'white'
      ? (check ? t('checkWhite') : t('turnWhite'))
      : (check ? t('checkBlack') : t('turnBlack'));
    this.gameStatus.textContent = msg;
  }

  newGame() {
    this.game = new RaumschachGame();
    this.render();
    this.updateStatus();
  }

  undo() {
    if (this.game.undo()) {
      this.render();
      this.updateStatus();
    }
  }
}

document.addEventListener('DOMContentLoaded', () => new RaumschachUI());
