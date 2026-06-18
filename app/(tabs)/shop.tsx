import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  SafeAreaView, ScrollView, Image, ImageSourcePropType,
} from 'react-native';
import { PixelModal, PixelModalButton } from '../../src/components/ui/PixelModal';
import { PixelToast } from '../../src/components/ui/PixelToast';
import { HUD } from '../../src/components/ui/HUD';
import { BUILDINGS } from '../../src/constants/buildings';
import { ANIMALS } from '../../src/constants/animals';
import { RESOURCES } from '../../src/constants/resources';
import { MARKET_ITEMS, ITEM_DISPLAY_NAME } from '../../src/constants/market';
import { PROCESSING_RECIPES, RECIPES_BY_BUILDING } from '../../src/constants/processing';
import { FORGE_UPGRADES, ForgeBranch, getUpgrade } from '../../src/constants/forge';
import { buyBuilding, buyAnimal, PURCHASE_MESSAGES } from '../../src/engine/shopEngine';
import { useInventoryStore } from '../../src/store/inventoryStore';
import { usePlayerStore } from '../../src/store/playerStore';
import { useBuildingsStore } from '../../src/store/buildingsStore';
import { useAnimalsStore } from '../../src/store/animalsStore';
import { useProcessingStore } from '../../src/store/processingStore';
import { formatCoins } from '../../src/utils/timeUtils';
import { BUILDING_SPRITES, ANIMAL_SPRITES, ITEM_SPRITES, TAB_ICONS } from '../../src/constants/sprites';
import { ScreenBanner } from '../../src/components/ui/ScreenBanner';

type ShopTab = 'buildings' | 'animals' | 'market' | 'workshop';

const BRANCH_LABELS: Record<ForgeBranch, string> = {
  mining:   'Mineria',
  farming:  'Agricultura',
  ranching: 'Ganaderia',
  logging:  'Tala',
  fishing:  'Pesca',
};

type ShopModal = {
  title: string;
  message: string;
  buttons: PixelModalButton[];
};

