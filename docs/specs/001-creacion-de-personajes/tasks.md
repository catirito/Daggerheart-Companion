# 001 · Tareas de creación de personajes

[Especificación aprobada](spec.md). Base local 0c4dfe3 en HEAD separado, con spec previa sin seguimiento. Entrega local sin publicación.

- [x] T01 · Catálogos de nivel 1 y recursos locales (CA 2, 4, 14, 15, 16, 21). Contrastar clases, guías, cartas y equipo con ambos libros. Comprobar recuentos, referencias y lectura de ilustraciones.
- [x] T02 · Reglas independientes (CA 4, 5, 6, 11, 16, 17, 18, 19, 20, 21, 22). Requiere T01 para resolver opciones. Probar dos cartas base y una adicional independiente solo por Prepared, Bard, rasgos, linaje, modificadores, incompatibilidades y cambios.
- [x] T03 · Borradores y fichas locales (CA 7, 8, 22). Requiere T02 para validar estados. Probar aislamiento, reanudación, edición, fallos de guardado y entradas dañadas.
- [x] T04 · Navegación C2 y primeros cinco pasos (CA 1, 2, 3, 5, 9, 10, 12, 13, 14, 15, 16, 17). Requiere T03 para reanudar decisiones. Probar símbolos, flechas, confirmación, mezcla y restauración en navegador.
- [x] T05 · Equipo e inventario (CA 10, 11, 18, 19). Requiere T04 para comparar con la ficha. Probar filtros, manipulación de manos, objetos y sustituciones.
- [x] T06 · Narrativa, cartas, resumen y edición (CA 3, 4, 6, 7, 8, 20, 21, 22). Requiere T05 para cerrar la ficha. Completar ambos orígenes, cambiar dependencias, retomar y renombrar.
- [x] T07 · Verificación final (CA 1, 4, 12, 13). Requiere T06 para revisar ambos recorridos completos. Inspeccionar móvil y escritorio, movimiento reducido, ejecutar regresión y solicitar revisión independiente.

## Límites

T01 usa recursos locales privados. El permiso de redistribución queda fuera de esta entrega. T02 distingue las condiciones comprobables y los acuerdos narrativos de mesa.

**T01** · node --test tests/catalog.test.mjs pasó tras generar el catálogo local. 13 clases, 26 subclases, 24 ascendencias, 15 comunidades, 30 cartas, 6 transformaciones, 37 armas principales más Brawler’s Strike, 13 secundarias y 8 armaduras más la opción sin armadura.

**T02** · node --test tests/*.mjs pasó 5 pruebas tras los fallos iniciales de Bard, Prepared y linaje. CA 21 actualizado por decisión expresa.

**T03** · node --test tests/storage.test.mjs pasó tras el caso rojo. Se prueban aislamiento, revisión desactualizada, cuota y JSON ilegible.

**T04** · Chrome a 320, 390 y 1366 px llegó a equipo desde Bard. Se corrigió el ajuste de la cabecera tras inspección.

**T05** · Chrome a tres anchos comprobó búsqueda de Shortbow, bloqueo de 13 secundarias, restauración y confirmación de inventario.

**T06** · Chrome a 320, 390 y 1366 px completó Bard y Witch, cambió el nombre, recuperó un borrador de Guardian hasta finalizar y creó Wizard de linaje mixto. Al reabrir Prepared mantuvo 2+1 cartas y al cambiar a School of War conservó las dos base.

**T07** · 12 pruebas Node y pruebas de Chrome en 320, 390 y 1366 px, con movimiento reducido a 320 px. Revisión visual local de clase, subclases, equipo, galería, Prepared y ficha. Regresión de 26 subclases con recomendaciones. Se solicita revisión independiente del árbol local. No se verificaron dispositivos físicos, otros motores de navegador ni todas las combinaciones posibles.

**T02 y T07 · Regresión tras revisión**. La revisión de bc42c61 pidió distinguir el daño por alcance de Divine Wielder. Se corrigieron Paired y Focused y se añadió la elección obligatoria del daño del compañero de Beastbound según el básico. Pasan 14 pruebas Node y los tres recorridos de Chrome ampliados con estas comprobaciones de Ranger y Seraph. El contraste calculado de los cinco colores principales de texto sobre #28224a es superior a 9,7 a 1. No equivale a una auditoría de accesibilidad completa. Los PDF y app/local están excluidos de Git.
