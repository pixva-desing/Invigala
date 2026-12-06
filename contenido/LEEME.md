# Invigala · contenido de Instagram (8 dic 2026 – 6 feb 2027)

- `historias/`: 4 historias al día (09:00, 13:00, 17:00 y 20:00, hora de Venezuela). Diseños, consejos, esto o aquello, quiz, humor, paletas, detrás de cámaras y venta (reserva con el 50% cada 2 días).
- `posts/`: 25 carruseles (19:30), cada uno con sus imágenes y su `caption.txt`.
- `calendario.json`: qué se publica y cuándo. Lo lee `scripts/publicar_instagram.py`.
- `publicado.json`: lo que ya salió (lo escribe el robot; no tocar).

## Cómo se publica solo
GitHub Actions (`.github/workflows/instagram.yml`) se ejecuta cada 15 minutos, mira el calendario y publica lo que toca usando la API de Instagram. Las imágenes y videos se sirven desde https://pixva-desing.github.io/Invigala/contenido/.

## Lo único que hay que configurar (una vez)
1. La cuenta de Instagram de Invigala debe ser **de empresa** (no de creador) y estar conectada a una página de Facebook. La API solo publica historias en cuentas de empresa.
2. En business.facebook.com → Configuración del negocio → Usuarios del sistema: crear un usuario del sistema, asignarle la página y la cuenta de Instagram, y generar un token con los permisos `instagram_basic`, `instagram_content_publish` y `pages_read_engagement` (el token de usuario del sistema no caduca).
3. En el repo: Settings → Secrets and variables → Actions → New repository secret:
   - `IG_TOKEN`: el token.
   - `IG_USER_ID`: el ID de la cuenta de Instagram de empresa.
4. Actions → «Publicar en Instagram» → Run workflow para probar.
