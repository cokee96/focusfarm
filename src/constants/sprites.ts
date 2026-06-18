// ─── Personajes ───────────────────────────────────────────────────────────────
export type CharDir = 'S' | 'SE' | 'E' | 'NE' | 'N' | 'NW' | 'W' | 'SW';
export type CharSprites = Record<CharDir, any>;
export type WalkFrames = Record<CharDir, any[]>;

export const FARMER_SPRITES: Record<'male' | 'female', CharSprites | null> = {
  male: {
    S:  require('../../assets/sprites/characters/farmer_m_s.png'),
    SE: require('../../assets/sprites/characters/farmer_m_se.png'),
    E:  require('../../assets/sprites/characters/farmer_m_e.png'),
    NE: require('../../assets/sprites/characters/farmer_m_ne.png'),
    N:  require('../../assets/sprites/characters/farmer_m_n.png'),
    NW: require('../../assets/sprites/characters/farmer_m_nw.png'),
    W:  require('../../assets/sprites/characters/farmer_m_w.png'),
    SW: require('../../assets/sprites/characters/farmer_m_sw.png'),
  },
  female: {
    S:  require('../../assets/sprites/characters/farmer_f_s.png'),
    SE: require('../../assets/sprites/characters/farmer_f_se.png'),
    E:  require('../../assets/sprites/characters/farmer_f_e.png'),
    NE: require('../../assets/sprites/characters/farmer_f_ne.png'),
    N:  require('../../assets/sprites/characters/farmer_f_n.png'),
    NW: require('../../assets/sprites/characters/farmer_f_nw.png'),
    W:  require('../../assets/sprites/characters/farmer_f_w.png'),
    SW: require('../../assets/sprites/characters/farmer_f_sw.png'),
  },
};

// ─── Animaciones de caminar (8 dirs × 8 frames) ──────────────────────────────
export const FARMER_WALK_FRAMES: Record<'male' | 'female', WalkFrames> = {
  male: {
    S:  [require('../../assets/sprites/characters/walk/farmer_m_walk_S_0.png'),require('../../assets/sprites/characters/walk/farmer_m_walk_S_1.png'),require('../../assets/sprites/characters/walk/farmer_m_walk_S_2.png'),require('../../assets/sprites/characters/walk/farmer_m_walk_S_3.png'),require('../../assets/sprites/characters/walk/farmer_m_walk_S_4.png'),require('../../assets/sprites/characters/walk/farmer_m_walk_S_5.png'),require('../../assets/sprites/characters/walk/farmer_m_walk_S_6.png'),require('../../assets/sprites/characters/walk/farmer_m_walk_S_7.png')],
    N:  [require('../../assets/sprites/characters/walk/farmer_m_walk_N_0.png'),require('../../assets/sprites/characters/walk/farmer_m_walk_N_1.png'),require('../../assets/sprites/characters/walk/farmer_m_walk_N_2.png'),require('../../assets/sprites/characters/walk/farmer_m_walk_N_3.png'),require('../../assets/sprites/characters/walk/farmer_m_walk_N_4.png'),require('../../assets/sprites/characters/walk/farmer_m_walk_N_5.png'),require('../../assets/sprites/characters/walk/farmer_m_walk_N_6.png'),require('../../assets/sprites/characters/walk/farmer_m_walk_N_7.png')],
    E:  [require('../../assets/sprites/characters/walk/farmer_m_walk_E_0.png'),require('../../assets/sprites/characters/walk/farmer_m_walk_E_1.png'),require('../../assets/sprites/characters/walk/farmer_m_walk_E_2.png'),require('../../assets/sprites/characters/walk/farmer_m_walk_E_3.png'),require('../../assets/sprites/characters/walk/farmer_m_walk_E_4.png'),require('../../assets/sprites/characters/walk/farmer_m_walk_E_5.png'),require('../../assets/sprites/characters/walk/farmer_m_walk_E_6.png'),require('../../assets/sprites/characters/walk/farmer_m_walk_E_7.png')],
    W:  [require('../../assets/sprites/characters/walk/farmer_m_walk_W_0.png'),require('../../assets/sprites/characters/walk/farmer_m_walk_W_1.png'),require('../../assets/sprites/characters/walk/farmer_m_walk_W_2.png'),require('../../assets/sprites/characters/walk/farmer_m_walk_W_3.png'),require('../../assets/sprites/characters/walk/farmer_m_walk_W_4.png'),require('../../assets/sprites/characters/walk/farmer_m_walk_W_5.png'),require('../../assets/sprites/characters/walk/farmer_m_walk_W_6.png'),require('../../assets/sprites/characters/walk/farmer_m_walk_W_7.png')],
    NE: [require('../../assets/sprites/characters/walk/farmer_m_walk_NE_0.png'),require('../../assets/sprites/characters/walk/farmer_m_walk_NE_1.png'),require('../../assets/sprites/characters/walk/farmer_m_walk_NE_2.png'),require('../../assets/sprites/characters/walk/farmer_m_walk_NE_3.png'),require('../../assets/sprites/characters/walk/farmer_m_walk_NE_4.png'),require('../../assets/sprites/characters/walk/farmer_m_walk_NE_5.png'),require('../../assets/sprites/characters/walk/farmer_m_walk_NE_6.png'),require('../../assets/sprites/characters/walk/farmer_m_walk_NE_7.png')],
    NW: [require('../../assets/sprites/characters/walk/farmer_m_walk_NW_0.png'),require('../../assets/sprites/characters/walk/farmer_m_walk_NW_1.png'),require('../../assets/sprites/characters/walk/farmer_m_walk_NW_2.png'),require('../../assets/sprites/characters/walk/farmer_m_walk_NW_3.png'),require('../../assets/sprites/characters/walk/farmer_m_walk_NW_4.png'),require('../../assets/sprites/characters/walk/farmer_m_walk_NW_5.png'),require('../../assets/sprites/characters/walk/farmer_m_walk_NW_6.png'),require('../../assets/sprites/characters/walk/farmer_m_walk_NW_7.png')],
    SE: [require('../../assets/sprites/characters/walk/farmer_m_walk_SE_0.png'),require('../../assets/sprites/characters/walk/farmer_m_walk_SE_1.png'),require('../../assets/sprites/characters/walk/farmer_m_walk_SE_2.png'),require('../../assets/sprites/characters/walk/farmer_m_walk_SE_3.png'),require('../../assets/sprites/characters/walk/farmer_m_walk_SE_4.png'),require('../../assets/sprites/characters/walk/farmer_m_walk_SE_5.png'),require('../../assets/sprites/characters/walk/farmer_m_walk_SE_6.png'),require('../../assets/sprites/characters/walk/farmer_m_walk_SE_7.png')],
    SW: [require('../../assets/sprites/characters/walk/farmer_m_walk_SW_0.png'),require('../../assets/sprites/characters/walk/farmer_m_walk_SW_1.png'),require('../../assets/sprites/characters/walk/farmer_m_walk_SW_2.png'),require('../../assets/sprites/characters/walk/farmer_m_walk_SW_3.png'),require('../../assets/sprites/characters/walk/farmer_m_walk_SW_4.png'),require('../../assets/sprites/characters/walk/farmer_m_walk_SW_5.png'),require('../../assets/sprites/characters/walk/farmer_m_walk_SW_6.png'),require('../../assets/sprites/characters/walk/farmer_m_walk_SW_7.png')],
  },
  female: {
    S:  [require('../../assets/sprites/characters/walk/farmer_f_walk_S_0.png'),require('../../assets/sprites/characters/walk/farmer_f_walk_S_1.png'),require('../../assets/sprites/characters/walk/farmer_f_walk_S_2.png'),require('../../assets/sprites/characters/walk/farmer_f_walk_S_3.png'),require('../../assets/sprites/characters/walk/farmer_f_walk_S_4.png'),require('../../assets/sprites/characters/walk/farmer_f_walk_S_5.png'),require('../../assets/sprites/characters/walk/farmer_f_walk_S_6.png'),require('../../assets/sprites/characters/walk/farmer_f_walk_S_7.png')],
    N:  [require('../../assets/sprites/characters/walk/farmer_f_walk_N_0.png'),require('../../assets/sprites/characters/walk/farmer_f_walk_N_1.png'),require('../../assets/sprites/characters/walk/farmer_f_walk_N_2.png'),require('../../assets/sprites/characters/walk/farmer_f_walk_N_3.png'),require('../../assets/sprites/characters/walk/farmer_f_walk_N_4.png'),require('../../assets/sprites/characters/walk/farmer_f_walk_N_5.png'),require('../../assets/sprites/characters/walk/farmer_f_walk_N_6.png'),require('../../assets/sprites/characters/walk/farmer_f_walk_N_7.png')],
    E:  [require('../../assets/sprites/characters/walk/farmer_f_walk_E_0.png'),require('../../assets/sprites/characters/walk/farmer_f_walk_E_1.png'),require('../../assets/sprites/characters/walk/farmer_f_walk_E_2.png'),require('../../assets/sprites/characters/walk/farmer_f_walk_E_3.png'),require('../../assets/sprites/characters/walk/farmer_f_walk_E_4.png'),require('../../assets/sprites/characters/walk/farmer_f_walk_E_5.png'),require('../../assets/sprites/characters/walk/farmer_f_walk_E_6.png'),require('../../assets/sprites/characters/walk/farmer_f_walk_E_7.png')],
    W:  [require('../../assets/sprites/characters/walk/farmer_f_walk_W_0.png'),require('../../assets/sprites/characters/walk/farmer_f_walk_W_1.png'),require('../../assets/sprites/characters/walk/farmer_f_walk_W_2.png'),require('../../assets/sprites/characters/walk/farmer_f_walk_W_3.png'),require('../../assets/sprites/characters/walk/farmer_f_walk_W_4.png'),require('../../assets/sprites/characters/walk/farmer_f_walk_W_5.png'),require('../../assets/sprites/characters/walk/farmer_f_walk_W_6.png'),require('../../assets/sprites/characters/walk/farmer_f_walk_W_7.png')],
    NE: [require('../../assets/sprites/characters/walk/farmer_f_walk_NE_0.png'),require('../../assets/sprites/characters/walk/farmer_f_walk_NE_1.png'),require('../../assets/sprites/characters/walk/farmer_f_walk_NE_2.png'),require('../../assets/sprites/characters/walk/farmer_f_walk_NE_3.png'),require('../../assets/sprites/characters/walk/farmer_f_walk_NE_4.png'),require('../../assets/sprites/characters/walk/farmer_f_walk_NE_5.png'),require('../../assets/sprites/characters/walk/farmer_f_walk_NE_6.png'),require('../../assets/sprites/characters/walk/farmer_f_walk_NE_7.png')],
    NW: [require('../../assets/sprites/characters/walk/farmer_f_walk_NW_0.png'),require('../../assets/sprites/characters/walk/farmer_f_walk_NW_1.png'),require('../../assets/sprites/characters/walk/farmer_f_walk_NW_2.png'),require('../../assets/sprites/characters/walk/farmer_f_walk_NW_3.png'),require('../../assets/sprites/characters/walk/farmer_f_walk_NW_4.png'),require('../../assets/sprites/characters/walk/farmer_f_walk_NW_5.png'),require('../../assets/sprites/characters/walk/farmer_f_walk_NW_6.png'),require('../../assets/sprites/characters/walk/farmer_f_walk_NW_7.png')],
    SE: [require('../../assets/sprites/characters/walk/farmer_f_walk_SE_0.png'),require('../../assets/sprites/characters/walk/farmer_f_walk_SE_1.png'),require('../../assets/sprites/characters/walk/farmer_f_walk_SE_2.png'),require('../../assets/sprites/characters/walk/farmer_f_walk_SE_3.png'),require('../../assets/sprites/characters/walk/farmer_f_walk_SE_4.png'),require('../../assets/sprites/characters/walk/farmer_f_walk_SE_5.png'),require('../../assets/sprites/characters/walk/farmer_f_walk_SE_6.png'),require('../../assets/sprites/characters/walk/farmer_f_walk_SE_7.png')],
    SW: [require('../../assets/sprites/characters/walk/farmer_f_walk_SW_0.png'),require('../../assets/sprites/characters/walk/farmer_f_walk_SW_1.png'),require('../../assets/sprites/characters/walk/farmer_f_walk_SW_2.png'),require('../../assets/sprites/characters/walk/farmer_f_walk_SW_3.png'),require('../../assets/sprites/characters/walk/farmer_f_walk_SW_4.png'),require('../../assets/sprites/characters/walk/farmer_f_walk_SW_5.png'),require('../../assets/sprites/characters/walk/farmer_f_walk_SW_6.png'),require('../../assets/sprites/characters/walk/farmer_f_walk_SW_7.png')],
  },
};

