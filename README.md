# Portafolio · Miguel Zapata

Sitio estático, oscuro y minimalista. Sin dependencias ni paso de build.

## Estructura

```
index.html    Contenido (español por defecto, inglés en atributos data-en)
style.css     Estilos
script.js     Idioma, animaciones de entrada, navegación activa
robots.txt    SEO
sitemap.xml   SEO
```

## Cómo actualizarlo

- **Nuevo proyecto:** copia un bloque `<details class="case">` en la sección de proyectos y cambia el contenido.
- **Nueva experiencia:** copia un bloque `<article class="job">` en la sección de experiencia.
- **Nueva certificación o curso:** agrega un `<li>` en la sección de formación.
- **Traducción:** el texto visible va en español; la versión en inglés va en el atributo `data-en` del mismo elemento.

## Ejecutarlo

```bash
python -m http.server 8123
```

Abre `http://localhost:8123`.

---

Hecho por **Miguel Zapata Jiménez** · [@mzapatadevv](https://github.com/mzapatadevv)