import React from 'react';
import { TouchableOpacity, Text, View, StyleSheet, Dimensions } from 'react-native';

const SCREEN_WIDTH = Dimensions.get('window').width;
const BOARD_PADDING = 16;
const BOARD_BORDER = 2;
const CELL_SIZE = Math.floor((SCREEN_WIDTH - BOARD_PADDING * 2 - BOARD_BORDER * 2) / 9);

const SudokuCell = ({
  value,
  notes,
  isInitial,
  isSelected,
  onPress,
  row,
  col,
  isHighlighted,
  isError,
  isSameNumber,
}) => {
  const borderStyle = {
    borderRightWidth: col === 8 ? 0 : col % 3 === 2 ? 2 : StyleSheet.hairlineWidth,
    borderBottomWidth: row === 8 ? 0 : row % 3 === 2 ? 2 : StyleSheet.hairlineWidth,
    borderRightColor: col % 3 === 2 ? '#3D5A80' : '#D4DBE3',
    borderBottomColor: row % 3 === 2 ? '#3D5A80' : '#D4DBE3',
  };

  const getCellBackgroundColor = () => {
    if (isError) return '#FDECEB';
    if (isSelected) return '#3D5A80';
    if (isSameNumber && value !== 0) return '#D6E4F0';
    if (isHighlighted) return '#EDF2F7';
    return '#FFFFFF';
  };

  const getTextColor = () => {
    if (isError && !isSelected) return '#C44536';
    if (isSelected) return '#FFFFFF';
    if (isInitial) return '#1C2B3A';
    return '#3D5A80';
  };

  return (
    <TouchableOpacity
      style={[
        styles.cell,
        borderStyle,
        { backgroundColor: getCellBackgroundColor() },
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      {value !== 0 ? (
        <Text
          style={[
            styles.cellText,
            {
              color: getTextColor(),
              fontWeight: isInitial ? '700' : '600',
            },
          ]}
        >
          {value}
        </Text>
      ) : notes && notes.length > 0 ? (
        <View style={styles.notesContainer}>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => {
            const hasNote = notes.includes(num);
            return (
              <Text
                key={num}
                style={[
                  styles.noteText,
                  !hasNote && styles.hiddenNote,
                  isSelected && hasNote && styles.selectedNoteText,
                ]}
              >
                {num}
              </Text>
            );
          })}
        </View>
      ) : null}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  cell: {
    width: CELL_SIZE,
    height: CELL_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellText: {
    fontSize: Math.max(Math.floor(CELL_SIZE * 0.55), 18),
  },
  notesContainer: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 1,
  },
  noteText: {
    fontSize: Math.max(Math.floor(CELL_SIZE * 0.24), 8),
    color: '#7A8B9A',
    width: '33%',
    textAlign: 'center',
    fontWeight: '500',
  },
  selectedNoteText: {
    color: '#FFFFFF',
  },
  hiddenNote: {
    opacity: 0,
  },
});

export default SudokuCell;
