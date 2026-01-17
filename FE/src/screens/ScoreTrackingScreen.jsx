import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ImageBackground,
  Alert,
  ScrollView,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { AppColors, AppSizes, AppFonts, getTheme } from "../constants/theme";
import { useSelector } from "react-redux";
import AppHeader from "../components/AppHeader";
import { useTranslation } from "react-i18next";
import { styles as authStyles } from "../styles/authStyles";

const { width, height } = Dimensions.get("window");

const ScoreButton = ({ onPress, children, style, disabled }) => (
  <TouchableOpacity
    style={[styles.scoreButton, style, disabled && styles.disabledButton]}
    onPress={onPress}
    disabled={disabled}
    activeOpacity={0.8}
  >
    {children}
  </TouchableOpacity>
);

const PlayerScoreCard = ({
  player,
  score,
  onIncrement,
  onDecrement,
  isServing,
}) => (
  <View style={[styles.playerCard, isServing && styles.servingCard]}>
    <View style={styles.playerHeader}>
      <Text style={styles.playerName} numberOfLines={1}>
        {player.name}
      </Text>
      {isServing && (
        <View style={styles.servingIndicator}>
          <Ionicons name="tennisball" size={16} color={AppColors.white} />
        </View>
      )}
    </View>

    <View style={styles.scoreDisplay}>
      <Text style={styles.scoreNumber}>{score}</Text>
    </View>

    <View style={styles.scoreControls}>
      <ScoreButton onPress={onDecrement} style={styles.decrementButton}>
        <Ionicons name="remove" size={24} color={AppColors.white} />
      </ScoreButton>

      <ScoreButton onPress={onIncrement} style={styles.incrementButton}>
        <Ionicons name="add" size={24} color={AppColors.white} />
      </ScoreButton>
    </View>
  </View>
);

