import React, { useState } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, ScrollView,
  TouchableOpacity, Image,
} from 'react-native';
import { FARMER_SPRITES, PET_SPRITES, OUTFIT_SPRITES, FISH_SPRITES, CROP_SEQUENCE, ANIMAL_SPRITES, SPRITE_HOUSE, SPRITE_FARMHOUSE, SPRITE_COTTAGE, SPRITE_CABIN, SPRITE_MANOR, SPRITE_HACIENDA } from '../../src/constants/sprites';
import { HUD } from '../../src/components/ui/HUD';
import { usePlayerStore } from '../../src/store/playerStore';
import { useFocusStore } from '../../src/store/focusStore';
import { useCatalogStore } from '../../src/store/catalogStore';
import { CATALOG_COLLECTIONS } from '../../src/constants/catalog';
import { formatDuration, formatCoins } from '../../src/utils/timeUtils';
import {
  COSMETICS, OUTFITS_M, OUTFITS_F, PETS,
  getDefaultOutfit,
} from '../../src/constants/cosmetics';
import { ScreenBanner } from '../../src/components/ui/ScreenBanner';

function xpForLevel(level: number): number {
  return Math.floor(100 * Math.pow(1.4, level - 1));
}

const HOUSE_STYLES = [
  { id: 'house',     name: 'Casa',     sprite: SPRITE_HOUSE },
  { id: 'farmhouse', name: 'Granja',   sprite: SPRITE_FARMHOUSE },
  { id: 'cottage',   name: 'Cottage',  sprite: SPRITE_COTTAGE },
  { id: 'cabin',     name: 'Cabana',   sprite: SPRITE_CABIN },
  { id: 'manor',     name: 'Mansion',  sprite: SPRITE_MANOR },
  { id: 'hacienda',  name: 'Hacienda', sprite: SPRITE_HACIENDA },
];

type ProfileTab = 'stats' | 'missions' | 'catalog' | 'character';

