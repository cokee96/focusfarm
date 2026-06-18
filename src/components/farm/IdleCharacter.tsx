import React, { useRef, useEffect } from 'react';
import { Animated, Easing, View, Image, StyleSheet } from 'react-native';
import { T } from '../../constants/farmLayout';
import { CharState } from '../../hooks/useIdleWalker';
import { FARMER_SPRITES, FARMER_WALK_FRAMES, OUTFIT_WALK_FRAMES, PET_SPRITES, OUTFIT_SPRITES, CharDir } from '../../constants/sprites';

interface Props {
  farmerPos: Animated.ValueXY;
  charState: CharState;
  petPos:    Animated.ValueXY;
  petDir:    CharState['dir'];
  gender:    'male' | 'female';
  outfit:    string;
  petId:     string;
}

const FARMER_OFFSET_X = new Animated.Value(-T / 2);
const FARMER_OFFSET_Y = new Animated.Value(-T / 2);
const PET_OFFSET_X    = new Animated.Value(-T / 2 + 6);
const PET_OFFSET_Y    = new Animated.Value(-T / 2 + 8);

const CHAR_SIZE = T - 4;

export function IdleCharacter({ farmerPos, charState, petPos, petDir, gender, outfit, petId }: Props) {
  const hasPet = petId !== 'pet_none';
  // dir solo cambia en charState cuando walking=false (garantía del hook),
  // por lo que nunca puede mostrarse la dirección incorrecta durante un walk.
  const { walking, frame, dir } = charState;
  const cDir = dir as CharDir;

  // ── Mascota (breathing idle) ──────────────────────────────────────────────
  const petBreath = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (!hasPet) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(petBreath, { toValue: 1.07, duration: 950, useNativeDriver: false, easing: Easing.inOut(Easing.sin) }),
        Animated.timing(petBreath, { toValue: 1.00, duration: 950, useNativeDriver: false, easing: Easing.inOut(Easing.sin) }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [hasPet]);

  // ── Selección de sprite ───────────────────────────────────────────────────
  const outfitEntry = OUTFIT_SPRITES[outfit] ?? null;

  let farmerSrc: any;
  if (walking) {
    // Outfit-specific walk frames → farmer walk frames → idle outfit → idle base
    const outfitWalk  = OUTFIT_WALK_FRAMES[outfit]?.[cDir];
    const farmerWalk  = FARMER_WALK_FRAMES[gender]?.[cDir];
    const walkFrames  = outfitWalk ?? farmerWalk;
    farmerSrc = walkFrames?.[frame] ?? outfitEntry?.[cDir] ?? FARMER_SPRITES[gender]?.[cDir] ?? null;
  } else {
    farmerSrc = outfitEntry?.[cDir] ?? FARMER_SPRITES[gender]?.[cDir] ?? null;
  }

  const petSprites = PET_SPRITES[petId] ?? null;

  return (
    <>
      <Animated.View
        style={[
          styles.character,
          {
            transform: [
              { translateX: Animated.add(farmerPos.x, FARMER_OFFSET_X) },
              { translateY: Animated.add(farmerPos.y, FARMER_OFFSET_Y) },
            ],
          },
        ]}
        pointerEvents="none"
      >
        {farmerSrc
          ? <Image source={farmerSrc} style={styles.sprite} resizeMode="contain" />
          : <View style={styles.farmerPlaceholder} />}
      </Animated.View>

      {hasPet && (
        <Animated.View
          style={[
            styles.character,
            {
              transform: [
                { translateX: Animated.add(petPos.x, PET_OFFSET_X) },
                { translateY: Animated.add(petPos.y, PET_OFFSET_Y) },
                { scale: petBreath },
              ],
            },
          ]}
          pointerEvents="none"
        >
          {petSprites
            ? <Image source={petSprites[petDir as CharDir]} style={styles.petSprite} resizeMode="contain" />
            : <View style={styles.petPlaceholder} />}
        </Animated.View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  character: {
    position:       'absolute',
    width:          T,
    height:         T,
    alignItems:     'center',
    justifyContent: 'center',
    zIndex:         200,
  },
  sprite:            { width: CHAR_SIZE,     height: CHAR_SIZE     },
  petSprite:         { width: CHAR_SIZE - 8, height: CHAR_SIZE - 8 },
  farmerPlaceholder: { width: CHAR_SIZE,     height: CHAR_SIZE,     backgroundColor: '#8b6040', borderRadius: 4 },
  petPlaceholder:    { width: CHAR_SIZE - 8, height: CHAR_SIZE - 8, backgroundColor: '#6a8a40', borderRadius: 4 },
});
