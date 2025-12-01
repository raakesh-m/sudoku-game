import React, { useRef } from 'react';
import { View, TouchableOpacity, Text, StyleSheet, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';

const NumberButton = ({ num, onPress, disabled }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Animated.spring(scaleAnim, {
      toValue: 0.92,
      useNativeDriver: true,
      tension: 200,
      friction: 3,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      tension: 200,
      friction: 3,
    }).start();
  };

  return (
    <Animated.View
      style={[
        styles.numberButtonContainer,
        {
          transform: [{ scale: scaleAnim }],
        },
      ]}
    >
      <TouchableOpacity
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={onPress}
        activeOpacity={0.9}
        disabled={disabled}
      >
        <LinearGradient
          colors={disabled ? ['#e2e8f0', '#cbd5e0'] : ['#667eea', '#764ba2']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.numberButton}
        >
          <Text style={[styles.numberText, disabled && styles.disabledText]}>
            {num}
          </Text>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
};

const ActionButton = ({ label, onPress, colors, icon }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Animated.spring(scaleAnim, {
      toValue: 0.95,
      useNativeDriver: true,
      tension: 200,
      friction: 3,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      tension: 200,
      friction: 3,
    }).start();
  };

  return (
    <Animated.View
      style={[
        styles.actionButtonContainer,
        {
          transform: [{ scale: scaleAnim }],
        },
      ]}
    >
      <TouchableOpacity
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={onPress}
        activeOpacity={0.9}
      >
        <LinearGradient
          colors={colors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.actionButton}
        >
          {icon && <Text style={styles.actionIcon}>{icon}</Text>}
          <Text style={styles.actionText}>{label}</Text>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
};

const NumberPad = ({ onNumberPress, onErase, onUndo, canUndo, remainingNumbers }) => {
  return (
    <View style={styles.container}>
      <View style={styles.numberGrid}>
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
          <NumberButton
            key={num}
            num={num}
            onPress={() => onNumberPress(num)}
            disabled={remainingNumbers && remainingNumbers[num] === 0}
          />
        ))}
      </View>

      <View style={styles.actionsRow}>
        <ActionButton
          label="Undo"
          onPress={onUndo}
          colors={canUndo ? ['#48bb78', '#38a169'] : ['#e2e8f0', '#cbd5e0']}
          icon="↶"
        />
        <ActionButton
          label="Erase"
          onPress={onErase}
          colors={['#f56565', '#e53e3e']}
          icon="✕"
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginTop: 24,
    paddingHorizontal: 20,
  },
  numberGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    width: '100%',
    maxWidth: 320,
    justifyContent: 'center',
    marginBottom: 16,
  },
  numberButtonContainer: {
    margin: 4,
  },
  numberButton: {
    width: 62,
    height: 54,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#667eea',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  numberText: {
    fontSize: 26,
    fontWeight: '700',
    color: '#ffffff',
  },
  disabledText: {
    color: '#a0aec0',
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    width: '100%',
    maxWidth: 320,
  },
  actionButtonContainer: {
    margin: 4,
    flex: 1,
  },
  actionButton: {
    height: 54,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  actionIcon: {
    fontSize: 20,
    fontWeight: '700',
    color: '#ffffff',
    marginRight: 6,
  },
  actionText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#ffffff',
  },
});

export default NumberPad;
