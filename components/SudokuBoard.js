import React from 'react';
import { View, StyleSheet } from 'react-native';
import SudokuCell from './SudokuCell';

const SudokuBoard = ({
  board,
  notes,
  initialBoard,
  selectedCell,
  onCellPress,
  errors,
}) => {
  const getHighlightedCells = () => {
    if (!selectedCell) return new Set();

    const highlighted = new Set();
    const { row: selRow, col: selCol } = selectedCell;

    // Highlight same row and column
    for (let i = 0; i < 9; i++) {
      highlighted.add(`${selRow}-${i}`);
      highlighted.add(`${i}-${selCol}`);
    }

    // Highlight same 3x3 box
    const boxRow = Math.floor(selRow / 3) * 3;
    const boxCol = Math.floor(selCol / 3) * 3;
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        highlighted.add(`${boxRow + i}-${boxCol + j}`);
      }
    }

    return highlighted;
  };

  const getSameNumberCells = () => {
    if (!selectedCell) return new Set();

    const { row, col } = selectedCell;
    const selectedValue = board[row][col];

    if (selectedValue === 0) return new Set();

    const sameNumbers = new Set();
    for (let i = 0; i < 9; i++) {
      for (let j = 0; j < 9; j++) {
        if (board[i][j] === selectedValue) {
          sameNumbers.add(`${i}-${j}`);
        }
      }
    }
    return sameNumbers;
  };

  const highlightedCells = getHighlightedCells();
  const sameNumberCells = getSameNumberCells();

  return (
    <View style={styles.boardContainer}>
      <View style={styles.board}>
        {board.map((row, rowIndex) => (
          <View key={rowIndex} style={styles.row}>
            {row.map((cell, colIndex) => {
              const cellKey = `${rowIndex}-${colIndex}`;
              return (
                <SudokuCell
                  key={cellKey}
                  value={cell}
                  notes={notes[rowIndex][colIndex]}
                  isInitial={initialBoard[rowIndex][colIndex] !== 0}
                  isSelected={
                    selectedCell &&
                    selectedCell.row === rowIndex &&
                    selectedCell.col === colIndex
                  }
                  isHighlighted={highlightedCells.has(cellKey)}
                  isSameNumber={sameNumberCells.has(cellKey)}
                  isError={errors && errors.has(cellKey)}
                  onPress={() => onCellPress(rowIndex, colIndex)}
                  row={rowIndex}
                  col={colIndex}
                />
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  boardContainer: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
    borderRadius: 12,
    overflow: 'hidden',
  },
  board: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
  },
  row: {
    flexDirection: 'row',
  },
});

export default SudokuBoard;
