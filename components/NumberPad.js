import React, { useRef } from 'react';
import { View, TouchableOpacity, Text, StyleSheet, Animated, Dimensions } from 'react-native';
import * as Haptics from 'expo-haptics';

const SCREEN_WIDTH = Dimensions.get('window').width;
const BOARD_PADDING = 16;
const BOARD_BORDER = 2;
const CELL_SIZE = Math.floor((SCREEN_WIDTH - BOARD_PADDING * 2 - BOARD_BORDER * 2) / 9);
const PAD_WIDTH = CELL_SIZE * 9 + BOARD_BORDER * 2;

const BTN_GAP = 8;
const NUM_BTN_WIDTH = Math.floor((PAD_WIDTH - BTN_GAP * 2) / 3);
const NUM_BTN_HEIGHT = 54;
const ACTION_BTN_HEIGHT = 48;

const NumberButton = ({ num, onPress, disabled, remaining }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    if (!disabled) {
      Animated.spring(scaleAnim, {
        toValue: 0.95,
        useNativeDriver: true,
        tension: 300,
        friction: 10,
      }).start();
    }
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      tension: 300,
      friction: 10,
    }).start();
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={() => {
          if (!disabled) {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            onPress();
          }
        }}
        activeOpacity={0.7}
        disabled={disabled}
        style={[styles.numBtn, disabled && styles.numBtnDisabled]}
      >
        <Text style={[styles.numText, disabled && styles.numTextDisabled]}>{num}</Text>
        {remaining !== undefined && remaining > 0 && (
          <Text style={[styles.remainText, disabled && styles.numTextDisabled]}>
            {remaining}
          </Text>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
};

const NumberPad = ({
  onNumberPress,
  onErase,
  onUndo,
  canUndo,
  remainingNumbers,
  noteMode,
  onToggleNoteMode,
}) => {
  return (
    <View style={styles.container}>
      {/* Number Grid */}
      <View style={styles.numGrid}>
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
          <NumberButton
            key={num}
            num={num}
            onPress={() => onNumberPress(num)}
            disabled={remainingNumbers && remainingNumbers[num] === 0}
            remaining={remainingNumbers ? remainingNumbers[num] : undefined}
          />
        ))}
      </View>

      {/* Action Row */}
      <View style={styles.actionRow}>
        <TouchableOpacity
          style={[styles.actionBtn, !canUndo && styles.actionBtnDisabled]}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            onUndo();
          }}
          activeOpacity={0.7}
          disabled={!canUndo}
        >
          <Text style={[styles.actionLabel, !canUndo && styles.actionLabelDisabled]}>
            Undo
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            onErase();
          }}
          activeOpacity={0.7}
        >
          <Text style={[styles.actionLabel, styles.eraseLabel]}>Erase</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionBtn, noteMode && styles.noteBtnActive]}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            onToggleNoteMode();
          }}
          activeOpacity={0.7}
        >
          <Text style={[styles.actionLabel, noteMode && styles.noteLabelActive]}>
            {noteMode ? 'Notes ON' : 'Notes'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    width: PAD_WIDTH,
    alignSelf: 'center',
  },
  numGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 4,
  },
  numBtn: {
    width: NUM_BTN_WIDTH,
    height: NUM_BTN_HEIGHT,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: BTN_GAP,
    borderWidth: 1.5,
    borderColor: '#D4DBE3',
    flexDirection: 'row',
    gap: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 1,
  },
  numBtnDisabled: {
    backgroundColor: '#F5F5F5',
    borderColor: '#ECECEC',
    shadowOpacity: 0,
    elevation: 0,
  },
  numText: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1C2B3A',
  },
  numTextDisabled: {
    color: '#C8D1DA',
  },
  remainText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#A8B5C2',
  },
  actionRow: {
    flexDirection: 'row',
    width: '100%',
    gap: BTN_GAP,
  },
  actionBtn: {
    flex: 1,
    height: ACTION_BTN_HEIGHT,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#D4DBE3',
  },
  actionBtnDisabled: {
    backgroundColor: '#FAFAFA',
    borderColor: '#ECECEC',
  },
  actionLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1C2B3A',
  },
  eraseLabel: {
    color: '#C44536',
  },
  actionLabelDisabled: {
    color: '#C8D1DA',
  },
  noteBtnActive: {
    backgroundColor: '#FDF6E3',
    borderColor: '#E9C46A',
  },
  noteLabelActive: {
    color: '#B8860B',
  },
});

export default NumberPad;
