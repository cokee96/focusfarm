# FocusFarm — Game Design Document

## Concepto
App de productividad que te recompensa por dejar el móvil. Hay dos momentos de uso:

1. **Sesión de enfoque** (app abierta, tú sin tocarla): plantás cultivos, vas a la mina o talaś. Requiere que la app esté en primer plano.
2. **Recogida pasiva** (abres la app después de horas/días): la granja ha producido sola mientras no usabas el móvil. Recoges lo acumulado.

**Cuanto más tiempo llevas sin abrir el móvil → más ha producido tu granja.** Abrir la app es una recompensa, no una obligación.

**Loop principal:**
1. Sesión de enfoque → plantas un nuevo cultivo (o mina, tala...)
2. Cierras la app, te pones a trabajar/estudiar
3. La granja produce dinero pasivamente con el tiempo real transcurrido
4. Horas después abres la app → ves los ingresos acumulados y la granja más bonita
5. Usas el dinero para construir edificios, comprar animales → más ingresos pasivos
6. Vuelves a hacer una sesión para plantar otro tile

**Principio clave:** Las sesiones de enfoque son para *construir* la granja. Los ingresos son *pasivos*. No hay nada que hacer diariamente obligatorio.

---

## Mecánica de enfoque

| Modo | Descripción |
|---|---|
| Libre | Timer sin límite. Terminas tú cuando quieras. Recompensa proporcional al tiempo. |
| Objetivo | Eliges una duración concreta (15, 30, 45, 60, 90 min). Debes completarla para recibir recompensa. |

### Dos tipos de recompensa

| Actividad | Requiere sesión | Ingresos pasivos |
|---|---|---|
| 🌾 Plantar cultivo | Sí — para establecerlo | Sí — una vez establecido, produce solo |
| 🐄 Animales | No — producen siempre | Sí — siempre activos |
| ⛏️ Mina | Sí — recursos solo durante la sesión | No |
| 🪓 Tala | Sí — madera solo durante la sesión | No |
| 🎣 Pesca | Sí — peces solo durante la sesión | No |

Los ingresos pasivos se acumulan con el **tiempo real** aunque el móvil esté bloqueado.
Al abrir la app ves lo que ha producido tu granja mientras no usabas el móvil.

### Regla de muerte (solo sesiones activas)
- App a background → sesión muerta inmediatamente, sin recompensa
- Sin margen de tolerancia — igual que Forest
- El cultivo/actividad se muestra como marchito con animación
- Racha diaria: bonus ×1.5 en ingresos pasivos si llevas 7 días consecutivos con al menos 1 sesión completada

---

## Sistema de desbloqueo progresivo

Todo se desbloquea por nivel del jugador. El nivel sube acumulando XP de sesiones completadas.

| Nivel | Desbloqueo |
|---|---|
| 1 | Trigo, Tala básica, Mina (niveles 1-5) |
| 3 | Zanahoria, Pesca básica |
| 5 | Patata, Mina (niveles 6-10), Gallinero |
| 8 | Fresa, Establo |
| 10 | Cultivos de verano (Tomate, Maíz), Mina (niveles 11-15) |
| 12 | Melón, Pocilga |
| 15 | Cultivos de otoño, Mina (niveles 16-20) |
| 20 | Invernadero, Mina (niveles 21-30) |

---

## Economía

### Monedas (💰)
- Moneda principal. Se obtiene vendiendo cosechas y productos animales.
- Se gasta en **edificios** y **animales** únicamente. Las semillas y actividades son siempre gratis.
- El "coste" de plantar o ir a la mina es tu tiempo de enfoque, no monedas.

### Recursos
| Recurso | Fuente | Uso |
|---|---|---|
| Madera | Tala (15 min = 1 tronco) | Construir edificios, cercas, herramientas |
| Piedra | Mina nivel 1-5 (10 min = 1 piedra) | Edificios, caminos, horno |
| Carbón | Mina nivel 3-8 | Horno, herrería |
| Hierro | Mina nivel 6-15 | Herramientas avanzadas, edificios |
| Cobre | Mina nivel 6-12 | Objetos decorativos, mejoras |
| Oro | Mina nivel 16+ | Mejoras premium, decoración |
| Gemas | Mina nivel 20+ (raro) | Moneda secundaria especial |

---

## Agricultura

### Mecánica de cultivos
- **Sesión de enfoque** → planta y hace crecer el cultivo hasta adulto. El tile queda visualmente con la planta madura.
- **Una vez establecido** → produce dinero pasivamente con tiempo real. No hace falta hacer nada.
- **Al abrir la app** → se calculan los ingresos acumulados desde la última visita y se muestran al jugador.
- **Duración** → los cultivos anuales duran toda la estación (28 días reales) y luego se secan. Los perennes (vid, frutales) sobreviven al cambio de estación.
- **Ingresos pasivos** → se acumulan hasta un máximo de 48h (para no romper la economía si alguien vuelve tras semanas).

### Cultivos base (Primavera)
| Cultivo | Nivel | Sesión para plantar | Ingresos pasivos | XP al plantar |
|---|---|---|---|---|
| Trigo | 1 | 30 min | 💰2/hora | 10 |
| Zanahoria | 3 | 45 min | 💰3/hora | 15 |
| Patata | 5 | 1h | 💰5/hora | 20 |
| Fresa | 8 | 1.5h | 💰9/hora | 30 |

### Cultivos (Verano)
| Cultivo | Nivel | Sesión | Ingresos pasivos | XP |
|---|---|---|---|---|
| Tomate | 10 | 45 min | 💰4/hora | 15 |
| Maíz | 10 | 1h 15 min | 💰6/hora | 20 |
| Melón | 12 | 2h | 💰12/hora | 35 |
| Girasol | 10 | 1h | 💰7/hora | 22 |