// ─── Walk frames de outfits (8 dirs × 8 frames) ──────────────────────────────
export const OUTFIT_WALK_FRAMES: Record<string, WalkFrames> = {
  outfit_m_wizard: {
    S:  [require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_S_0.png'),require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_S_1.png'),require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_S_2.png'),require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_S_3.png'),require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_S_4.png'),require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_S_5.png'),require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_S_6.png'),require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_S_7.png')],
    N:  [require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_N_0.png'),require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_N_1.png'),require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_N_2.png'),require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_N_3.png'),require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_N_4.png'),require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_N_5.png'),require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_N_6.png'),require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_N_7.png')],
    E:  [require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_E_0.png'),require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_E_1.png'),require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_E_2.png'),require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_E_3.png'),require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_E_4.png'),require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_E_5.png'),require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_E_6.png'),require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_E_7.png')],
    W:  [require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_W_0.png'),require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_W_1.png'),require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_W_2.png'),require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_W_3.png'),require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_W_4.png'),require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_W_5.png'),require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_W_6.png'),require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_W_7.png')],
    NE: [require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_NE_0.png'),require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_NE_1.png'),require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_NE_2.png'),require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_NE_3.png'),require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_NE_4.png'),require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_NE_5.png'),require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_NE_6.png'),require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_NE_7.png')],
    NW: [require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_NW_0.png'),require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_NW_1.png'),require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_NW_2.png'),require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_NW_3.png'),require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_NW_4.png'),require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_NW_5.png'),require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_NW_6.png'),require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_NW_7.png')],
    SE: [require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_SE_0.png'),require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_SE_1.png'),require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_SE_2.png'),require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_SE_3.png'),require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_SE_4.png'),require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_SE_5.png'),require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_SE_6.png'),require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_SE_7.png')],
    SW: [require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_SW_0.png'),require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_SW_1.png'),require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_SW_2.png'),require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_SW_3.png'),require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_SW_4.png'),require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_SW_5.png'),require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_SW_6.png'),require('../../assets/sprites/characters/walk/outfit_m_wizard_walk_SW_7.png')],
  },
  outfit_m_worker: {
    S:  [require('../../assets/sprites/characters/walk/outfit_m_worker_walk_S_0.png'),require('../../assets/sprites/characters/walk/outfit_m_worker_walk_S_1.png'),require('../../assets/sprites/characters/walk/outfit_m_worker_walk_S_2.png'),require('../../assets/sprites/characters/walk/outfit_m_worker_walk_S_3.png'),require('../../assets/sprites/characters/walk/outfit_m_worker_walk_S_4.png'),require('../../assets/sprites/characters/walk/outfit_m_worker_walk_S_5.png'),require('../../assets/sprites/characters/walk/outfit_m_worker_walk_S_6.png'),require('../../assets/sprites/characters/walk/outfit_m_worker_walk_S_7.png')],
    N:  [require('../../assets/sprites/characters/walk/outfit_m_worker_walk_N_0.png'),require('../../assets/sprites/characters/walk/outfit_m_worker_walk_N_1.png'),require('../../assets/sprites/characters/walk/outfit_m_worker_walk_N_2.png'),require('../../assets/sprites/characters/walk/outfit_m_worker_walk_N_3.png'),require('../../assets/sprites/characters/walk/outfit_m_worker_walk_N_4.png'),require('../../assets/sprites/characters/walk/outfit_m_worker_walk_N_5.png'),require('../../assets/sprites/characters/walk/outfit_m_worker_walk_N_6.png'),require('../../assets/sprites/characters/walk/outfit_m_worker_walk_N_7.png')],
    E:  [require('../../assets/sprites/characters/walk/outfit_m_worker_walk_E_0.png'),require('../../assets/sprites/characters/walk/outfit_m_worker_walk_E_1.png'),require('../../assets/sprites/characters/walk/outfit_m_worker_walk_E_2.png'),require('../../assets/sprites/characters/walk/outfit_m_worker_walk_E_3.png'),require('../../assets/sprites/characters/walk/outfit_m_worker_walk_E_4.png'),require('../../assets/sprites/characters/walk/outfit_m_worker_walk_E_5.png'),require('../../assets/sprites/characters/walk/outfit_m_worker_walk_E_6.png'),require('../../assets/sprites/characters/walk/outfit_m_worker_walk_E_7.png')],
    W:  [require('../../assets/sprites/characters/walk/outfit_m_worker_walk_W_0.png'),require('../../assets/sprites/characters/walk/outfit_m_worker_walk_W_1.png'),require('../../assets/sprites/characters/walk/outfit_m_worker_walk_W_2.png'),require('../../assets/sprites/characters/walk/outfit_m_worker_walk_W_3.png'),require('../../assets/sprites/characters/walk/outfit_m_worker_walk_W_4.png'),require('../../assets/sprites/characters/walk/outfit_m_worker_walk_W_5.png'),require('../../assets/sprites/characters/walk/outfit_m_worker_walk_W_6.png'),require('../../assets/sprites/characters/walk/outfit_m_worker_walk_W_7.png')],
    NE: [require('../../assets/sprites/characters/walk/outfit_m_worker_walk_NE_0.png'),require('../../assets/sprites/characters/walk/outfit_m_worker_walk_NE_1.png'),require('../../assets/sprites/characters/walk/outfit_m_worker_walk_NE_2.png'),require('../../assets/sprites/characters/walk/outfit_m_worker_walk_NE_3.png'),require('../../assets/sprites/characters/walk/outfit_m_worker_walk_NE_4.png'),require('../../assets/sprites/characters/walk/outfit_m_worker_walk_NE_5.png'),require('../../assets/sprites/characters/walk/outfit_m_worker_walk_NE_6.png'),require('../../assets/sprites/characters/walk/outfit_m_worker_walk_NE_7.png')],
    NW: [require('../../assets/sprites/characters/walk/outfit_m_worker_walk_NW_0.png'),require('../../assets/sprites/characters/walk/outfit_m_worker_walk_NW_1.png'),require('../../assets/sprites/characters/walk/outfit_m_worker_walk_NW_2.png'),require('../../assets/sprites/characters/walk/outfit_m_worker_walk_NW_3.png'),require('../../assets/sprites/characters/walk/outfit_m_worker_walk_NW_4.png'),require('../../assets/sprites/characters/walk/outfit_m_worker_walk_NW_5.png'),require('../../assets/sprites/characters/walk/outfit_m_worker_walk_NW_6.png'),require('../../assets/sprites/characters/walk/outfit_m_worker_walk_NW_7.png')],
    SE: [require('../../assets/sprites/characters/walk/outfit_m_worker_walk_SE_0.png'),require('../../assets/sprites/characters/walk/outfit_m_worker_walk_SE_1.png'),require('../../assets/sprites/characters/walk/outfit_m_worker_walk_SE_2.png'),require('../../assets/sprites/characters/walk/outfit_m_worker_walk_SE_3.png'),require('../../assets/sprites/characters/walk/outfit_m_worker_walk_SE_4.png'),require('../../assets/sprites/characters/walk/outfit_m_worker_walk_SE_5.png'),require('../../assets/sprites/characters/walk/outfit_m_worker_walk_SE_6.png'),require('../../assets/sprites/characters/walk/outfit_m_worker_walk_SE_7.png')],
    SW: [require('../../assets/sprites/characters/walk/outfit_m_worker_walk_SW_0.png'),require('../../assets/sprites/characters/walk/outfit_m_worker_walk_SW_1.png'),require('../../assets/sprites/characters/walk/outfit_m_worker_walk_SW_2.png'),require('../../assets/sprites/characters/walk/outfit_m_worker_walk_SW_3.png'),require('../../assets/sprites/characters/walk/outfit_m_worker_walk_SW_4.png'),require('../../assets/sprites/characters/walk/outfit_m_worker_walk_SW_5.png'),require('../../assets/sprites/characters/walk/outfit_m_worker_walk_SW_6.png'),require('../../assets/sprites/characters/walk/outfit_m_worker_walk_SW_7.png')],
  },
  outfit_m_red2: {
    S:  [require('../../assets/sprites/characters/walk/outfit_m_red2_walk_S_0.png'),require('../../assets/sprites/characters/walk/outfit_m_red2_walk_S_1.png'),require('../../assets/sprites/characters/walk/outfit_m_red2_walk_S_2.png'),require('../../assets/sprites/characters/walk/outfit_m_red2_walk_S_3.png'),require('../../assets/sprites/characters/walk/outfit_m_red2_walk_S_4.png'),require('../../assets/sprites/characters/walk/outfit_m_red2_walk_S_5.png'),require('../../assets/sprites/characters/walk/outfit_m_red2_walk_S_6.png'),require('../../assets/sprites/characters/walk/outfit_m_red2_walk_S_7.png')],
    N:  [require('../../assets/sprites/characters/walk/outfit_m_red2_walk_N_0.png'),require('../../assets/sprites/characters/walk/outfit_m_red2_walk_N_1.png'),require('../../assets/sprites/characters/walk/outfit_m_red2_walk_N_2.png'),require('../../assets/sprites/characters/walk/outfit_m_red2_walk_N_3.png'),require('../../assets/sprites/characters/walk/outfit_m_red2_walk_N_4.png'),require('../../assets/sprites/characters/walk/outfit_m_red2_walk_N_5.png'),require('../../assets/sprites/characters/walk/outfit_m_red2_walk_N_6.png'),require('../../assets/sprites/characters/walk/outfit_m_red2_walk_N_7.png')],
    E:  [require('../../assets/sprites/characters/walk/outfit_m_red2_walk_E_0.png'),require('../../assets/sprites/characters/walk/outfit_m_red2_walk_E_1.png'),require('../../assets/sprites/characters/walk/outfit_m_red2_walk_E_2.png'),require('../../assets/sprites/characters/walk/outfit_m_red2_walk_E_3.png'),require('../../assets/sprites/characters/walk/outfit_m_red2_walk_E_4.png'),require('../../assets/sprites/characters/walk/outfit_m_red2_walk_E_5.png'),require('../../assets/sprites/characters/walk/outfit_m_red2_walk_E_6.png'),require('../../assets/sprites/characters/walk/outfit_m_red2_walk_E_7.png')],
    W:  [require('../../assets/sprites/characters/walk/outfit_m_red2_walk_W_0.png'),require('../../assets/sprites/characters/walk/outfit_m_red2_walk_W_1.png'),require('../../assets/sprites/characters/walk/outfit_m_red2_walk_W_2.png'),require('../../assets/sprites/characters/walk/outfit_m_red2_walk_W_3.png'),require('../../assets/sprites/characters/walk/outfit_m_red2_walk_W_4.png'),require('../../assets/sprites/characters/walk/outfit_m_red2_walk_W_5.png'),require('../../assets/sprites/characters/walk/outfit_m_red2_walk_W_6.png'),require('../../assets/sprites/characters/walk/outfit_m_red2_walk_W_7.png')],
    NE: [require('../../assets/sprites/characters/walk/outfit_m_red2_walk_NE_0.png'),require('../../assets/sprites/characters/walk/outfit_m_red2_walk_NE_1.png'),require('../../assets/sprites/characters/walk/outfit_m_red2_walk_NE_2.png'),require('../../assets/sprites/characters/walk/outfit_m_red2_walk_NE_3.png'),require('../../assets/sprites/characters/walk/outfit_m_red2_walk_NE_4.png'),require('../../assets/sprites/characters/walk/outfit_m_red2_walk_NE_5.png'),require('../../assets/sprites/characters/walk/outfit_m_red2_walk_NE_6.png'),require('../../assets/sprites/characters/walk/outfit_m_red2_walk_NE_7.png')],
    NW: [require('../../assets/sprites/characters/walk/outfit_m_red2_walk_NW_0.png'),require('../../assets/sprites/characters/walk/outfit_m_red2_walk_NW_1.png'),require('../../assets/sprites/characters/walk/outfit_m_red2_walk_NW_2.png'),require('../../assets/sprites/characters/walk/outfit_m_red2_walk_NW_3.png'),require('../../assets/sprites/characters/walk/outfit_m_red2_walk_NW_4.png'),require('../../assets/sprites/characters/walk/outfit_m_red2_walk_NW_5.png'),require('../../assets/sprites/characters/walk/outfit_m_red2_walk_NW_6.png'),require('../../assets/sprites/characters/walk/outfit_m_red2_walk_NW_7.png')],
    SE: [require('../../assets/sprites/characters/walk/outfit_m_red2_walk_SE_0.png'),require('../../assets/sprites/characters/walk/outfit_m_red2_walk_SE_1.png'),require('../../assets/sprites/characters/walk/outfit_m_red2_walk_SE_2.png'),require('../../assets/sprites/characters/walk/outfit_m_red2_walk_SE_3.png'),require('../../assets/sprites/characters/walk/outfit_m_red2_walk_SE_4.png'),require('../../assets/sprites/characters/walk/outfit_m_red2_walk_SE_5.png'),require('../../assets/sprites/characters/walk/outfit_m_red2_walk_SE_6.png'),require('../../assets/sprites/characters/walk/outfit_m_red2_walk_SE_7.png')],
    SW: [require('../../assets/sprites/characters/walk/outfit_m_red2_walk_SW_0.png'),require('../../assets/sprites/characters/walk/outfit_m_red2_walk_SW_1.png'),require('../../assets/sprites/characters/walk/outfit_m_red2_walk_SW_2.png'),require('../../assets/sprites/characters/walk/outfit_m_red2_walk_SW_3.png'),require('../../assets/sprites/characters/walk/outfit_m_red2_walk_SW_4.png'),require('../../assets/sprites/characters/walk/outfit_m_red2_walk_SW_5.png'),require('../../assets/sprites/characters/walk/outfit_m_red2_walk_SW_6.png'),require('../../assets/sprites/characters/walk/outfit_m_red2_walk_SW_7.png')],
  },
  outfit_f_miner: {
    S:  [require('../../assets/sprites/characters/walk/outfit_f_miner_walk_S_0.png'),require('../../assets/sprites/characters/walk/outfit_f_miner_walk_S_1.png'),require('../../assets/sprites/characters/walk/outfit_f_miner_walk_S_2.png'),require('../../assets/sprites/characters/walk/outfit_f_miner_walk_S_3.png'),require('../../assets/sprites/characters/walk/outfit_f_miner_walk_S_4.png'),require('../../assets/sprites/characters/walk/outfit_f_miner_walk_S_5.png'),require('../../assets/sprites/characters/walk/outfit_f_miner_walk_S_6.png'),require('../../assets/sprites/characters/walk/outfit_f_miner_walk_S_7.png')],
    N:  [require('../../assets/sprites/characters/walk/outfit_f_miner_walk_N_0.png'),require('../../assets/sprites/characters/walk/outfit_f_miner_walk_N_1.png'),require('../../assets/sprites/characters/walk/outfit_f_miner_walk_N_2.png'),require('../../assets/sprites/characters/walk/outfit_f_miner_walk_N_3.png'),require('../../assets/sprites/characters/walk/outfit_f_miner_walk_N_4.png'),require('../../assets/sprites/characters/walk/outfit_f_miner_walk_N_5.png'),require('../../assets/sprites/characters/walk/outfit_f_miner_walk_N_6.png'),require('../../assets/sprites/characters/walk/outfit_f_miner_walk_N_7.png')],
    E:  [require('../../assets/sprites/characters/walk/outfit_f_miner_walk_E_0.png'),require('../../assets/sprites/characters/walk/outfit_f_miner_walk_E_1.png'),require('../../assets/sprites/characters/walk/outfit_f_miner_walk_E_2.png'),require('../../assets/sprites/characters/walk/outfit_f_miner_walk_E_3.png'),require('../../assets/sprites/characters/walk/outfit_f_miner_walk_E_4.png'),require('../../assets/sprites/characters/walk/outfit_f_miner_walk_E_5.png'),require('../../assets/sprites/characters/walk/outfit_f_miner_walk_E_6.png'),require('../../assets/sprites/characters/walk/outfit_f_miner_walk_E_7.png')],
    W:  [require('../../assets/sprites/characters/walk/outfit_f_miner_walk_W_0.png'),require('../../assets/sprites/characters/walk/outfit_f_miner_walk_W_1.png'),require('../../assets/sprites/characters/walk/outfit_f_miner_walk_W_2.png'),require('../../assets/sprites/characters/walk/outfit_f_miner_walk_W_3.png'),require('../../assets/sprites/characters/walk/outfit_f_miner_walk_W_4.png'),require('../../assets/sprites/characters/walk/outfit_f_miner_walk_W_5.png'),require('../../assets/sprites/characters/walk/outfit_f_miner_walk_W_6.png'),require('../../assets/sprites/characters/walk/outfit_f_miner_walk_W_7.png')],
    NE: [require('../../assets/sprites/characters/walk/outfit_f_miner_walk_NE_0.png'),require('../../assets/sprites/characters/walk/outfit_f_miner_walk_NE_1.png'),require('../../assets/sprites/characters/walk/outfit_f_miner_walk_NE_2.png'),require('../../assets/sprites/characters/walk/outfit_f_miner_walk_NE_3.png'),require('../../assets/sprites/characters/walk/outfit_f_miner_walk_NE_4.png'),require('../../assets/sprites/characters/walk/outfit_f_miner_walk_NE_5.png'),require('../../assets/sprites/characters/walk/outfit_f_miner_walk_NE_6.png'),require('../../assets/sprites/characters/walk/outfit_f_miner_walk_NE_7.png')],
    NW: [require('../../assets/sprites/characters/walk/outfit_f_miner_walk_NW_0.png'),require('../../assets/sprites/characters/walk/outfit_f_miner_walk_NW_1.png'),require('../../assets/sprites/characters/walk/outfit_f_miner_walk_NW_2.png'),require('../../assets/sprites/characters/walk/outfit_f_miner_walk_NW_3.png'),require('../../assets/sprites/characters/walk/outfit_f_miner_walk_NW_4.png'),require('../../assets/sprites/characters/walk/outfit_f_miner_walk_NW_5.png'),require('../../assets/sprites/characters/walk/outfit_f_miner_walk_NW_6.png'),require('../../assets/sprites/characters/walk/outfit_f_miner_walk_NW_7.png')],
    SE: [require('../../assets/sprites/characters/walk/outfit_f_miner_walk_SE_0.png'),require('../../assets/sprites/characters/walk/outfit_f_miner_walk_SE_1.png'),require('../../assets/sprites/characters/walk/outfit_f_miner_walk_SE_2.png'),require('../../assets/sprites/characters/walk/outfit_f_miner_walk_SE_3.png'),require('../../assets/sprites/characters/walk/outfit_f_miner_walk_SE_4.png'),require('../../assets/sprites/characters/walk/outfit_f_miner_walk_SE_5.png'),require('../../assets/sprites/characters/walk/outfit_f_miner_walk_SE_6.png'),require('../../assets/sprites/characters/walk/outfit_f_miner_walk_SE_7.png')],
    SW: [require('../../assets/sprites/characters/walk/outfit_f_miner_walk_SW_0.png'),require('../../assets/sprites/characters/walk/outfit_f_miner_walk_SW_1.png'),require('../../assets/sprites/characters/walk/outfit_f_miner_walk_SW_2.png'),require('../../assets/sprites/characters/walk/outfit_f_miner_walk_SW_3.png'),require('../../assets/sprites/characters/walk/outfit_f_miner_walk_SW_4.png'),require('../../assets/sprites/characters/walk/outfit_f_miner_walk_SW_5.png'),require('../../assets/sprites/characters/walk/outfit_f_miner_walk_SW_6.png'),require('../../assets/sprites/characters/walk/outfit_f_miner_walk_SW_7.png')],
  },
  outfit_f_purple: {
    S:  [require('../../assets/sprites/characters/walk/outfit_f_purple_walk_S_0.png'),require('../../assets/sprites/characters/walk/outfit_f_purple_walk_S_1.png'),require('../../assets/sprites/characters/walk/outfit_f_purple_walk_S_2.png'),require('../../assets/sprites/characters/walk/outfit_f_purple_walk_S_3.png'),require('../../assets/sprites/characters/walk/outfit_f_purple_walk_S_4.png'),require('../../assets/sprites/characters/walk/outfit_f_purple_walk_S_5.png'),require('../../assets/sprites/characters/walk/outfit_f_purple_walk_S_6.png'),require('../../assets/sprites/characters/walk/outfit_f_purple_walk_S_7.png')],
    N:  [require('../../assets/sprites/characters/walk/outfit_f_purple_walk_N_0.png'),require('../../assets/sprites/characters/walk/outfit_f_purple_walk_N_1.png'),require('../../assets/sprites/characters/walk/outfit_f_purple_walk_N_2.png'),require('../../assets/sprites/characters/walk/outfit_f_purple_walk_N_3.png'),require('../../assets/sprites/characters/walk/outfit_f_purple_walk_N_4.png'),require('../../assets/sprites/characters/walk/outfit_f_purple_walk_N_5.png'),require('../../assets/sprites/characters/walk/outfit_f_purple_walk_N_6.png'),require('../../assets/sprites/characters/walk/outfit_f_purple_walk_N_7.png')],
    E:  [require('../../assets/sprites/characters/walk/outfit_f_purple_walk_E_0.png'),require('../../assets/sprites/characters/walk/outfit_f_purple_walk_E_1.png'),require('../../assets/sprites/characters/walk/outfit_f_purple_walk_E_2.png'),require('../../assets/sprites/characters/walk/outfit_f_purple_walk_E_3.png'),require('../../assets/sprites/characters/walk/outfit_f_purple_walk_E_4.png'),require('../../assets/sprites/characters/walk/outfit_f_purple_walk_E_5.png'),require('../../assets/sprites/characters/walk/outfit_f_purple_walk_E_6.png'),require('../../assets/sprites/characters/walk/outfit_f_purple_walk_E_7.png')],
    W:  [require('../../assets/sprites/characters/walk/outfit_f_purple_walk_W_0.png'),require('../../assets/sprites/characters/walk/outfit_f_purple_walk_W_1.png'),require('../../assets/sprites/characters/walk/outfit_f_purple_walk_W_2.png'),require('../../assets/sprites/characters/walk/outfit_f_purple_walk_W_3.png'),require('../../assets/sprites/characters/walk/outfit_f_purple_walk_W_4.png'),require('../../assets/sprites/characters/walk/outfit_f_purple_walk_W_5.png'),require('../../assets/sprites/characters/walk/outfit_f_purple_walk_W_6.png'),require('../../assets/sprites/characters/walk/outfit_f_purple_walk_W_7.png')],
    NE: [require('../../assets/sprites/characters/walk/outfit_f_purple_walk_NE_0.png'),require('../../assets/sprites/characters/walk/outfit_f_purple_walk_NE_1.png'),require('../../assets/sprites/characters/walk/outfit_f_purple_walk_NE_2.png'),require('../../assets/sprites/characters/walk/outfit_f_purple_walk_NE_3.png'),require('../../assets/sprites/characters/walk/outfit_f_purple_walk_NE_4.png'),require('../../assets/sprites/characters/walk/outfit_f_purple_walk_NE_5.png'),require('../../assets/sprites/characters/walk/outfit_f_purple_walk_NE_6.png'),require('../../assets/sprites/characters/walk/outfit_f_purple_walk_NE_7.png')],
    NW: [require('../../assets/sprites/characters/walk/outfit_f_purple_walk_NW_0.png'),require('../../assets/sprites/characters/walk/outfit_f_purple_walk_NW_1.png'),require('../../assets/sprites/characters/walk/outfit_f_purple_walk_NW_2.png'),require('../../assets/sprites/characters/walk/outfit_f_purple_walk_NW_3.png'),require('../../assets/sprites/characters/walk/outfit_f_purple_walk_NW_4.png'),require('../../assets/sprites/characters/walk/outfit_f_purple_walk_NW_5.png'),require('../../assets/sprites/characters/walk/outfit_f_purple_walk_NW_6.png'),require('../../assets/sprites/characters/walk/outfit_f_purple_walk_NW_7.png')],
    SE: [require('../../assets/sprites/characters/walk/outfit_f_purple_walk_SE_0.png'),require('../../assets/sprites/characters/walk/outfit_f_purple_walk_SE_1.png'),require('../../assets/sprites/characters/walk/outfit_f_purple_walk_SE_2.png'),require('../../assets/sprites/characters/walk/outfit_f_purple_walk_SE_3.png'),require('../../assets/sprites/characters/walk/outfit_f_purple_walk_SE_4.png'),require('../../assets/sprites/characters/walk/outfit_f_purple_walk_SE_5.png'),require('../../assets/sprites/characters/walk/outfit_f_purple_walk_SE_6.png'),require('../../assets/sprites/characters/walk/outfit_f_purple_walk_SE_7.png')],
    SW: [require('../../assets/sprites/characters/walk/outfit_f_purple_walk_SW_0.png'),require('../../assets/sprites/characters/walk/outfit_f_purple_walk_SW_1.png'),require('../../assets/sprites/characters/walk/outfit_f_purple_walk_SW_2.png'),require('../../assets/sprites/characters/walk/outfit_f_purple_walk_SW_3.png'),require('../../assets/sprites/characters/walk/outfit_f_purple_walk_SW_4.png'),require('../../assets/sprites/characters/walk/outfit_f_purple_walk_SW_5.png'),require('../../assets/sprites/characters/walk/outfit_f_purple_walk_SW_6.png'),require('../../assets/sprites/characters/walk/outfit_f_purple_walk_SW_7.png')],
  },
  outfit_f_summer: {
    S:  [require('../../assets/sprites/characters/walk/outfit_f_summer_walk_S_0.png'),require('../../assets/sprites/characters/walk/outfit_f_summer_walk_S_1.png'),require('../../assets/sprites/characters/walk/outfit_f_summer_walk_S_2.png'),require('../../assets/sprites/characters/walk/outfit_f_summer_walk_S_3.png'),require('../../assets/sprites/characters/walk/outfit_f_summer_walk_S_4.png'),require('../../assets/sprites/characters/walk/outfit_f_summer_walk_S_5.png'),require('../../assets/sprites/characters/walk/outfit_f_summer_walk_S_6.png'),require('../../assets/sprites/characters/walk/outfit_f_summer_walk_S_7.png')],
    N:  [require('../../assets/sprites/characters/walk/outfit_f_summer_walk_N_0.png'),require('../../assets/sprites/characters/walk/outfit_f_summer_walk_N_1.png'),require('../../assets/sprites/characters/walk/outfit_f_summer_walk_N_2.png'),require('../../assets/sprites/characters/walk/outfit_f_summer_walk_N_3.png'),require('../../assets/sprites/characters/walk/outfit_f_summer_walk_N_4.png'),require('../../assets/sprites/characters/walk/outfit_f_summer_walk_N_5.png'),require('../../assets/sprites/characters/walk/outfit_f_summer_walk_N_6.png'),require('../../assets/sprites/characters/walk/outfit_f_summer_walk_N_7.png')],
    E:  [require('../../assets/sprites/characters/walk/outfit_f_summer_walk_E_0.png'),require('../../assets/sprites/characters/walk/outfit_f_summer_walk_E_1.png'),require('../../assets/sprites/characters/walk/outfit_f_summer_walk_E_2.png'),require('../../assets/sprites/characters/walk/outfit_f_summer_walk_E_3.png'),require('../../assets/sprites/characters/walk/outfit_f_summer_walk_E_4.png'),require('../../assets/sprites/characters/walk/outfit_f_summer_walk_E_5.png'),require('../../assets/sprites/characters/walk/outfit_f_summer_walk_E_6.png'),require('../../assets/sprites/characters/walk/outfit_f_summer_walk_E_7.png')],
    W:  [require('../../assets/sprites/characters/walk/outfit_f_summer_walk_W_0.png'),require('../../assets/sprites/characters/walk/outfit_f_summer_walk_W_1.png'),require('../../assets/sprites/characters/walk/outfit_f_summer_walk_W_2.png'),require('../../assets/sprites/characters/walk/outfit_f_summer_walk_W_3.png'),require('../../assets/sprites/characters/walk/outfit_f_summer_walk_W_4.png'),require('../../assets/sprites/characters/walk/outfit_f_summer_walk_W_5.png'),require('../../assets/sprites/characters/walk/outfit_f_summer_walk_W_6.png'),require('../../assets/sprites/characters/walk/outfit_f_summer_walk_W_7.png')],
    NE: [require('../../assets/sprites/characters/walk/outfit_f_summer_walk_NE_0.png'),require('../../assets/sprites/characters/walk/outfit_f_summer_walk_NE_1.png'),require('../../assets/sprites/characters/walk/outfit_f_summer_walk_NE_2.png'),require('../../assets/sprites/characters/walk/outfit_f_summer_walk_NE_3.png'),require('../../assets/sprites/characters/walk/outfit_f_summer_walk_NE_4.png'),require('../../assets/sprites/characters/walk/outfit_f_summer_walk_NE_5.png'),require('../../assets/sprites/characters/walk/outfit_f_summer_walk_NE_6.png'),require('../../assets/sprites/characters/walk/outfit_f_summer_walk_NE_7.png')],
    NW: [require('../../assets/sprites/characters/walk/outfit_f_summer_walk_NW_0.png'),require('../../assets/sprites/characters/walk/outfit_f_summer_walk_NW_1.png'),require('../../assets/sprites/characters/walk/outfit_f_summer_walk_NW_2.png'),require('../../assets/sprites/characters/walk/outfit_f_summer_walk_NW_3.png'),require('../../assets/sprites/characters/walk/outfit_f_summer_walk_NW_4.png'),require('../../assets/sprites/characters/walk/outfit_f_summer_walk_NW_5.png'),require('../../assets/sprites/characters/walk/outfit_f_summer_walk_NW_6.png'),require('../../assets/sprites/characters/walk/outfit_f_summer_walk_NW_7.png')],
    SE: [require('../../assets/sprites/characters/walk/outfit_f_summer_walk_SE_0.png'),require('../../assets/sprites/characters/walk/outfit_f_summer_walk_SE_1.png'),require('../../assets/sprites/characters/walk/outfit_f_summer_walk_SE_2.png'),require('../../assets/sprites/characters/walk/outfit_f_summer_walk_SE_3.png'),require('../../assets/sprites/characters/walk/outfit_f_summer_walk_SE_4.png'),require('../../assets/sprites/characters/walk/outfit_f_summer_walk_SE_5.png'),require('../../assets/sprites/characters/walk/outfit_f_summer_walk_SE_6.png'),require('../../assets/sprites/characters/walk/outfit_f_summer_walk_SE_7.png')],
    SW: [require('../../assets/sprites/characters/walk/outfit_f_summer_walk_SW_0.png'),require('../../assets/sprites/characters/walk/outfit_f_summer_walk_SW_1.png'),require('../../assets/sprites/characters/walk/outfit_f_summer_walk_SW_2.png'),require('../../assets/sprites/characters/walk/outfit_f_summer_walk_SW_3.png'),require('../../assets/sprites/characters/walk/outfit_f_summer_walk_SW_4.png'),require('../../assets/sprites/characters/walk/outfit_f_summer_walk_SW_5.png'),require('../../assets/sprites/characters/walk/outfit_f_summer_walk_SW_6.png'),require('../../assets/sprites/characters/walk/outfit_f_summer_walk_SW_7.png')],
  },
};

