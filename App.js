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
  ActivityIndicator,
} from 'react-native';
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

  const createEmptyNotes = () => {
    return Array(9)
      .fill(null)
      .map(() =>
        Array(9)
          .fill(null)
          .map(() => [])
      );
  };

  useEffect(() => {
    if (!isLoading && !isPaused && !showCompletion) {
      timerRef.current = setInterval(() => {
        setTimer((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isLoading, isPaused, showCompletion]);

  useEffect(() => {
    if (!isLoading) {
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }).start();
    }
  }, [isLoading]);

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

  useEffect(() => {
    generateNewPuzzle();
  }, []);

  const saveToHistory = (currentBoard, currentNotes) => {
    setHistory((prev) => [
      ...prev.slice(-19),
      {
        board: currentBoard.map((row) => [...row]),
        notes: currentNotes.map((row) => row.map((cell) => [...cell])),
      },
    ]);
  };

  const handleCellPress = (row, col) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedCell({ row, col });
  };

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
      const newBoard = board.map((r) => [...r]);
      newBoard[row][col] = num;

      const newNotes = notes.map((r) => r.map((c) => [...c]));
      newNotes[row][col] = [];

      saveToHistory(board, notes);
      setBoard(newBoard);
      setNotes(newNotes);

      if (num !== solution[row][col]) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        setMistakes((prev) => prev + 1);
      } else {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }

      checkForErrors(newBoard);
      checkCompletion(newBoard);
    }
  };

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

  const checkCompletion = (currentBoard) => {
    const isFilled = currentBoard.every((row) =>
      row.every((cell) => cell !== 0)
    );

    if (isFilled) {
      const isCorrect = sudokuGenerator.validateSolution(
        currentBoard,
        solution
      );
      if (isCorrect) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setShowCompletion(true);
      }
    }
  };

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

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const toggleNoteMode = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setNoteMode(!noteMode);
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3D5A80" />
        <Text style={styles.loadingText}>Setting up your puzzle...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
          {/* Header */}
          <Text style={styles.title}>Sudoku</Text>

          {/* Stats */}
          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Text style={styles.statLabel}>TIME</Text>
              <Text style={styles.statValue}>{formatTime(timer)}</Text>
            </View>
            <View style={styles.statDot} />
            <View style={styles.stat}>
              <Text style={styles.statLabel}>MISTAKES</Text>
              <Text
                style={[
                  styles.statValue,
                  mistakes > 0 && styles.statValueError,
                ]}
              >
                {mistakes}
              </Text>
            </View>
          </View>

          {/* Board */}
          <SudokuBoard
            board={board}
            notes={notes}
            initialBoard={initialBoard}
            selectedCell={selectedCell}
            onCellPress={handleCellPress}
            errors={errors}
          />

          {/* Number Pad */}
          <NumberPad
            onNumberPress={handleNumberPress}
            onErase={handleErase}
            onUndo={handleUndo}
            canUndo={history.length > 0}
            remainingNumbers={getRemainingNumbers()}
            noteMode={noteMode}
            onToggleNoteMode={toggleNoteMode}
          />

          {/* Controls */}
          <View style={styles.controls}>
            <TouchableOpacity
              style={styles.newGameBtn}
              onPress={generateNewPuzzle}
              activeOpacity={0.7}
            >
              <Text style={styles.newGameText}>New Game</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.resetBtn}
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
              activeOpacity={0.7}
            >
              <Text style={styles.resetText}>Reset</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </ScrollView>

      <CompletionModal
        visible={showCompletion}
        time={timer}
        mistakes={mistakes}
        onNewGame={() => {
          setShowCompletion(false);
          generateNewPuzzle();
        }}
        onClose={() => setShowCompletion(false)}
      />

      <StatusBar style="dark" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F1EC',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F1EC',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 17,
    color: '#7A8B9A',
    fontWeight: '500',
  },
  scrollContent: {
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  content: {
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#1C2B3A',
    letterSpacing: 1,
    marginBottom: 8,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 20,
  },
  stat: {
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#A8B5C2',
    letterSpacing: 1.5,
    marginBottom: 2,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1C2B3A',
    fontVariant: ['tabular-nums'],
  },
  statValueError: {
    color: '#C44536',
  },
  statDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#D4DBE3',
  },
  controls: {
    flexDirection: 'row',
    marginTop: 20,
    gap: 12,
    width: '100%',
    maxWidth: 360,
  },
  newGameBtn: {
    flex: 1,
    backgroundColor: '#2A9D8F',
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    shadowColor: '#2A9D8F',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 2,
  },
  newGameText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  resetBtn: {
    flex: 1,
    backgroundColor: 'transparent',
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E76F51',
  },
  resetText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#E76F51',
  },
});
