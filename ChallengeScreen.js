import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Dimensions, TouchableOpacity, Alert, ScrollView, StatusBar } from 'react-native';

const { width } = Dimensions.get('window');

export default function ChallengeScreen() {
  const [points, setPoints] = useState(0);
  const targetPoints = 100;
  const [currentGame, setCurrentGame] = useState(null);

  const addPoints = (amount) => {
    setPoints(prev => Math.min(prev + amount, targetPoints));
  };

  // --- 1. Fast Reflex Game ---
  const ReflexGame = () => {
    const [gameState, setGameState] = useState('waiting');
    const timerRef = useRef(null);
    const startTimeRef = useRef(0);

    const startReflex = () => {
      setGameState('ready');
      const delay = Math.floor(Math.random() * 3000) + 1500;
      timerRef.current = setTimeout(() => {
        setGameState('click');
        startTimeRef.current = Date.now();
      }, delay);
    };

    const handlePress = () => {
      if (gameState === 'ready') {
        clearTimeout(timerRef.current);
        Alert.alert("TOO EARLY!", "Wait for the GREEN light!");
        setGameState('waiting');
      } else if (gameState === 'click') {
        const reactionTime = Date.now() - startTimeRef.current;
        if (reactionTime < 300) {
          addPoints(20);
          Alert.alert("ELITE REFLEX!", `Reaction: ${reactionTime}ms\n+20 Points`);
        } else {
          Alert.alert("TOO SLOW", `${reactionTime}ms\nMust be under 300ms!`);
        }
        setGameState('waiting');
      }
    };

    return (
      <View style={styles.gameCard}>
        <Text style={styles.gameTitle}>⚡ REFLEX TEST</Text>
        <Text style={styles.gameSubTitle}>Tap when it turns NEON GREEN</Text>
        <TouchableOpacity 
          activeOpacity={0.8}
          style={[styles.reflexButton, 
            gameState === 'ready' ? styles.bgReady : 
            gameState === 'click' ? styles.bgClick : styles.bgWaiting
          ]} 
          onPress={gameState === 'waiting' ? startReflex : handlePress}
        >
          <Text style={styles.reflexText}>
            {gameState === 'waiting' ? 'START' : gameState === 'ready' ? 'HOLD...' : 'TAP NOW!'}
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

  // --- 2. Stroop Test ---
  const ColorGame = () => {
    const colors = [
      { name: 'RED', hex: '#FF3B30' },
      { name: 'BLUE', hex: '#007AFF' },
      { name: 'GREEN', hex: '#4CD964' },
      { name: 'GOLD', hex: '#FFD700' }
    ];
    const [target, setTarget] = useState(colors[Math.floor(Math.random() * 4)]);
    const [textColor, setTextColor] = useState(colors[Math.floor(Math.random() * 4)].hex);

    const checkColor = (selectedHex) => {
      if (selectedHex === target.hex) {
        addPoints(5);
        setTarget(colors[Math.floor(Math.random() * 4)]);
        setTextColor(colors[Math.floor(Math.random() * 4)].hex);
      } else {
        Alert.alert("GAME OVER", "Read the TEXT, ignore the color!");
        setCurrentGame(null);
      }
    };

    return (
      <View style={styles.gameCard}>
        <Text style={styles.gameTitle}>🎨 COLOR MIND</Text>
        <Text style={styles.gameSubTitle}>Tap the color of the WORD</Text>
        <View style={styles.stroopContainer}>
          <Text style={[styles.stroopText, { color: textColor }]}>{target.name}</Text>
        </View>
        <View style={styles.colorGrid}>
          {colors.map(c => (
            <TouchableOpacity 
              key={c.hex} 
              style={[styles.colorCircle, {backgroundColor: c.hex}]} 
              onPress={() => checkColor(c.hex)}
            />
          ))}
        </View>
      </View>
    );
  };

  // --- 3. Memory Game ---
  const MemoryGame = () => {
    const [sequence, setSequence] = useState([]);
    const [show, setShow] = useState(true);
    const [input, setInput] = useState([]);

    useEffect(() => {
      const newSeq = Array.from({length: 5}, () => Math.floor(Math.random() * 9) + 1);
      setSequence(newSeq);
      const timer = setTimeout(() => setShow(false), 1800);
      return () => clearTimeout(timer);
    }, []);

    const handleNum = (num) => {
      const nextInput = [...input, num];
      if (sequence[input.length] === num) {
        if (nextInput.length === sequence.length) {
          addPoints(25);
          Alert.alert("BRAIN POWER!", "Masterful memory!\n+25 Points");
          setCurrentGame(null);
        }
        setInput(nextInput);
      } else {
        Alert.alert("WRONG ORDER", "Memory failed!");
        setCurrentGame(null);
      }
    };

    return (
      <View style={styles.gameCard}>
        <Text style={styles.gameTitle}>🧠 NEURAL RECALL</Text>
        <View style={styles.memoryBox}>
          <Text style={styles.memoryDisplay}>{show ? sequence.join(' ') : '?? ?? ?? ?? ??'}</Text>
        </View>
        {!show && (
          <View style={styles.numPad}>
            {[1,2,3,4,5,6,7,8,9].map(n => (
              <TouchableOpacity key={n} style={styles.numKey} onPress={() => handleNum(n)}>
                <Text style={styles.numKeyText}>{n}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>
    );
  };

  return (
    <View style={{flex: 1, backgroundColor: '#0A0A0B'}}>
      <StatusBar barStyle="light-content" />
      <ScrollView contentContainerStyle={styles.container}>
        
        {/* Header Section */}
        <View style={styles.header}>
          <Text style={styles.brandText}>ARCADE <Text style={{color: '#00E676'}}>PRO</Text></Text>
          <View style={styles.scoreContainer}>
            <Text style={styles.scoreLabel}>TOTAL XP</Text>
            <View style={styles.scoreRow}>
              <Text style={styles.mainScore}>{points}</Text>
              <Text style={styles.targetScore}>/ {targetPoints}</Text>
            </View>
          </View>
          
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${(points/targetPoints)*100}%` }]} />
          </View>
        </View>

        {/* Game Area */}
        {!currentGame ? (
          <View style={styles.menuArea}>
            <Text style={styles.menuHint}>CHOOSE YOUR CHALLENGE</Text>
            
            <TouchableOpacity style={[styles.menuBtn, {borderColor: '#4A90E2'}]} onPress={() => setCurrentGame('reflex')}>
              <Text style={styles.btnIcon}>⚡</Text>
              <View>
                <Text style={styles.btnTitle}>Reflex Pro</Text>
                <Text style={styles.btnSub}>Test your speed (+20 XP)</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.menuBtn, {borderColor: '#9C27B0'}]} onPress={() => setCurrentGame('color')}>
              <Text style={styles.btnIcon}>🎨</Text>
              <View>
                <Text style={styles.btnTitle}>Color Sync</Text>
                <Text style={styles.btnSub}>Mental focus (+5 XP/hit)</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.menuBtn, {borderColor: '#FF9800'}]} onPress={() => setCurrentGame('memory')}>
              <Text style={styles.btnIcon}>🧠</Text>
              <View>
                <Text style={styles.btnTitle}>Neural Link</Text>
                <Text style={styles.btnSub}>Sequence memory (+25 XP)</Text>
              </View>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.activeGameContainer}>
            {currentGame === 'reflex' && <ReflexGame />}
            {currentGame === 'color' && <ColorGame />}
            {currentGame === 'memory' && <MemoryGame />}
            
            <TouchableOpacity onPress={() => setCurrentGame(null)} style={styles.exitBtn}>
              <Text style={styles.exitText}>EXIT GAME</Text>
            </TouchableOpacity>
          </View>
        )}

        {points >= targetPoints && (
          <TouchableOpacity style={styles.claimBtn} onPress={() => setPoints(0)}>
            <Text style={styles.claimText}>REDEEM REWARDS</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingBottom: 60 },
  header: {
    backgroundColor: '#161618',
    padding: 30,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    alignItems: 'center',
    elevation: 10,
    shadowColor: '#00E676',
    shadowOpacity: 0.2,
    shadowRadius: 20,
  },
  brandText: { fontSize: 14, fontWeight: '900', color: '#888', letterSpacing: 4, marginBottom: 15 },
  scoreContainer: { alignItems: 'center', marginBottom: 20 },
  scoreLabel: { color: '#555', fontSize: 12, fontWeight: 'bold', letterSpacing: 2 },
  scoreRow: { flexDirection: 'row', alignItems: 'baseline' },
  mainScore: { fontSize: 80, fontWeight: '900', color: '#FFF' },
  targetScore: { fontSize: 24, color: '#444', marginLeft: 10, fontWeight: 'bold' },
  progressTrack: { width: '100%', height: 8, backgroundColor: '#222', borderRadius: 10, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: '#00E676', shadowColor: '#00E676', shadowRadius: 10, shadowOpacity: 0.8 },
  
  menuArea: { padding: 25, marginTop: 10 },
  menuHint: { color: '#444', fontWeight: 'bold', fontSize: 12, textAlign: 'center', marginBottom: 20, letterSpacing: 1 },
  menuBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1C1C1E',
    padding: 20,
    borderRadius: 20,
    marginBottom: 15,
    borderWidth: 1,
  },
  btnIcon: { fontSize: 30, marginRight: 20 },
  btnTitle: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
  btnSub: { color: '#666', fontSize: 12 },

  activeGameContainer: { padding: 20, alignItems: 'center' },
  gameCard: {
    width: '100%',
    backgroundColor: '#1C1C1E',
    borderRadius: 30,
    padding: 25,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#333',
  },
  gameTitle: { color: '#FFF', fontSize: 22, fontWeight: '900', marginBottom: 5 },
  gameSubTitle: { color: '#666', fontSize: 13, marginBottom: 25 },
  
  // Reflex Game Styles
  reflexButton: { width: '100%', height: 200, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  bgWaiting: { backgroundColor: '#2C2C2E' },
  bgReady: { backgroundColor: '#FF3B30' },
  bgClick: { backgroundColor: '#4CD964', shadowColor: '#4CD964', shadowRadius: 20, shadowOpacity: 0.5 },
  reflexText: { color: '#FFF', fontSize: 24, fontWeight: '900' },

  // Stroop Game Styles
  stroopContainer: { height: 100, justifyContent: 'center' },
  stroopText: { fontSize: 60, fontWeight: '900' },
  colorGrid: { flexDirection: 'row', marginTop: 20 },
  colorCircle: { width: 60, height: 60, borderRadius: 30, margin: 10, borderWidth: 2, borderColor: 'rgba(255,255,255,0.2)' },

  // Memory Game Styles
  memoryBox: { backgroundColor: '#000', padding: 20, borderRadius: 15, width: '100%', alignItems: 'center', marginBottom: 20 },
  memoryDisplay: { color: '#00E676', fontSize: 28, fontWeight: 'bold', letterSpacing: 4 },
  numPad: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', width: 240 },
  numKey: { width: 70, height: 70, backgroundColor: '#2C2C2E', margin: 5, borderRadius: 15, justifyContent: 'center', alignItems: 'center' },
  numKeyText: { color: '#FFF', fontSize: 24, fontWeight: 'bold' },

  exitBtn: { marginTop: 30, padding: 10 },
  exitText: { color: '#FF3B30', fontWeight: 'bold', letterSpacing: 2 },
  
  claimBtn: { backgroundColor: '#00E676', margin: 25, padding: 20, borderRadius: 20, alignItems: 'center' },
  claimText: { color: '#000', fontWeight: '900', fontSize: 18 }
});