export default function ScoreTrackingScreen({ navigation, route }) {
  const { t } = useTranslation();
  const darkMode = useSelector((state) => state.ui.darkMode);
  const theme = getTheme(darkMode);

  // Match data from route params
  const matchData = route?.params?.match || {
    id: "match_001",
    players: [
      { id: 1, name: "Player 1" },
      { id: 2, name: "Player 2" },
    ],
    type: "singles", // singles or doubles
    maxSets: 3,
    maxGames: 21,
    deucePoint: 11,
  };

  const [currentSet, setCurrentSet] = useState(1);
  const [currentGame, setCurrentGame] = useState(1);
  const [scores, setScores] = useState([0, 0]); // [player1, player2]
  const [allSetScores, setAllSetScores] = useState([[0, 0]]); // [[set1_p1, set1_p2], [set2_p1, set2_p2], ...]
  const [servingPlayer, setServingPlayer] = useState(0); // 0 or 1
  const [isMatchFinished, setIsMatchFinished] = useState(false);
  const [winner, setWinner] = useState(null);
  const [matchStartTime, setMatchStartTime] = useState(new Date());
  const [matchDuration, setMatchDuration] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  // Timer effect
  useEffect(() => {
    let interval;
    if (isTimerRunning) {
      interval = setInterval(() => {
        setMatchDuration((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const checkSetWinner = (setScore) => {
    const [games1, games2] = setScore;
    const diff = Math.abs(games1 - games2);

    // In badminton, a set is won when a player reaches the max games (usually 21)
    // with a margin of 2 points, or reaches the deuce point with margin of 2
    if (games1 >= matchData.maxGames && diff >= 2) return 0;
    if (games2 >= matchData.maxGames && diff >= 2) return 1;

    // Deuce rule for sets
    if (
      games1 >= matchData.deucePoint &&
      games2 >= matchData.deucePoint &&
      diff >= 2
    ) {
      if (games1 > games2) return 0;
      if (games2 > games1) return 1;
    }

    return null;
  };

  const checkMatchWinner = (currentSetScores) => {
    const setWins = [0, 0];
    currentSetScores.forEach((setScore) => {
      const setWinner = checkSetWinner(setScore);
      if (setWinner !== null) {
        setWins[setWinner]++;
      }
    });

    const setsToWin = Math.ceil(matchData.maxSets / 2);
    if (setWins[0] >= setsToWin) return 0;
    if (setWins[1] >= setsToWin) return 1;

    return null;
  };

  const handleScoreChange = (playerIndex, increment) => {
    if (isMatchFinished) return;

    const newScores = [...scores];
    newScores[playerIndex] = Math.max(0, newScores[playerIndex] + increment);
    setScores(newScores);

    // Start timer on first point
    if (!isTimerRunning && newScores.some((score) => score > 0)) {
      setIsTimerRunning(true);
    }

    // Check for set winner (in badminton, each "game" is actually a set)
    const setWinner = checkSetWinner(newScores);
    if (setWinner !== null) {
      // Update set scores for the current set
      const newSetScores = [...allSetScores];
      newSetScores[currentSet - 1] = [newScores[0], newScores[1]];

      // Check for match winner first
      const matchWinner = checkMatchWinner(newSetScores);
      if (matchWinner !== null) {
        // Match is finished
        setAllSetScores(newSetScores);
        setIsMatchFinished(true);
        setWinner(matchWinner);
        setIsTimerRunning(false);
      } else {
        // Match continues - prepare for next set
        newSetScores.push([0, 0]); // Add new set
        setAllSetScores(newSetScores);
        setScores([0, 0]); // Reset game scores for new set
        setCurrentSet((prev) => prev + 1);
        setCurrentGame(1);
        setServingPlayer(setWinner); // Winner serves first in next set
      }
    }
  };

  const handleResetMatch = () => {
    Alert.alert(
      t("scoreTracking.reset.title") || "Đặt lại trận đấu",
      t("scoreTracking.reset.message") ||
        "Bạn có chắc muốn đặt lại toàn bộ trận đấu?",
      [
        { text: t("common.cancel") || "Hủy", style: "cancel" },
        {
          text: t("common.confirm") || "Xác nhận",
          style: "destructive",
          onPress: () => {
            setCurrentSet(1);
            setCurrentGame(1);
            setScores([0, 0]);
            setAllSetScores([[0, 0]]);
            setServingPlayer(0);
            setIsMatchFinished(false);
            setWinner(null);
            setMatchDuration(0);
            setIsTimerRunning(false);
          },
        },
      ],
    );
  };

  const handleFinishMatch = () => {
    if (isMatchFinished) {
      navigation.goBack();
    } else {
      Alert.alert(
        t("scoreTracking.finish.title") || "Kết thúc trận đấu",
        t("scoreTracking.finish.message") ||
          "Bạn có chắc muốn kết thúc trận đấu sớm?",
        [
          { text: t("common.cancel") || "Hủy", style: "cancel" },
          {
            text: t("common.confirm") || "Xác nhận",
            style: "destructive",
            onPress: () => {
              setIsMatchFinished(true);
              setIsTimerRunning(false);
              // Could save match result here
            },
          },
        ],
      );
    }
  };

  const toggleTimer = () => {
    setIsTimerRunning(!isTimerRunning);
  };

  const switchServer = () => {
    setServingPlayer((prev) => (prev === 0 ? 1 : 0));
  };

  return (
    <SafeAreaView style={styles.container}>
      <ImageBackground
        source={theme.backgroundImage1}
        style={authStyles.background}
        resizeMode="cover"
      >
        <AppHeader
          title={t("scoreTracking.title") || "Theo dõi điểm"}
          onBackPress={() => navigation.goBack()}
        />

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Match Info */}
          <View style={styles.matchInfo}>
            <View style={styles.matchHeader}>
              <Text style={styles.matchTitle}>
                {t("scoreTracking.set") || "Set"} {currentSet} -{" "}
                {t("scoreTracking.points") || "Điểm"}
              </Text>
              <View style={styles.timerContainer}>
                <TouchableOpacity
                  onPress={toggleTimer}
                  style={styles.timerButton}
                >
                  <Ionicons
                    name={isTimerRunning ? "pause" : "play"}
                    size={16}
                    color={AppColors.white}
                  />
                </TouchableOpacity>
                <Text style={styles.timerText}>
                  {formatTime(matchDuration)}
                </Text>
              </View>
            </View>

            {isMatchFinished && winner !== null && (
              <View style={styles.winnerBanner}>
                <Ionicons name="trophy" size={24} color={AppColors.white} />
                <Text style={styles.winnerText}>
                  {matchData.players[winner].name}{" "}
                  {t("scoreTracking.wins") || "thắng"}!
                </Text>
              </View>
            )}
          </View>

          {/* Set Scores */}
          <View style={styles.setScoresContainer}>
            <Text style={styles.sectionTitle}>
              {t("scoreTracking.setScores") || "Tỷ số các set"}
            </Text>
            <View style={styles.setScoresGrid}>
              {allSetScores.map((setScore, index) => (
                <View
                  key={index}
                  style={[
                    styles.setScoreItem,
                    index === currentSet - 1 &&
                      !isMatchFinished &&
                      styles.currentSet,
                  ]}
                >
                  <Text style={styles.setNumber}>{index + 1}</Text>
                  <Text style={styles.setScoreText}>
                    {setScore[0]} - {setScore[1]}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          {/* Player Scores */}
          <View style={styles.playersContainer}>
            {matchData.players.map((player, index) => (
              <PlayerScoreCard
                key={player.id}
                player={player}
                score={scores[index]}
                onIncrement={() => handleScoreChange(index, 1)}
                onDecrement={() => handleScoreChange(index, -1)}
                isServing={servingPlayer === index && !isMatchFinished}
              />
            ))}
          </View>

          {/* Controls */}
          <View style={styles.controlsContainer}>
            <TouchableOpacity
              style={styles.controlButton}
              onPress={switchServer}
              disabled={isMatchFinished}
            >
              <Ionicons
                name="swap-horizontal"
                size={20}
                color={AppColors.white}
              />
              <Text style={styles.controlButtonText}>
                {t("scoreTracking.switchServer") || "Đổi người phát"}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.controlButton, styles.resetButton]}
              onPress={handleResetMatch}
            >
              <Ionicons name="refresh" size={20} color={AppColors.white} />
              <Text style={styles.controlButtonText}>
                {t("scoreTracking.resetButton") || "Đặt lại"}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.controlButton, styles.finishButton]}
              onPress={handleFinishMatch}
            >
              <Ionicons name="checkmark" size={20} color={AppColors.white} />
              <Text style={styles.controlButtonText}>
                {isMatchFinished
                  ? t("scoreTracking.done") || "Hoàn thành"
                  : t("scoreTracking.finishButton") || "Kết thúc"}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </ImageBackground>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "transparent",
  },
  content: {
    flex: 1,
    paddingHorizontal: AppSizes.lg,
  },
  matchInfo: {
    marginTop: AppSizes.md,
    marginBottom: AppSizes.lg,
  },
  matchHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: AppSizes.md,
  },
  matchTitle: {
    fontSize: AppFonts.xl,
    fontWeight: AppFonts.bold,
    color: AppColors.textPrimary,
  },
  timerContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
    paddingHorizontal: AppSizes.sm,
    paddingVertical: AppSizes.xs,
    borderRadius: AppSizes.radiusMd,
  },
  timerButton: {
    marginRight: AppSizes.xs,
  },
  timerText: {
    fontSize: AppFonts.md,
    fontWeight: AppFonts.semiBold,
    color: AppColors.white,
  },
  winnerBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: AppColors.secondary,
    padding: AppSizes.md,
    borderRadius: AppSizes.radiusMd,
    marginTop: AppSizes.sm,
  },
  winnerText: {
    fontSize: AppFonts.lg,
    fontWeight: AppFonts.bold,
    color: AppColors.white,
    marginLeft: AppSizes.sm,
  },
  setScoresContainer: {
    marginBottom: AppSizes.lg,
  },
  sectionTitle: {
    fontSize: AppFonts.lg,
    fontWeight: AppFonts.semiBold,
    color: AppColors.textPrimary,
    marginBottom: AppSizes.md,
  },
  setScoresGrid: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  setScoreItem: {
    alignItems: "center",
    backgroundColor: "rgba(204, 250, 190, 0.9)",
    padding: AppSizes.md,
    borderRadius: AppSizes.radiusMd,
    minWidth: 70,
  },
  currentSet: {
    backgroundColor: AppColors.secondary,
  },
  setNumber: {
    fontSize: AppFonts.sm,
    color: AppColors.textSecondary,
    marginBottom: AppSizes.xs,
  },
  setScoreText: {
    fontSize: AppFonts.lg,
    fontWeight: AppFonts.bold,
    color: AppColors.textPrimary,
  },
  playersContainer: {
    marginBottom: AppSizes.lg,
  },
  playerCard: {
    backgroundColor: "rgba(204, 250, 190, 0.9)",
    borderRadius: AppSizes.radiusLg,
    padding: AppSizes.lg,
    marginBottom: AppSizes.md,
    borderWidth: 2,
    borderColor: "transparent",
  },
  servingCard: {
    borderColor: AppColors.secondary,
    backgroundColor: "rgba(76, 198, 196, 0.1)",
  },
  playerHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: AppSizes.md,
  },
  playerName: {
    fontSize: AppFonts.lg,
    fontWeight: AppFonts.bold,
    color: AppColors.textPrimary,
    flex: 1,
  },
  servingIndicator: {
    backgroundColor: AppColors.secondary,
    padding: AppSizes.xs,
    borderRadius: AppSizes.radiusFull,
  },
  scoreDisplay: {
    alignItems: "center",
    marginBottom: AppSizes.md,
  },
  scoreNumber: {
    fontSize: 48,
    fontWeight: AppFonts.bold,
    color: AppColors.secondary,
  },
  scoreControls: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  scoreButton: {
    flex: 1,
    padding: AppSizes.md,
    borderRadius: AppSizes.radiusMd,
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: AppSizes.xs,
    backgroundColor: AppColors.primary,
  },
  incrementButton: {
    backgroundColor: AppColors.secondary,
  },
  decrementButton: {
    backgroundColor: AppColors.error,
  },
  disabledButton: {
    opacity: 0.5,
  },
  controlsContainer: {
    marginBottom: AppSizes.xxl,
  },
  controlButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: AppColors.primary,
    padding: AppSizes.md,
    borderRadius: AppSizes.radiusMd,
    marginBottom: AppSizes.sm,
  },
  resetButton: {
    backgroundColor: AppColors.warning,
  },
  finishButton: {
    backgroundColor: AppColors.secondary,
  },
  controlButtonText: {
    color: AppColors.white,
    fontSize: AppFonts.md,
    fontWeight: AppFonts.semiBold,
    marginLeft: AppSizes.sm,
  },
});
