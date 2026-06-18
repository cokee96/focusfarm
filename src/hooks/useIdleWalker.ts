import { useRef, useEffect, useState } from 'react';
import { Animated } from 'react-native';
import {
  T, MAP_COLS, MAP_ROWS,
  HOUSE_ROW, HOUSE_COL, HOUSE_ROWS, HOUSE_COLS,
  PATH_COL, CROP_ROW_START, CROP_ROWS, CROP_COLS,
  BUILDING_SPOTS,
} from '../constants/farmLayout';

export type WalkDir = 'S' | 'SE' | 'E' | 'NE' | 'N' | 'NW' | 'W' | 'SW';

export interface CharState {
  walking: boolean;
  frame:   number;
  dir:     WalkDir;
}

// ─── Timing ──────────────────────────────────────────────────────────────────
const TICK_MS         = 16;
const FRAME_MS        = 180;
const TURN_MS         = 1200;
const WALK_SPEED_PPS  = T * 0.9;
const PET_SPEED_MULT  = 1.6;     // mascota se mueve más rápido para alcanzar
const MIN_WALK_MS     = 1400;
const PAUSE_MIN_MS    = 2500;
const PAUSE_RANGE_MS  = 1500;
const END_PAUSE_MS    = 6000;
const ROUTE_LEN       = 5;
const MAX_WANDER      = T * 6;
const PET_TRAIL_LEN   = 14;      // ticks de delay de la mascota (~224 ms)

// ─── Celdas no transitables ───────────────────────────────────────────────────
const buildingCells = new Set<string>();
for (const s of BUILDING_SPOTS) {
  for (let r = s.row; r < s.row + s.rows + 2; r++)
    for (let c = s.col; c < s.col + s.cols; c++)
      buildingCells.add(`${r},${c}`);
}

function isWalkable(row: number, col: number): boolean {
  if (row <= 0 || row >= MAP_ROWS - 3) return false;
  if (row >= HOUSE_ROW && row < HOUSE_ROW + HOUSE_ROWS &&
      col >= HOUSE_COL && col < HOUSE_COL + HOUSE_COLS) return false;
  if (buildingCells.has(`${row},${col}`)) return false;
  if (row >= CROP_ROW_START && row < CROP_ROW_START + CROP_ROWS &&
      col < CROP_COLS && col !== PATH_COL) return false;
  if (col >= MAP_COLS) return false;
  return true;
}

const WALKABLE: { row: number; col: number }[] = [];
for (let r = 1; r < MAP_ROWS - 3; r++)
  for (let c = 0; c < MAP_COLS; c++)
    if (isWalkable(r, c)) WALKABLE.push({ row: r, col: c });

export function toPixels(row: number, col: number) {
  return { x: col * T + T / 2, y: row * T + T / 2 };
}

export function getDir(dx: number, dy: number): WalkDir {
  const a = Math.atan2(dy, dx) * (180 / Math.PI);
  if (a >= -22.5  && a <  22.5)  return 'E';
  if (a >=  22.5  && a <  67.5)  return 'SE';
  if (a >=  67.5  && a < 112.5)  return 'S';
  if (a >= 112.5  && a < 157.5)  return 'SW';
  if (a >= 157.5  || a < -157.5) return 'W';
  if (a >= -157.5 && a < -112.5) return 'NW';
  if (a >= -112.5 && a <  -67.5) return 'N';
  return 'NE';
}

function hasLineSight(from: { x: number; y: number }, to: { x: number; y: number }): boolean {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const steps = Math.ceil(Math.hypot(dx, dy) / (T * 0.4));
  if (steps === 0) return true;
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const col = Math.floor((from.x + dx * t) / T);
    const row = Math.floor((from.y + dy * t) / T);
    if (!isWalkable(row, col)) return false;
  }
  return true;
}

function pickTile(near: { x: number; y: number }) {
  const candidates = WALKABLE.filter(t => {
    const p = toPixels(t.row, t.col);
    const d = Math.hypot(p.x - near.x, p.y - near.y);
    return d >= T * 2 && d <= MAX_WANDER && hasLineSight(near, p);
  });
  if (candidates.length > 0) return candidates[Math.floor(Math.random() * candidates.length)];
  const withSight = WALKABLE.filter(t => hasLineSight(near, toPixels(t.row, t.col)));
  const pool = withSight.length > 0 ? withSight : WALKABLE;
  return pool[Math.floor(Math.random() * pool.length)];
}

function buildRoute(start: { x: number; y: number }, n: number) {
  const route: { row: number; col: number }[] = [];
  let cur = start;
  for (let i = 0; i < n; i++) {
    const tile = pickTile(cur);
    route.push(tile);
    cur = toPixels(tile.row, tile.col);
  }
  return route;
}

