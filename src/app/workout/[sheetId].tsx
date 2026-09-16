import { useCallback, useEffect, useRef } from 'react';
import { ActivityIndicator, BackHandler } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/ui/empty-state';
import { CurrentExercisePanel } from '@/components/workout/current-exercise-panel';
import { ExerciseSequenceList } from '@/components/workout/exercise-sequence-list';
import { RestTimerOverlay } from '@/components/workout/rest-timer-overlay';
import { WorkoutSummary } from '@/components/workout/workout-summary';
import { useGuidedWorkout } from '@/hooks/use-guided-workout';
import { useRestTimer } from '@/hooks/use-rest-timer';
import { configureRestAlarmAudio, unloadRestAlarm } from '@/services/rest-alarm';
import { Pressable, Text, View } from '@/tw';

export default function GuidedWorkoutScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { sheetId: sheetIdParam } = useLocalSearchParams<{ sheetId: string }>();
  const sheetId = Number(sheetIdParam);

  const {
    phase,
    sheetName,
    exercises,
    currentExercise,
    currentIndex,
    progress,
    totalVolume,
    logs,
    weightInput,
    weightError,
    isSubmitting,
    error,
    completedCount,
    skippedCount,
    setStatuses,
    setWeightInput,
    completeSet,
    skipExercise,
    advanceAfterRest,
  } = useGuidedWorkout(sheetId);

  const handleRestComplete = useCallback(() => {
    advanceAfterRest();
  }, [advanceAfterRest]);

  const { remainingSeconds, isActive, start, skip } = useRestTimer({
    onComplete: handleRestComplete,
  });
  const restStartedRef = useRef(false);

  useEffect(() => {
    void configureRestAlarmAudio();
    return () => {
      void unloadRestAlarm();
    };
  }, []);

  useEffect(() => {
    if (phase !== 'resting' || !currentExercise) {
      restStartedRef.current = false;
      return;
    }

    if (restStartedRef.current) {
      return;
    }

    restStartedRef.current = true;
    start(currentExercise.rest_seconds);
  }, [currentExercise, phase, start]);

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (phase === 'resting') {
        skip();
        advanceAfterRest();
        return true;
      }

      return false;
    });

    return () => subscription.remove();
  }, [advanceAfterRest, phase, skip]);

  const handleSkipRest = useCallback(() => {
    restStartedRef.current = false;
    skip();
    advanceAfterRest();
  }, [advanceAfterRest, skip]);

  const handleSkipExercise = useCallback(() => {
    if (phase === 'resting') {
      restStartedRef.current = false;
      skip();
    }

    void skipExercise();
  }, [phase, skip, skipExercise]);

  const handleDone = useCallback(() => {
    router.replace('/home');
  }, [router]);

  if (phase === 'loading') {
    return (
      <View className="flex-1 items-center justify-center bg-white dark:bg-black">
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (phase === 'error') {
    return (
      <View className="flex-1 bg-white dark:bg-black" style={{ paddingTop: insets.top }}>
        <EmptyState title="Treino indisponível" description={error ?? 'Erro desconhecido'} />
        <View className="px-4">
          <Pressable
            onPress={() => router.back()}
            className="rounded-xl bg-[#F0F0F3] px-4 py-3 active:opacity-80 dark:bg-[#212225]">
            <Text className="text-center text-base font-semibold text-black dark:text-white">
              Voltar
            </Text>
          </Pressable>
        </View>
      </View>
    );
  }

  if (phase === 'summary') {
    return (
      <View
        className="flex-1 bg-white dark:bg-black"
        style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <WorkoutSummary
          sheetName={sheetName}
          totalVolume={totalVolume}
          completedCount={completedCount}
          skippedCount={skippedCount}
          logs={logs}
          onDone={handleDone}
        />
      </View>
    );
  }

  if (!currentExercise) {
    return <EmptyState title="Treino indisponível" description="Nenhum exercício ativo" />;
  }

  return (
    <View
      className="flex-1 bg-white dark:bg-black"
      style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}>
      <View className="flex-row items-center justify-between px-4 pb-2 pt-2">
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Text className="text-base font-medium text-[#208AEF]">Sair</Text>
        </Pressable>
        <Text className="text-base font-semibold text-black dark:text-white">{sheetName}</Text>
        <Text className="text-sm text-[#60646C] dark:text-[#B0B4BA]">
          {currentIndex + 1}/{exercises.length}
        </Text>
      </View>

      <View className="flex-1 px-4">
        <ExerciseSequenceList
          exercises={exercises}
          currentIndex={currentIndex}
          progress={progress}
          headerComponent={
            <View className="gap-4 pb-4">
              <CurrentExercisePanel
                exercise={currentExercise}
                setStatuses={setStatuses}
                weightInput={weightInput}
                weightError={weightError}
                isSubmitting={isSubmitting}
                isResting={phase === 'resting'}
                onWeightChange={setWeightInput}
                onCompleteSet={() => void completeSet()}
                onSkipExercise={handleSkipExercise}
              />
              <Text className="text-base font-semibold text-black dark:text-white">
                Sequência do treino
              </Text>
            </View>
          }
        />
      </View>

      {phase === 'resting' && isActive ? (
        <RestTimerOverlay remainingSeconds={remainingSeconds} onSkipRest={handleSkipRest} />
      ) : null}
    </View>
  );
}