// Helper: mapea un único sprite a las 8 direcciones
function allDirs(s: any): CharSprites {
  return { S: s, SE: s, E: s, NE: s, N: s, NW: s, W: s, SW: s };
}

// Outfits — un único sprite frontal mapeado a 8 dirs (como mascotas)
// outfit_m_overalls y outfit_f_dress → usan FARMER_SPRITES por defecto (fallback en IdleCharacter)
export const OUTFIT_SPRITES: Record<string, CharSprites | null> = {
  // Masculino — 8 direcciones
  outfit_m_wizard: { S: require('../../assets/sprites/characters/farmer_m_wizard_s.png'), SE: require('../../assets/sprites/characters/farmer_m_wizard_se.png'), E: require('../../assets/sprites/characters/farmer_m_wizard_e.png'), NE: require('../../assets/sprites/characters/farmer_m_wizard_ne.png'), N: require('../../assets/sprites/characters/farmer_m_wizard_n.png'), NW: require('../../assets/sprites/characters/farmer_m_wizard_nw.png'), W: require('../../assets/sprites/characters/farmer_m_wizard_w.png'), SW: require('../../assets/sprites/characters/farmer_m_wizard_sw.png') },
  outfit_m_worker: { S: require('../../assets/sprites/characters/farmer_m_worker_s.png'), SE: require('../../assets/sprites/characters/farmer_m_worker_se.png'), E: require('../../assets/sprites/characters/farmer_m_worker_e.png'), NE: require('../../assets/sprites/characters/farmer_m_worker_ne.png'), N: require('../../assets/sprites/characters/farmer_m_worker_n.png'), NW: require('../../assets/sprites/characters/farmer_m_worker_nw.png'), W: require('../../assets/sprites/characters/farmer_m_worker_w.png'), SW: require('../../assets/sprites/characters/farmer_m_worker_sw.png') },
  outfit_m_red2:   { S: require('../../assets/sprites/characters/farmer_m_red2_s.png'),   SE: require('../../assets/sprites/characters/farmer_m_red2_se.png'),   E: require('../../assets/sprites/characters/farmer_m_red2_e.png'),   NE: require('../../assets/sprites/characters/farmer_m_red2_ne.png'),   N: require('../../assets/sprites/characters/farmer_m_red2_n.png'),   NW: require('../../assets/sprites/characters/farmer_m_red2_nw.png'),   W: require('../../assets/sprites/characters/farmer_m_red2_w.png'),   SW: require('../../assets/sprites/characters/farmer_m_red2_sw.png')   },
  // Femenino — 8 direcciones
  outfit_f_miner:  { S: require('../../assets/sprites/characters/farmer_f_miner_s.png'),  SE: require('../../assets/sprites/characters/farmer_f_miner_se.png'),  E: require('../../assets/sprites/characters/farmer_f_miner_e.png'),  NE: require('../../assets/sprites/characters/farmer_f_miner_ne.png'),  N: require('../../assets/sprites/characters/farmer_f_miner_n.png'),  NW: require('../../assets/sprites/characters/farmer_f_miner_nw.png'),  W: require('../../assets/sprites/characters/farmer_f_miner_w.png'),  SW: require('../../assets/sprites/characters/farmer_f_miner_sw.png')  },
  outfit_f_summer: { S: require('../../assets/sprites/characters/farmer_f_summer_s.png'), SE: require('../../assets/sprites/characters/farmer_f_summer_se.png'), E: require('../../assets/sprites/characters/farmer_f_summer_e.png'), NE: require('../../assets/sprites/characters/farmer_f_summer_ne.png'), N: require('../../assets/sprites/characters/farmer_f_summer_n.png'), NW: require('../../assets/sprites/characters/farmer_f_summer_nw.png'), W: require('../../assets/sprites/characters/farmer_f_summer_w.png'), SW: require('../../assets/sprites/characters/farmer_f_summer_sw.png') },
  outfit_f_purple: { S: require('../../assets/sprites/characters/farmer_f_purple_s.png'), SE: require('../../assets/sprites/characters/farmer_f_purple_se.png'), E: require('../../assets/sprites/characters/farmer_f_purple_e.png'), NE: require('../../assets/sprites/characters/farmer_f_purple_ne.png'), N: require('../../assets/sprites/characters/farmer_f_purple_n.png'), NW: require('../../assets/sprites/characters/farmer_f_purple_nw.png'), W: require('../../assets/sprites/characters/farmer_f_purple_w.png'), SW: require('../../assets/sprites/characters/farmer_f_purple_sw.png') },
  // Femenino estacional — dirección única (allDirs) — se añaden al descargar
};