export default function ProfileScreen() {
  const [tab, setTab] = useState<ProfileTab>('stats');

  const name        = usePlayerStore(s => s.name);
  const xp          = usePlayerStore(s => s.xp);
  const level       = usePlayerStore(s => s.level);
  const skills      = usePlayerStore(s => s.skills);
  const dailyMissions = usePlayerStore(s => s.dailyMissions);
  const achievements  = usePlayerStore(s => s.achievements);
  const appearance    = usePlayerStore(s => s.appearance);
  const setAppearance = usePlayerStore(s => s.setAppearance);
  const houseStyle    = usePlayerStore(s => s.houseStyle);
  const setHouseStyle = usePlayerStore(s => s.setHouseStyle);

  const totalFocusMsAllTime = useFocusStore(s => s.totalFocusMsAllTime);
  const totalFocusMsToday = useFocusStore(s => s.totalFocusMsToday);
  const currentStreak = useFocusStore(s => s.currentStreak);
  const longestStreak = useFocusStore(s => s.longestStreak);
  const totalSessionsCompleted = useFocusStore(s => s.totalSessionsCompleted);
  const sessionsByType = useFocusStore(s => s.sessionsByType);

  const getProgress = useCatalogStore(s => s.getProgress);
  const isCollectionComplete = useCatalogStore(s => s.isCollectionComplete);
  const discovered = useCatalogStore(s => s.discovered);

  const xpNeeded = xpForLevel(level);
  const xpPct = Math.min(1, xp / xpNeeded);

  const discoveredCount = Object.values(discovered).filter(Boolean).length;
  const totalItems = CATALOG_COLLECTIONS.reduce((sum, c) => {
    const unique = new Set([...c.itemIds]);
    return sum + unique.size;
  }, 0);
  const completedCount = CATALOG_COLLECTIONS.filter(c => isCollectionComplete(c.id)).length;

  return (
    <SafeAreaView style={styles.safe}>
      <HUD />
      <ScrollView contentContainerStyle={styles.body}>
        <ScreenBanner theme="profile" horizontalBleed={16} />

        {/* Cabecera del jugador */}
        <View style={styles.playerCard}>
          <View style={styles.playerAvatarBox}>
            <Image
              source={FARMER_SPRITES[appearance.gender]?.S}
              style={styles.playerAvatar}
              resizeMode="contain"
            />
          </View>
          <View style={styles.playerInfo}>
            <Text style={styles.playerName}>{name}</Text>
            <Text style={styles.playerLevel}>Nivel {level}</Text>
            <View style={styles.xpBarBg}>
              <View style={[styles.xpBarFill, { width: `${xpPct * 100}%` }]} />
            </View>
            <Text style={styles.xpText}>{xp} / {xpNeeded} XP</Text>
          </View>
        </View>

        {/* Tabs */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.tabs}>
            {([
              { id: 'character', label: 'Personaje' },
              { id: 'stats',     label: 'Stats' },
              { id: 'missions',  label: 'Misiones' },
              { id: 'catalog',   label: 'Catalogo' },
            ] as { id: ProfileTab; label: string }[]).map(t => (
              <TouchableOpacity
                key={t.id}
                style={[styles.tab, tab === t.id && styles.tabActive]}
                onPress={() => setTab(t.id)}
              >
                <Text style={[styles.tabText, tab === t.id && styles.tabTextActive]}>
                  {t.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>

        {/* Personaje */}
        {tab === 'character' && (
          <View style={styles.section}>

            <Text style={styles.sectionTitle}>Genero</Text>
            <View style={styles.optionRow}>
              {(['male', 'female'] as const).map(g => (
                <TouchableOpacity
                  key={g}
                  style={[styles.optionCard, appearance.gender === g && styles.optionCardActive]}
                  onPress={() => setAppearance({
                    gender: g,
                    outfit: getDefaultOutfit(g),
                  })}
                >
                  <Image
                    source={FARMER_SPRITES[g]?.S}
                    style={styles.optionSprite}
                    resizeMode="contain"
                  />
                  <Text style={styles.optionLabel}>{g === 'male' ? 'Chico' : 'Chica'}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.sectionTitle}>Ropa</Text>
            <View style={styles.optionRow}>
              {(appearance.gender === 'male' ? OUTFITS_M : OUTFITS_F).map(c => {
                const unlocked = appearance.unlockedCosmetics.includes(c.id);
                const outfitSrc = OUTFIT_SPRITES[c.id]?.S ?? FARMER_SPRITES[appearance.gender]?.S;
                return (
                  <TouchableOpacity
                    key={c.id}
                    style={[
                      styles.optionCard,
                      appearance.outfit === c.id && styles.optionCardActive,
                      !unlocked && styles.optionCardLocked,
                    ]}
                    onPress={() => unlocked && setAppearance({ outfit: c.id })}
                    disabled={!unlocked}
                  >
                    {outfitSrc
                      ? <Image source={outfitSrc} style={styles.optionSprite} resizeMode="contain" />
                      : <View style={styles.optionSpritePlaceholder} />}
                    <Text style={styles.optionLabel}>{c.name}</Text>
                    {!unlocked && (
                      <Text style={styles.lockHint}>
                        {c.unlockedBy === 'default' ? '' :
                          typeof c.unlockedBy === 'object' && c.unlockedBy.type === 'level'
                            ? `Nv.${c.unlockedBy.value}` :
                          typeof c.unlockedBy === 'object' && c.unlockedBy.type === 'chest'
                            ? 'Cofre (Mina/Bosque)' : 'Mision'}
                      </Text>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.sectionTitle}>Mascota</Text>
            <View style={styles.optionRow}>
              {PETS.map(c => {
                const unlocked = appearance.unlockedCosmetics.includes(c.id);
                const petSprite = PET_SPRITES[c.id]?.S ?? null;
                return (
                  <TouchableOpacity
                    key={c.id}
                    style={[
                      styles.optionCard,
                      appearance.petId === c.id && styles.optionCardActive,
                      !unlocked && styles.optionCardLocked,
                    ]}
                    onPress={() => unlocked && setAppearance({ petId: c.id })}
                    disabled={!unlocked}
                  >
                    {petSprite ? (
                      <Image source={petSprite} style={styles.optionSprite} resizeMode="contain" />
                    ) : (
                      <View style={styles.optionSpritePlaceholder} />
                    )}
                    <Text style={styles.optionLabel}>{c.name}</Text>
                    {!unlocked && (
                      <Text style={styles.lockHint}>
                        {typeof c.unlockedBy === 'object' && c.unlockedBy.type === 'level'
                          ? `Nv.${c.unlockedBy.value}` :
                          typeof c.unlockedBy === 'object' && c.unlockedBy.type === 'chest'
                          ? 'Cofre (Mina/Bosque)' : 'Mision'}
                      </Text>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.sectionTitle}>Casa</Text>
            <View style={styles.optionRow}>
              {HOUSE_STYLES.map(h => (
                <TouchableOpacity
                  key={h.id}
                  style={[styles.optionCard, houseStyle === h.id && styles.optionCardActive]}
                  onPress={() => setHouseStyle(h.id)}
                >
                  <Image source={h.sprite} style={styles.optionSprite} resizeMode="contain" />
                  <Text style={styles.optionLabel}>{h.name}</Text>
                </TouchableOpacity>
              ))}
            </View>

          </View>
        )}

        {/* Stats */}
        {tab === 'stats' && (
          <View style={styles.section}>
            <StatRow label="Tiempo enfocado hoy"    value={formatDuration(totalFocusMsToday)} />
            <StatRow label="Tiempo total enfocado"  value={formatDuration(totalFocusMsAllTime)} />
            <StatRow label="Racha actual"           value={`${currentStreak} dias`} />
            <StatRow label="Racha mas larga"        value={`${Math.max(longestStreak, currentStreak)} dias`} />
            <StatRow label="Sesiones completadas"   value={`${totalSessionsCompleted}`} />
            <StatRow label="Objetos descubiertos"   value={`${discoveredCount}`} />
            <StatRow label="Colecciones completas"  value={`${completedCount} / ${CATALOG_COLLECTIONS.length}`} />

            {totalSessionsCompleted > 0 && (
              <>
                <Text style={styles.sectionTitle}>Sesiones por actividad</Text>
                {[
                  { type: 'crop',   label: 'Granja' },
                  { type: 'mine',   label: 'Mina' },
                  { type: 'forest', label: 'Bosque' },
                  { type: 'river',  label: 'Rio / Mar' },
                ].filter(a => (sessionsByType[a.type] ?? 0) > 0).map(a => (
                  <StatRow key={a.type} label={a.label} value={`${sessionsByType[a.type]}`} />
                ))}
              </>
            )}

            <Text style={styles.sectionTitle}>Habilidades</Text>
            <SkillBar label="Agricultura" value={skills.farming} />
            <SkillBar label="Mineria"     value={skills.mining} />
            <SkillBar label="Ganaderia"   value={skills.ranching} />

            {achievements.length > 0 && (
              <>
                <Text style={styles.sectionTitle}>Titulos desbloqueados</Text>
                <View style={styles.titlesRow}>
                  {achievements.map(id => {
                    const col = CATALOG_COLLECTIONS.find(c => c.id === id);
                    return col?.reward.title ? (
                      <View key={id} style={styles.titleBadge}>
                        <Text style={styles.titleBadgeText}>{col.reward.title}</Text>
                      </View>
                    ) : null;
                  })}
                </View>
              </>
            )}
          </View>
        )}

        {/* Misiones diarias */}
        {tab === 'missions' && (
          <View style={styles.section}>
            <Text style={styles.missionHint}>Se renuevan cada dia a medianoche</Text>
            {dailyMissions.map(m => {
              const pct = Math.min(1, m.target > 0 ? m.progress / m.target : 0);
              return (
                <View key={m.id} style={[styles.missionCard, m.completed && styles.missionDone]}>
                  <View style={styles.missionHeader}>
                    <Text style={styles.missionDesc}>{m.description}</Text>
                    <Text style={styles.missionReward}>+{formatCoins(m.reward)}</Text>
                  </View>
                  <View style={styles.missionBarBg}>
                    <View style={[styles.missionBarFill, { width: `${pct * 100}%` }, m.completed && styles.missionBarDone]} />
                  </View>
                  <View style={styles.missionFooter}>
                    <Text style={styles.missionProgress}>
                      {m.completed
                        ? '[OK] Completada'
                        : m.id === 'focus_60'
                          ? `${formatDuration(m.progress)} / ${formatDuration(m.target)}`
                          : `${m.progress} / ${m.target}`}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {/* Catalogo de colecciones */}
        {tab === 'catalog' && (
          <View style={styles.section}>
            {CATALOG_COLLECTIONS.map(col => {
              const { found, total } = getProgress(col.id);
              const done = isCollectionComplete(col.id);
              const pct = total > 0 ? found / total : 0;
              return (
                <View key={col.id} style={[styles.colCard, done && styles.colCardDone]}>
                  <View style={styles.colHeader}>
                    <View style={styles.colIconBox}>
                      {(() => {
                        const src =
                          col.spriteType === 'fish'   ? FISH_SPRITES[col.spriteId] :
                          col.spriteType === 'crop'   ? CROP_SEQUENCE[col.spriteId]?.[CROP_SEQUENCE[col.spriteId].length - 1] :
                          col.spriteType === 'animal' ? ANIMAL_SPRITES[col.spriteId]?.south : null;
                        return src ? <Image source={src} style={{ width: 36, height: 36 }} resizeMode="contain" /> : null;
                      })()}
                    </View>
                    <View style={styles.colInfo}>
                      <Text style={styles.colName}>{col.name}</Text>
                      <Text style={styles.colDesc}>{col.description}</Text>
                    </View>
                    {done && <Text style={styles.doneBadge}>OK</Text>}
                  </View>
                  <View style={styles.colBarBg}>
                    <View style={[styles.colBarFill, { width: `${pct * 100}%` }, done && styles.colBarDone]} />
                  </View>
                  <View style={styles.colFooter}>
                    <Text style={styles.colProgress}>{found} / {total}</Text>
                    <Text style={styles.colReward}>
                      {formatCoins(col.reward.coins)} monedas · +{col.reward.xp} XP
                      {col.reward.title ? ` · "${col.reward.title}"` : ''}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

function StatRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.statRow}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
}

function SkillBar({ label, value }: { label: string; value: number }) {
  return (
    <View style={styles.skillRow}>
      <Text style={styles.skillLabel}>{label}</Text>
      <View style={styles.skillBarBg}>
        <View style={[styles.skillBarFill, { width: `${(value / 10) * 100}%` }]} />
      </View>
      <Text style={styles.skillValue}>{value}/10</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0f2206' },
  body: { paddingTop: 0, paddingHorizontal: 16, paddingBottom: 40, gap: 14 },

  playerCard: {
    flexDirection: 'row',
    backgroundColor: '#1a3a0a',
    borderRadius: 16,
    padding: 16,
    gap: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2d5a1b',
  },
  playerAvatarBox: { width: 64, height: 64, justifyContent: 'center', alignItems: 'center' },
  playerAvatar: { width: 56, height: 56 },
  playerInfo: { flex: 1, gap: 4 },
  playerName: { color: '#f5d76e', fontSize: 20, fontWeight: 'bold', fontFamily: 'monospace' },
  playerLevel: { color: '#7ec850', fontSize: 13, fontFamily: 'monospace' },
  xpBarBg: { height: 8, backgroundColor: '#0f2206', borderRadius: 4, overflow: 'hidden', marginTop: 2 },
  xpBarFill: { height: '100%', backgroundColor: '#7ec850', borderRadius: 4 },
  xpText: { color: '#5a8a3a', fontSize: 11, fontFamily: 'monospace' },

  tabs: { flexDirection: 'row', gap: 6 },
  tab: {
    flex: 1, padding: 10, backgroundColor: '#1a3a0a',
    borderRadius: 10, alignItems: 'center',
    borderWidth: 1, borderColor: 'transparent',
  },
  tabActive: { borderColor: '#7ec850', backgroundColor: '#0f2206' },
  tabText: { color: '#5a8a3a', fontFamily: 'monospace', fontSize: 12 },
  tabTextActive: { color: '#f5d76e', fontWeight: 'bold' },

  section: { gap: 10 },
  sectionTitle: {
    color: '#7ec850', fontSize: 13, fontWeight: 'bold',
    fontFamily: 'monospace', marginTop: 8,
  },

  optionRow: {
    flexDirection: 'row', flexWrap: 'wrap', gap: 8,
  },
  optionCard: {
    alignItems: 'center', padding: 10, borderRadius: 12,
    backgroundColor: '#1a3a0a', borderWidth: 1.5, borderColor: 'transparent',
    minWidth: 72, gap: 3,
  },
  optionCardActive: { borderColor: '#7ec850', backgroundColor: '#0f2a06' },
  optionCardLocked: { opacity: 0.45 },
  optionSprite: { width: 40, height: 40 },
  optionSpritePlaceholder: { width: 40, height: 40, backgroundColor: '#2d5a1b', borderRadius: 4 },
  optionLabel:  { color: '#a8d8a8', fontSize: 10, fontFamily: 'monospace', textAlign: 'center' },
  lockHint:     { color: '#f5d76e', fontSize: 9, fontFamily: 'monospace' },

  statRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#1a3a0a', borderRadius: 10,
    padding: 12, gap: 10,
  },
  statLabel: { flex: 1, color: '#a8d8a8', fontSize: 13, fontFamily: 'monospace' },
  statValue: { color: '#f5d76e', fontSize: 14, fontWeight: 'bold', fontFamily: 'monospace' },

  skillRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  skillLabel: { color: '#a8d8a8', fontSize: 12, fontFamily: 'monospace', width: 120 },
  skillBarBg: { flex: 1, height: 8, backgroundColor: '#0f2206', borderRadius: 4, overflow: 'hidden' },
  skillBarFill: { height: '100%', backgroundColor: '#4a8a2a', borderRadius: 4 },
  skillValue: { color: '#5a8a3a', fontSize: 11, fontFamily: 'monospace', width: 30, textAlign: 'right' },

  titlesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  titleBadge: { backgroundColor: '#2a4a1a', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6, borderWidth: 1, borderColor: '#7ec850' },
  titleBadgeText: { color: '#f5d76e', fontSize: 12, fontFamily: 'monospace' },

  missionHint: { color: '#5a8a3a', fontSize: 11, fontFamily: 'monospace', textAlign: 'center' },
  missionCard: {
    backgroundColor: '#1a3a0a', borderRadius: 12, padding: 14, gap: 8,
    borderWidth: 1, borderColor: 'transparent',
  },
  missionDone: { borderColor: '#7ec850', opacity: 0.75 },
  missionHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  missionDesc: { flex: 1, color: '#a8d8a8', fontSize: 13, fontFamily: 'monospace' },
  missionReward: { color: '#f5d76e', fontSize: 13, fontFamily: 'monospace', fontWeight: 'bold' },
  missionBarBg: { height: 6, backgroundColor: '#0f2206', borderRadius: 3, overflow: 'hidden' },
  missionBarFill: { height: '100%', backgroundColor: '#4a8a2a', borderRadius: 3 },
  missionBarDone: { backgroundColor: '#7ec850' },
  missionFooter: { alignItems: 'flex-end' },
  missionProgress: { color: '#5a8a3a', fontSize: 11, fontFamily: 'monospace' },

  colCard: {
    backgroundColor: '#1a3a0a', borderRadius: 12, padding: 14, gap: 8,
    borderWidth: 1, borderColor: 'transparent',
  },
  colCardDone: { borderColor: '#7ec850' },
  colHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  colIconBox: { width: 28, height: 28, backgroundColor: '#2d5a1b', borderRadius: 4 },
  colInfo: { flex: 1, gap: 2 },
  colName: { color: '#f5d76e', fontSize: 14, fontWeight: 'bold', fontFamily: 'monospace' },
  colDesc: { color: '#5a8a3a', fontSize: 11, fontFamily: 'monospace' },
  doneBadge: { color: '#7ec850', fontSize: 12, fontFamily: 'monospace', fontWeight: 'bold' },
  colBarBg: { height: 6, backgroundColor: '#0f2206', borderRadius: 3, overflow: 'hidden' },
  colBarFill: { height: '100%', backgroundColor: '#4a8a2a', borderRadius: 3 },
  colBarDone: { backgroundColor: '#7ec850' },
  colFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  colProgress: { color: '#5a8a3a', fontSize: 11, fontFamily: 'monospace' },
  colReward: { color: '#a8d8a8', fontSize: 11, fontFamily: 'monospace', flexShrink: 1, textAlign: 'right' },
});
