import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { storage } from '../utils/storage';
import { COSMETICS, DEFAULT_UNLOCKED, getDefaultOutfit } from '../constants/cosmetics';
import { ForgeBranch, getUpgrade } from '../constants/forge';

export interface CharacterAppearance {
  gender: 'male' | 'female';
  outfit: string;
  hat: string | null;
  petId: string;
  unlockedCosmetics: string[];
}

export interface SkillLevels {
  farming: number;   // 0-10
  mining: number;
  ranching: number;
}

export interface ToolUpgrades {
  mining: 0 | 1 | 2 | 3;
  farming: 0 | 1 | 2 | 3;
  ranching: 0 | 1 | 2 | 3;
  logging: 0 | 1 | 2 | 3;
  fishing: 0 | 1 | 2 | 3;
}

export interface DailyMission {
  id: string;
  description: string;
  reward: number;         // monedas
  progress: number;
  target: number;
  completed: boolean;
}

interface PlayerState {
  name: string;
  xp: number;
  level: number;
  skills: SkillLevels;
  achievements: string[];
  dailyMissions: DailyMission[];
  lastMissionRefresh: string;
  houseStyle: string;
  hasSeenOnboarding: boolean;
  appearance: CharacterAppearance;
  toolUpgrades: ToolUpgrades;

  setName: (name: string) => void;
  setHouseStyle: (style: string) => void;
  setOnboardingDone: () => void;
  setAppearance: (partial: Partial<CharacterAppearance>) => void;
  unlockCosmetic: (id: string) => void;
  addXp: (amount: number) => void;
  incrementSkill: (skill: keyof SkillLevels, amount?: number) => void;
  unlockAchievement: (id: string) => void;
  // Increments a mission's progress by `amount`. Gives coin reward if just completed.
  // Returns true if the mission was just completed for the first time.
  incrementMissionProgress: (missionId: string, amount: number) => boolean;
  refreshDailyMissions: () => void;
  upgradeTool: (branch: ForgeBranch) => 'ok' | 'no_forge' | 'max_level' | 'no_resources';
  unlockAll: () => void;
}

function xpForLevel(level: number): number {
  return Math.floor(100 * Math.pow(1.4, level - 1));
}

const DAILY_MISSIONS_POOL: Omit<DailyMission, 'progress' | 'completed'>[] = [
  { id: 'harvest_5', description: 'Establece 5 cultivos',            reward: 100, target: 5 },
  { id: 'focus_60',  description: 'Enfócate 60 minutos en total',    reward: 200, target: 60 * 60 * 1000 },
  { id: 'mine_2',    description: 'Completa 2 sesiones de mina',     reward: 50,  target: 2 },
  { id: 'earn_500',  description: 'Gana 500 monedas pescando',         reward: 150, target: 500 },
  { id: 'plant_3',   description: 'Planta 3 cultivos',               reward: 80,  target: 3 },
  { id: 'chop_3',    description: 'Consigue 3 troncos de madera',    reward: 60,  target: 3 },
];

function pickDailyMissions(): DailyMission[] {
  const shuffled = [...DAILY_MISSIONS_POOL].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, 3).map(m => ({ ...m, progress: 0, completed: false }));
}