export const PET_SPRITES: Record<string, CharSprites | null> = {
  pet_orange_cat: {
    S:  require('../../assets/sprites/characters/cat_orange_s.png'),
    SE: require('../../assets/sprites/characters/cat_orange_se.png'),
    E:  require('../../assets/sprites/characters/cat_orange_e.png'),
    NE: require('../../assets/sprites/characters/cat_orange_ne.png'),
    N:  require('../../assets/sprites/characters/cat_orange_n.png'),
    NW: require('../../assets/sprites/characters/cat_orange_nw.png'),
    W:  require('../../assets/sprites/characters/cat_orange_w.png'),
    SW: require('../../assets/sprites/characters/cat_orange_sw.png'),
  },
  pet_dog: {
    S:  require('../../assets/sprites/characters/dog_s.png'),
    SE: require('../../assets/sprites/characters/dog_se.png'),
    E:  require('../../assets/sprites/characters/dog_e.png'),
    NE: require('../../assets/sprites/characters/dog_ne.png'),
    N:  require('../../assets/sprites/characters/dog_n.png'),
    NW: require('../../assets/sprites/characters/dog_nw.png'),
    W:  require('../../assets/sprites/characters/dog_w.png'),
    SW: require('../../assets/sprites/characters/dog_sw.png'),
  },
  pet_bunny: {
    S:  require('../../assets/sprites/characters/bunny_s.png'),
    SE: require('../../assets/sprites/characters/bunny_se.png'),
    E:  require('../../assets/sprites/characters/bunny_e.png'),
    NE: require('../../assets/sprites/characters/bunny_ne.png'),
    N:  require('../../assets/sprites/characters/bunny_n.png'),
    NW: require('../../assets/sprites/characters/bunny_nw.png'),
    W:  require('../../assets/sprites/characters/bunny_w.png'),
    SW: require('../../assets/sprites/characters/bunny_sw.png'),
  },
};

