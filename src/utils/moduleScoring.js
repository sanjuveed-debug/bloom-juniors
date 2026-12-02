export function getWorldExplorerStars(correctAnswers) {
  if (correctAnswers >= 6) return 3
  if (correctAnswers >= 4) return 2
  return 1
}

export function buildSoundPopCompletion({
  totalRounds,
  correctAnswers,
  supportedAnswers = 0,
  bonusStars,
  wrongSounds,
  questionSignatures = [],
}) {
  return {
    stars: bonusStars,
    sessionData: {
      total: totalRounds,
      correct: correctAnswers,
      firstTryCorrect: correctAnswers,
      supportedCorrect: supportedAnswers,
      completedCorrect: correctAnswers + supportedAnswers,
      struggles: wrongSounds,
      ...(questionSignatures.length ? { questionSignatures } : {}),
    },
  }
}

export function getExerciseCompletionReward({
  sessionMode,
  exerciseIndex,
  totalExercises,
  completedExercises = [],
}) {
  const completed = new Set(completedExercises.filter(index => Number.isInteger(index) && index >= 0 && index < totalExercises))
  const completedWorkout =
    sessionMode === 'full' && totalExercises > 0 && completed.size === totalExercises && exerciseIndex + 1 >= totalExercises

  if (completedWorkout) {
    return {
      stars: 5,
      sessionData: {
        exerciseSequencesPlayed: completed.size,
      },
    }
  }

  if (sessionMode === 'single') {
    return {
      stars: 1,
      sessionData: { exerciseSequencesPlayed: 1 },
    }
  }

  return null
}
