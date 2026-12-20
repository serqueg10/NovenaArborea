export const TEAMS=[['Estrellas','⭐'],['Campanas','🔔'],['Renos','🦌'],['Regalos','🎁'],['Árboles','🎄'],['Muñecos de nieve','⛄'],['Galletas','🍪'],['Duendes','🧝'],['Medias','🧦'],['Velitas','🕯️']];
export const MSG=['La verdadera','magia','de la Navidad','no está','en cuánto','brilla cada luz,','sino en cómo','brillamos juntos.'];
export const ROUNDS=[
 {title:'Las melodías perdidas',icon:'🔔',desc:'Escuchen el villancico y descubran cuál es.'},
 {title:'La memoria del duende',icon:'🔴',desc:'Observen con atención los nueve objetos.'},
 {title:'El regalo misterioso',icon:'🎁',desc:'Resuelvan un acertijo navideño.'},
 {title:'El pesebre perdido',icon:'🧩',desc:'Cada equipo tiene piezas. ¡Completemos el pesebre!'},
 {title:'El camino a Belén',icon:'🕯️',desc:'Guíen al camello hasta la estrella evitando los árboles.'},
 {title:'El código secreto',icon:'🔐',desc:'Los niños revelarán las pistas de todos los equipos.'}
];
export const MUSIC=[
 {prompt:'¿Qué villancico acabamos de escuchar?',options:['Campana sobre campana','Noche de paz','Tutaina'],correct:0,host:'Reproduce o canta un fragmento de Campana sobre campana.'},
 {prompt:'¿Cuál es la segunda melodía?',options:['Los peces en el río','El burrito sabanero','Noche de paz'],correct:2,host:'Reproduce o canta un fragmento de Noche de paz.'},
 {prompt:'¿Cuál es la última melodía?',options:['Tutaina','Los peces en el río','Campana sobre campana'],correct:1,host:'Reproduce o canta un fragmento de Los peces en el río.'}
];
export const MEMORY_OBJECTS=['🎄','🎁','⭐','🔔','🦌','🕯️','⛄','🧦','🍪'];
export const MEMORY=[
 {prompt:'¿Qué animal estaba en el centro?',options:['🐫 Camello','🦌 Reno','🐶 Perro'],correct:1},
 {prompt:'¿Qué alimento aparecía?',options:['🍎 Manzana','🍬 Dulce','🍪 Galleta'],correct:2},
 {prompt:'¿Qué objeto había junto al reno, a su derecha?',options:['🕯️ Vela','🎁 Regalo','⭐ Estrella'],correct:0},
 {prompt:'¿Qué había en la esquina superior izquierda?',options:['⛄ Muñeco','🎄 Árbol','🔔 Campana'],correct:1},
 {prompt:'¿Qué objeto estaba en la fila inferior, al centro?',options:['🧦 Media','🎄 Árbol','🎁 Regalo'],correct:0}
];
export const RIDDLES=[
 {prompt:'Tengo hojas, pero no soy un libro. En diciembre me llenan de luces y adornos.',options:['🎄 Árbol','📖 Libro','🎁 Regalo'],correct:0},
 {prompt:'Brillo en lo más alto del árbol, aunque no soy una bombilla.',options:['🔔 Campana','⭐ Estrella','🧦 Media'],correct:1},
 {prompt:'Tengo un lazo, guardo sorpresas y todos quieren abrirme.',options:['⛄ Muñeco','🕯️ Vela','🎁 Regalo'],correct:2},
 {prompt:'Sueno cuando me agitan, pero no tengo voz.',options:['🔔 Campana','🎄 Árbol','🍪 Galleta'],correct:0},
 {prompt:'Me encienden, doy luz y poco a poco me hago pequeña.',options:['🕯️ Vela','⭐ Estrella','🦌 Reno'],correct:0},
 {prompt:'Soy blanco, llevo bufanda y me hago con nieve.',options:['🎅 Papá Noel','⛄ Muñeco de nieve','🧝 Duende'],correct:1},
 {prompt:'Tengo barba blanca, traje rojo y un saco lleno de sorpresas.',options:['🦌 Reno','🧝 Duende','🎅 Papá Noel'],correct:2},
 {prompt:'Me cuelgan en Navidad, pero también me usan para abrigar los pies.',options:['🧦 Media','🧤 Guante','🎁 Regalo'],correct:0},
 {prompt:'Puedo ser dulce, crujiente y tener forma de estrella o persona.',options:['🔔 Campana','🍪 Galleta','🎄 Árbol'],correct:1},
 {prompt:'Tengo astas y ayudo a tirar de un trineo en muchas historias navideñas.',options:['🐫 Camello','🐕 Perro','🦌 Reno'],correct:2}
];
export const MAZE={size:5,start:[0,0],goal:[4,4],walls:['0,1','2,1','2,2','1,3','2,3','4,1','3,3']};
export const ORNAMENTS=['🔔','🔴','🎁','🟢','🔵','⚪','🟣','🟡'];
export const UNLOCK=[1,2,3,5,6,8];