// ─── Tiles ────────────────────────────────────────────────────────────────────
export const TILE_SPRITES: Record<string, any> = {
  grass:   require('../../assets/sprites/tiles/grass.png'),
  dirt:    require('../../assets/sprites/tiles/dirt.png'),
  path:    require('../../assets/sprites/tiles/path.png'),
  water:   require('../../assets/sprites/tiles/water.png'),
  fence_h: require('../../assets/sprites/tiles/fence_h.png'),
  fence_v: require('../../assets/sprites/tiles/fence_v.png'),
};

// 3 variantes de césped Stardew-style para decorar el suelo
export const GRASS_TILES = [
  require('../../assets/sprites/tiles/grass_1.png'),
  require('../../assets/sprites/tiles/grass_2.png'),
  require('../../assets/sprites/tiles/grass_3.png'),
];

// ─── Mina ─────────────────────────────────────────────────────────────────────
export const MINE_SPRITES: Record<string, any> = {
  rock_stone:  require('../../assets/sprites/mine/rock_stone.png'),
  rock_coal:   require('../../assets/sprites/mine/rock_coal.png'),
  rock_iron:   require('../../assets/sprites/mine/rock_iron.png'),
  rock_copper: require('../../assets/sprites/mine/rock_copper.png'),
  rock_gold:   require('../../assets/sprites/mine/rock_gold.png'),
  rock_gem:    require('../../assets/sprites/mine/rock_gem.png'),
  chest:       require('../../assets/sprites/mine/chest.png'),
  entrance:    require('../../assets/sprites/mine/entrance.png'),
};

