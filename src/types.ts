/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface AudioItem {
  id: string;
  title: string;
  artist: string;
  text: string; // The lyrics or content description
  type: 'latmiya' | 'poem' | 'lecture';
  audioUrl: string;
  duration: string;
  isUserAdded?: boolean;
  downloadsCount?: number;
}

export interface ZiyaratItem {
  id: string;
  title: string;
  subtitle?: string;
  text: string;
  translation?: string;
  merits?: string; // فضل وأهمية الزيارة
  hasCounters?: boolean; // Whether to display the 100-times counter helper (Lan and Salam)
}

export interface PrayerStep {
  id: number;
  title: string;
  action: string;
  description: string;
  dhikr?: string;
  instruction?: string;
  isWudu?: boolean;
}

export interface DhikrCounter {
  id: string;
  name: string;
  count: number;
  target?: number;
}
