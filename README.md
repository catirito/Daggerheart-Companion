# Daggerheart Companion

Asistente web local en inglés para crear y editar personajes de nivel 1. Consulta la [especificación](docs/specs/001-creacion-de-personajes/spec.md) y las [pruebas y tareas](docs/specs/001-creacion-de-personajes/tasks.md).

## Preparación privada

Desde la raíz, usa Python 3 y Poppler (`pdftotext` y `pdftoppm` en el PATH). Coloca los dos PDF indicados en la especificación en `Manuales/` con sus nombres originales, que empiezan por `Daggerheart_Core` y `Daggerheart_HF`. La variable MANUALES puede apuntar al directorio que los contiene. Guarda las guías oficiales de [Core](https://www.daggerheart.com/wp-content/uploads/2025/05/Character-Sheets-and-Guides-Daggerheart-Aug252026.pdf) y [Hope & Fear](https://www.daggerheart.com/wp-content/uploads/2026/08/CharacterGuidesAndSheetsTile_HF_2026-07-23.pdf) en `.sources/core.pdf` y `.sources/hf.pdf`. La extracción depende de la paginación de esas ediciones.

```sh
python3 tools/catalog.py
python3 tools/serve.py
```

Abre [Companion](http://127.0.0.1:48114/). Para elegir otro puerto, define PORT. El servidor solo escucha en la interfaz local y sirve la carpeta app. El catálogo generado en app/local contiene texto y arte privados de Darrington Press y sus autores. Tanto esa carpeta como los PDF quedan excluidos de Git. No publiques ni redistribuyas el material sin autorización.

Los personajes se guardan por separado en localStorage del navegador, vinculados a la dirección y el puerto. Se pierden si borras esos datos. Usa una sola pestaña de edición por personaje. Se comprueba la versión antes de guardar, sin bloqueo transaccional entre pestañas.

## Verificación

Con el catálogo generado, ejecuta las pruebas con Node.js 24. Para la prueba de interfaz, arranca el servidor y usa Chrome y Playwright disponibles localmente. PLAYWRIGHT admite la ruta al módulo, APP_URL la dirección de la instancia y SHOTS una carpeta privada para capturas.

```sh
node --test tests/*.mjs
node tests/browser.cjs
node tests/item-layout.cjs
```

La lógica de creación está en app/rules.mjs, app/choices.mjs y app/gear.mjs. Las capacidades condicionales se consultan en la ficha. Las tiradas, el gasto de recursos en mesa y la progresión quedan fuera. Los acuerdos narrativos corresponden al jugador y su mesa.