// ─── Items de inventario ──────────────────────────────────────────────────────
export const ITEM_SPRITES: Record<string, any> = {
  wood:   require('../../assets/sprites/items/wood.png'),
  stone:  require('../../assets/sprites/items/stone.png'),
  coal:   require('../../assets/sprites/items/coal.png'),
  iron:   require('../../assets/sprites/items/iron.png'),
  copper: require('../../assets/sprites/items/copper.png'),
  gold:   require('../../assets/sprites/items/gold.png'),
  gem:      require('../../assets/sprites/items/gem.png'),
  crystal:  require('../../assets/sprites/items/crystal.png'),
  egg:      require('../../assets/sprites/items/egg.png'),
  milk:     require('../../assets/sprites/items/milk.png'),
  wool:     require('../../assets/sprites/items/wool.png'),
  egg_duck: require('../../assets/sprites/items/egg_duck.png'),
  truffle:  require('../../assets/sprites/items/truffle.png'),
  milk_goat:   require('../../assets/sprites/items/milk_goat.png'),
  cheese:      require('../../assets/sprites/items/cheese.png'),
  cheese_goat: require('../../assets/sprites/items/cheese_goat.png'),
  cloth:       require('../../assets/sprites/items/cloth.png'),
  coin:     require('../../assets/sprites/items/coin.png'),
};