### Cultivos (Otoño)
| Cultivo | Nivel | Sesión | Ingresos pasivos | XP |
|---|---|---|---|---|
| Calabaza | 15 | 1.5h | 💰10/hora | 30 |
| Uva *(perenne)* | 15 | 2h | 💰14/hora | 40 |
| Remolacha | 15 | 1h | 💰5/hora | 18 |

### Cultivos (Invierno)
- Sin cultivos anuales al aire libre
- Solo invernadero (edificio) permite cultivar en invierno
- Las vides y frutales siguen produciendo (menos: x0.5)

### Etapas visuales durante la sesión (5 fases)
1. Tierra recién labrada
2. Semilla
3. Brote
4. Planta joven
5. Planta adulta *(permanece así toda la estación)*

---

## Ganadería

### Animales
| Animal | Coste (💰) | Edificio necesario | Producto | Tiempo producción | Venta producto (💰) |
|---|---|---|---|---|---|
| Gallina | 500 | Gallinero | Huevo | 1h focus | 50 |
| Pato | 800 | Gallinero | Huevo pato | 1.5h | 90 |
| Vaca | 1500 | Establo | Leche | 2h | 120 |
| Cabra | 1000 | Establo | Leche cabra | 1.5h | 100 |
| Oveja | 1200 | Establo | Lana | 2h | 80 |
| Cerdo | 900 | Pocilga | Trufa | 3h | 250 |

### Procesado (requiere edificio Quesería / Telar / etc.)
| Input | Output | Edificio | Tiempo | Venta (💰) |
|---|---|---|---|---|
| 3x Leche | Queso | Quesería | 30 min | 400 |
| 3x Leche cabra | Queso cabra | Quesería | 30 min | 350 |
| 3x Lana | Tela | Telar | 45 min | 280 |
| 5x Huevo | Mayonesa | Cocina | 20 min | 280 |

---

## Tala de árboles

- Pantalla separada: bosque con árboles regenerables
- Cada sesión de enfoque tala árboles según duración:
  - 15 min → 1 tronco común (pino/roble)
  - 30 min → 2 troncos + posibilidad de árbol raro (cerezo, arce)
  - 60 min → 5 troncos + madera especial
- Los árboles se regeneran solos con el tiempo (1 árbol cada 30 min real)
- **Árbol especial** (arce): produce sirope en otoño automáticamente

---

## Mina

- 30 niveles de profundidad
- Para bajar de nivel: completar una sesión de enfoque de 20 min por nivel
- El jugador permanece en el nivel hasta que decide subir
- Encuentros aleatorios (1-5% por sesión): cofre con recursos extra

### Tabla de recursos por nivel
| Niveles | Recursos posibles |
|---|---|
| 1-5 | Piedra, Carbón |
| 6-10 | Piedra, Carbón, Hierro, Cobre |
| 11-15 | Hierro, Cobre, Carbón |
| 16-20 | Hierro, Oro, Carbón |
| 21-25 | Oro, Gemas (raro) |
| 26-30 | Oro, Gemas, Cristal (muy raro) |

---

## Pesca (extra)

- Río en el borde de la granja
- Sesión de 20-40 min → pesca según duración y suerte
- Peces: sardina, trucha, salmón, pez espada (raro), pez dorado (muy raro)
- Peces se venden o se usan como comida para animales (mejora producción)

---

## Edificios

| Edificio | Madera | Piedra | Hierro | Coste 💰 | Desbloquea |
|---|---|---|---|---|---|
| Gallinero | 50 | 20 | 0 | 500 | Gallinas, Patos |
| Establo | 80 | 40 | 10 | 1200 | Vacas, Cabras, Ovejas |
| Pocilga | 60 | 30 | 5 | 800 | Cerdos |
| Herrería | 40 | 60 | 30 | 1500 | Mejoras de herramientas |
| Quesería | 50 | 30 | 20 | 1000 | Procesar lácteos |
| Telar | 40 | 20 | 15 | 800 | Procesar lana |
| Cocina | 60 | 40 | 25 | 1200 | Procesar huevos/frutas |
| Invernadero | 100 | 80 | 50 | 3000 | Cultivar en invierno |
| Silo | 30 | 50 | 20 | 700 | Almacenar pienso |
| Almacén | 80 | 60 | 30 | 1500 | +50 slots inventario |

---

## Sistema de estaciones

- 1 día in-game = 1 día real
- 4 estaciones × 28 días = 112 días por año in-game
- La estación afecta: qué cultivos puedes plantar, velocidad de regeneración del bosque, recursos de la mina

---

## Árbol de habilidades del granjero

El granjero gana XP con cada acción. Al subir de nivel desbloquea mejoras:

**Rama Agricultura**
- Nv.2: Cultivos crecen 10% más rápido
- Nv.5: Posibilidad de cosecha doble (10%)
- Nv.10: Desbloquea cultivos exóticos

**Rama Minería**
- Nv.2: +1 recurso extra por sesión de mina
- Nv.5: Acceso a niveles 16-20 de la mina
- Nv.10: Acceso a niveles 26-30

**Rama Ganadería**
- Nv.2: Animales producen 15% más rápido
- Nv.5: Desbloquea animales raros
- Nv.10: Procesados dan producto doble (10%)

---

## Misiones diarias (ejemplos)

- "Cosecha 5 cultivos hoy" → 100💰
- "Completa 2 sesiones de mina" → 50💰 + 3 piedras
- "Enfócate 1 hora en total" → 200💰
- "Vende productos por 500💰" → 150💰 bonus
- "Alimenta a tus animales" → 50💰
