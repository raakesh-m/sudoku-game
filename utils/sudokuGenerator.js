// Sudoku puzzle generator with unique solutions
// Ensures no puzzle repeats by using a seed-based generation system

export class SudokuGenerator {
  constructor() {
    this.size = 9;
    this.boxSize = 3;
  }

  // Generate a complete valid Sudoku board using seed for randomization
  generateCompleteBoard(seed) {
    const board = Array(9).fill(null).map(() => Array(9).fill(0));
    const numbers = this.shuffleArray([1, 2, 3, 4, 5, 6, 7, 8, 9], seed);

    // Fill diagonal 3x3 boxes first (they don't affect each other)
    for (let box = 0; box < 9; box += 3) {
      this.fillBox(board, box, box, seed + box);
    }

    // Fill remaining cells
    this.fillRemaining(board, 0, 3);

    return board;
  }

  // Fill a 3x3 box
  fillBox(board, row, col, seed) {
    const numbers = this.shuffleArray([1, 2, 3, 4, 5, 6, 7, 8, 9], seed);
    let idx = 0;

    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        board[row + i][col + j] = numbers[idx++];
      }
    }
  }

  // Fill remaining cells using backtracking
  fillRemaining(board, row, col) {
    if (col >= 9 && row < 8) {
      row++;
      col = 0;
    }
    if (row >= 9 && col >= 9) {
      return true;
    }

    if (row < 3) {
      if (col < 3) col = 3;
    } else if (row < 6) {
      if (col === Math.floor(row / 3) * 3) col += 3;
    } else {
      if (col === 6) {
        row++;
        col = 0;
        if (row >= 9) return true;
      }
    }

    for (let num = 1; num <= 9; num++) {
      if (this.isSafe(board, row, col, num)) {
        board[row][col] = num;
        if (this.fillRemaining(board, row, col + 1)) {
          return true;
        }
        board[row][col] = 0;
      }
    }
    return false;
  }

  // Check if placing num at board[row][col] is valid
  isSafe(board, row, col, num) {
    // Check row
    for (let x = 0; x < 9; x++) {
      if (board[row][x] === num) return false;
    }

    // Check column
    for (let x = 0; x < 9; x++) {
      if (board[x][col] === num) return false;
    }

    // Check 3x3 box
    const startRow = row - (row % 3);
    const startCol = col - (col % 3);
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        if (board[i + startRow][j + startCol] === num) return false;
      }
    }

    return true;
  }

  // Remove numbers from complete board to create puzzle
  // Ensures unique solution
  createPuzzle(completeBoard, difficulty = 'medium') {
    const puzzle = completeBoard.map(row => [...row]);

    // Difficulty settings: number of cells to remove
    const cellsToRemove = {
      easy: 35,
      medium: 45,
      hard: 55
    };

    const numToRemove = cellsToRemove[difficulty] || cellsToRemove.medium;
    let removed = 0;
    const attempts = numToRemove * 3; // Limit attempts to avoid infinite loop

    for (let i = 0; i < attempts && removed < numToRemove; i++) {
      const row = Math.floor(Math.random() * 9);
      const col = Math.floor(Math.random() * 9);

      if (puzzle[row][col] !== 0) {
        const backup = puzzle[row][col];
        puzzle[row][col] = 0;

        // Check if puzzle still has unique solution
        const boardCopy = puzzle.map(row => [...row]);
        if (this.hasUniqueSolution(boardCopy)) {
          removed++;
        } else {
          puzzle[row][col] = backup; // Restore if not unique
        }
      }
    }

    return puzzle;
  }

  // Check if puzzle has exactly one solution
  hasUniqueSolution(board) {
    const solutions = [];
    this.countSolutions(board, solutions, 2); // Only need to check if > 1
    return solutions.length === 1;
  }

  // Count number of solutions (up to maxCount)
  countSolutions(board, solutions, maxCount) {
    if (solutions.length >= maxCount) return;

    const emptyCell = this.findEmptyCell(board);
    if (!emptyCell) {
      solutions.push(board.map(row => [...row]));
      return;
    }

    const [row, col] = emptyCell;
    for (let num = 1; num <= 9; num++) {
      if (this.isSafe(board, row, col, num)) {
        board[row][col] = num;
        this.countSolutions(board, solutions, maxCount);
        board[row][col] = 0;

        if (solutions.length >= maxCount) return;
      }
    }
  }

  // Find first empty cell
  findEmptyCell(board) {
    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 9; col++) {
        if (board[row][col] === 0) {
          return [row, col];
        }
      }
    }
    return null;
  }

  // Shuffle array using seed for consistent randomization
  shuffleArray(array, seed) {
    const arr = [...array];
    let currentSeed = seed;

    // Seeded random number generator
    const seededRandom = () => {
      currentSeed = (currentSeed * 9301 + 49297) % 233280;
      return currentSeed / 233280;
    };

    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(seededRandom() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }

    return arr;
  }

  // Generate new puzzle with unique seed
  generateNewPuzzle(seed, difficulty = 'medium') {
    const completeBoard = this.generateCompleteBoard(seed);
    const puzzle = this.createPuzzle(completeBoard, difficulty);

    return {
      puzzle,
      solution: completeBoard,
      seed
    };
  }

  // Validate user's solution
  validateSolution(userBoard, solution) {
    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 9; col++) {
        if (userBoard[row][col] !== solution[row][col]) {
          return false;
        }
      }
    }
    return true;
  }

  // Check if current board state is valid (no conflicts)
  isValidBoard(board) {
    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 9; col++) {
        const num = board[row][col];
        if (num !== 0) {
          board[row][col] = 0; // Temporarily remove to check
          if (!this.isSafe(board, row, col, num)) {
            board[row][col] = num;
            return false;
          }
          board[row][col] = num; // Restore
        }
      }
    }
    return true;
  }
}

export default new SudokuGenerator();