export const usePlayerStore = create<PlayerState>()(
  persist(
    (set, get) => ({
      name: 'Granjero',
      xp: 0,
      level: 1,
      skills: { farming: 0, mining: 0, ranching: 0 },
      achievements: [],
      dailyMissions: pickDailyMissions(),
      lastMissionRefresh: new Date().toISOString().slice(0, 10),
      houseStyle: 'house',
      hasSeenOnboarding: false,
      toolUpgrades: { mining: 0, farming: 0, ranching: 0, logging: 0, fishing: 0 },
      appearance: {
        gender: 'male',
        outfit: 'outfit_m_overalls',
        hat: null,
        petId: 'pet_orange_cat',
        unlockedCosmetics: DEFAULT_UNLOCKED,
      },

      setName: (name) => set({ name }),
      setHouseStyle: (style) => set({ houseStyle: style }),
      setOnboardingDone: () => set({ hasSeenOnboarding: true }),
      setAppearance: (partial) =>
        set(s => ({ appearance: { ...s.appearance, ...partial } })),
      unlockCosmetic: (id) =>
        set(s => {
          if (s.appearance.unlockedCosmetics.includes(id)) return s;
          return { appearance: { ...s.appearance, unlockedCosmetics: [...s.appearance.unlockedCosmetics, id] } };
        }),

      addXp: (amount) => {
        const { xp, level } = get();
        const newXp = xp + amount;
        const needed = xpForLevel(level);
        if (newXp >= needed) {
          const newLevel = level + 1;
          set({ xp: newXp - needed, level: newLevel });
          // Desbloquear cosméticos de nivel
          const unlocked = get().appearance.unlockedCosmetics;
          COSMETICS.forEach(c => {
            if (
              typeof c.unlockedBy === 'object' &&
              c.unlockedBy.type === 'level' &&
              c.unlockedBy.value <= newLevel &&
              !unlocked.includes(c.id)
            ) {
              get().unlockCosmetic(c.id);
            }
          });
        } else {
          set({ xp: newXp });
        }
      },

      incrementSkill: (skill, amount = 1) => {
        set(state => ({
          skills: {
            ...state.skills,
            [skill]: Math.min(10, state.skills[skill] + amount),
          },
        }));
      },

      unlockAchievement: (id) => {
        if (get().achievements.includes(id)) return;
        set(state => ({ achievements: [...state.achievements, id] }));
      },

      incrementMissionProgress: (missionId, amount) => {
        const mission = get().dailyMissions.find(m => m.id === missionId);
        if (!mission || mission.completed) return false;

        const newProgress = Math.min(mission.target, mission.progress + amount);
        const justCompleted = newProgress >= mission.target;

        set(state => ({
          dailyMissions: state.dailyMissions.map(m =>
            m.id === missionId
              ? { ...m, progress: newProgress, completed: justCompleted }
              : m
          ),
        }));

        if (justCompleted) {
          const { useInventoryStore } = require('./inventoryStore');
          useInventoryStore.getState().addCoins(mission.reward);
          // Desbloquear cosméticos por misión completada
          const unlocked = get().appearance.unlockedCosmetics;
          COSMETICS.forEach(c => {
            if (
              typeof c.unlockedBy === 'object' &&
              c.unlockedBy.type === 'mission' &&
              c.unlockedBy.id === missionId &&
              !unlocked.includes(c.id)
            ) {
              get().unlockCosmetic(c.id);
            }
          });
        }

        return justCompleted;
      },

      refreshDailyMissions: () => {
        const today = new Date().toISOString().slice(0, 10);
        if (get().lastMissionRefresh === today) return;
        set({ dailyMissions: pickDailyMissions(), lastMissionRefresh: today });
      },

      unlockAll: () => set(s => ({
        level: 20,
        xp: 0,
        skills: { farming: 10, mining: 10, ranching: 10 },
        appearance: {
          ...s.appearance,
          unlockedCosmetics: COSMETICS.map(c => c.id),
        },
      })),

      upgradeTool: (branch) => {
        const { useBuildingsStore } = require('./buildingsStore');
        if (!useBuildingsStore.getState().built['forge']) return 'no_forge';

        const current = (get().toolUpgrades[branch] ?? 0) as 0 | 1 | 2 | 3;
        if (current >= 3) return 'max_level';

        const nextLevel = (current + 1) as 1 | 2 | 3;
        const upgrade = getUpgrade(branch, nextLevel);
        if (!upgrade) return 'max_level';

        const { useInventoryStore } = require('./inventoryStore');
        const inv = useInventoryStore.getState();
        const { iron = 0, copper = 0, gold = 0 } = upgrade.cost;
        if ((iron  > 0 && !inv.hasItem('iron',   iron))   ||
            (copper > 0 && !inv.hasItem('copper', copper)) ||
            (gold   > 0 && !inv.hasItem('gold',   gold))) {
          return 'no_resources';
        }

        if (iron   > 0) inv.removeItem('iron',   iron);
        if (copper > 0) inv.removeItem('copper', copper);
        if (gold   > 0) inv.removeItem('gold',   gold);

        set(s => ({ toolUpgrades: { ...s.toolUpgrades, [branch]: nextLevel } }));
        return 'ok';
      },
    }),
    {
      name: 'player_state',
      storage: createJSONStorage(() => storage),
    }
  )
);
