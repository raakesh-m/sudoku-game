import React, { useEffect, useRef } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Dimensions,
} from 'react-native';
import * as Haptics from 'expo-haptics';

const { width, height } = Dimensions.get('window');

const ConfettiPiece = ({ delay }) => {
  const translateY = useRef(new Animated.Value(-50)).current;
  const translateX = useRef(
    new Animated.Value((Math.random() - 0.5) * 100)
  ).current;
  const rotate = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: height,
        duration: 3000 + Math.random() * 2000,
        delay,
        useNativeDriver: true,
      }),
      Animated.timing(rotate, {
        toValue: 360 * (Math.random() > 0.5 ? 1 : -1),
        duration: 2000,
        delay,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const colors = ['#3D5A80', '#E9C46A', '#2A9D8F', '#E76F51', '#264653', '#F4A261'];
  const color = colors[Math.floor(Math.random() * colors.length)];

  return (
    <Animated.View
      style={[
        styles.confetti,
        {
          backgroundColor: color,
          left: `${Math.random() * 100}%`,
          transform: [
            { translateY },
            { translateX },
            {
              rotate: rotate.interpolate({
                inputRange: [0, 360],
                outputRange: ['0deg', '360deg'],
              }),
            },
          ],
        },
      ]}
    />
  );
};

const CompletionModal = ({ visible, time, mistakes, onNewGame, onClose }) => {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 50,
          friction: 7,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      scaleAnim.setValue(0);
      fadeAnim.setValue(0);
    }
  }, [visible]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <Modal transparent visible={visible} animationType="none">
      <View style={styles.overlay}>
        {visible &&
          Array.from({ length: 25 }).map((_, i) => (
            <ConfettiPiece key={i} delay={i * 60} />
          ))}

        <Animated.View
          style={[
            styles.card,
            {
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <View style={styles.checkmarkCircle}>
            <Text style={styles.checkmark}>&#10003;</Text>
          </View>

          <Text style={styles.heading}>Puzzle Complete!</Text>
          <Text style={styles.subtext}>Well done!</Text>

          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>TIME</Text>
              <Text style={styles.statNum}>{formatTime(time)}</Text>
            </View>
            {mistakes !== undefined && (
              <View style={styles.statBox}>
                <Text style={styles.statLabel}>MISTAKES</Text>
                <Text style={styles.statNum}>{mistakes}</Text>
              </View>
            )}
          </View>

          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              onNewGame();
            }}
            activeOpacity={0.7}
          >
            <Text style={styles.primaryBtnText}>New Game</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryBtn}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              onClose();
            }}
            activeOpacity={0.7}
          >
            <Text style={styles.secondaryBtnText}>Close</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  confetti: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  card: {
    width: width * 0.85,
    maxWidth: 380,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 32,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 12,
  },
  checkmarkCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#E6F5F3',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  checkmark: {
    fontSize: 44,
    fontWeight: '800',
    color: '#2A9D8F',
  },
  heading: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1C2B3A',
    marginBottom: 4,
  },
  subtext: {
    fontSize: 17,
    color: '#7A8B9A',
    marginBottom: 24,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 28,
  },
  statBox: {
    backgroundColor: '#F5F1EC',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 14,
    alignItems: 'center',
    minWidth: 110,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#A8B5C2',
    letterSpacing: 1.5,
    marginBottom: 4,
  },
  statNum: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1C2B3A',
  },
  primaryBtn: {
    width: '100%',
    backgroundColor: '#2A9D8F',
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    marginBottom: 10,
  },
  primaryBtnText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  secondaryBtn: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#D4DBE3',
  },
  secondaryBtnText: {
    fontSize: 17,
    fontWeight: '600',
    color: '#7A8B9A',
  },
});

export default CompletionModal;
