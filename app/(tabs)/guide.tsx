import React, { useState } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, Image,
} from 'react-native';
import { HUD } from '../../src/components/ui/HUD';
import { ScreenBanner } from '../../src/components/ui/ScreenBanner';
import { TAB_ICONS, BUILDING_SPRITES, CROP_MATURE, ITEM_SPRITES, SPRITE_HOUSE } from '../../src/constants/sprites';

interface Section {
  id: string;
  title: string;
  icon: any;  // image source (require) o string de texto fallback
  content: React.ReactNode;
}

// Styles must be defined before SECTIONS so inline JSX can reference s.*
const s = StyleSheet.create({
  safe:    { flex: 1, backgroundColor: '#0f1e0a' },
  scroll:  { paddingHorizontal: 16, paddingBottom: 40, gap: 8 },

  intro: {
    backgroundColor: '#1a3010',
    borderRadius: 12,
    padding: 16,
    borderLeftWidth: 3,
    borderLeftColor: '#7ec850',
  },
  introText: { color: '#a8d8a8', fontSize: 13, fontFamily: 'monospace', lineHeight: 20 },

  section: {
    backgroundColor: '#1a2a10',
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#2a4a1a',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 10,
  },
  sectionIcon:    { width: 28, height: 28 },
  sectionIconText:{ color: '#7ec850', fontSize: 13, fontFamily: 'monospace', fontWeight: 'bold', width: 28 },
  sectionTitle:   { flex: 1, color: '#f5d76e', fontSize: 14, fontFamily: 'monospace', fontWeight: 'bold' },
  sectionChevron: { color: '#4a7a3a', fontSize: 12, fontFamily: 'monospace' },

  sectionBody: {
    borderTopWidth: 1,
    borderTopColor: '#2a4a1a',
  },
  body: { padding: 14, gap: 6 },

  h: {
    color: '#7ec850',
    fontSize: 12,
    fontFamily: 'monospace',
    fontWeight: 'bold',
    marginTop: 8,
    marginBottom: 2,
  },
  p: {
    color: '#8ab870',
    fontSize: 12,
    fontFamily: 'monospace',
    lineHeight: 18,
  },
  row: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 3,
    paddingLeft: 8,
    borderLeftWidth: 2,
    borderLeftColor: '#2a4a1a',
  },
  rowLabel: { color: '#f5d76e', fontSize: 12, fontFamily: 'monospace', fontWeight: 'bold', width: 110 },
  rowValue: { flex: 1, color: '#8ab870', fontSize: 12, fontFamily: 'monospace', lineHeight: 17 },

  footer: { alignItems: 'center', paddingTop: 8 },
  footerText: { color: '#2a4a1a', fontSize: 11, fontFamily: 'monospace' },
});

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={s.row}>
      <Text style={s.rowLabel}>{label}</Text>
      <Text style={s.rowValue}>{value}</Text>
    </View>
  );
}

function P({ children }: { children: string }) {
  return <Text style={s.p}>{children}</Text>;
}

function H({ children }: { children: string }) {
  return <Text style={s.h}>{children}</Text>;
}