// ─── Hook ────────────────────────────────────────────────────────────────────
export function useIdleWalker(isActive: boolean) {
  const start = toPixels(2, 9);

  const farmerPos = useRef(new Animated.ValueXY(start)).current;
  const petPos    = useRef(new Animated.ValueXY(start)).current;

  const [charState, setCharState] = useState<CharState>({ walking: false, frame: 0, dir: 'S' });
  const [petDir, setPetDir]       = useState<WalkDir>('S');

  const curPos    = useRef({ ...start });
  const petPosRef = useRef({ ...start });       // posición real de la mascota
  const petDirRef = useRef<WalkDir>('S');       // evita setPetDir innecesarios
  const trail     = useRef<{ x: number; y: number }[]>(Array(PET_TRAIL_LEN).fill(start));
  const generation = useRef(0);

  useEffect(() => {
    if (!isActive) {
      setCharState(prev => ({ ...prev, walking: false, frame: 0 }));
      return;
    }

    const myGen = ++generation.current;

    type Phase = 'idle' | 'turning' | 'walking' | 'pausing' | 'end_pause';

    let phase: Phase = 'idle';
    let dir: WalkDir = 'S';
    let fromX = curPos.current.x, fromY = curPos.current.y;
    let toX   = curPos.current.x, toY   = curPos.current.y;
    let walkStart  = 0;
    let walkDur    = 0;
    let phaseEnd   = 0;
    let lastFrame  = -1;
    let route: { row: number; col: number }[] = [];
    let routeIdx   = 0;

    function goNextWaypoint() {
      if (routeIdx >= route.length) {
        phase    = 'end_pause';
        phaseEnd = Date.now() + END_PAUSE_MS;
        setCharState(prev => ({ ...prev, walking: false, frame: 0 }));
        return;
      }
      const tile = route[routeIdx++];
      const t    = toPixels(tile.row, tile.col);
      const dist = Math.hypot(t.x - curPos.current.x, t.y - curPos.current.y);
      if (dist < 4) { goNextWaypoint(); return; }

      dir      = getDir(t.x - curPos.current.x, t.y - curPos.current.y);
      toX      = t.x;
      toY      = t.y;
      phase    = 'turning';
      phaseEnd = Date.now() + TURN_MS;
      setCharState({ walking: false, frame: 0, dir });
    }

    const petStep = WALK_SPEED_PPS * PET_SPEED_MULT * TICK_MS / 1000;

    const id = setInterval(() => {
      if (generation.current !== myGen) { clearInterval(id); return; }

      const now = Date.now();

      // ── Mascota: sigue la posición retrasada del granjero (trail[0]) ─────────
      const petTarget = trail.current[0];
      const petCur    = petPosRef.current;
      const pdx = petTarget.x - petCur.x;
      const pdy = petTarget.y - petCur.y;
      const pDist = Math.hypot(pdx, pdy);
      if (pDist > 1.5) {
        const step = Math.min(pDist, petStep);
        const nx = petCur.x + (pdx / pDist) * step;
        const ny = petCur.y + (pdy / pDist) * step;
        petPos.setValue({ x: nx, y: ny });
        petPosRef.current = { x: nx, y: ny };
        const newPetDir = getDir(pdx, pdy);
        if (newPetDir !== petDirRef.current) {
          petDirRef.current = newPetDir;
          setPetDir(newPetDir);
        }
      }

      // ── Granjero ──────────────────────────────────────────────────────────────
      if (phase === 'idle') {
        route    = buildRoute(curPos.current, ROUTE_LEN);
        routeIdx = 0;
        goNextWaypoint();
        return;
      }

      if (phase === 'turning') {
        if (now < phaseEnd) return;
        fromX    = curPos.current.x;
        fromY    = curPos.current.y;
        const dist = Math.hypot(toX - fromX, toY - fromY);
        walkDur  = Math.max(MIN_WALK_MS, (dist / WALK_SPEED_PPS) * 1000);
        walkStart = now;
        lastFrame = -1;
        phase     = 'walking';
        setCharState({ walking: true, frame: 0, dir });
        return;
      }

      if (phase === 'walking') {
        const elapsed  = now - walkStart;
        const progress = Math.min(1, elapsed / walkDur);

        const x = fromX + (toX - fromX) * progress;
        const y = fromY + (toY - fromY) * progress;
        farmerPos.setValue({ x, y });
        curPos.current = { x, y };
        trail.current  = [...trail.current.slice(1), { x, y }];

        const newFrame = Math.floor(elapsed / FRAME_MS) % 8;
        if (newFrame !== lastFrame) {
          lastFrame = newFrame;
          setCharState(prev => prev.walking ? { ...prev, frame: newFrame } : prev);
        }

        if (progress >= 1) {
          phase    = 'pausing';
          phaseEnd = now + PAUSE_MIN_MS + Math.random() * PAUSE_RANGE_MS;
          setCharState(prev => ({ ...prev, walking: false, frame: 0 }));
        }
        return;
      }

      if (phase === 'pausing') {
        if (now >= phaseEnd) goNextWaypoint();
        return;
      }

      if (phase === 'end_pause') {
        if (now >= phaseEnd) {
          route    = buildRoute(curPos.current, ROUTE_LEN);
          routeIdx = 0;
          goNextWaypoint();
        }
        return;
      }
    }, TICK_MS);

    return () => {
      generation.current++;
      clearInterval(id);
      setCharState(prev => ({ ...prev, walking: false, frame: 0 }));
    };
  }, [isActive, farmerPos, petPos]);

  return { farmerPos, petPos, petDir, charState } as const;
}