// ─── Edificios ────────────────────────────────────────────────────────────────
export const SPRITE_HOUSE        = require('../../assets/sprites/buildings/house.png');
export const SPRITE_FARMHOUSE    = require('../../assets/sprites/buildings/farmhouse.png');
export const SPRITE_COTTAGE      = require('../../assets/sprites/buildings/cottage.png');
export const SPRITE_CABIN        = require('../../assets/sprites/buildings/cabin.png');
export const SPRITE_MANOR        = require('../../assets/sprites/buildings/manor.png');
export const SPRITE_HACIENDA     = require('../../assets/sprites/buildings/hacienda.png');
export const SPRITE_HENHOUSE     = require('../../assets/sprites/buildings/henhouse.png');
export const SPRITE_STABLE       = require('../../assets/sprites/buildings/stable.png');
export const SPRITE_FORGE        = require('../../assets/sprites/buildings/forge.png');

export const SPRITE_PIGSTY = require('../../assets/sprites/buildings/pigsty.png');

export const BUILDING_SPRITES: Record<string, any> = {
  chicken_coop: require('../../assets/sprites/buildings/henhouse.png'),
  stable:       require('../../assets/sprites/buildings/stable.png'),
  forge:        require('../../assets/sprites/buildings/forge.png'),
  pigsty:       require('../../assets/sprites/buildings/pigsty.png'),
  dairy:        require('../../assets/sprites/buildings/dairy.png'),
  loom:         require('../../assets/sprites/buildings/loom.png'),
  greenhouse:   require('../../assets/sprites/buildings/greenhouse.png'),
  warehouse:    require('../../assets/sprites/buildings/warehouse.png'),
};

// ─── Animales ─────────────────────────────────────────────────────────────────
// south = vista frontal (cara al jugador), east = vista lateral derecha
export const ANIMAL_SPRITES: Record<string, { south: any; east: any; walkFrames?: any[] }> = {
  chicken: {
    south: require('../../assets/sprites/animals/chicken_s.png'),
    east:  require('../../assets/sprites/animals/chicken_e.png'),
    walkFrames: [
      require('../../assets/sprites/animals/chicken_s.png'),
      require('../../assets/sprites/animals/chicken_e.png'),
    ],
  },
  cow:     { south: require('../../assets/sprites/animals/cow.png'),    east: require('../../assets/sprites/animals/cow_east.png')   },
  pig:     { south: require('../../assets/sprites/animals/pig.png'),    east: require('../../assets/sprites/animals/pig_east.png')   },
  sheep:   { south: require('../../assets/sprites/animals/sheep.png'),  east: require('../../assets/sprites/animals/sheep_east.png') },
  goat:    { south: require('../../assets/sprites/animals/goat.png'),   east: require('../../assets/sprites/animals/goat_east.png')  },
  duck:    { south: require('../../assets/sprites/animals/duck.png'),   east: require('../../assets/sprites/animals/duck_east.png')  },
};

