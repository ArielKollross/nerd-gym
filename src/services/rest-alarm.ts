import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { Vibration } from 'react-native';

const REST_ALARM = require('../../assets/sounds/rest-alarm.wav');

let player: AudioPlayer | null = null;

export async function configureRestAlarmAudio(): Promise<void> {
  await setAudioModeAsync({
    playsInSilentMode: false,
    shouldPlayInBackground: false,
    interruptionMode: 'duckOthers',
  });

  if (player) {
    return;
  }

  player = createAudioPlayer(REST_ALARM);
  player.volume = 1;
}

export async function playRestAlarm(): Promise<void> {
  Vibration.vibrate([0, 400, 150, 400]);

  try {
    if (!player) {
      player = createAudioPlayer(REST_ALARM);
      player.volume = 1;
    }

    await player.seekTo(0);
    player.play();
  } catch {
    // Silent mode or missing audio hardware — vibration still alerts the user.
  }
}

export async function unloadRestAlarm(): Promise<void> {
  if (!player) {
    return;
  }

  player.remove();
  player = null;
}
