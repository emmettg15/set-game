import type { ComponentType } from 'react';
import { ClassicMode } from './classic/ClassicMode';
import { DailyMode } from './daily/DailyMode';
import { BlitzMode } from './blitz/BlitzMode';
import { SurvivalMode } from './survival/SurvivalMode';
import { DuelMode } from './duel/DuelMode';

export interface ModeProps {
  onExit: () => void;
}

export interface ModeDefinition {
  id: string;
  title: string;
  tagline: string;
  /** Emoji/badge for the menu card. */
  icon: string;
  /** Accent color token used on the menu card. */
  accent: string;
  component: ComponentType<ModeProps>;
  /** Marks the flagship daily mode (rendered first / highlighted). */
  featured?: boolean;
}

/**
 * The single source of truth for playable modes. To add a mini-game:
 *   1. create a component accepting `ModeProps`,
 *   2. add an entry here.
 * The home menu and router are driven entirely off this array.
 */
export const MODES: ModeDefinition[] = [
  {
    id: 'daily',
    title: 'Daily Challenge',
    tagline: 'Find 6 sets as fast as you can. New puzzle every day.',
    icon: '🗓️',
    accent: 'var(--accent)',
    component: DailyMode,
    featured: true,
  },
  {
    id: 'classic',
    title: 'Classic',
    tagline: 'Relaxed free play through the whole deck.',
    icon: '♾️',
    accent: 'var(--set-green)',
    component: ClassicMode,
  },
  {
    id: 'blitz',
    title: 'Blitz',
    tagline: '60-second sprint. How many sets can you grab?',
    icon: '⚡',
    accent: 'var(--warn)',
    component: BlitzMode,
  },
  {
    id: 'survival',
    title: 'Survival',
    tagline: 'Three lives. One wrong set ends the run.',
    icon: '❤️',
    accent: 'var(--set-red)',
    component: SurvivalMode,
  },
  {
    id: 'duel',
    title: '2-Player Duel',
    tagline: 'Same screen, same board. First to buzz wins the set.',
    icon: '⚔️',
    accent: 'var(--set-purple)',
    component: DuelMode,
  },
];

export const getMode = (id: string): ModeDefinition | undefined =>
  MODES.find((m) => m.id === id);
