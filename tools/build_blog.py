#!/usr/bin/env python3
"""Gera o blog da Rossi Life a partir dos arquivos em blog/_posts/.

Uso:  python3 tools/build_blog.py

Cada post é um arquivo blog/_posts/AAAA-MM-DD-slug.md com cabeçalho:

---
title: Título do post
description: Resumo de 1 a 2 frases (aparece no Google e nos cards)
date: 2026-12-01
category: Proteção em vida
---
Texto em Markdown...

O script gera:
  - blog/<slug>/index.html  (página de cada post)
  - blog/index.html         (lista de posts)
  - sitemap.xml             (páginas para o Google)
  - os 3 posts mais recentes na página inicial (entre <!-- BLOG:START --> e <!-- BLOG:END -->)
Posts com data futura ficam guardados e só entram quando a data chegar.
"""
import datetime
import html
import json
import os
import re
import sys

import markdown

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
POSTS_DIR = os.path.join(ROOT, 'blog', '_posts')
SITE = 'https://rossilife.com.br'
WA = 'https://wa.me/5511954231336?text=Ol%C3%A1!%20Li%20um%20artigo%20no%20blog%20da%20Rossi%20Life'
MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto',
         'setembro', 'outubro', 'novembro', 'dezembro']


def data_br(d):
    return f'{d.day} de {MESES[d.month - 1]} de {d.year}'


def ler_posts():
    hoje = datetime.date.today()
    posts = []
    for nome in sorted(os.listdir(POSTS_DIR)):
        if not nome.endswith('.md'):
            continue
        bruto = open(os.path.join(POSTS_DIR, nome), encoding='utf-8').read()
        m = re.match(r'^---\n(.*?)\n---\n(.*)$', bruto, re.S)
        if not m:
            sys.exit(f'Cabeçalho inválido em {nome}')
        meta = {}
        for linha in m.group(1).splitlines():
            if ':' in linha:
                k, v = linha.split(':', 1)
                meta[k.strip()] = v.strip().strip('"')
        for campo in ('title', 'description', 'date'):
            if campo not in meta:
                sys.exit(f'Falta "{campo}" em {nome}')
        data = datetime.date.fromisoformat(meta['date'])
        if data > hoje:
            continue  # agendado para o futuro
        slug = meta.get('slug') or re.sub(r'^\d{4}-\d{2}-\d{2}-', '', nome[:-3])
        corpo = markdown.markdown(m.group(2), extensions=['extra', 'sane_lists'])
        posts.append({'title': meta['title'], 'description': meta['description'], 'date': data,
                      'category': meta.get('category', 'Proteção'), 'slug': slug, 'html': corpo})
    posts.sort(key=lambda p: p['date'], reverse=True)
    return posts


HEAD = '''<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{description}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="{ogtype}">
<meta property="og:title" content="{ogtitle}">
<meta property="og:description" content="{description}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{site}/img/logo-horizontal.png?v=2">
<meta name="theme-color" content="#002D4F">
<link rel="icon" type="image/png" href="/img/favicon.png">
<link rel="apple-touch-icon" href="/img/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/blog/blog.css?v=1">
{extra}
</head>
<body>
<header class="top">
  <a href="/" aria-label="Rossi Life, página inicial"><img src="/img/logo-horizontal.png?v=2" alt="Rossi Life — Proteção &amp; Planejamento Financeiro" class="logo"></a>
  <nav aria-label="Principal"><a href="/#simulador" data-label="Simulador">Simulador</a><a href="/protecao-em-vida/" data-label="Proteção em vida">Proteção em vida</a><a href="/blog/" data-label="Blog">Blog</a></nav>
  <a href="/#agendar" class="btn">Agendar conversa</a>
</header>
'''

FOOT = '''<section class="cta">
  <img src="/img/brasao.png?v=2" alt="" aria-hidden="true">
  <h2>Quer saber quanto de proteção faz sentido para você?</h2>
  <p>Use o simulador do site ou fale direto comigo. A primeira conversa é sem compromisso.</p>
  <div class="cta-btns"><a href="/#simulador" class="btn">Simular minha proteção</a><a href="{wa}" class="btn ghost" target="_blank" rel="noopener">Falar no WhatsApp</a></div>
</section>
<footer>
  <img src="/img/logo-dourado.png" alt="Rossi Life" class="flogo">
  <p>Rossi Life Corretora de Seguros LTDA · CPD 280081 · Susep 2521169984 · Corretora Franqueada Life Planner da Prudential do Brasil</p>
  <p class="small">Life Planner é uma marca registrada da The Prudential Insurance Company of America.</p>
  <p>Conteúdo educativo, sem valor de proposta ou cotação. <a href="/privacidade.html">Política de privacidade</a></p>
</footer>
</body>
</html>
'''.replace('{wa}', WA)


