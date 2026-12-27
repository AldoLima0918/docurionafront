# Sitio del Consejo de Rehabilitación Cardíaca · SIAC

React, Vite y Tailwind. El contenido viene de la API (`docurionaback`).

```sh
npm install
npm run dev      # http://localhost:8080
npm run build    # genera dist/
```

- El panel de administración está en `/panel`: formación, noticias, fotos, directorio, textos del sitio y cuentas.
- Los textos originales están en `src/config/consejo.ts`; los que se guardan desde el panel los reemplazan.
- En producción define `VITE_API_URL` antes de compilar (ver `.env.example`) y agrega la dirección del sitio a `FRONTEND_URL` en el servidor.
