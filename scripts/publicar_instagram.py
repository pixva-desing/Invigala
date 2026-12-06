"""Publica en Instagram lo que toca según contenido/calendario.json (historias y carruseles).
Lo corre GitHub Actions cada 15 minutos. Necesita los secretos IG_USER_ID e IG_TOKEN."""
import json, os, sys, time, datetime as dt, urllib.request, urllib.parse

API = 'https://graph.facebook.com/v21.0'
UID = os.environ.get('IG_USER_ID', '').strip()
TOKEN = os.environ.get('IG_TOKEN', '').strip()
if not UID or not TOKEN:
    print('::warning::Faltan los secretos IG_USER_ID e IG_TOKEN: no se publica nada todavía.')
    sys.exit(0)
BASE = os.environ.get('MEDIA_BASE', 'https://pixva-desing.github.io/Invigala').rstrip('/')
CAL = 'contenido/calendario.json'
DONE = 'contenido/publicado.json'
VENTANA = dt.timedelta(hours=int(os.environ.get('VENTANA_HORAS', '3')))  # no publica lo que lleva más de 3 h atrasado

def call(method, path, params):
    params = dict(params, access_token=TOKEN)
    data = urllib.parse.urlencode(params).encode()
    url = f'{API}/{path}'
    if method == 'GET':
        req = urllib.request.Request(url + '?' + data.decode())
    else:
        req = urllib.request.Request(url, data=data, method='POST')
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            return json.loads(r.read())
    except urllib.error.HTTPError as e:
        raise RuntimeError(f'{path}: {e.code} {e.read().decode()[:400]}')

def esperar(cid, minutos=10):
    for _ in range(minutos * 6):
        st = call('GET', cid, {'fields': 'status_code'}).get('status_code')
        if st == 'FINISHED': return
        if st in ('ERROR', 'EXPIRED'): raise RuntimeError(f'contenedor {cid}: {st}')
        time.sleep(10)
    raise RuntimeError(f'contenedor {cid}: no terminó a tiempo')

def contenedor(**kw):
    return call('POST', f'{UID}/media', kw)['id']

def publicar(cid):
    return call('POST', f'{UID}/media_publish', {'creation_id': cid})['id']

def url(p):
    return BASE + '/' + urllib.parse.quote(p)

def historia(item):
    f = item['archivo']
    cid = contenedor(media_type='STORIES', **({'video_url': url(f)} if f.endswith('.mp4') else {'image_url': url(f)}))
    esperar(cid)
    return publicar(cid)

def carrusel(item):
    hijos = []
    for f in item['imagenes']:
        c = contenedor(image_url=url(f), is_carousel_item='true'); esperar(c); hijos.append(c)
    cid = contenedor(media_type='CAROUSEL', children=','.join(hijos), caption=item['caption'])
    esperar(cid)
    return publicar(cid)

def main():
    cal = json.load(open(CAL, encoding='utf-8'))
    hecho = json.load(open(DONE, encoding='utf-8')) if os.path.exists(DONE) else {}
    ahora = dt.datetime.now(dt.timezone.utc)
    for item in cal:
        if item['id'] in hecho: continue
        t = dt.datetime.fromisoformat(item['cuando'])
        if t > ahora or ahora - t > VENTANA: continue
        try:
            mid = historia(item) if item['tipo'] == 'historia' else carrusel(item)
            hecho[item['id']] = mid
            print('publicado', item['id'], mid, flush=True)
        except Exception as e:
            print('ERROR', item['id'], e, flush=True)
        json.dump(hecho, open(DONE, 'w', encoding='utf-8'), indent=1, ensure_ascii=False)

if __name__ == '__main__':
    main()
