# FocusFarm — Arquitectura técnica

## Stack

| Capa | Tecnología | Versión objetivo |
|---|---|---|
| Framework | React Native + Expo | SDK 52+ |
| Lenguaje | TypeScript | 5.x |
| Estado global | Zustand | 5.x |
| Persistencia local | MMKV (react-native-mmkv) | 3.x |
| Renderizado 2D | React Native Skia | latest |
| Navegación | React Navigation (Stack + Tab) | 7.x |
| Timer background | Expo Task Manager + Background Fetch | — |

---

## Estructura de carpetas

```
FocusFarm/
├── app/                        # Pantallas (Expo Router)
│   ├── (tabs)/
│   │   ├── farm.tsx            # Pantalla principal de granja
│   │   ├── mine.tsx            # Mina
│   │   ├── forest.tsx          # Tala de árboles
│   │   ├── river.tsx           # Pesca
│   │   └── shop.tsx            # Tienda
│   ├── focus.tsx               # Pantalla de sesión de enfoque activa
│   └── _layout.tsx
├── src/
│   ├── store/                  # Zustand stores
│   │   ├── farmStore.ts        # Estado de la granja (tiles, cultivos)
│   │   ├── inventoryStore.ts   # Inventario y recursos
│   │   ├── playerStore.ts      # XP, nivel, monedas, racha
│   │   ├── focusStore.ts       # Timer y sesiones de enfoque
│   │   ├── animalsStore.ts     # Estado de animales
│   │   └── buildingsStore.ts   # Edificios construidos
│   ├── engine/                 # Lógica de juego pura (sin UI)
│   │   ├── cropEngine.ts       # Cálculo de crecimiento de cultivos
│   │   ├── focusEngine.ts      # Lógica del timer
│   │   ├── mineEngine.ts       # Generación de recursos de mina
│   │   ├── animalEngine.ts     # Producción de animales
│   │   └── economyEngine.ts    # Precios, ventas, mercado
│   ├── components/
│   │   ├── farm/
│   │   │   ├── FarmGrid.tsx    # Grid de tiles de la granja
│   │   │   ├── Tile.tsx        # Tile individual
│   │   │   └── CropSprite.tsx  # Sprite de cultivo por etapa
│   │   ├── ui/
│   │   │   ├── HUD.tsx         # Monedas, timer, accesos
│   │   │   ├── Inventory.tsx   # Panel de inventario
│   │   │   └── Modal.tsx       # Modal reutilizable
│   │   └── focus/
│   │       ├── FocusTimer.tsx  # Visualización del timer
│   │       └── FocusButton.tsx # Botón de inicio de sesión
│   ├── constants/
│   │   ├── crops.ts            # Definición de todos los cultivos
│   │   ├── buildings.ts        # Definición de edificios
│   │   ├── animals.ts          # Definición de animales
│   │   └── resources.ts        # Definición de recursos
│   ├── hooks/
│   │   ├── useFocusTimer.ts    # Hook del timer de enfoque
│   │   ├── useFarm.ts          # Hook de operaciones de granja
│   │   └── useInventory.ts     # Hook de inventario
│   └── utils/
│       ├── storage.ts          # Wrapper de MMKV
│       ├── timeUtils.ts        # Helpers de tiempo
│       └── randomUtils.ts      # RNG para drops de mina/pesca
├── assets/
│   ├── sprites/                # Pixel art sprites
│   │   ├── crops/
│   │   ├── buildings/
│   │   ├── animals/
│   │   └── resources/
│   ├── tiles/                  # Tiles de terreno
│   └── ui/                    # Iconos y elementos de UI
└── docs/                      # Este directorio
```

---

## Modelo de datos (Zustand + MMKV)

### farmStore
```typescript
interface FarmState {
  tiles: Tile[][]          // Grid 10x10 de tiles
  season: Season           // 'spring' | 'summer' | 'fall' | 'winter'
  day: number              // Día in-game (1-28)
  year: number
}

interface Tile {
  id: string
  type: 'empty' | 'planted' | 'water' | 'path' | 'building'
  crop?: PlantedCrop
  building?: BuildingInstance
}

interface PlantedCrop {
  cropId: string           // Ref a constants/crops.ts
  plantedAt: number        // timestamp ms (tiempo de enfoque acumulado)
  focusTimeNeeded: number  // ms de enfoque para madurar
  stage: 0 | 1 | 2 | 3 | 4  // etapa visual
  ready: boolean
}
```

### focusStore
```typescript
interface FocusState {
  isActive: boolean
  mode: 'free' | 'pomodoro' | 'expedition'
  startedAt: number | null      // timestamp real
  totalFocusToday: number       // ms acumulados hoy
  currentStreak: number         // días consecutivos
  lastActiveDate: string        // 'YYYY-MM-DD'
  expeditionTarget?: ExpeditionTarget
}
```

### inventoryStore
```typescript
interface InventoryState {
  coins: number
  items: Record<string, number>  // { 'wood': 5, 'stone': 12, ... }
  maxSlots: number               // aumenta con Almacén
}
```

### playerStore
```typescript
interface PlayerState {
  name: string
  xp: number
  level: number
  skills: {
    farming: number   // nivel 0-10
    mining: number
    ranching: number
  }
  achievements: string[]        // IDs de logros desbloqueados
  dailyMissions: DailyMission[]
}
```

---

## Flujo del timer de enfoque

```
Usuario pulsa "Enfocarme"
       ↓
focusStore.startSession()
       ↓
App en foreground → timer corre
       ↓
cropEngine.tick(deltaFocusMs)  → actualiza etapas de cultivos
animalEngine.tick(deltaFocusMs) → actualiza producción animales
       ↓
Usuario sale de la app (AppState = 'background')
       ↓
focusStore.pauseSession()  → guarda timestamp de pausa
       ↓
Si vuelve antes de X min → reanuda (margen de tolerancia 2 min)
Si vuelve después → sesión fallida → penalización
```

---

## Persistencia

- Todo el estado de Zustand se serializa con MMKV al cambiar
- Clave por store: `'farm_state'`, `'focus_state'`, `'inventory_state'`, etc.
- Al arrancar la app: hidratación desde MMKV
- No hay sincronización remota — todo 100% local

---

## Decisiones de diseño

- **Sin backend**: toda la lógica corre en cliente. No hay autenticación, no hay leaderboards en tiempo real.
- **Tiempo real vs tiempo de enfoque**: los cultivos crecen con _tiempo de enfoque_, no con tiempo real. Así se incentiva el uso de la app.
- **Tile grid fijo 10x10**: ampliable comprando terreno con monedas en fases futuras.
- **Pixel art 16x16 o 32x32**: resolución estándar compatible con packs de itch.io.