// ─── Naturaleza ───────────────────────────────────────────────────────────────
export const SPRITE_TREE       = require('../../assets/sprites/nature/tree.png');
export const SPRITE_TREE_CLEAN = require('../../assets/sprites/nature/tree_clean.png');
export const SPRITE_FOREST     = require('../../assets/sprites/nature/forest.png');
export const SPRITE_CHICKEN   = require('../../assets/sprites/nature/chicken.png');
export const SPRITE_LEAF      = require('../../assets/sprites/nature/leaf.png');
export const SPRITE_NUT       = require('../../assets/sprites/nature/nut.png');
export const SPRITE_DANDELION = require('../../assets/sprites/nature/dandelion.png');
export const SPRITE_MUSHROOM  = require('../../assets/sprites/nature/mushroom.png');
export const SPRITE_BUTTERFLY = require('../../assets/sprites/nature/butterfly.png');

// ─── Cultivos ─────────────────────────────────────────────────────────────────
// root: trigo, zanahoria, patata, remolacha, ajo, col, calabaza, aceituna
// fruit: tomate, maíz, girasol, melón, fresa, uva, manzana, champiñón
export const CROP_ROOT = [
  require('../../assets/sprites/crops/root_0.png'),
  require('../../assets/sprites/crops/root_1.png'),
  require('../../assets/sprites/crops/root_2.png'),
  require('../../assets/sprites/crops/root_3.png'),
  require('../../assets/sprites/crops/root_4.png'),
];
export const CROP_FRUIT = [
  require('../../assets/sprites/crops/fruit_0.png'),
  require('../../assets/sprites/crops/fruit_1.png'),
  require('../../assets/sprites/crops/fruit_2.png'),
  require('../../assets/sprites/crops/fruit_3.png'),
  require('../../assets/sprites/crops/fruit_4.png'),
];

export type CropSeq = [any, any, any, any, any];

// Sprites maduros (stage 4) por cultivo — se van añadiendo a medida que se generan
export const CROP_MATURE: Partial<Record<string, any>> = {
  wheat:      require('../../assets/sprites/crops/wheat.png'),
  carrot:     require('../../assets/sprites/crops/carrot.png'),
  potato:     require('../../assets/sprites/crops/potato.png'),
  strawberry: require('../../assets/sprites/crops/strawberry.png'),
  tomato:     require('../../assets/sprites/crops/tomato.png'),
  corn:       require('../../assets/sprites/crops/corn.png'),
  sunflower:  require('../../assets/sprites/crops/sunflower.png'),
  melon:      require('../../assets/sprites/crops/melon.png'),
  beetroot:   require('../../assets/sprites/crops/beetroot.png'),
  pumpkin:    require('../../assets/sprites/crops/pumpkin.png'),
  grape:      require('../../assets/sprites/crops/grape.png'),
  apple:      require('../../assets/sprites/crops/apple.png'),
  garlic:     require('../../assets/sprites/crops/garlic.png'),
  cabbage:    require('../../assets/sprites/crops/cabbage.png'),
  mushroom:   require('../../assets/sprites/crops/mushroom.png'),
  olive:      require('../../assets/sprites/crops/olive.png'),
};

function cropSeq(base: any[], cropId: string): CropSeq {
  const mature = CROP_MATURE[cropId];
  if (mature) return [base[0], base[1], base[2], base[3], mature];
  return base as CropSeq;
}

export const CROP_SEQUENCE: Record<string, CropSeq> = {
  wheat:      cropSeq(CROP_ROOT,  'wheat'),
  carrot:     cropSeq(CROP_ROOT,  'carrot'),
  potato:     cropSeq(CROP_ROOT,  'potato'),
  beetroot:   cropSeq(CROP_ROOT,  'beetroot'),
  garlic:     cropSeq(CROP_ROOT,  'garlic'),
  cabbage:    cropSeq(CROP_ROOT,  'cabbage'),
  pumpkin:    cropSeq(CROP_ROOT,  'pumpkin'),
  olive:      cropSeq(CROP_ROOT,  'olive'),
  tomato:     cropSeq(CROP_FRUIT, 'tomato'),
  corn:       cropSeq(CROP_FRUIT, 'corn'),
  sunflower:  cropSeq(CROP_FRUIT, 'sunflower'),
  melon:      cropSeq(CROP_FRUIT, 'melon'),
  strawberry: cropSeq(CROP_FRUIT, 'strawberry'),
  grape:      cropSeq(CROP_FRUIT, 'grape'),
  apple:      cropSeq(CROP_FRUIT, 'apple'),
  mushroom:   cropSeq(CROP_FRUIT, 'mushroom'),
};

// ─── Peces ────────────────────────────────────────────────────────────────────
export const FISH_SPRITES: Record<string, any> = {
  sardine:     require('../../assets/sprites/fish/sardine.png'),
  carp:        require('../../assets/sprites/fish/carp.png'),
  trout:       require('../../assets/sprites/fish/trout.png'),
  catfish:     require('../../assets/sprites/fish/catfish.png'),
  bass:        require('../../assets/sprites/fish/bass.png'),
  salmon:      require('../../assets/sprites/fish/salmon.png'),
  pike:        require('../../assets/sprites/fish/pike.png'),
  tuna:        require('../../assets/sprites/fish/tuna.png'),
  swordfish:   require('../../assets/sprites/fish/swordfish.png'),
  octopus:     require('../../assets/sprites/fish/octopus.png'),
  golden_fish: require('../../assets/sprites/fish/golden_fish.png'),
  shark:       require('../../assets/sprites/fish/shark.png'),
  dragon_fish: require('../../assets/sprites/fish/dragon_fish.png'),
  mackerel:    require('../../assets/sprites/fish/mackerel.png'),
  anchovy:     require('../../assets/sprites/fish/anchovy.png'),
  squid:       require('../../assets/sprites/fish/squid.png'),
  red_snapper: require('../../assets/sprites/fish/red_snapper.png'),
  sea_bass:    require('../../assets/sprites/fish/sea_bass.png'),
  grouper:     require('../../assets/sprites/fish/grouper.png'),
  sea_bream:   require('../../assets/sprites/fish/sea_bream.png'),
  bluefin:     require('../../assets/sprites/fish/bluefin.png'),
  sea_sword:   require('../../assets/sprites/fish/sea_sword.png'),
  manta:       require('../../assets/sprites/fish/manta.png'),
  whale_shark: require('../../assets/sprites/fish/whale_shark.png'),
  oarfish:     require('../../assets/sprites/fish/oarfish.png'),
  coelacanth:  require('../../assets/sprites/fish/coelacanth.png'),
};

// ─── Estaciones ───────────────────────────────────────────────────────────────
export const SEASON_SPRITES: Record<string, any> = {
  spring: require('../../assets/sprites/ui/season_spring.png'),
  summer: require('../../assets/sprites/ui/season_summer.png'),
  fall:   require('../../assets/sprites/ui/season_fall.png'),
  winter: require('../../assets/sprites/ui/season_winter.png'),
};

// ─── Iconos de tabs ──────────────────────────────────────────────────────────
export const TAB_ICONS = {
  farm:    require('../../assets/sprites/ui/tab_farm.png'),
  mine:    require('../../assets/sprites/ui/tab_mine.png'),
  forest:  require('../../assets/sprites/ui/tab_forest.png'),
  river:   require('../../assets/sprites/ui/tab_river.png'),
  sea:     require('../../assets/sprites/ui/tab_sea.png'),
  shop:    require('../../assets/sprites/ui/tab_shop.png'),
  profile: require('../../assets/sprites/ui/tab_profile.png'),
  guide:   require('../../assets/sprites/ui/tab_guide.png'),
  debug:   require('../../assets/sprites/ui/tab_debug.png'),
};