def pagina_post(p):
    url = f'{SITE}/blog/{p["slug"]}/'
    dados = {'@context': 'https://schema.org', '@type': 'BlogPosting', 'headline': p['title'],
             'datePublished': p['date'].isoformat(), 'description': p['description'], 'mainEntityOfPage': url,
             'author': {'@type': 'Person', 'name': 'Matheus Ramos Rossi'},
             'publisher': {'@type': 'Organization', 'name': 'Rossi Life',
                           'logo': {'@type': 'ImageObject', 'url': SITE + '/img/logo-horizontal.png'}}}
    ld = '<script type="application/ld+json">' + json.dumps(dados, ensure_ascii=False).replace('</', '<\\/') + '</script>'
    head = HEAD.format(title=html.escape(p['title']) + ' | Blog Rossi Life', description=html.escape(p['description']),
                       url=url, ogtype='article', ogtitle=html.escape(p['title']), site=SITE, extra=ld)
    corpo = f'''<main class="post">
  <a href="/blog/" class="back">← Todos os artigos</a>
  <span class="cat">{html.escape(p["category"])}</span>
  <h1>{html.escape(p["title"])}</h1>
  <p class="meta">Por Matheus Ramos Rossi · {data_br(p["date"])}</p>
  <article>
{p["html"]}
  </article>
</main>
'''
    return head + corpo + FOOT


def card(p, prefixo):
    return (f'<a href="{prefixo}{p["slug"]}/" class="lift" style="display:flex;flex-direction:column;gap:12px;padding:28px;'
            f'background:#F4F1EA;text-decoration:none;color:#201E1E">'
            f'<span style="font-size:12px;letter-spacing:0.2em;text-transform:uppercase;color:#055D9E">{html.escape(p["category"])}</span>'
            f'<strong style="font-family:\'Cormorant Garamond\',serif;font-size:27px;font-weight:600;line-height:1.15;color:#002D4F">{html.escape(p["title"])}</strong>'
            f'<span style="font-size:15px;line-height:1.6;color:#4A4D55">{html.escape(p["description"])}</span>'
            f'<span style="font-size:14px;font-weight:600;color:#A07B2E">Ler artigo →</span></a>')


def pagina_lista(posts):
    head = HEAD.format(title='Blog Rossi Life | Proteção e planejamento financeiro',
                       description='Artigos sobre seguro de vida, proteção de renda e planejamento financeiro, sem complicação.',
                       url=f'{SITE}/blog/', ogtype='website', ogtitle='Blog Rossi Life', site=SITE, extra='')
    cards = '\n'.join(card(p, '/blog/') for p in posts) or '<p>Em breve, novos artigos.</p>'
    corpo = f'''<main class="lista">
  <span class="cat">Blog</span>
  <h1>Proteção e planejamento, <em>sem complicação.</em></h1>
  <p class="intro">Artigos curtos para você entender como proteger a sua renda, a sua família e o seu negócio.</p>
  <div class="grid">
{cards}
  </div>
</main>
'''
    return head + corpo + FOOT


def main():
    posts = ler_posts()
    for p in posts:
        pasta = os.path.join(ROOT, 'blog', p['slug'])
        os.makedirs(pasta, exist_ok=True)
        open(os.path.join(pasta, 'index.html'), 'w', encoding='utf-8').write(pagina_post(p))
    open(os.path.join(ROOT, 'blog', 'index.html'), 'w', encoding='utf-8').write(pagina_lista(posts))

    # Página inicial: 3 posts mais recentes
    idx_path = os.path.join(ROOT, 'index.html')
    idx = open(idx_path, encoding='utf-8').read()
    novos = '\n'.join(card(p, 'blog/') for p in posts[:3])
    idx = re.sub(r'(<!-- BLOG:START -->).*?(<!-- BLOG:END -->)', lambda m: m.group(1) + '\n' + novos + '\n' + m.group(2), idx, flags=re.S)
    open(idx_path, 'w', encoding='utf-8').write(idx)

    # Sitemap
    hoje = datetime.date.today().isoformat()
    urls = [(f'{SITE}/', hoje), (f'{SITE}/blog/', posts[0]['date'].isoformat() if posts else hoje),
            (f'{SITE}/minha-historia/', hoje), (f'{SITE}/seguro-de-vida/', hoje), (f'{SITE}/protecao-em-vida/', hoje), (f'{SITE}/plano-de-saude/', hoje), (f'{SITE}/privacidade.html', hoje)]
    urls += [(f'{SITE}/blog/{p["slug"]}/', p['date'].isoformat()) for p in posts]
    xml = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    xml += [f'  <url><loc>{u}</loc><lastmod>{d}</lastmod></url>' for u, d in urls]
    xml.append('</urlset>')
    open(os.path.join(ROOT, 'sitemap.xml'), 'w', encoding='utf-8').write('\n'.join(xml) + '\n')
    print(f'{len(posts)} post(s) publicados.')


if __name__ == '__main__':
    main()
