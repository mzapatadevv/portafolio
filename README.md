# 🚀 Portafolio Personal

Mi portafolio de desarrollador, construido con **Pug** y **React**, y publicado automáticamente con **GitHub Pages** mediante GitHub Actions.

![Pug](https://img.shields.io/badge/Pug-A86454?logo=pug&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-deploy-222222?logo=github&logoColor=white)

## ✨ Características

- Plantilla en Pug compilada a HTML estático
- Componentes React 18 cargados desde `script.js`
- Estilos propios en `style.css`
- Despliegue continuo: cada push a `main` publica el sitio

## 🗂️ Estructura

```
src/    index.pug, script.js, style.css
dist/   Sitio compilado
.github/workflows/deploy.yml   Publicación en GitHub Pages
```

## ▶️ Cómo ejecutarlo

```bash
npm install
npm run build
```

Abre `dist/index.html` en el navegador.

---

Hecho por **Miguel Zapata Jiménez** · [@mzapatadevv](https://github.com/mzapatadevv)
