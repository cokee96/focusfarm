import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ScrollView, Dimensions, Modal,
} from 'react-native';
import { usePlayerStore } from '../../store/playerStore';

const { width: SCREEN_W } = Dimensions.get('window');
const CARD_PADDING = 24;
const PAGE_W = SCREEN_W * 0.85 - CARD_PADDING * 2;

const PAGES = [
  {
    color: '#7ec850',
    title: 'Bienvenido a FocusFarm!',
    body: 'FocusFarm convierte tus sesiones de concentracion en recompensas reales.\n\nCuanto mas te enfocas, mas crece tu granja.',
  },
  {
    color: '#e05555',
    title: 'La regla de oro',
    body: 'Mientras dura una sesion, NO uses el movil.\n\nSi cambias de app, pierdes todo lo que habrias ganado.\n\nBloquearlo esta bien — eso tambien es enfocarse.',
  },
  {
    color: '#c8b850',
    title: 'Tu granja',
    body: 'Planta cultivos que dan monedas mientras pasa el tiempo.\n\nCon monedas construyes edificios: gallinero, establo, queseria...\n\nCada edificio da ingresos pasivos extra.',
  },
  {
    color: '#808080',
    title: 'Recursos',
    body: 'En la mina consigues piedra y hierro.\nEn el bosque, madera.\nEn el rio y el mar, pescas y vendes.\n\nTodos los recursos sirven para construir y mejorar tu granja.',
  },
  {
    color: '#f5d76e',
    title: 'Listo para empezar!',
    body: 'Completa misiones diarias, sube de nivel y desbloquea el catalogo completo.\n\nTu racha diaria multiplica tus recompensas. Buena suerte, granjero!',
  },
];

interface OnboardingProps {
  onDone: () => void;
}

export function Onboarding({ onDone }: OnboardingProps) {
  const [page, setPage] = useState(0);
  const scrollRef = useRef<ScrollView>(null);
  const setOnboardingDone = usePlayerStore(s => s.setOnboardingDone);

  const isLast = page === PAGES.length - 1;

  const goTo = (index: number) => {
    setPage(index);
    scrollRef.current?.scrollTo({ x: index * PAGE_W, animated: true });
  };

  const handleNext = () => {
    if (isLast) {
      setOnboardingDone();
      onDone();
    } else {
      goTo(page + 1);
    }
  };

  const handleSkip = () => {
    setOnboardingDone();
    onDone();
  };

  return (
    <Modal transparent animationType="fade" statusBarTranslucent>
      <View style={styles.overlay}>
        <View style={styles.card}>
          {/* Skip */}
          {!isLast && (
            <TouchableOpacity style={styles.skipBtn} onPress={handleSkip}>
              <Text style={styles.skipText}>Saltar</Text>
            </TouchableOpacity>
          )}

          {/* Slides */}
          <ScrollView
            ref={scrollRef}
            horizontal
            pagingEnabled
            scrollEnabled={false}
            showsHorizontalScrollIndicator={false}
            style={{ width: PAGE_W }}
          >
            {PAGES.map((p, i) => (
              <View key={i} style={[styles.page, { width: PAGE_W }]}>
                <View style={[styles.pageIcon, { backgroundColor: p.color }]} />
                <Text style={styles.pageTitle}>{p.title}</Text>
                <Text style={styles.pageBody}>{p.body}</Text>
              </View>
            ))}
          </ScrollView>

          {/* Dots */}
          <View style={styles.dots}>
            {PAGES.map((_, i) => (
              <View
                key={i}
                style={[styles.dot, i === page && styles.dotActive]}
              />
            ))}
          </View>

          {/* Button */}
          <TouchableOpacity style={styles.nextBtn} onPress={handleNext}>
            <Text style={styles.nextText}>{isLast ? '¡Empezar!' : 'Siguiente →'}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    width: '85%',
    backgroundColor: '#1e3d0f',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#3d6a1f',
    gap: 16,
    overflow: 'hidden',
  },
  skipBtn: {
    alignSelf: 'flex-end',
  },
  skipText: {
    color: '#5a8a3a',
    fontSize: 13,
    fontFamily: 'monospace',
  },
  page: {
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 4,
  },
  pageIcon: {
    width: 64,
    height: 64,
    borderRadius: 12,
  },
  pageTitle: {
    color: '#f5d76e',
    fontSize: 20,
    fontWeight: 'bold',
    fontFamily: 'monospace',
    textAlign: 'center',
  },
  pageBody: {
    color: '#8ab870',
    fontSize: 14,
    fontFamily: 'monospace',
    textAlign: 'center',
    lineHeight: 22,
  },
  dots: {
    flexDirection: 'row',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#2d5a1b',
  },
  dotActive: {
    backgroundColor: '#f5d76e',
    width: 20,
  },
  nextBtn: {
    backgroundColor: '#3a6a1a',
    paddingHorizontal: 40,
    paddingVertical: 14,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
  },
  nextText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    fontFamily: 'monospace',
  },
});
