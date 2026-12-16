# Portafolio · Miguel Zapata

Sitio estático, oscuro y minimalista, con animaciones modernas que respetan `prefers-reduced-motion`.

## Tecnologías

- **GSAP 3.13** con ScrollTrigger y SplitText: animaciones ligadas al scroll y revelado por líneas
- **Lenis**: scroll suave
- **Three.js**: escena 3D del hero, empaquetada con esbuild para incluir solo lo necesario
- **View Transitions API**: cambio de idioma con fundido
- HTML, CSS y JavaScript sin framework

## Estructura

```
index.html        Contenido (español por defecto, inglés en atributos data-en)
style.css         Estilos
script.js         Idioma, animaciones, scroll, cursor
src/hero3d.js     Código fuente de la escena 3D
vendor/           Librerías (GSAP, Lenis) y la escena 3D ya empaquetada
api/send.js       Función serverless del formulario de contacto (Nodemailer)
robots.txt        SEO
sitemap.xml       SEO
```

## Cómo actualizarlo

- **Nuevo proyecto:** copia un bloque `<details class="case">` en la sección de proyectos.
- **Nueva experiencia:** copia un bloque `<article class="job">` en la sección de experiencia.
- **Nueva certificación o curso:** agrega un `<li>` en la sección de formación.
- **Traducción:** el texto visible va en español; la versión en inglés va en el atributo `data-en`.

## Formulario de contacto

Envía a `/api/send` (Vercel). Requiere las variables de entorno `EMAIL_USER` y `EMAIL_PASS` (contraseña de aplicación de Gmail) en el proyecto de Vercel.

## Ejecutarlo

```bash
python -m http.server 8123
```

Abre `http://localhost:8123`.

## Recompilar la escena 3D (solo si editas `src/hero3d.js`)

```bash
npm install three esbuild
npx esbuild src/hero3d.js --bundle --minify --format=esm --outfile=vendor/hero3d.js
```

---

Hecho por **Miguel Zapata Jiménez** · [@mzapatadevv](https://github.com/mzapatadevv)