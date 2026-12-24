import { AppSettings, Reminder, Vehicle } from '../types';
import { getDaysRemaining } from './formatters';

export type SoundKind = 'tap' | 'success' | 'alert' | 'delete' | 'startup';
export type HapticKind = 'light' | 'medium' | 'success' | 'warning';
export type FeedbackKind = 'tap' | 'success' | 'alert' | 'delete' | 'startup';

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  type: OscillatorType = 'sine',
  peakGain = 0.06,
  endFreq?: number
) {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
  }

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

/**
 * Plays subtle synthesized automotive UI sounds via Web Audio API.
 */
export function playSound(kind: SoundKind, enabled = true): void {
  if (!enabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    switch (kind) {
      case 'tap':
        playTone(ctx, 520, 0, 0.045, 'triangle', 0.035, 320);
        break;
      case 'success':
        playTone(ctx, 587.33, 0, 0.1, 'sine', 0.055);
        playTone(ctx, 880, 0.085, 0.18, 'sine', 0.065);
        break;
      case 'alert':
        playTone(ctx, 783.99, 0, 0.11, 'triangle', 0.055);
        playTone(ctx, 659.25, 0.11, 0.11, 'triangle', 0.05);
        playTone(ctx, 523.25, 0.22, 0.22, 'sine', 0.06);
        break;
      case 'delete':
        playTone(ctx, 280, 0, 0.11, 'triangle', 0.05, 130);
        break;
      case 'startup':
        playTone(ctx, 392, 0, 0.14, 'sine', 0.045);
        playTone(ctx, 523.25, 0.09, 0.16, 'sine', 0.05);
        playTone(ctx, 783.99, 0.18, 0.28, 'sine', 0.06);
        break;
    }
  } catch {
    // Audio playback blocked prior to gesture or unsupported
  }
}

/**
 * Triggers Android / mobile haptic vibration patterns via Vibration API.
 */
export function triggerHaptic(kind: HapticKind, enabled = true): boolean {
  if (!enabled || typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') {
    return false;
  }
  try {
    switch (kind) {
      case 'light':
        return navigator.vibrate(12);
      case 'medium':
        return navigator.vibrate(24);
      case 'success':
        return navigator.vibrate([16, 42, 28]);
      case 'warning':
        return navigator.vibrate([32, 48, 32, 48, 44]);
    }
  } catch {
    return false;
  }
}

export function triggerFeedback(kind: FeedbackKind, settings?: Partial<AppSettings>): void {
  const soundOn = settings?.soundEnabled !== false;
  const hapticsOn = settings?.hapticsEnabled !== false;

  playSound(kind, soundOn);

  const hapticMap: Record<FeedbackKind, HapticKind> = {
    tap: 'light',
    success: 'success',
    alert: 'warning',
    delete: 'medium',
    startup: 'light',
  };
  triggerHaptic(hapticMap[kind], hapticsOn);
}

// ============================================================================
// System & In-App Notification Helpers
// ============================================================================
export type NotificationPermState = NotificationPermission | 'unsupported';

export function getNotificationPermission(): NotificationPermState {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export async function requestNotificationPermission(): Promise<NotificationPermState> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  try {
    return await Notification.requestPermission();
  } catch {
    return Notification.permission;
  }
}

export function sendSystemNotification(
  title: string,
  body: string,
  tag?: string,
  enabled = true
): boolean {
  if (!enabled || typeof window === 'undefined' || !('Notification' in window)) {
    return false;
  }
  if (Notification.permission !== 'granted') {
    return false;
  }
  try {
    new Notification(title, {
      body,
      tag: tag || `autopult-${Date.now()}`,
      icon: '/pwa-192x192.png',
      badge: '/pwa-192x192.png',
    });
    return true;
  } catch {
    return false;
  }
}

export function findUrgentReminders(vehicle: Vehicle, reminders: Reminder[]): Reminder[] {
  return reminders.filter((r) => {
    if (r.vehicleId !== vehicle.id || r.isCompleted) return false;
    const kmLeft = r.dueMileage !== undefined ? r.dueMileage - vehicle.currentMileage : null;
    const daysLeft = r.dueDate ? getDaysRemaining(r.dueDate) : null;

    const kmUrgent = kmLeft !== null && kmLeft <= 800;
    const dateUrgent = daysLeft !== null && daysLeft <= 14;
    return kmUrgent || dateUrgent;
  });
}
