# Portfolio de Anxo Campos 🎮

Portfolio personal en español con una estética pixel retro (inspirada en consolas y RPG antiguos, con moderación).

## Cómo verlo

Abre `index.html` en tu navegador. No necesita build ni servidor: es HTML, CSS y JavaScript puro.

## Estructura

- `index.html` · contenido y secciones (hero, sobre mí, stack, proyectos, formación, extra y contacto)
- `styles.css` · estilos, paleta de colores y responsive
- `script.js` · pantalla de carga inicial (solo la primera visita, con salto de Skiddo al nav), máquina de escribir del hero, animaciones de aparición y enlace activo del menú
- `game.js` · minijuego "Skiddo Runner" en la modal: saltar Sudowoodo y meterse en la Pokéball ante Fletchling, estilo T-Rex
- `favicon.svg` · icono de la pestaña
- `assets/` · sprites pixelados: Skiddo (normal y shiny), Fletchling, Sudowoodo y Pokéball

## Personalizar

- **Email**: ya configurado (`anxocamposcastro2005@gmail.com`); si cambia, aparece en `index.html` en la lista de contacto y en los botones `mailto:`.
- **Colores**: todos los colores viven en las variables de `:root`, al principio de `styles.css`.
- **Textos**: todo el contenido está directamente en `index.html`.
- **Pantalla de carga**: aparece solo la primera visita (se recuerda en `localStorage`). Para volver a verla: abre `index.html?loader=1`, borra la clave `anxo-portfolio-loader-v6` o usa una ventana de incógnito.

## Créditos

- Tipografías: [Pixelify Sans](https://fonts.google.com/specimen/Pixelify+Sans) y [Nunito](https://fonts.google.com/specimen/Nunito) (Google Fonts).
- El CV original (`CV inglés.pdf`) se mantiene en la carpeta sin cambios.
