import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image } from 'react-native';

type Direction = 'south' | 'east' | 'west';

interface AnimalSources { south: any; east: any; walkFrames?: any[] }

interface Props {
  sources: AnimalSources;
  yardWidth: number;
  yardHeight: number;
  size: number;
  delayMs?: number;
}

export function AnimatedAnimalSprite({ sources, yardWidth, yardHeight, size, delayMs = 0 }: Props) {
  const maxX = Math.max(0, yardWidth - size);
  const maxY = Math.max(0, yardHeight - size);

  const x    = useRef(new Animated.Value(Math.random() * maxX)).current;
  const y    = useRef(new Animated.Value(Math.random() * maxY)).current;
  const bob  = useRef(new Animated.Value(0)).current;
  const idle = useRef(new Animated.Value(1)).current;

  const [dir, setDir] = useState<Direction>('south');
  const [frameIdx, setFrameIdx] = useState(0);

  const mountedRef   = useRef(true);
  const curX         = useRef(Math.random() * maxX);
  const curY         = useRef(Math.random() * maxY);
  const bobAnim      = useRef<Animated.CompositeAnimation | null>(null);
  const idleAnim     = useRef<Animated.CompositeAnimation | null>(null);
  const timer        = useRef<ReturnType<typeof setTimeout> | null>(null);
  const frameTimer   = useRef<ReturnType<typeof setInterval> | null>(null);
  const isWalking    = useRef(false);

  const startIdle = () => {
    idleAnim.current?.stop();
    idleAnim.current = Animated.loop(
      Animated.sequence([
        Animated.timing(idle, { toValue: 1.06, duration: 850, useNativeDriver: true, easing: Easing.inOut(Easing.sin) }),
        Animated.timing(idle, { toValue: 1.00, duration: 850, useNativeDriver: true, easing: Easing.inOut(Easing.sin) }),
      ])
    );
    idleAnim.current.start();
  };

  const startBob = () => {
    bobAnim.current?.stop();
    bobAnim.current = Animated.loop(
      Animated.sequence([
        Animated.timing(bob, { toValue: -2.5, duration: 180, useNativeDriver: true, easing: Easing.inOut(Easing.quad) }),
        Animated.timing(bob, { toValue:  2.5, duration: 180, useNativeDriver: true, easing: Easing.inOut(Easing.quad) }),
      ])
    );
    bobAnim.current.start();
  };

  const stopBob = () => {
    bobAnim.current?.stop();
    Animated.timing(bob, { toValue: 0, duration: 120, useNativeDriver: true }).start();
  };

  const startFrameCycle = (frames: any[]) => {
    if (frames.length < 2) return;
    frameTimer.current = setInterval(() => {
      setFrameIdx(i => (i + 1) % frames.length);
    }, 200);
  };

  const stopFrameCycle = () => {
    if (frameTimer.current) { clearInterval(frameTimer.current); frameTimer.current = null; }
    setFrameIdx(0);
  };

  const wander = () => {
    if (!mountedRef.current) return;

    const nextX = Math.random() * maxX;
    const nextY = Math.random() * maxY;
    const dx    = nextX - curX.current;
    const dy    = nextY - curY.current;
    const dist  = Math.hypot(dx, dy);
    const speed = 38 + Math.random() * 18;
    const dur   = Math.max(700, (dist / speed) * 1000);

    // pick direction sprite
    const absDx = Math.abs(dx);
    const absDy = Math.abs(dy);
    if (absDx > absDy + 6) {
      setDir(dx > 0 ? 'east' : 'west');
    } else {
      setDir('south');
    }

    curX.current = nextX;
    curY.current = nextY;

    idleAnim.current?.stop();
    startBob();
    if (sources.walkFrames) startFrameCycle(sources.walkFrames);

    Animated.parallel([
      Animated.timing(x, { toValue: nextX, duration: dur, useNativeDriver: true, easing: Easing.inOut(Easing.ease) }),
      Animated.timing(y, { toValue: nextY, duration: dur, useNativeDriver: true, easing: Easing.inOut(Easing.ease) }),
    ]).start(({ finished }) => {
      if (!mountedRef.current || !finished) return;
      stopBob();
      stopFrameCycle();
      setDir('south');
      startIdle();
      timer.current = setTimeout(wander, 1200 + Math.random() * 2000);
    });
  };

  useEffect(() => {
    mountedRef.current = true;
    startIdle();
    timer.current = setTimeout(wander, delayMs + Math.random() * 1500);
    return () => {
      mountedRef.current = false;
      if (timer.current) clearTimeout(timer.current);
      if (frameTimer.current) clearInterval(frameTimer.current);
      bobAnim.current?.stop();
      idleAnim.current?.stop();
      x.stopAnimation();
      y.stopAnimation();
    };
  }, []);

  const walkFrames = sources.walkFrames;
  const source = walkFrames && walkFrames.length > 1
    ? walkFrames[frameIdx % walkFrames.length]
    : (dir === 'south' ? sources.south : sources.east);
  const flipX  = dir === 'west' ? -1 : 1;

  return (
    <Animated.View
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        transform: [
          { translateX: x },
          { translateY: y },
          { translateY: bob },
          { scaleX: flipX },
          { scale: idle },
        ],
      }}
    >
      <Image source={source} style={{ width: size, height: size }} resizeMode="contain" fadeDuration={0} />
    </Animated.View>
  );
}
