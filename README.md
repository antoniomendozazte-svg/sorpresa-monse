# Sorpresa para Monse

Sitio estático interactivo creado con Three.js usando importmap, sin proceso de compilación.

## Ejecutar

Abre `index.html` con un servidor local. Por ejemplo:

```powershell
cd C:\Users\Jutic\Desktop\MUFY\monse-gift
py -m http.server 8000
```

Luego visita `http://localhost:8000`.

Opcional: coloca tu canción en `assets/musica.mp3`.

## Publicar

- **GitHub Pages:** sube la carpeta al repositorio, entra en **Settings → Pages**, selecciona la rama y la carpeta raíz (o `/docs` si la renombraste). También puedes usar una rama `gh-pages`.
- **Netlify:** arrastra la carpeta completa al panel de Netlify Drop, o conecta el repositorio y deja el directorio de publicación vacío (raíz).
