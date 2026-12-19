# 001 · Tareas de creación de personajes

[Especificación aprobada](spec.md). Base 0c4dfe3. Aplicación de ejecución local. El código y las pruebas se versionan por separado de los materiales privados.

- [x] T01 · Catálogos de nivel 1 y recursos locales (CA 2, 4, 14, 15, 16, 21). Contrastar clases, guías, cartas y equipo con ambos libros. Comprobar recuentos, referencias y lectura de ilustraciones.
- [x] T02 · Reglas independientes (CA 4, 5, 6, 11, 16, 17, 18, 19, 20, 21, 22). Requiere T01 para resolver opciones. Probar dos cartas base y una adicional independiente solo por Prepared, Bard, rasgos, linaje, modificadores, incompatibilidades y cambios.
- [x] T03 · Borradores y fichas locales (CA 7, 8, 22). Requiere T02 para validar estados. Probar aislamiento, reanudación, edición, fallos de guardado y entradas dañadas.
- [x] T04 · Navegación C2 y primeros cinco pasos (CA 1, 2, 3, 5, 9, 10, 12, 13, 14, 15, 16, 17). Requiere T03 para reanudar decisiones. Probar símbolos, flechas, confirmación, mezcla y restauración en navegador.
- [x] T05 · Equipo e inventario (CA 10, 11, 18, 19). Requiere T04 para comparar con la ficha. Probar filtros, manipulación de manos, objetos y sustituciones.
- [x] T06 · Narrativa, cartas, resumen y edición (CA 3, 4, 6, 7, 8, 20, 21, 22). Requiere T05 para cerrar la ficha. Completar ambos orígenes, cambiar dependencias, retomar y renombrar.
- [x] T07 · Verificación final (CA 1, 4, 12, 13). Requiere T06 para revisar ambos recorridos completos. Inspeccionar móvil y escritorio, movimiento reducido, ejecutar regresión y solicitar revisión independiente.

- [x] T08 · Presentación de las 26 subclases y paso opcional Transformations (CA 2, 3, 5, 7, 15, 23). Verificar el selector C2 de subclases, omisión, acuerdo, edición y reanudación.

- [x] T09 · Recortes de ilustración, orden de Mixed Ancestry y presentación de reglas en los doce pasos (CA 1, 10, 12, 14–16, 18, 21). Revisar las dos filas, navegación, contenido de las reglas y ficha.

- [x] T10 · Integrar B2 en Traits (CA 5, 7, 8, 17). Verificar intercambio en dos pulsaciones, duplicados, efectos reales, cancelación, deshacer, restauración, confirmación, edición y reanudación.

- [x] T11 · Selector C2 de subclases y legibilidad de objetos de clase (CA 5, 10, 12, 15, 19). Sustituir la comparación simultánea por una opción con habilidades visibles y separar texto y controles de inventario.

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

**T04 · Ajuste de selección de clase**. Se verificaron la presentación fija de habilidades de clase al entrar y al cambiar de clase, los nombres y contenido de las 13 clases, y la alineación de las diez filas de ficha vacía y completa. Pasaron 17 pruebas Node y los recorridos aislados de Chrome a 320, 390 y 1366 px. Las filas vacías tienen la misma altura. El detalle de ascendencia y comunidad se consulta bajo el valor confirmado.

**T08 · Evidencia histórica anterior a T11** · 22 pruebas Node y pruebas en Chrome a 320, 390 y 1366 px. Las 26 subclases conservan las reglas y créditos. Se comprobó la comparación simultánea en Bard y el paso opcional 4 de 12, la omisión, el bloqueo sin aprobación y sin propósito de Ghost, la reanudación, la retirada sin perder Gnome y dos borradores simulados del formato anterior. Los identificadores persistidos se mantienen independientes del orden visual.

**T09** · 28 pruebas Node y recorridos completos de Chrome a 320, 390 y 1366 px. Revisión visual de las 39 miniaturas y los doce pasos. Verificados el orden y las flechas en ambos sentidos, las características visibles de linajes individuales y mixtos, el contenido de 30 cartas de dominio y las reglas de la ficha. La huella del catálogo y sus imágenes no cambió.

**T10** · 31 pruebas Node con las 13 clases y sus 26 subclases, efectos de equipo y recuperación de un reparto inválido. Chrome a 320, 390 y 1366 px con Bard, ambos +1, teclado, cancelación, deshacer, restauración, reanudación, edición de ficha terminada y regresiones. El reparto se autoguarda. El historial de deshacer se limita a la visita al paso.

**T10 · Corrección de la recomendación**. 32 pruebas Node con las 26 subclases y recorridos de Chrome a 320, 390 y 1366 px. La guía mantiene los seis valores de clase al intercambiar y separa los cambios del jugador. No aparecen sugerencias de equipo. La vista previa al editar conserva los efectos del equipo confirmado.

**T05 · Equipment preview**. El desplegable cierra el contenido del paso, tras el inventario. 33 pruebas Node y verificación en Chrome a 320, 390 y 1366 px del resumen, teclado, filtros, selección, restauración y edición de Bard. Se contrastaron efectos retirados y propuestos al pasar de Rapier, Small Dagger y Gambeson a Shortbow y Chainmail, sin desbordamiento horizontal en las tablas.

**T11** · 33 pruebas Node. Chrome aislado a 320, 390 y 1366 px con las 26 subclases. Se verifican iconos y flechas, teclado, recuperación de borradores y cambio de School of Knowledge a School of War sin aplicar la vista previa a la ficha. `node tests/item-layout.cjs` mide las etiquetas frente a los controles de Seraph, Assassin, Warlock y Wizard con ambas selecciones a 320, 390, 397, 420 y 1366 px.

**T05 · Compatible only**. 34 pruebas Node y recorridos de Chrome a 320, 390 y 1366 px. Al entrar y restablecer se muestran solo compatibles. Al desmarcar, las opciones incompatibles se explican y permanecen bloqueadas.
