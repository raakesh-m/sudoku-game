import React, { useEffect, useRef } from 'react';
import { TouchableOpacity, Text, View, StyleSheet, Animated } from 'react-native';
import * as Haptics from 'expo-haptics';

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
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  // Animation when cell is selected
  useEffect(() => {
    if (isSelected) {
      Animated.spring(scaleAnim, {
        toValue: 0.95,
        useNativeDriver: true,
        tension: 100,
        friction: 5,
      }).start();
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
        tension: 100,
        friction: 5,
      }).start();
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }).start();
    }
  }, [isSelected]);

  // Determine border style based on position in 3x3 boxes
  const borderStyle = {
    borderRightWidth: col % 3 === 2 ? 3 : 0.5,
    borderBottomWidth: row % 3 === 2 ? 3 : 0.5,
    borderLeftWidth: col === 0 ? 3 : 0,
    borderTopWidth: row === 0 ? 3 : 0,
  };

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  const getCellBackgroundColor = () => {
    if (isError) return '#ffebee';
    if (isSelected) return '#667eea';
    if (isSameNumber && value !== 0) return '#e8eaf6';
    if (isHighlighted) return '#f5f7fa';
    if (isInitial) return '#fafbfc';
    return '#ffffff';
  };

  const getTextColor = () => {
    if (isError) return '#d32f2f';
    if (isSelected) return '#ffffff';
    if (isInitial) return '#1a1a2e';
    return '#667eea';
  };

  return (
    <Animated.View
      style={[
        {
          transform: [{ scale: scaleAnim }],
        },
      ]}
    >
      <TouchableOpacity
        style={[
          styles.cell,
          borderStyle,
          { backgroundColor: getCellBackgroundColor() },
        ]}
        onPress={handlePress}
        activeOpacity={0.9}
      >
        {isSelected && (
          <Animated.View
            style={[
              styles.selectedRing,
              {
                opacity: fadeAnim,
              },
            ]}
          />
        )}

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
        ) : notes.length > 0 ? (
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
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  cell: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderColor: '#cbd5e0',
    position: 'relative',
  },
  selectedRing: {
    position: 'absolute',
    top: -2,
    left: -2,
    right: -2,
    bottom: -2,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#764ba2',
  },
  cellText: {
    fontSize: 22,
    fontWeight: '600',
  },
  notesContainer: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 2,
  },
  noteText: {
    fontSize: 9,
    color: '#718096',
    width: '33%',
    textAlign: 'center',
    fontWeight: '500',
  },
  selectedNoteText: {
    color: '#ffffff',
  },
  hiddenNote: {
    opacity: 0,
  },
});

export default SudokuCell;
