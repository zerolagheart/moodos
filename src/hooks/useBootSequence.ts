import { useEffect, useState } from 'react';
import { useSystemStore } from '@/store/systemStore';

export type BootStage = 'initializing' | 'calibrating' | 'syncing' | 'ready';

const STAGES: { stage: BootStage; label: string; duration: number }[] = [
  { stage: 'initializing', label: 'Initializing core systems', duration: 700 },
  { stage: 'calibrating', label: 'Calibrating perception engine', duration: 700 },
  { stage: 'syncing', label: 'Syncing neural interface', duration: 600 },
  { stage: 'ready', label: 'MoodOS ready', duration: 400 },
];

/**
 * Drives the Home page boot animation. Runs once per app session (guarded
 * by systemStore.bootPhase so navigating back to Home doesn't replay it),
 * stepping through labeled stages that the WelcomeCard/Orb can key their
 * entrance animations off of.
 */
export function useBootSequence() {
  const bootPhase = useSystemStore((s) => s.bootPhase);
  const setBootPhase = useSystemStore((s) => s.setBootPhase);
  const [stageIndex, setStageIndex] = useState(0);

  useEffect(() => {
    if (bootPhase === 'ready') {
      setStageIndex(STAGES.length - 1);
      return;
    }

    if (stageIndex >= STAGES.length - 1) {
      setBootPhase('ready');
      return;
    }

    const timer = setTimeout(() => {
      setStageIndex((i) => i + 1);
    }, STAGES[stageIndex].duration);

    return () => clearTimeout(timer);
  }, [stageIndex, bootPhase, setBootPhase]);

  return {
    isBooting: bootPhase === 'booting',
    stage: STAGES[stageIndex].stage,
    label: STAGES[stageIndex].label,
    progress: (stageIndex + 1) / STAGES.length,
  };
}