export default function ShopScreen() {
  const [tab, setTab] = useState<ShopTab>('buildings');
  const [modal, setModal] = useState<ShopModal | null>(null);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' | 'info' } | null>(null);

  const coins        = useInventoryStore(s => s.coins);
  const items        = useInventoryStore(s => s.items);
  const level        = usePlayerStore(s => s.level);
  const built        = useBuildingsStore(s => s.built);
  const animals      = useAnimalsStore(s => s.animals);
  const toolUpgrades = usePlayerStore(s => s.toolUpgrades);
  const processingJobs = useProcessingStore(s => s.jobs);

  // force re-render for processing progress
  const [, setTick] = useState(0);

  const showToast = (msg: string, type: 'success' | 'error' | 'info' = 'success') =>
    setToast({ msg, type });
  const confirm = (m: ShopModal) => setModal(m);

  const handleBuyBuilding = (id: string) => {
    const def = BUILDINGS[id];
    confirm({
      title: `Construir ${def.name}`,
      message: buildingCostText(def),
      buttons: [
        { label: 'Cancelar', variant: 'cancel', onPress: () => setModal(null) },
        {
          label: 'Construir', variant: 'primary',
          onPress: () => {
            setModal(null);
            const result = buyBuilding(id);
            result === 'ok'
              ? showToast(`${def.name} añadido a tu granja.`, 'success')
              : showToast(PURCHASE_MESSAGES[result], 'error');
          },
        },
      ],
    });
  };

  const handleBuyAnimal = (id: string) => {
    const def = ANIMALS[id];
    confirm({
      title: `Comprar ${def.name}`,
      message: `Coste: ${formatCoins(def.cost)} monedas\nProduce 1 ${ITEM_DISPLAY_NAME[def.productionItem] ?? def.productionItem} cada ${def.productionIntervalMs / 3600000}h`,
      buttons: [
        { label: 'Cancelar', variant: 'cancel', onPress: () => setModal(null) },
        {
          label: 'Comprar', variant: 'primary',
          onPress: () => {
            setModal(null);
            const result = buyAnimal(id);
            result === 'ok'
              ? showToast(`${def.name} ya esta en tu granja.`, 'success')
              : showToast(PURCHASE_MESSAGES[result], 'error');
          },
        },
      ],
    });
  };

  const handleSell = (itemId: string, name: string, price: number) => {
    const qty = items[itemId] ?? 0;
    if (qty === 0) return;
    const doSell = (n: number) => {
      setModal(null);
      const earned = useInventoryStore.getState().sellItem(itemId, n);
      if (earned > 0) showToast(`+${formatCoins(earned)} monedas por ${n}x ${name}`, 'success');
    };
    confirm({
      title: `Vender ${name}`,
      message: `Tienes ${qty} · Precio: ${price} monedas c/u`,
      buttons: [
        { label: 'Cancelar',                      variant: 'cancel',  onPress: () => setModal(null) },
        { label: `Vender 1 (${price}m)`,          variant: 'primary', onPress: () => doSell(1) },
        { label: `Vender todo (${qty * price}m)`, variant: 'primary', onPress: () => doSell(qty) },
      ],
    });
  };

  const handleStartProcessing = (recipeId: string) => {
    const result = useProcessingStore.getState().startJob(recipeId);
    const msgs: Record<string, string> = {
      no_building: 'Construye el edificio primero.',
      no_items:    'No tienes suficientes ingredientes.',
      busy:        'El edificio ya esta procesando algo.',
    };
    if (result !== 'ok') showToast(msgs[result] ?? 'Error desconocido.', 'error');
    else setTick(t => t + 1);
  };

  const handleCollect = (building: string) => {
    const recipe = useProcessingStore.getState().collectJob(building);
    if (recipe) {
      showToast(`Obtenido: ${recipe.outputItem.quantity}x ${recipe.name}`, 'success');
      setTick(t => t + 1);
    }
  };

  const handleUpgradeTool = (branch: ForgeBranch) => {
    const current = toolUpgrades[branch] ?? 0;
    if (current >= 3) { showToast('Ya tienes el nivel maximo en esta herramienta.', 'info'); return; }
    const upgrade = getUpgrade(branch, (current + 1) as 1 | 2 | 3);
    if (!upgrade) return;
    const costParts = [
      upgrade.cost.iron   ? `${upgrade.cost.iron} hierro`  : '',
      upgrade.cost.copper ? `${upgrade.cost.copper} cobre`  : '',
      upgrade.cost.gold   ? `${upgrade.cost.gold} oro`      : '',
    ].filter(Boolean).join(', ');
    confirm({
      title: upgrade.name,
      message: `${upgrade.description}\nCoste (instantaneo): ${costParts}`,
      buttons: [
        { label: 'Cancelar', variant: 'cancel', onPress: () => setModal(null) },
        {
          label: 'Mejorar', variant: 'primary',
          onPress: () => {
            setModal(null);
            const result = usePlayerStore.getState().upgradeTool(branch);
            const msgs: Record<string, string> = {
              ok:           'Herramienta mejorada.',
              no_forge:     'Construye la Herreria primero.',
              max_level:    'Ya tienes el nivel maximo.',
              no_resources: 'No tienes suficientes recursos.',
            };
            showToast(msgs[result] ?? 'Error.', result === 'ok' ? 'success' : 'error');
          },
        },
      ],
    });
  };

  const TABS: { key: ShopTab; label: string }[] = [
    { key: 'buildings', label: 'Edificios' },
    { key: 'animals',   label: 'Animales'  },
    { key: 'market',    label: 'Mercado'   },
    { key: 'workshop',  label: 'Taller'    },
  ];

  return (
    <SafeAreaView style={styles.safe}>
      <HUD />
      <ScrollView contentContainerStyle={styles.body}>
        <ScreenBanner theme="shop" horizontalBleed={16} />

        {/* Resumen de recursos */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.resourcesRow}>
          <View style={styles.resourceItem}>
            {ITEM_SPRITES.coin
              ? <Image source={ITEM_SPRITES.coin as ImageSourcePropType} style={styles.resourceSprite} resizeMode="contain" />
              : <View style={styles.resourceSpritePlaceholder} />}
            <Text style={styles.resourceValue}>{formatCoins(coins)}</Text>
          </View>
          {Object.values(RESOURCES).map(res => (
            <View key={res.id} style={styles.resourceItem}>
              {ITEM_SPRITES[res.id]
                ? <Image source={ITEM_SPRITES[res.id] as ImageSourcePropType} style={styles.resourceSprite} resizeMode="contain" />
                : <View style={styles.resourceSpritePlaceholder} />}
              <Text style={styles.resourceValue}>{items[res.id] ?? 0}</Text>
            </View>
          ))}
        </ScrollView>

        {/* Tabs */}
        <View style={styles.tabs}>
          {TABS.map(t => (
            <TouchableOpacity
              key={t.key}
              style={[styles.tab, tab === t.key && styles.tabActive]}
              onPress={() => setTab(t.key)}
            >
              <Text style={styles.tabText}>{t.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* ── Edificios ── */}
        {tab === 'buildings' && (
          <View style={styles.section}>
            {Object.values(BUILDINGS).map(def => {
              const isBuilt = !!built[def.id];
              const locked = level < def.unlockLevel;
              const canAfford = coins >= def.cost.coins
                && (!def.cost.wood  || (items['wood']  ?? 0) >= (def.cost.wood  ?? 0))
                && (!def.cost.stone || (items['stone'] ?? 0) >= (def.cost.stone ?? 0))
                && (!def.cost.iron  || (items['iron']  ?? 0) >= (def.cost.iron  ?? 0));

              return (
                <View key={def.id} style={[styles.card, isBuilt && styles.cardBuilt, locked && styles.cardLocked]}>
                  <View style={styles.cardHeader}>
                    {BUILDING_SPRITES[def.id]
                      ? <Image source={BUILDING_SPRITES[def.id]} style={styles.cardSprite} resizeMode="contain" />
                      : <View style={styles.cardSpritePlaceholder} />}
                    <View style={styles.cardInfo}>
                      <Text style={styles.cardName}>{def.name}</Text>
                      <Text style={styles.cardDesc}>{def.description}</Text>
                      <Text style={styles.cardUnlocks}>{def.unlocks}</Text>
                    </View>
                    {locked  && <Text style={styles.lockedBadge}>Nv.{def.unlockLevel}</Text>}
                    {isBuilt && <Text style={styles.builtBadge}>OK</Text>}
                  </View>
                  {!isBuilt && !locked && (
                    <>
                      <View style={styles.costRow}>
                        <CostItem label={`${formatCoins(def.cost.coins)} monedas`} ok={coins >= def.cost.coins} />
                        {def.cost.wood  && <CostItem label={`${def.cost.wood} madera`}  ok={(items['wood']  ?? 0) >= def.cost.wood}  />}
                        {def.cost.stone && <CostItem label={`${def.cost.stone} piedra`} ok={(items['stone'] ?? 0) >= def.cost.stone} />}
                        {def.cost.iron  && <CostItem label={`${def.cost.iron} hierro`}  ok={(items['iron']  ?? 0) >= def.cost.iron}  />}
                      </View>
                      <TouchableOpacity style={[styles.buyBtn, !canAfford && styles.buyBtnDisabled]} onPress={() => handleBuyBuilding(def.id)} disabled={!canAfford}>
                        <Text style={styles.buyBtnText}>Construir</Text>
                      </TouchableOpacity>
                    </>
                  )}
                </View>
              );
            })}
          </View>
        )}

        {/* ── Animales ── */}
        {tab === 'animals' && (
          <View style={styles.section}>
            {Object.values(ANIMALS).map(def => {
              const buildingBuilt = !!built[def.requiredBuilding];
              const locked = level < def.unlockLevel;
              const count = animals.filter(a => a.animalId === def.id).length;
              const canAfford = coins >= def.cost;
              const buildingDef = BUILDINGS[def.requiredBuilding];

              return (
                <View key={def.id} style={[styles.card, locked && styles.cardLocked, !buildingBuilt && !locked && styles.cardNeedsBuilding]}>
                  <View style={styles.cardHeader}>
                    {ANIMAL_SPRITES[def.id]?.south
                      ? <Image source={ANIMAL_SPRITES[def.id].south} style={styles.cardSprite} resizeMode="contain" />
                      : <View style={styles.cardSpritePlaceholder} />}
                    <View style={styles.cardInfo}>
                      <Text style={styles.cardName}>{def.name}</Text>
                      <Text style={styles.cardDesc}>
                {ITEM_DISPLAY_NAME[def.productionItem] ?? def.productionItem} cada{' '}
                {def.productionIntervalMs / 3600000}h · Tienes: {count}
              </Text>
                      <Text style={styles.cardUnlocks}>
                        Requiere: {buildingDef?.name ?? def.requiredBuilding}
                        {buildingBuilt ? ' [OK]' : ' [-]'}
                      </Text>
                    </View>
                    {locked && <Text style={styles.lockedBadge}>Nv.{def.unlockLevel}</Text>}
                  </View>
                  {!locked && (
                    <>
                      <View style={styles.costRow}>
                        <CostItem label={`${formatCoins(def.cost)} monedas`} ok={canAfford} />
                        {!buildingBuilt && <Text style={styles.needsBuildingText}>Construye {buildingDef?.name ?? def.requiredBuilding} primero</Text>}
                      </View>
                      <TouchableOpacity style={[styles.buyBtn, (!canAfford || !buildingBuilt) && styles.buyBtnDisabled]} onPress={() => handleBuyAnimal(def.id)} disabled={!canAfford || !buildingBuilt}>
                        <Text style={styles.buyBtnText}>Comprar</Text>
                      </TouchableOpacity>
                    </>
                  )}
                </View>
              );
            })}
          </View>
        )}

        {/* ── Mercado ── */}
        {tab === 'market' && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Vende tus productos por monedas</Text>
            {MARKET_ITEMS.map(m => {
              const qty = items[m.itemId] ?? 0;
              return (
                <View key={m.itemId} style={[styles.card, qty === 0 && styles.cardEmpty]}>
                  <View style={styles.cardHeader}>
                    {ITEM_SPRITES[m.itemId]
                      ? <Image source={ITEM_SPRITES[m.itemId] as ImageSourcePropType} style={styles.cardSprite} resizeMode="contain" />
                      : <View style={styles.cardSpritePlaceholder} />}
                    <View style={styles.cardInfo}>
                      <Text style={styles.cardName}>{m.name}</Text>
                      <Text style={styles.cardDesc}>{m.sellPrice} monedas c/u</Text>
                      <Text style={styles.cardUnlocks}>Tienes: {qty}</Text>
                    </View>
                    <View style={styles.sellQtyBox}>
                      <Text style={styles.sellQtyText}>{qty}</Text>
                    </View>
                  </View>
                  <TouchableOpacity
                    style={[styles.buyBtn, qty === 0 && styles.buyBtnDisabled]}
                    onPress={() => handleSell(m.itemId, m.name, m.sellPrice)}
                    disabled={qty === 0}
                  >
                    <Text style={styles.buyBtnText}>
                      {qty > 0 ? `Vender (max ${formatCoins(qty * m.sellPrice)}m)` : 'Sin stock'}
                    </Text>
                  </TouchableOpacity>
                </View>
              );
            })}
          </View>
        )}

        {/* ── Taller (Procesado + Herrería) ── */}
        {tab === 'workshop' && (
          <View style={styles.section}>
            {/* Procesado */}
            <Text style={styles.sectionLabel}>Procesado</Text>
            {PROCESSING_RECIPES.map(recipe => {
              const buildingBuilt = !!built[recipe.building];
              const job = processingJobs[recipe.building];
              const isReady = useProcessingStore.getState().isReady(recipe.building);
              const progress = useProcessingStore.getState().getProgress(recipe.building);
              const canStart = buildingBuilt && !job && recipe.inputItems.every(i => (items[i.itemId] ?? 0) >= i.quantity);
              const inputLabel = recipe.inputItems
                .map(i => `${i.quantity}x ${ITEM_DISPLAY_NAME[i.itemId] ?? i.itemId}`)
                .join(' + ');
              const outputLabel = `${recipe.outputItem.quantity}x ${ITEM_DISPLAY_NAME[recipe.outputItem.itemId] ?? recipe.outputItem.itemId}`;
              const buildingName = BUILDINGS[recipe.building]?.name ?? recipe.building;
              const outSprite = ITEM_SPRITES[recipe.outputItem.itemId];

              return (
                <View key={recipe.id} style={[styles.card, !buildingBuilt && styles.cardNeedsBuilding]}>
                  <View style={styles.cardHeader}>
                    {outSprite
                      ? <Image source={outSprite as ImageSourcePropType} style={styles.cardSprite} resizeMode="contain" />
                      : <View style={styles.cardSpritePlaceholder} />}
                    <View style={styles.cardInfo}>
                      <Text style={styles.cardName}>{recipe.name}</Text>
                      <Text style={styles.cardDesc}>{inputLabel} → {outputLabel}</Text>
                      <Text style={styles.cardUnlocks}>
                        {buildingBuilt ? buildingName : `Requiere: ${buildingName} [-]`}
                        {job ? (isReady ? ' · Listo!' : ` · ${Math.round(progress * 100)}%`) : ''}
                      </Text>
                    </View>
                  </View>
                  {isReady ? (
                    <TouchableOpacity style={styles.buyBtn} onPress={() => handleCollect(recipe.building)}>
                      <Text style={styles.buyBtnText}>Recoger</Text>
                    </TouchableOpacity>
                  ) : job ? (
                    <View style={styles.progressBar}>
                      <View style={[styles.progressFill, { width: `${Math.round(progress * 100)}%` as any }]} />
                    </View>
                  ) : (
                    <TouchableOpacity style={[styles.buyBtn, !canStart && styles.buyBtnDisabled]} onPress={() => handleStartProcessing(recipe.id)} disabled={!canStart}>
                      <Text style={styles.buyBtnText}>
                        {!buildingBuilt ? 'Edificio no construido' : canStart ? 'Procesar' : 'Sin ingredientes'}
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              );
            })}

            {/* Herrería */}
            <Text style={[styles.sectionLabel, { marginTop: 16 }]}>Herreria</Text>
            {!built['forge'] && (
              <Text style={styles.warningText}>Construye la Herreria para mejorar tus herramientas.</Text>
            )}
            {(['mining', 'farming', 'ranching', 'logging', 'fishing'] as ForgeBranch[]).map(branch => {
              const current = toolUpgrades[branch] ?? 0;
              const next = current < 3 ? getUpgrade(branch, (current + 1) as 1 | 2 | 3) : null;
              const costParts = next ? [
                next.cost.iron   ? `${next.cost.iron} hierro`  : '',
                next.cost.copper ? `${next.cost.copper} cobre`  : '',
                next.cost.gold   ? `${next.cost.gold} oro`      : '',
              ].filter(Boolean).join(', ') : '';
              const canAfford = next ? (
                (!next.cost.iron   || (items['iron']   ?? 0) >= (next.cost.iron   ?? 0)) &&
                (!next.cost.copper || (items['copper'] ?? 0) >= (next.cost.copper ?? 0)) &&
                (!next.cost.gold   || (items['gold']   ?? 0) >= (next.cost.gold   ?? 0))
              ) : false;

              const branchIcon: Record<ForgeBranch, any> = {
                mining:   TAB_ICONS.mine,
                farming:  TAB_ICONS.farm,
                ranching: ANIMAL_SPRITES.cow?.south,
                logging:  TAB_ICONS.forest,
                fishing:  TAB_ICONS.river,
              };
              const icon = branchIcon[branch];

              return (
                <View key={branch} style={styles.card}>
                  <View style={styles.cardHeader}>
                    {icon
                      ? <Image source={icon as ImageSourcePropType} style={styles.cardSprite} resizeMode="contain" />
                      : <View style={[styles.cardSpritePlaceholder, { backgroundColor: '#3a2a0a' }]} />}
                    <View style={styles.cardInfo}>
                      <Text style={styles.cardName}>{BRANCH_LABELS[branch]}</Text>
                      <Text style={styles.cardDesc}>
                        {current === 0
                          ? 'Sin mejoras'
                          : getUpgrade(branch, current as 1 | 2 | 3)?.description ?? ''}
                      </Text>
                      <View style={styles.upgradeDots}>
                        {[1, 2, 3].map(l => (
                          <View key={l} style={[styles.dot, l <= current && styles.dotFilled]} />
                        ))}
                      </View>
                    </View>
                    {current >= 3 && <Text style={styles.builtBadge}>MAX</Text>}
                  </View>
                  {next && (
                    <>
                      <Text style={styles.cardDesc}>Siguiente: {next.description} · {costParts}</Text>
                      <TouchableOpacity
                        style={[styles.buyBtn, { backgroundColor: '#3a2a0a' }, (!canAfford || !built['forge']) && styles.buyBtnDisabled]}
                        onPress={() => handleUpgradeTool(branch)}
                        disabled={!canAfford || !built['forge']}
                      >
                        <Text style={styles.buyBtnText}>Mejorar ({costParts})</Text>
                      </TouchableOpacity>
                    </>
                  )}
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>

      {modal && (
        <PixelModal
          visible
          title={modal.title}
          message={modal.message}
          onDismiss={() => setModal(null)}
          buttons={modal.buttons}
        />
      )}

      <PixelToast
        visible={!!toast}
        message={toast?.msg ?? ''}
        type={toast?.type ?? 'success'}
        onDismiss={() => setToast(null)}
      />
    </SafeAreaView>
  );
}

function CostItem({ label, ok }: { label: string; ok: boolean }) {
  return (
    <Text style={[styles.costItem, ok ? styles.costOk : styles.costNok]}>{label}</Text>
  );
}

function buildingCostText(def: (typeof BUILDINGS)[string]): string {
  const parts = [`${formatCoins(def.cost.coins)} monedas`];
  if (def.cost.wood)  parts.push(`${def.cost.wood} madera`);
  if (def.cost.stone) parts.push(`${def.cost.stone} piedra`);
  if (def.cost.iron)  parts.push(`${def.cost.iron} hierro`);
  return parts.join('\n');
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0f2206' },
  body: { paddingTop: 0, paddingHorizontal: 16, paddingBottom: 40, gap: 14 },
  title: { color: '#f5d76e', fontSize: 24, fontWeight: 'bold', fontFamily: 'monospace', textAlign: 'center' },
  resourcesRow: { flexGrow: 0 },
  resourceItem: { alignItems: 'center', backgroundColor: '#1a3a0a', borderRadius: 10, padding: 10, marginRight: 8, minWidth: 52 },
  resourceSprite: { width: 28, height: 28 },
  resourceSpritePlaceholder: { width: 28, height: 28, backgroundColor: '#0f2206', borderRadius: 4 },
  resourceValue: { color: '#f5d76e', fontSize: 12, fontFamily: 'monospace', fontWeight: 'bold' },
  tabs: { flexDirection: 'row', gap: 6 },
  tab: { flex: 1, paddingVertical: 10, paddingHorizontal: 4, backgroundColor: '#1a3a0a', borderRadius: 10, alignItems: 'center', borderWidth: 1, borderColor: 'transparent' },
  tabActive: { borderColor: '#7ec850', backgroundColor: '#0f2206' },
  tabText: { color: '#a8d8a8', fontFamily: 'monospace', fontSize: 12, fontWeight: 'bold' },
  sectionLabel: { color: '#f5d76e', fontFamily: 'monospace', fontSize: 14, fontWeight: 'bold', marginBottom: 4 },
  warningText: { color: '#e09a50', fontFamily: 'monospace', fontSize: 12, marginBottom: 8 },
  section: { gap: 12 },
  card: { backgroundColor: '#1a3a0a', borderRadius: 14, padding: 14, gap: 10, borderWidth: 1, borderColor: 'transparent' },
  cardBuilt: { borderColor: '#7ec850', opacity: 0.7 },
  cardLocked: { opacity: 0.45 },
  cardEmpty: { opacity: 0.5 },
  cardNeedsBuilding: { borderColor: '#e09a50', borderWidth: 1 },
  cardHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  cardSprite: { width: 48, height: 48 },
  cardSpritePlaceholder: { width: 48, height: 48, backgroundColor: '#2d5a1b', borderRadius: 6 },
  cardInfo: { flex: 1, gap: 2 },
  cardName: { color: '#f5d76e', fontSize: 16, fontWeight: 'bold', fontFamily: 'monospace' },
  cardDesc: { color: '#a8d8a8', fontSize: 12, fontFamily: 'monospace' },
  cardUnlocks: { color: '#7ec850', fontSize: 11, fontFamily: 'monospace' },
  lockedBadge: { color: '#e09a50', fontSize: 12, fontFamily: 'monospace', backgroundColor: '#2a1a00', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  builtBadge: { color: '#7ec850', fontSize: 14, fontFamily: 'monospace', fontWeight: 'bold' },
  costRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
  costItem: { fontSize: 13, fontFamily: 'monospace', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, backgroundColor: '#0f2206' },
  costOk: { color: '#7ec850' },
  costNok: { color: '#e05555' },
  needsBuildingText: { color: '#e09a50', fontSize: 11, fontFamily: 'monospace' },
  buyBtn: { backgroundColor: '#4a8a2a', padding: 12, borderRadius: 10, alignItems: 'center' },
  buyBtnDisabled: { opacity: 0.35 },
  buyBtnText: { color: '#fff', fontSize: 14, fontWeight: 'bold', fontFamily: 'monospace' },
  sellQtyBox: { backgroundColor: '#0f2206', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4, justifyContent: 'center' },
  sellQtyText: { color: '#f5d76e', fontFamily: 'monospace', fontSize: 14, fontWeight: 'bold' },
  progressBar: { height: 10, backgroundColor: '#0f2206', borderRadius: 5, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: '#7ec850', borderRadius: 5 },
  upgradeDots: { flexDirection: 'row', gap: 6, marginTop: 4 },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#0f2206', borderWidth: 1, borderColor: '#7ec850' },
  dotFilled: { backgroundColor: '#7ec850' },
});
