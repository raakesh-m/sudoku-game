import { StatusBar } from 'expo-status-bar';
import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  Alert,
  SafeAreaView,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import SudokuBoard from './components/SudokuBoard';
import NumberPad from './components/NumberPad';
import CompletionModal from './components/CompletionModal';
import sudokuGenerator from './utils/sudokuGenerator';
import puzzleTracker from './utils/puzzleTracker';

export default function App() {
  const [board, setBoard] = useState([]);
  const [initialBoard, setInitialBoard] = useState([]);
  const [solution, setSolution] = useState([]);
  const [notes, setNotes] = useState([]);
  const [selectedCell, setSelectedCell] = useState(null);
  const [noteMode, setNoteMode] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [history, setHistory] = useState([]);
  const [errors, setErrors] = useState(new Set());
  const [timer, setTimer] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [showCompletion, setShowCompletion] = useState(false);
  const [mistakes, setMistakes] = useState(0);

  const timerRef = useRef(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  // Initialize empty notes grid
  const createEmptyNotes = () => {
    return Array(9)
      .fill(null)
      .map(() =>
        Array(9)
          .fill(null)
          .map(() => [])
      );
  };

  // Timer logic
  useEffect(() => {
    if (!isLoading && !isPaused && !showCompletion) {
      timerRef.current = setInterval(() => {
        setTimer((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isLoading, isPaused, showCompletion]);

  // Fade in animation
  useEffect(() => {
    if (!isLoading) {
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }).start();
    }
  }, [isLoading]);

  // Generate a new puzzle
  const generateNewPuzzle = async () => {
    setIsLoading(true);
    setShowCompletion(false);
    try {
      const seed = await puzzleTracker.generateUniqueSeed();
      const { puzzle, solution: puzzleSolution } =
        sudokuGenerator.generateNewPuzzle(seed, 'medium');

      setBoard(puzzle.map((row) => [...row]));
      setInitialBoard(puzzle.map((row) => [...row]));
      setSolution(puzzleSolution);
      setNotes(createEmptyNotes());
      setSelectedCell(null);
      setNoteMode(false);
      setHistory([]);
      setErrors(new Set());
      setTimer(0);
      setMistakes(0);
    } catch (error) {
      console.error('Error generating puzzle:', error);
      Alert.alert('Error', 'Failed to generate puzzle');
    } finally {
      setIsLoading(false);
    }
  };

  // Initialize first puzzle
  useEffect(() => {
    generateNewPuzzle();
  }, []);

  // Save state to history for undo
  const saveToHistory = (currentBoard, currentNotes) => {
    setHistory((prev) => [
      ...prev.slice(-19), // Keep last 20 states
      {
        board: currentBoard.map((row) => [...row]),
        notes: currentNotes.map((row) => row.map((cell) => [...cell])),
      },
    ]);
  };

  // Handle cell press
  const handleCellPress = (row, col) => {
    if (initialBoard[row][col] === 0) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setSelectedCell({ row, col });
    }
  };

  // Check for errors
  const checkForErrors = (currentBoard) => {
    const errorCells = new Set();

    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 9; col++) {
        const num = currentBoard[row][col];
        if (num !== 0 && num !== solution[row][col]) {
          errorCells.add(`${row}-${col}`);
        }
      }
    }

    setErrors(errorCells);
    return errorCells.size;
  };

  // Handle number press
  const handleNumberPress = (num) => {
    if (!selectedCell) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      return;
    }

    const { row, col } = selectedCell;

    if (initialBoard[row][col] !== 0) {
      return;
    }

    if (noteMode) {
      // Toggle note
      const newNotes = notes.map((r) => r.map((c) => [...c]));
      const cellNotes = newNotes[row][col];
      const noteIndex = cellNotes.indexOf(num);

      if (noteIndex > -1) {
        cellNotes.splice(noteIndex, 1);
      } else {
        cellNotes.push(num);
        cellNotes.sort();
      }

      saveToHistory(board, newNotes);
      setNotes(newNotes);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } else {
      // Place number
      const newBoard = board.map((r) => [...r]);
      newBoard[row][col] = num;

      // Clear notes for this cell
      const newNotes = notes.map((r) => r.map((c) => [...c]));
      newNotes[row][col] = [];

      saveToHistory(board, notes);
      setBoard(newBoard);
      setNotes(newNotes);

      // Check if move is correct
      if (num !== solution[row][col]) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        setMistakes((prev) => prev + 1);
      } else {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }

      // Check errors and completion
      checkForErrors(newBoard);
      checkCompletion(newBoard);
    }
  };

  // Handle erase
  const handleErase = () => {
    if (!selectedCell) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      return;
    }

    const { row, col } = selectedCell;

    if (initialBoard[row][col] !== 0) {
      return;
    }

    const newBoard = board.map((r) => [...r]);
    newBoard[row][col] = 0;

    const newNotes = notes.map((r) => r.map((c) => [...c]));
    newNotes[row][col] = [];

    saveToHistory(board, notes);
    setBoard(newBoard);
    setNotes(newNotes);
    checkForErrors(newBoard);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  // Handle undo
  const handleUndo = () => {
    if (history.length === 0) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      return;
    }

    const previousState = history[history.length - 1];
    setBoard(previousState.board);
    setNotes(previousState.notes);
    setHistory((prev) => prev.slice(0, -1));
    checkForErrors(previousState.board);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  // Check if puzzle is completed
  const checkCompletion = (currentBoard) => {
    const isFilled = currentBoard.every((row) => row.every((cell) => cell !== 0));

    if (isFilled) {
      const isCorrect = sudokuGenerator.validateSolution(currentBoard, solution);
      if (isCorrect) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setShowCompletion(true);
      }
    }
  };

  // Calculate remaining numbers
  const getRemainingNumbers = () => {
    const remaining = {};
    for (let i = 1; i <= 9; i++) {
      remaining[i] = 9;
    }

    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 9; col++) {
        const num = board[row][col];
        if (num !== 0) {
          remaining[num]--;
        }
      }
    }

    return remaining;
  };

  // Format timer
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Toggle note mode
  const toggleNoteMode = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setNoteMode(!noteMode);
  };

  if (isLoading) {
    return (
      <LinearGradient colors={['#667eea', '#764ba2']} style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Generating puzzle...</Text>
      </LinearGradient>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient colors={['#667eea', '#764ba2']} style={styles.gradient}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
            {/* Header */}
            <View style={styles.header}>
              <Text style={styles.title}>Sudoku</Text>
              <Text style={styles.subtitle}>Challenge your mind</Text>
            </View>

            {/* Stats */}
            <View style={styles.statsContainer}>
              <View style={styles.statBox}>
                <Text style={styles.statLabel}>Time</Text>
                <Text style={styles.statValue}>{formatTime(timer)}</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statLabel}>Mistakes</Text>
                <Text style={styles.statValue}>{mistakes}</Text>
              </View>
            </View>

            {/* Board */}
            <View style={styles.boardContainer}>
              <SudokuBoard
                board={board}
                notes={notes}
                initialBoard={initialBoard}
                selectedCell={selectedCell}
                onCellPress={handleCellPress}
                errors={errors}
              />
            </View>

            {/* Mode Toggle */}
            <View style={styles.modeContainer}>
              <TouchableOpacity
                style={[styles.modeButton, !noteMode && styles.modeButtonActive]}
                onPress={toggleNoteMode}
                activeOpacity={0.8}
              >
                <Text
                  style={[styles.modeButtonText, !noteMode && styles.modeButtonTextActive]}
                >
                  ✏️ Number
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modeButton, noteMode && styles.modeButtonActive]}
                onPress={toggleNoteMode}
                activeOpacity={0.8}
              >
                <Text
                  style={[styles.modeButtonText, noteMode && styles.modeButtonTextActive]}
                >
                  📝 Notes
                </Text>
              </TouchableOpacity>
            </View>

            {/* Number Pad */}
            <NumberPad
              onNumberPress={handleNumberPress}
              onErase={handleErase}
              onUndo={handleUndo}
              canUndo={history.length > 0}
              remainingNumbers={getRemainingNumbers()}
            />

            {/* Controls */}
            <View style={styles.controlsContainer}>
              <TouchableOpacity
                style={styles.controlButton}
                onPress={generateNewPuzzle}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={['#48bb78', '#38a169']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.controlButtonGradient}
                >
                  <Text style={styles.controlButtonText}>🎮 New Game</Text>
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.controlButton}
                onPress={() => {
                  Alert.alert('Reset Puzzle', 'Start over with this puzzle?', [
                    { text: 'Cancel', style: 'cancel' },
                    {
                      text: 'Reset',
                      onPress: () => {
                        setBoard(initialBoard.map((row) => [...row]));
                        setNotes(createEmptyNotes());
                        setSelectedCell(null);
                        setNoteMode(false);
                        setHistory([]);
                        setErrors(new Set());
                        setTimer(0);
                        setMistakes(0);
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                      },
                    },
                  ]);
                }}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={['#ed8936', '#dd6b20']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.controlButtonGradient}
                >
                  <Text style={styles.controlButtonText}>🔄 Reset</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </ScrollView>
      </LinearGradient>

      <CompletionModal
        visible={showCompletion}
        time={timer}
        onNewGame={() => {
          setShowCompletion(false);
          generateNewPuzzle();
        }}
        onClose={() => setShowCompletion(false)}
      />

      <StatusBar style="light" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 20,
    color: '#ffffff',
    fontWeight: '600',
  },
  scrollContent: {
    paddingVertical: 20,
    paddingHorizontal: 16,
  },
  content: {
    alignItems: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 42,
    fontWeight: '900',
    color: '#ffffff',
    letterSpacing: 1,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#f7fafc',
    marginTop: 4,
    fontWeight: '500',
  },
  statsContainer: {
    flexDirection: 'row',
    marginBottom: 20,
    gap: 12,
  },
  statBox: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 16,
    alignItems: 'center',
    minWidth: 100,
  },
  statLabel: {
    fontSize: 12,
    color: '#f7fafc',
    fontWeight: '600',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '800',
    color: '#ffffff',
  },
  boardContainer: {
    marginBottom: 24,
  },
  modeContainer: {
    flexDirection: 'row',
    marginBottom: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 16,
    padding: 4,
  },
  modeButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    marginHorizontal: 4,
  },
  modeButtonActive: {
    backgroundColor: '#ffffff',
  },
  modeButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#ffffff',
  },
  modeButtonTextActive: {
    color: '#667eea',
  },
  controlsContainer: {
    flexDirection: 'row',
    marginTop: 20,
    gap: 12,
    paddingHorizontal: 4,
  },
  controlButton: {
    flex: 1,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  controlButtonGradient: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  controlButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#ffffff',
  },
});