const SECTIONS: Section[] = [
  {
    id: 'focus',
    title: 'Sesiones de enfoque',
    icon: TAB_ICONS.guide,
    content: (
      <View style={s.body}>
        <P>El juego avanza con tiempo de enfoque real: mientras no uses el movil, tu granja progresa.</P>
        <H>Tipos de sesion</H>
        <Row label="Temporizada" value="Eliges duracion. Si la completas, recibes la recompensa completa." />
        <Row label="Libre" value="Sin tiempo fijo. Termina cuando quieras, ganas lo proporcional al tiempo." />
        <H>Regla de oro</H>
        <P>Si sales de la app durante una sesion activa, la pierdes y no recibes nada. El temporizador lo detecta automaticamente.</P>
      </View>
    ),
  },
  {
    id: 'farm',
    title: 'La granja',
    icon: TAB_ICONS.farm,
    content: (
      <View style={s.body}>
        <H>Tiles de cultivo</H>
        <P>El area izquierda del mapa (cols 0-9, filas 4-13) son tus parcelas. Para cultivar:</P>
        <Row label="1. Labrar" value="Pulsa un tile de hierba para convertirlo en tierra." />
        <Row label="2. Plantar" value="Pulsa un tile de tierra para elegir un cultivo y empezar sesion." />
        <Row label="3. Enfocar" value="Haz la sesion de enfoque. El cultivo crece con el tiempo acumulado." />
        <Row label="4. Cosechar" value="Al llegar al tiempo objetivo el cultivo produce monedas pasivas." />
        <H>Estaciones</H>
        <P>Cada estacion dura 28 dias. Los cultivos fuera de temporada se marchitan. Comprueba la estacion en el HUD superior.</P>
      </View>
    ),
  },
  {
    id: 'crops',
    title: 'Cultivos',
    icon: CROP_MATURE.wheat,
    content: (
      <View style={s.body}>
        <H>Etapas de crecimiento</H>
        <Row label="Plantado" value="Recien sembrado, necesita tiempo de enfoque." />
        <Row label="Creciendo" value="Visible en el tile, avanza con cada sesion." />
        <Row label="Establecido" value="Maduro. Genera monedas pasivas cada hora real." />
        <Row label="Muerto" value="Sesion fallida o estacion incorrecta. Limpiar el tile para replantarlo." />
        <H>Ingresos pasivos</H>
        <P>Un cultivo establecido genera monedas automaticamente aunque no uses la app. Cuanto mejor el cultivo, mas monedas por hora.</P>
        <H>Nivel requerido</H>
        <P>Cada estacion tiene 4 cultivos escalonados: el basico (nivel 1), el intermedio (nivel 3), el avanzado (nivel 6) y el premium (nivel 10). Cuanto mayor el nivel, mas ingresos pasivos.</P>
      </View>
    ),
  },
  {
    id: 'levels',
    title: 'Niveles y experiencia',
    icon: ITEM_SPRITES.gold,
    content: (
      <View style={s.body}>
        <H>Como ganar XP</H>
        <Row label="Completar sesion" value="+XP proporcional al tiempo enfocado." />
        <Row label="Pescar un pez" value="+15 XP por pez de rio, +20 XP por pez de mar." />
        <Row label="Misiones" value="Bonificacion extra al completar objetivos." />
        <H>Para que sirve el nivel</H>
        <Row label="Cultivos" value="Desbloquea variedades avanzadas de mayor rendimiento." />
        <Row label="Mina" value="Cada 5 niveles accedes a pisos mas profundos con mejores recursos." />
        <Row label="Pesca" value="Desbloquea peces raros que solo aparecen a cierto nivel." />
        <Row label="Edificios" value="Construcciones avanzadas requieren nivel minimo." />
        <H>Formula XP por nivel</H>
        <P>Nivel N requiere 100 x 1.4^(N-1) XP acumulada. La barra del HUD muestra el progreso.</P>
      </View>
    ),
  },
  {
    id: 'mine',
    title: 'Mina',
    icon: TAB_ICONS.mine,
    content: (
      <View style={s.body}>
        <H>Como funciona</H>
        <P>Elige un piso y una duracion, haz la sesion sin salir de la app y recoge los recursos al terminar.</P>
        <H>Pisos y recursos</H>
        <Row label="Piso 5"  value="Piedra, carbon. Disponible desde nivel 1." />
        <Row label="Piso 10" value="Piedra, carbon, hierro, cobre. Desde nivel 5." />
        <Row label="Piso 15" value="Hierro, cobre, carbon. Desde nivel 10." />
        <Row label="Piso 20" value="Hierro, oro, carbon. Desde nivel 15." />
        <Row label="Piso 25" value="Oro, gemas. Desde nivel 20." />
        <Row label="Piso 30" value="Oro, gemas, cristal. Desde nivel 20." />
        <H>Cofres</H>
        <P>20% de probabilidad de encontrar un cofre con un cosmetico raro al completar una sesion de mina.</P>
        <H>Usos de los recursos</H>
        <Row label="Piedra, madera" value="Construir edificios en la Tienda." />
        <Row label="Hierro, cobre"  value="Mejorar herramientas en la Herreria (instantaneo)." />
        <Row label="Oro"            value="Mejoras avanzadas de herramientas (nivel 3)." />
        <Row label="Gema, cristal"  value="Se pueden vender en el Mercado por muchas monedas." />
      </View>
    ),
  },
  {
    id: 'forest',
    title: 'Bosque',
    icon: TAB_ICONS.forest,
    content: (
      <View style={s.body}>
        <H>Como funciona</H>
        <P>Elige duracion y haz la sesion. La progresion es acelerada: cada bloque de 15 min suma 2 troncos mas.</P>
        <Row label="15 min" value="1 tronco" />
        <Row label="30 min" value="3 troncos" />
        <Row label="45 min" value="5 troncos" />
        <Row label="1 hora" value="7 troncos" />
        <H>Para que sirve la madera</H>
        <Row label="Gallinero"   value="50 troncos" />
        <Row label="Establo"     value="80 troncos" />
        <Row label="Pocilga"     value="60 troncos" />
        <Row label="Herreria"    value="40 troncos" />
        <Row label="Queseria"    value="50 troncos" />
        <Row label="Invernadero" value="100 troncos" />
        <H>Cofres</H>
        <P>15% de probabilidad de encontrar un cosmetico raro al completar una sesion de bosque.</P>
      </View>
    ),
  },
  {
    id: 'fishing',
    title: 'Pesca (Rio y Mar)',
    icon: TAB_ICONS.river,
    content: (
      <View style={s.body}>
        <H>Rio vs Mar</H>
        <Row label="Rio: peces base"  value="1 pez + 1 cada 30 min adicionales" />
        <Row label="Mar: peces base"  value="2 peces + 1 cada 20 min adicionales" />
        <Row label="XP por pez"       value="Rio +15 XP / Mar +20 XP" />
        <P>El mar da mas peces y mejor XP, pero los peces del mar son distintos y algunos son mas raros.</P>
        <H>Peces y monedas</H>
        <P>Cada pez tiene un valor base en monedas segun su rareza. Los peces raros y epicos valen mucho mas.</P>
        <Row label="Comun"      value="Valor bajo, aparece siempre" />
        <Row label="Poco comun" value="Valor medio" />
        <Row label="Raro"       value="Valor alto, requiere nivel" />
        <Row label="Epico"      value="Valor muy alto, muy poco frecuente" />
        <H>Catalogo</H>
        <P>Cada pez que capturas por primera vez queda registrado en tu catalogo (pestana Perfil). Completar colecciones da bonificaciones.</P>
      </View>
    ),
  },
  {
    id: 'buildings',
    title: 'Edificios y animales',
    icon: BUILDING_SPRITES.stable,
    content: (
      <View style={s.body}>
        <H>Construir</H>
        <P>Ve a la Tienda, pestana Edificios. Cada construccion requiere monedas, madera y/o piedra, y un nivel minimo.</P>
        <H>Animales</H>
        <P>Los animales producen recursos reales con el tiempo (no hace falta estar en la app). Al abrir la app recoges todo lo acumulado.</P>
        <Row label="Gallina"  value="1 huevo cada 2h · Gallinero" />
        <Row label="Pato"     value="1 huevo de pato cada 3h · Gallinero" />
        <Row label="Vaca"     value="1 leche cada 4h · Establo" />
        <Row label="Cabra"    value="1 leche de cabra cada 3h · Establo" />
        <Row label="Oveja"    value="1 lana cada 4h · Establo" />
        <Row label="Cerdo"    value="1 trufa cada 6h · Pocilga" />
        <H>Que hacer con los recursos</H>
        <P>Ve al Mercado (Tienda) para venderlos crudos, o al Taller para refinarlos y sacar mas valor.</P>
        <Row label="3x leche"       value="→ 1 queso (Queseria). 120 crudo → 200 refinado." />
        <Row label="3x leche cabra" value="→ 1 queso de cabra (Queseria). 150 crudo → 250 refinado." />
        <Row label="3x lana"        value="→ 1 tela (Telar). 105 crudo → 180 refinado." />
        <P>Huevos y trufas se venden directamente (50, 90 y 250 monedas).</P>
        <H>Edificios de produccion</H>
        <Row label="Invernadero" value="Permite cultivar cualquier cultivo en invierno." />
      </View>
    ),
  },
  {
    id: 'forge',
    title: 'Herreria (Taller)',
    icon: BUILDING_SPRITES.forge,
    content: (
      <View style={s.body}>
        <P>Una vez construida la Herreria, puedes mejorar tus herramientas en la Tienda, pestana Taller. Las mejoras son INSTANTANEAS: gastas recursos y se aplican al momento.</P>
        <H>Que se mejora y como</H>
        <Row label="Mineria"     value="Hierro y cobre → +25%/+50%/+75% recursos de mina por sesion." />
        <Row label="Agricultura" value="Hierro → +10%/+20%/+30% ingresos pasivos de cultivos." />
        <Row label="Ganaderia"   value="Hierro y cobre → +15%/+30%/+45% produccion de animales." />
        <Row label="Tala"        value="Hierro → +25%/+50%/+75% madera por sesion de bosque." />
        <Row label="Pesca"       value="Hierro → +25%/+50%/+75% peces por sesion de rio y mar." />
        <H>Recursos necesarios (ejemplos)</H>
        <Row label="Nivel 1"  value="8-10 hierro (+ cobre segun rama)" />
        <Row label="Nivel 2"  value="15-20 hierro + 5-10 cobre" />
        <Row label="Nivel 3"  value="20-30 hierro + 10-20 cobre + 5 oro" />
        <H>Donde conseguir los recursos</H>
        <P>Hierro y cobre: mina pisos 6-20. Oro: mina pisos 16+. No hay tiempo de espera, solo tienes que tener los recursos en tu inventario.</P>
      </View>
    ),
  },
  {
    id: 'greenhouse',
    title: 'Invernadero',
    icon: BUILDING_SPRITES.greenhouse,
    content: (
      <View style={s.body}>
        <H>Para que sirve</H>
        <P>El invernadero te permite cultivar CUALQUIER cultivo en CUALQUIER estacion, ignorando el ciclo de temporadas. Ideal para cultivar en invierno o mantener cultivos de alta rentabilidad fuera de su epoca.</P>
        <H>Como usar</H>
        <Row label="1. Construir" value="Requiere 100 troncos y 1500 monedas en la Tienda." />
        <Row label="2. Abrir"    value="Accede desde el boton en la granja o la pestana inferior." />
        <Row label="3. Labrar"   value="Pulsa cualquier tile verde para convertirlo en tierra." />
        <Row label="4. Plantar"  value="Pulsa un tile de tierra y elige el cultivo." />
        <Row label="5. Enfocar"  value="El cultivo crece durante la sesion, igual que en la granja." />
        <H>Diferencias con la granja</H>
        <Row label="Estaciones"   value="Sin restriccion. Planta trigo en invierno, por ejemplo." />
        <Row label="Tiles"        value="4 filas x 5 columnas = 20 parcelas exclusivas." />
        <Row label="Ingresos"     value="Mismos ingresos pasivos que en la granja exterior." />
        <H>Consejo</H>
        <P>Usa el invernadero para cultivos de temporada corta como el maiz en verano o la zanahoria en otono, que de otra forma no podrias aprovechar todo el ano.</P>
      </View>
    ),
  },
  {
    id: 'house',
    title: 'Tu casa',
    icon: SPRITE_HOUSE,
    content: (
      <View style={s.body}>
        <H>Estilos disponibles</H>
        <P>Puedes cambiar el aspecto de tu casa en Perfil, pestana Personaje, seccion Casa. Hay 6 estilos distintos, todos disponibles desde el principio.</P>
        <Row label="Casa"     value="El clasico hogar de granja con tejado rojo." />
        <Row label="Granja"   value="Amplia casa de granjero, estilo rural americano." />
        <Row label="Cottage"  value="Acogedora casita de piedra con tejado verde." />
        <Row label="Cabana"   value="Construccion rustica de madera, estilo montanero." />
        <Row label="Mansion"  value="Casa grande y elegante para el granjero prospero." />
        <Row label="Hacienda" value="Estilo colonial con tejas naranjas y encanto hispanico." />
        <H>Donde cambiarlo</H>
        <P>Ve a Perfil → pestana Personaje → seccion Casa. El cambio es inmediato y se refleja en el mapa de la granja.</P>
      </View>
    ),
  },
  {
    id: 'cosmetics',
    title: 'Cosmeticos',
    icon: TAB_ICONS.profile,
    content: (
      <View style={s.body}>
        <H>Como desbloquear</H>
        <Row label="Por defecto"  value="Disponibles desde el inicio." />
        <Row label="Por nivel"    value="Se desbloquean al alcanzar el nivel indicado." />
        <Row label="Por cofre"    value="20% chance en mina, 15% en bosque. Son los mas raros." />
        <H>Tipos</H>
        <Row label="Outfits"  value="Cambian el aspecto completo del personaje." />
        <Row label="Mascotas" value="Te acompanan por la granja cuando no hay sesion activa." />
        <Row label="Casa"     value="6 estilos de casa para personalizar tu granja." />
        <H>Donde equiparlos</H>
        <P>Ve a Perfil, pestana Personaje. Ahi puedes cambiar genero, outfit, mascota y estilo de casa.</P>
      </View>
    ),
  },
  {
    id: 'missions',
    title: 'Misiones',
    icon: ITEM_SPRITES.coin,
    content: (
      <View style={s.body}>
        <P>Las misiones son objetivos que dan XP extra al completarse. Puedes verlas en Perfil, pestana Misiones.</P>
        <H>Tipos de mision</H>
        <Row label="Sesiones"  value="Completa N sesiones de enfoque." />
        <Row label="Mina"      value="Realiza sesiones de mineria." />
        <Row label="Talar"     value="Acumula madera talando en el bosque." />
        <Row label="Pesca"     value="Captura peces en rio o mar." />
        <Row label="Cultivos"  value="Planta y cosecha cultivos." />
        <H>Recompensas</H>
        <P>Cada mision completada da XP extra ademas de la experiencia normal. Algunas desbloquean cosmeticos especiales.</P>
      </View>
    ),
  },
];

