/**
 * Classroom Checkers Game - Server Side Logic
 */

const BOARD_SIZE = 8;
const BLACK_PIECE = '⚫'; 
const WHITE_PIECE = '⚪';
const BLACK_KING = '🔴';
const WHITE_KING = '🔵';
const EMPTY = '';

function onOpen() {
  SpreadsheetApp.getUi().createMenu('🎮 Checkers')
    .addItem('เปิดหน้าเกม (Web App)', 'showGameUI')
    .addToUi();
}

function showGameUI() {
  const html = HtmlService.createHtmlOutputFromFile('Index')
    .setWidth(1000)
    .setHeight(850);
  SpreadsheetApp.getUi().showModalDialog(html, 'Classroom Checkers');
}

// --- ฟังก์ชันหลักที่ Web App เรียกใช้ ---

function validateAndExecuteMove(board, fromRow, fromCol, toRow, toCol, player) {
  if (isValidMove(board, fromRow, fromCol, toRow, toCol, player)) {
    executeMove(board, fromRow, fromCol, toRow, toCol);
    return {
      success: true,
      board: board,
      gameOver: checkGameOver(board)
    };
  }
  return { success: false, message: "Invalid move!" };
}

function makeAIMove(board, difficultyStr) {
  const diffMap = { 'easy': 1, 'medium': 3, 'hard': 5 };
  const depth = diffMap[difficultyStr] || 3;
  const bestMove = findBestMove(board, 'white', depth);
  
  if (bestMove) {
    executeMove(board, bestMove.fromRow, bestMove.fromCol, bestMove.toRow, bestMove.toCol);
    return {
      success: true,
      board: board,
      gameOver: checkGameOver(board)
    };
  }
  return { success: false };
}

// --- Logic การเดินหมาก ---

function isValidMove(board, fromRow, fromCol, toRow, toCol, player) {
  const piece = board[fromRow][fromCol];
  if (toRow < 0 || toRow >= BOARD_SIZE || toCol < 0 || toCol >= BOARD_SIZE) return false;
  if (board[toRow][toCol] !== EMPTY) return false;

  const rowDiff = toRow - fromRow;
  const colDiff = Math.abs(toCol - fromCol);
  const isKingPiece = (piece === BLACK_KING || piece === WHITE_KING);

  // เดินธรรมดา (1 ช่อง)
  if (Math.abs(rowDiff) === 1 && colDiff === 1) {
    if (isKingPiece) return true;
    return (player === 'black') ? rowDiff === 1 : rowDiff === -1;
  }

  // กระโดดกิน (2 ช่อง)
  if (Math.abs(rowDiff) === 2 && colDiff === 2) {
    const midRow = (fromRow + toRow) / 2;
    const midCol = (fromCol + toCol) / 2;
    const midPiece = board[midRow][midCol];
    if (midPiece === EMPTY) return false;
    
    const isOpponent = (player === 'black') ? 
      (midPiece === WHITE_PIECE || midPiece === WHITE_KING) : 
      (midPiece === BLACK_PIECE || midPiece === BLACK_KING);
    
    if (isOpponent) {
      if (isKingPiece) return true;
      return (player === 'black') ? rowDiff === 2 : rowDiff === -2;
    }
  }
  return false;
}

function executeMove(board, fromRow, fromCol, toRow, toCol) {
  const piece = board[fromRow][fromCol];
  board[toRow][toCol] = piece;
  board[fromRow][fromCol] = EMPTY;

  // ลบหมากที่โดนกิน
  if (Math.abs(toRow - fromRow) === 2) {
    board[(fromRow + toRow) / 2][(fromCol + toCol) / 2] = EMPTY;
  }

  // เปลี่ยนเป็น King
  if (piece === BLACK_PIECE && toRow === BOARD_SIZE - 1) board[toRow][toCol] = BLACK_KING;
  if (piece === WHITE_PIECE && toRow === 0) board[toRow][toCol] = WHITE_KING;
}

function findBestMove(board, player, depth) {
  const moves = getAllPossibleMoves(board, player);
  if (moves.length === 0) return null;
  
  let bestScore = -Infinity;
  let bestMove = moves[0];

  for (const move of moves) {
    const tempBoard = board.map(r => [...r]);
    executeMove(tempBoard, move.fromRow, move.fromCol, move.toRow, move.toCol);
    let score = minimax(tempBoard, depth - 1, false);
    if (score > bestScore) {
      bestScore = score;
      bestMove = move;
    }
  }
  return bestMove;
}

function minimax(board, depth, isMaximizing) {
  if (depth === 0) return evaluateBoard(board);
  const moves = getAllPossibleMoves(board, isMaximizing ? 'white' : 'black');
  if (moves.length === 0) return isMaximizing ? -1000 : 1000;

  let res = isMaximizing ? -Infinity : Infinity;
  for (const move of moves) {
    const tempBoard = board.map(r => [...r]);
    executeMove(tempBoard, move.fromRow, move.fromCol, move.toRow, move.toCol);
    const score = minimax(tempBoard, depth - 1, !isMaximizing);
    res = isMaximizing ? Math.max(res, score) : Math.min(res, score);
  }
  return res;
}

function evaluateBoard(board) {
  let score = 0;
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (board[r][c] === WHITE_PIECE) score += 10;
      else if (board[r][c] === WHITE_KING) score += 30;
      else if (board[r][c] === BLACK_PIECE) score -= 10;
      else if (board[r][c] === BLACK_KING) score -= 30;
    }
  }
  return score;
}

function getAllPossibleMoves(board, player) {
  const moves = [];
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      const p = board[r][c];
      const isPlayer = (player === 'black') ? (p === BLACK_PIECE || p === BLACK_KING) : (p === WHITE_PIECE || p === WHITE_KING);
      if (isPlayer) {
        const targets = [[1,1], [1,-1], [-1,1], [-1,-1], [2,2], [2,-2], [-2,2], [-2,-2]];
        targets.forEach(t => {
          if (isValidMove(board, r, c, r + t[0], c + t[1], player)) {
            moves.push({ fromRow: r, fromCol: c, toRow: r + t[0], toCol: c + t[1] });
          }
        });
      }
    }
  }
  return moves;
}

function checkGameOver(board) {
  let b = 0, w = 0;
  board.forEach(row => row.forEach(cell => {
    if (cell === BLACK_PIECE || cell === BLACK_KING) b++;
    if (cell === WHITE_PIECE || cell === WHITE_KING) w++;
  }));
  return b === 0 || w === 0;
}