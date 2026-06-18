import { Season } from './crops';

// Recompensas por completar colecciones
export interface CatalogReward {
  coins: number;
  xp: number;
  title?: string;   // título cosmético para el perfil
}

export interface CatalogCollection {
  id: string;
  name: string;
  description: string;
  emoji: string;
  spriteId: string;           // ID usado para buscar sprite en CROP_SEQUENCE / FISH_SPRITES / ANIMAL_SPRITES
  spriteType: 'crop' | 'fish' | 'animal';
  itemIds: string[];          // IDs de crops / fish / animals a coleccionar
  reward: CatalogReward;
  season?: Season;            // si aplica solo a una estación
}

export const CATALOG_COLLECTIONS: CatalogCollection[] = [
  // Cultivos por estación
  { id: 'spring_crops',      name: 'Cosecha de Primavera',        description: 'Planta todos los cultivos de primavera',        emoji: '🌸', spriteId: 'strawberry', spriteType: 'crop',   season: 'spring', itemIds: ['wheat','carrot','potato','strawberry'],                                                                                               reward: { coins: 500,   xp: 400,  title: 'Granjero Primaveral'  } },
  { id: 'summer_crops',      name: 'Cosecha de Verano',           description: 'Planta todos los cultivos de verano',           emoji: '☀️', spriteId: 'sunflower',  spriteType: 'crop',   season: 'summer', itemIds: ['tomato','corn','melon','sunflower'],                                                                                                  reward: { coins: 800,   xp: 600,  title: 'Granjero Veraniego'   } },
  { id: 'fall_crops',        name: 'Cosecha de Otoño',            description: 'Planta todos los cultivos de otoño',            emoji: '🍂', spriteId: 'pumpkin',    spriteType: 'crop',   season: 'fall',   itemIds: ['beetroot','pumpkin','grape','apple'],                                                                                                 reward: { coins: 1000,  xp: 800,  title: 'Granjero Otoñal'      } },
  { id: 'winter_crops',      name: 'Cosecha de Invierno',         description: 'Planta todos los cultivos de invierno',         emoji: '❄️', spriteId: 'mushroom',   spriteType: 'crop',   season: 'winter', itemIds: ['garlic','cabbage','mushroom','olive'],                                                                                                reward: { coins: 1200,  xp: 1000, title: 'Granjero Invernal'    } },
  { id: 'common_fish',       name: 'Peces Comunes',               description: 'Pesca todos los peces comunes',                 emoji: '🐟', spriteId: 'sardine',    spriteType: 'fish',               itemIds: ['sardine','carp'],                                                                                                                     reward: { coins: 200,   xp: 200,  title: 'Pescador Novato'      } },
  { id: 'uncommon_fish',     name: 'Peces Poco Comunes',          description: 'Pesca todos los peces poco comunes',            emoji: '🐠', spriteId: 'trout',      spriteType: 'fish',               itemIds: ['trout','catfish','bass'],                                                                                                             reward: { coins: 500,   xp: 400,  title: 'Pescador Avezado'     } },
  { id: 'rare_fish',         name: 'Peces Raros',                 description: 'Pesca todos los peces raros',                   emoji: '🐡', spriteId: 'salmon',     spriteType: 'fish',               itemIds: ['salmon','pike','tuna'],                                                                                                               reward: { coins: 1500,  xp: 900,  title: 'Pescador Experto'     } },
  { id: 'epic_fish',         name: 'Peces Épicos',                description: 'Pesca todos los peces épicos',                  emoji: '🦈', spriteId: 'shark',      spriteType: 'fish',               itemIds: ['swordfish','octopus','shark'],                                                                                                        reward: { coins: 3000,  xp: 2000, title: 'Maestro Pescador'     } },
  { id: 'legendary_fish',    name: 'Peces Legendarios',           description: 'Pesca los dos peces legendarios',               emoji: '✨', spriteId: 'golden_fish', spriteType: 'fish',              itemIds: ['golden_fish','dragon_fish'],                                                                                                          reward: { coins: 10000, xp: 4000, title: 'Leyenda del Río'      } },
  { id: 'all_fish',          name: 'Colección Completa de Peces', description: 'Pesca todos los peces del juego',               emoji: '🏆', spriteId: 'dragon_fish', spriteType: 'fish',              itemIds: ['sardine','carp','trout','catfish','bass','salmon','pike','tuna','swordfish','octopus','shark','golden_fish','dragon_fish'],            reward: { coins: 20000, xp: 8000, title: 'El Mejor Pescador'    } },
  { id: 'common_sea_fish',   name: 'Peces Comunes del Mar',       description: 'Pesca todos los peces comunes del mar',         emoji: '🌊', spriteId: 'mackerel',   spriteType: 'fish',               itemIds: ['mackerel','anchovy'],                                                                                                                 reward: { coins: 250,   xp: 200,  title: 'Marinero Novato'      } },
  { id: 'rare_sea_fish',     name: 'Peces Raros del Mar',         description: 'Pesca todos los peces raros del mar',           emoji: '🐡', spriteId: 'bluefin',    spriteType: 'fish',               itemIds: ['grouper','sea_bream','bluefin'],                                                                                                      reward: { coins: 2000,  xp: 1200, title: 'Lobo de Mar'          } },
  { id: 'legendary_sea_fish',name: 'Criaturas Legendarias',       description: 'Encuentra el Celacanto y el Pez Remo',          emoji: '🌟', spriteId: 'coelacanth', spriteType: 'fish',               itemIds: ['oarfish','coelacanth'],                                                                                                               reward: { coins: 15000, xp: 5000, title: 'Capitán del Abismo'   } },
  { id: 'all_sea_fish',      name: 'Colección del Mar',           description: 'Pesca todas las especies del mar',              emoji: '🏆', spriteId: 'manta',      spriteType: 'fish',               itemIds: ['mackerel','anchovy','squid','red_snapper','sea_bass','grouper','sea_bream','bluefin','sea_sword','manta','whale_shark','oarfish','coelacanth'], reward: { coins: 25000, xp: 10000, title: 'Rey de los Mares'   } },
  { id: 'farm_animals',      name: 'Granja Completa',             description: 'Ten todos los tipos de animales a la vez',      emoji: '🐄', spriteId: 'cow',        spriteType: 'animal',             itemIds: ['chicken','duck','cow','goat','sheep','pig'],                                                                                          reward: { coins: 5000,  xp: 3000, title: 'Ganadero Completo'    } },
];