function GuideSection({ section }: { section: Section }) {
  const [open, setOpen] = useState(false);
  return (
    <View style={s.section}>
      <TouchableOpacity style={s.sectionHeader} onPress={() => setOpen(v => !v)} activeOpacity={0.75}>
        {typeof section.icon === 'string'
          ? <Text style={s.sectionIconText}>{section.icon}</Text>
          : <Image source={section.icon} style={s.sectionIcon} resizeMode="contain" />}
        <Text style={s.sectionTitle}>{section.title}</Text>
        <Text style={s.sectionChevron}>{open ? '[-]' : '[+]'}</Text>
      </TouchableOpacity>
      {open && <View style={s.sectionBody}>{section.content}</View>}
    </View>
  );
}

export default function GuideScreen() {
  return (
    <SafeAreaView style={s.safe}>
      <HUD />
      <ScrollView contentContainerStyle={s.scroll}>
        <ScreenBanner theme="guide" />

        <View style={s.intro}>
          <Text style={s.introText}>
            FocusFarm es un juego de granja donde el progreso depende de tu concentracion real.
            Cuanto mas tiempo pases enfocado sin tocar el movil, mas avanza tu granja.
          </Text>
        </View>

        {SECTIONS.map(sec => (
          <GuideSection key={sec.id} section={sec} />
        ))}

        <View style={s.footer}>
          <Text style={s.footerText}>Version 1.0 · Hecho con concentracion</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
