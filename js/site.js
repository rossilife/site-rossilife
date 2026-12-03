(function () {
  'use strict';
  var brl = function (v) { return 'R$ ' + Math.round(v).toLocaleString('pt-BR'); };
  var big = function (v) {
    return v >= 1000000
      ? 'R$ ' + (v / 1000000).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 2 }) + ' mi'
      : brl(v);
  };
  var $ = function (id) { return document.getElementById(id); };
  var out = function (k, v) {
    document.querySelectorAll('[data-o="' + k + '"]').forEach(function (el) { el.textContent = v; });
  };
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Palavra que troca no topo ---------- */
  var words = ['família', 'renda', 'empresa', 'história'];
  var colors = ['#002D4F', '#055D9E', '#201E1E', '#A07B2E'];
  var wi = 0, hw = $('hero-word');
  if (hw) {
    setInterval(function () {
      wi = (wi + 1) % words.length;
      hw.textContent = words[wi] + '.';
      hw.style.color = colors[wi];
      if (!reduceMotion) hw.className = wi % 2 ? 'word-b' : 'word-a';
    }, 2600);
  }

  /* ---------- Estado dos simuladores ---------- */
  var S = { renda: 12000, anos: 5, dividas: 300000, reservas: 80000, custo: 9000, reserva2: 45000, dif: 400 };
  document.querySelectorAll('input[data-k]').forEach(function (inp) {
    S[inp.dataset.k] = Number(inp.value);
    inp.addEventListener('input', function () { S[inp.dataset.k] = Number(inp.value); render(); });
  });

  /* ---------- Grade de 24 meses ---------- */
  var cellsBox = $('cells'), cells = [];
  if (cellsBox) {
    for (var i = 0; i < 24; i++) {
      var c = document.createElement('div');
      c.style.cssText = 'aspect-ratio:1/1;border:1px solid rgba(244,241,234,0.22);display:flex;align-items:center;justify-content:center;font-size:11px;color:#8F8B83;transition:background .3s ease';
      c.textContent = i + 1;
      cellsBox.appendChild(c);
      cells.push(c);
    }
  }

  function render() {
    // Simulador de proteção
    var manter = S.renda * 12 * S.anos;
    var bruto = manter + S.dividas;
    var total = Math.max(bruto - S.reservas, 0);
    var pct = function (v) { return bruto > 0 ? Math.min(v / bruto * 100, 100).toFixed(1) : '0'; };
    out('rendaTxt', brl(S.renda));
    out('anosTxt', S.anos === 1 ? '1 ano' : S.anos + ' anos');
    out('dividasTxt', brl(S.dividas));
    out('reservasTxt', brl(S.reservas));
    out('manterTxt', brl(manter));
    out('totalTxt', big(total));
    if ($('bar-manter')) $('bar-manter').style.width = pct(manter) + '%';
    if ($('bar-dividas')) $('bar-dividas').style.width = pct(S.dividas) + '%';
    if ($('bar-reservas')) $('bar-reservas').style.width = pct(S.reservas) + '%';

    // E se você parar?
    var meses = S.custo > 0 ? Math.floor(S.reserva2 / S.custo) : 0;
    var mesesTxt = meses >= 24 ? '24+ meses' : meses === 0 ? 'menos de 1 mês' : meses === 1 ? '1 mês' : meses + ' meses';
    out('custoTxt', brl(S.custo));
    out('reserva2Txt', brl(S.reserva2));
    out('mesesTxt', mesesTxt);
    if (cellsBox) cellsBox.setAttribute('aria-label', 'Sua reserva cobre ' + mesesTxt + ' de 24');
    cells.forEach(function (el, idx) {
      var on = idx < meses;
      el.style.background = on ? '#E3CF59' : 'transparent';
      el.style.borderColor = on ? '#E3CF59' : 'rgba(244,241,234,0.22)';
      el.style.color = on ? '#201E1E' : '#8F8B83';
    });
    var vt, vx, vc;
    if (meses < 6) { vt = 'Zona de risco'; vc = '#F2A65A'; vx = 'Uma cirurgia, uma fratura ou uma internação mais longa pode consumir sua reserva antes de você voltar a trabalhar.'; }
    else if (meses < 12) { vt = 'Atenção'; vc = '#E3CF59'; vx = 'Sua reserva dá fôlego, mas um imprevisto sério ainda colocaria o seu planejamento em jogo.'; }
    else { vt = 'Bom fôlego'; vc = '#8FD3A8'; vx = 'Ótimo ponto de partida. A proteção entra para que a reserva continue sendo para os seus planos, não para o imprevisto.'; }
    if ($('verdict-title')) { $('verdict-title').textContent = vt; $('verdict-title').style.color = vc; }
    if ($('verdict-box')) $('verdict-box').style.borderColor = vc;
    out('verdictText', vx);

    // Plano de saúde
    out('difTxt', brl(S.dif));
    out('difAnoTxt', brl(S.dif * 12));
  }
  render();

  /* ---------- Proteção em vida (abas) ---------- */
  var T = [
    { title: 'Doença grave', acontece: 'Um diagnóstico como câncer, infarto ou AVC muda a rotina, a agenda de trabalho e as contas da casa de uma hora para outra.', ajuda: 'Uma indenização em vida, para você focar no tratamento e na recuperação sem desmontar o planejamento da família.' },
    { title: 'Invalidez', acontece: 'Um acidente pode tirar, de forma permanente, parte da sua capacidade de trabalhar.', ajuda: 'Um capital para reorganizar a vida e proteger a renda que deixaria de existir.' },
    { title: 'Fraturas', acontece: 'Do futebol de fim de semana a um tombo em casa ou um acidente de trânsito.', ajuda: 'Indenização para o imprevisto do dia a dia, sem mexer na sua reserva.' },
    { title: 'Cirurgia', acontece: 'Uma cirurgia significa dias fora do trabalho e gastos que não estavam no orçamento.', ajuda: 'Um valor pago pela cirurgia coberta, para você se recuperar com tranquilidade.' },
    { title: 'Internação', acontece: 'Cada dia internado é um dia sem produzir, principalmente para quem é autônomo.', ajuda: 'Uma renda por dia de internação, que ajuda a manter as contas em dia enquanto você se recupera.' }
  ];
  var tabsBox = $('tabs'), tabBtns = [];
  function pickTab(i) {
    tabBtns.forEach(function (b, j) {
      var sel = i === j;
      b.setAttribute('aria-pressed', sel ? 'true' : 'false');
      b.style.background = sel ? '#002D4F' : '#FFFFFF';
      b.style.color = sel ? '#F4F1EA' : '#002D4F';
      b.style.borderColor = sel ? '#002D4F' : '#D8CFBC';
      b.firstChild.style.color = sel ? '#E3CF59' : '#B78F3C';
    });
    out('panel.n', '0' + (i + 1));
    out('panel.title', T[i].title);
    out('panel.acontece', T[i].acontece);
    out('panel.ajuda', T[i].ajuda);
  }
  if (tabsBox) {
    T.forEach(function (t, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'opt';
      b.style.cssText = "display:flex;align-items:center;gap:18px;min-height:64px;padding:0 24px;text-align:left;font-family:'Inter',sans-serif;font-size:17px;font-weight:600;cursor:pointer;border:1px solid #D8CFBC";
      var n = document.createElement('span');
      n.style.cssText = "font-family:'Cormorant Garamond',serif;font-size:24px;font-weight:500";
      n.textContent = '0' + (i + 1);
      b.appendChild(n);
      b.appendChild(document.createTextNode(t.title));
      b.addEventListener('click', function () { pickTab(i); });
      tabsBox.appendChild(b);
      tabBtns.push(b);
    });
    pickTab(0);
  }

  /* ---------- Diagnóstico de 1 minuto ---------- */
  var Q = [
    { t: 'Alguém depende da sua renda hoje?', o: [['Sim, a família depende de mim', 3], ['Em parte, dividimos as contas', 2], ['Não, só eu', 0]] },
    { t: 'Como você trabalha?', o: [['Sou autônomo ou profissional liberal', 3], ['Sou empresário ou sócio', 2], ['Tenho carteira assinada', 1]] },
    { t: 'Você tem dívidas ou financiamentos?', o: [['Sim: imóvel, carro ou empresa', 2], ['Pequenas, nada relevante', 1], ['Não tenho', 0]] },
    { t: 'Se parasse de trabalhar por 6 meses, sua reserva daria conta?', o: [['Não daria', 3], ['Não tenho certeza', 2], ['Daria com folga', 0]] }
  ];
  var q = 0, pts = 0;
  var arrow = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#B78F3C" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  function renderQuiz() {
    var open = $('quiz-open'), done = $('quiz-done'), opts = $('q-opts');
    if (!open || !done || !opts) return;
    if (q < Q.length) {
      open.style.display = 'flex'; done.style.display = 'none';
      var p = Math.round(q / Q.length * 100);
      out('qLabel', 'Pergunta ' + (q + 1) + ' de ' + Q.length);
      out('qPct', p);
      $('q-bar').style.width = p + '%';
      out('qText', Q[q].t);
      opts.innerHTML = '';
      Q[q].o.forEach(function (o) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'opt';
        b.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:60px;padding:0 24px;text-align:left;font-family:'Inter',sans-serif;font-size:16px;color:#201E1E;background:#FFFFFF;border:1px solid #D8CFBC;cursor:pointer";
        b.innerHTML = '<span></span>' + arrow;
        b.firstChild.textContent = o[0];
        b.addEventListener('click', function () { pts += o[1]; q += 1; renderQuiz(); });
        opts.appendChild(b);
      });
    } else {
      open.style.display = 'none'; done.style.display = 'flex';
      var level, title, text;
      if (pts >= 8) { level = 3; title = 'Proteção prioritária'; text = 'Muita coisa depende de você continuar trabalhando, e hoje pouca coisa segura esse risco. Vale montar o seu planejamento de proteção o quanto antes.'; }
      else if (pts >= 4) { level = 2; title = 'Proteção recomendada'; text = 'Você já tem uma base, mas existem lacunas que um imprevisto deixaria à mostra. Um check-up financeiro mostra exatamente onde estão.'; }
      else { level = 1; title = 'Bom momento para planejar'; text = 'Sua situação está tranquila, e é justamente agora que a proteção sai nas melhores condições. Planejar com calma é sempre melhor que com pressa.'; }
      out('resTitle', title);
      out('resText', text);
      var bars = $('res-bars');
      bars.innerHTML = '';
      for (var k = 1; k <= 3; k++) {
        var d = document.createElement('div');
        d.style.cssText = 'flex:1;height:8px;background:' + (k <= level ? '#B78F3C' : '#E3DCCB');
        bars.appendChild(d);
      }
    }
  }
  if ($('q-reset')) $('q-reset').addEventListener('click', function () { q = 0; pts = 0; renderQuiz(); });
  renderQuiz();

  /* ---------- Perguntas frequentes ---------- */
  var F = [
    ['Seguro de vida só paga quando a pessoa morre?', 'Não. Existem coberturas em vida, como doença grave, invalidez, fraturas, cirurgia e renda por dia de internação. É proteção para você, enquanto você está aqui.'],
    ['Seguro de vida cobre despesas médicas?', 'Não. Despesas médicas e hospitalares são papel do plano de saúde. O seguro de vida paga indenizações que você usa como precisar: contas da casa, tratamento, recuperação.'],
    ['Sou autônomo. Faz sentido para mim?', 'Faz muito. Sem empregador, ficar parado significa ficar sem renda. A proteção cobre justamente esse intervalo.'],
    ['Quanto custa?', 'Depende da sua idade, da sua saúde, das coberturas e dos valores escolhidos. Por isso a conversa vem antes da proposta: o plano sai do tamanho da sua vida.'],
    ['A primeira conversa tem compromisso?', 'Nenhum. Ela serve para entender o seu momento e mostrar o que está protegido e o que não está. A decisão é sempre sua.'],
    ['Vocês também trabalham com plano de saúde?', 'Sim. Analisamos o plano que você tem hoje e buscamos opções com as mesmas coberturas.']
  ];
  var faqBox = $('faq-list');
  if (faqBox) {
    F.forEach(function (f, i) {
      var wrap = document.createElement('div');
      wrap.style.borderBottom = '1px solid #D8CFBC';
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-expanded', 'false');
      b.setAttribute('aria-controls', 'faq-a' + i);
      b.style.cssText = "width:100%;display:flex;align-items:center;justify-content:space-between;gap:20px;min-height:72px;padding:12px 0;background:transparent;border:0;text-align:left;cursor:pointer;font-family:'Cormorant Garamond',serif;font-size:26px;font-weight:600;color:#002D4F";
      var t = document.createElement('span'); t.textContent = f[0];
      var plus = document.createElement('span');
      plus.setAttribute('aria-hidden', 'true');
      plus.style.cssText = "flex:none;font-family:'Inter',sans-serif;font-size:28px;font-weight:300;color:#B78F3C;transition:transform .25s ease";
      plus.textContent = '+';
      b.appendChild(t); b.appendChild(plus);
      var a = document.createElement('p');
      a.id = 'faq-a' + i;
      a.hidden = true;
      a.style.cssText = 'margin:0 0 26px;max-width:680px;font-size:16px;line-height:1.7;color:#4A4D55';
      a.textContent = f[1];
      b.addEventListener('click', function () {
        var openNow = a.hidden;
        a.hidden = !openNow;
        b.setAttribute('aria-expanded', openNow ? 'true' : 'false');
        plus.style.transform = openNow ? 'rotate(45deg)' : 'rotate(0deg)';
      });
      wrap.appendChild(b); wrap.appendChild(a);
      faqBox.appendChild(wrap);
    });
  }

  /* ---------- Formulário: abre o WhatsApp com a mensagem pronta ---------- */
  var form = $('lead-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var nome = ($('f-nome').value || '').trim();
      var whats = ($('f-whats').value || '').trim();
      var interesse = $('f-int').value;
      var msg = 'Olá! Vim pelo site da Rossi Life.' +
        (nome ? '\nNome: ' + nome : '') +
        (whats ? '\nWhatsApp: ' + whats : '') +
        '\nTenho interesse em: ' + interesse;
      window.open('https://wa.me/5511954231336?text=' + encodeURIComponent(msg), '_blank', 'noopener');
    });
  }
})();

/* ---------- Agenda: "Agendar conversa" abre a escolha de dia e horário ---------- */
(function () {
  'use strict';
  var WA = '5511954231336';
  var DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  var DIAS_C = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'];
  var MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  var MESES_C = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];
  var HORAS = [['Manhã', ['09:00', '10:30']], ['Tarde', ['14:00', '16:00']], ['Noite', ['18:30']]];
  var FORMATOS = ['Vídeo', 'Presencial (SP)', 'WhatsApp'];

  var css = '' +
    '.rl-ag-ov{position:fixed;inset:0;z-index:1000;display:none;align-items:center;justify-content:center;padding:20px;background:rgba(0,26,46,.62);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px)}' +
    '.rl-ag-ov.open{display:flex}' +
    '.rl-ag{position:relative;width:100%;max-width:720px;max-height:92vh;overflow:auto;background:#FFFFFF;border-top:3px solid #B78F3C;box-shadow:0 40px 90px rgba(0,0,0,.35);font-family:Inter,system-ui,sans-serif;color:#201E1E;animation:rl-ag-in .35s ease both}' +
    '@keyframes rl-ag-in{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}}' +
    '.rl-ag-hd{display:flex;align-items:center;gap:16px;padding:28px 32px 20px;border-bottom:1px solid #EFE9DC}' +
    '.rl-ag-hd img{width:40px;height:auto}' +
    '.rl-ag-hd h2{margin:0;font-family:"Cormorant Garamond",serif;font-weight:600;font-size:30px;line-height:1.1;color:#002D4F}' +
    '.rl-ag-hd p{margin:4px 0 0;font-size:14px;color:#4A4D55}' +
    '.rl-ag-x{position:absolute;top:14px;right:14px;width:44px;height:44px;border:0;background:transparent;font-size:28px;line-height:1;color:#002D4F;cursor:pointer}' +
    '.rl-ag-x:hover{color:#B78F3C}' +
    '.rl-ag-bd{display:flex;flex-direction:column;gap:24px;padding:24px 32px 32px}' +
    '.rl-ag-lb{display:block;margin:0 0 10px;font-size:11px;letter-spacing:.22em;text-transform:uppercase;color:#055D9E}' +
    '.rl-ag-row{display:flex;flex-wrap:wrap;gap:8px}' +
    '.rl-ag-days{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px}' +
    '.rl-ag-b{min-height:44px;padding:8px 14px;border:1px solid #D8CFBC;background:#FFFFFF;color:#002D4F;font:inherit;font-size:14px;cursor:pointer;transition:background .2s,color .2s,border-color .2s}' +
    '.rl-ag-b:hover{border-color:#B78F3C}' +
    '.rl-ag-b[aria-pressed="true"]{background:#002D4F;border-color:#002D4F;color:#FFFFFF;font-weight:600}' +
    '.rl-ag-day{display:flex;flex-direction:column;align-items:center;gap:2px;padding:10px 4px}' +
    '.rl-ag-day .d{font-size:11px;letter-spacing:.14em;color:#055D9E}' +
    '.rl-ag-day .n{font-family:"Cormorant Garamond",serif;font-size:28px;font-weight:600;line-height:1}' +
    '.rl-ag-day .m{font-size:10px;letter-spacing:.14em;color:#8A8D94}' +
    '.rl-ag-day[aria-pressed="true"] .d,.rl-ag-day[aria-pressed="true"] .m{color:#E3CF59}' +
    '.rl-ag-per{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}' +
    '.rl-ag-per span{display:block;margin-bottom:6px;font-size:12px;color:#5A5D64}' +
    '.rl-ag-per .rl-ag-b{width:100%;margin-bottom:6px}' +
    '.rl-ag-in{display:grid;grid-template-columns:1fr 1fr;gap:12px}' +
    '.rl-ag-in label{display:flex;flex-direction:column;gap:6px;font-size:13px;color:#4A4D55}' +
    '.rl-ag-in input{min-height:46px;padding:0 14px;border:1px solid #D8CFBC;font:inherit;font-size:15px}' +
    '.rl-ag-in input:focus{outline:2px solid #002D4F;outline-offset:-1px}' +
    '.rl-ag-sum{padding:16px 18px;background:#F4F1EA;border-left:2px solid #B78F3C;font-size:15px;line-height:1.5;color:#002D4F}' +
    '.rl-ag-go{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:56px;border:0;background:#002D4F;color:#FFFFFF;font:inherit;font-size:15px;font-weight:600;letter-spacing:.04em;cursor:pointer}' +
    '.rl-ag-go:hover{background:#055D9E}.rl-ag-go[disabled]{background:#AEB7C0;cursor:not-allowed}' +
    '.rl-ag-note{margin:0;font-size:12px;line-height:1.5;color:#5A5D64;text-align:center}' +
    '@media (max-width:600px){.rl-ag-hd,.rl-ag-bd{padding-left:20px;padding-right:20px}.rl-ag-days{grid-template-columns:repeat(5,minmax(0,1fr));gap:5px}.rl-ag-in,.rl-ag-per{grid-template-columns:1fr}.rl-ag-day .n{font-size:22px}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  // próximos 10 dias úteis, começando amanhã
  var dias = [], d = new Date(); d.setHours(12, 0, 0, 0);
  while (dias.length < 10) { d.setDate(d.getDate() + 1); if (d.getDay() !== 0 && d.getDay() !== 6) dias.push(new Date(d)); }

  var S = { fmt: 'Vídeo', dia: null, hora: null };
  var ov = document.createElement('div');
  ov.className = 'rl-ag-ov';
  ov.innerHTML =
    '<div class="rl-ag" role="dialog" aria-modal="true" aria-labelledby="rl-ag-t">' +
      '<button type="button" class="rl-ag-x" aria-label="Fechar">×</button>' +
      '<div class="rl-ag-hd"><img src="/img/brasao.png?v=2" alt=""><div><h2 id="rl-ag-t">Agende uma conversa</h2><p>Escolha o melhor dia e horário para você. É sem compromisso.</p></div></div>' +
      '<div class="rl-ag-bd">' +
        '<div><span class="rl-ag-lb">Como prefere conversar</span><div class="rl-ag-row" data-g="fmt"></div></div>' +
        '<div><span class="rl-ag-lb">Escolha o dia</span><div class="rl-ag-days" data-g="dia"></div></div>' +
        '<div><span class="rl-ag-lb">Escolha o horário</span><div class="rl-ag-per" data-g="hora"></div></div>' +
        '<div class="rl-ag-in"><label>Seu nome<input type="text" autocomplete="name" data-f="nome"></label><label>Seu WhatsApp<input type="tel" autocomplete="tel" data-f="tel"></label></div>' +
        '<div class="rl-ag-sum" aria-live="polite"></div>' +
        '<button type="button" class="rl-ag-go" disabled>Confirmar pelo WhatsApp</button>' +
        '<p class="rl-ag-note">Ao confirmar, abrimos o WhatsApp com o seu pedido pronto. O Matheus responde confirmando o horário.</p>' +
      '</div>' +
    '</div>';
  document.body.appendChild(ov);
  var $ = function (q) { return ov.querySelector(q); };

  function btn(label, html, pressed, on) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'rl-ag-b';
    if (html) b.innerHTML = html; else b.textContent = label;
    b.setAttribute('aria-pressed', pressed ? 'true' : 'false');
    b.addEventListener('click', on);
    return b;
  }
  function fmtData(x) { return DIAS[x.getDay()].charAt(0).toUpperCase() + DIAS[x.getDay()].slice(1) + ', ' + x.getDate() + ' de ' + MESES[x.getMonth()]; }
  function render() {
    var g = $('[data-g="fmt"]'); g.innerHTML = '';
    FORMATOS.forEach(function (f) { g.appendChild(btn(f, null, S.fmt === f, function () { S.fmt = f; render(); })); });
    g = $('[data-g="dia"]'); g.innerHTML = '';
    dias.forEach(function (x, i) {
      var b = btn(null, '<span class="d">' + DIAS_C[x.getDay()] + '</span><span class="n">' + x.getDate() + '</span><span class="m">' + MESES_C[x.getMonth()] + '</span>', S.dia === i, function () { S.dia = i; render(); });
      b.classList.add('rl-ag-day'); b.setAttribute('aria-label', fmtData(x)); g.appendChild(b);
    });
    g = $('[data-g="hora"]'); g.innerHTML = '';
    HORAS.forEach(function (p) {
      var col = document.createElement('div'); col.innerHTML = '<span>' + p[0] + '</span>';
      p[1].forEach(function (h) { col.appendChild(btn(h.replace(':', 'h').replace('h00', 'h'), null, S.hora === h, function () { S.hora = h; render(); })); });
      g.appendChild(col);
    });
    var nome = $('[data-f="nome"]').value.trim();
    var ok = S.dia !== null && S.hora && nome;
    $('.rl-ag-sum').textContent = (S.dia !== null && S.hora)
      ? fmtData(dias[S.dia]) + ' às ' + S.hora.replace(':', 'h').replace('h00', 'h') + ' · ' + S.fmt
      : 'Escolha um dia e um horário para ver o resumo.';
    $('.rl-ag-go').disabled = !ok;
    $('.rl-ag-go').textContent = ok ? 'Confirmar pelo WhatsApp' : (nome ? 'Escolha o dia e o horário' : 'Preencha seu nome para confirmar');
  }
  ov.addEventListener('input', function (e) { if (e.target.matches('[data-f]')) render(); });
  var last = null;
  function open(e) { if (e) e.preventDefault(); last = document.activeElement; render(); ov.classList.add('open'); document.body.style.overflow = 'hidden'; setTimeout(function () { $('.rl-ag-x').focus(); }, 30); }
  function close() { ov.classList.remove('open'); document.body.style.overflow = ''; if (last && last.focus) last.focus(); if (location.hash === '#agendar') history.replaceState(null, '', location.pathname); }
  $('.rl-ag-x').addEventListener('click', close);
  ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && ov.classList.contains('open')) close(); });
  $('.rl-ag-go').addEventListener('click', function () {
    var nome = $('[data-f="nome"]').value.trim(), tel = $('[data-f="tel"]').value.trim();
    var msg = 'Olá, Matheus! Quero agendar uma conversa pelo site da Rossi Life.\n' +
      'Nome: ' + nome + (tel ? '\nWhatsApp: ' + tel : '') +
      '\nDia: ' + fmtData(dias[S.dia]) + '\nHorário: ' + S.hora.replace(':', 'h').replace('h00', 'h') + '\nFormato: ' + S.fmt;
    window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
    close();
  });

  // gatilhos: botões "Agendar conversa", [data-agendar] e o link #agendar
  document.querySelectorAll('a,button').forEach(function (el) {
    var t = (el.textContent || '').trim().toLowerCase();
    if (el.hasAttribute('data-agendar') || t === 'agendar conversa' || t === 'agendar um horário') el.addEventListener('click', open);
  });
  if (location.hash === '#agendar') open();
  window.rossiAgendar = open;
})();

/* Minha história em cinco capítulos (home) */
(function () {
  var box = document.getElementById('cap-btns');
  if (!box) return;
  var C = [
    { n: 'I', t: 'Uma família que ensina', p: ['Venho de uma casa em que cuidar dos outros era rotina. Minha mãe, Katye Ramos, foi professora de educação infantil e passou a vida ensinando crianças a enxergar o mundo.', 'Meu pai, o Mestre Leonardo Rossi, e meu avô, o Mestre Carlos Ramos Filho, são mestres de Hapkido, uma arte marcial que ensina, antes de tudo, a proteger. Com eles aprendi que força só faz sentido quando está a serviço de alguém.'] },
    { n: 'II', t: 'Seis anos de farda', p: ['Servi seis anos no Exército Brasileiro e sou primeiro-tenente R2 de cavalaria, oficial da reserva.', 'A cavalaria me ensinou a planejar antes de agir, a ler o terreno e a assumir a responsabilidade pelas pessoas que dependem de mim. Missão dada é missão cumprida, e ninguém fica para trás.'] },
    { n: 'III', t: 'A perda que mudou tudo', p: ['Perder a minha mãe foi o momento mais difícil da minha vida.', 'Além da dor, vi de perto como uma família fica vulnerável quando a vida muda de rumo sem avisar. Ali entendi que proteção não é um papel guardado na gaveta: é o que permite a uma família atravessar o pior momento com dignidade.'] },
    { n: 'IV', t: 'Rossi Life: proteção como missão', p: ['Em 2025, fundei a Rossi Life com um propósito simples: proteger pessoas.', 'O leão do nosso brasão é o guardião que fica de pé na frente de quem ama. A coroa lembra que cada família é o reino de alguém. E as iniciais M.R.R., gravadas no escudo, são a minha assinatura nesse compromisso.', 'Aqui, o planejamento vem antes do produto, e a verdade vem antes da venda: você sabe o que a proteção cobre e o que ela não cobre.'] },
    { n: 'V', t: 'O legado continua', p: ['Em homenagem à minha mãe, estou criando o Instituto Katye Ramos, para valorizar professores, incentivar a leitura e apoiar projetos voltados à infância.', 'E sigo no tatame ao lado do meu pai e do meu irmão, levando adiante a linhagem de Hapkido da nossa família. Proteger, ensinar e servir: é isso que eu levo de cada um deles.'] }
  ];
  var cur = 0, btns = [];
  C.forEach(function (c, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'capbtn';
    b.style.cssText = "display:flex;flex-direction:column;align-items:flex-start;gap:6px;min-height:84px;padding:16px 18px;text-align:left;cursor:pointer;font-family:'Inter',sans-serif;background:transparent;transition:background .2s,color .2s,border-color .2s";
    b.innerHTML = '<span style="font-family:\'Cormorant Garamond\',serif;font-size:26px;font-weight:600;line-height:1"></span><span style="font-size:14px;font-weight:600;line-height:1.3"></span>';
    b.children[0].textContent = c.n;
    b.children[1].textContent = c.t;
    b.addEventListener('click', function () { show(i); });
    box.appendChild(b);
    btns.push(b);
  });
  function show(i) {
    cur = i;
    var c = C[i];
    btns.forEach(function (b, k) {
      var on = k === i;
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.style.background = on ? '#E3CF59' : 'transparent';
      b.style.color = on ? '#002D4F' : '#F4F1EA';
      b.style.border = '1px solid ' + (on ? '#E3CF59' : 'rgba(244,241,234,0.3)');
      b.children[0].style.color = on ? '#002D4F' : '#E3CF59';
    });
    document.getElementById('cap-n').textContent = c.n;
    document.getElementById('cap-t').textContent = c.t;
    var ps = document.getElementById('cap-ps');
    ps.innerHTML = '';
    c.p.forEach(function (t) {
      var p = document.createElement('p');
      p.style.cssText = 'margin:0;font-size:17px;line-height:1.8;color:#3B3E45';
      p.textContent = t;
      ps.appendChild(p);
    });
    document.getElementById('cap-count').textContent = 'Capítulo ' + (i + 1) + ' de 5';
    document.getElementById('cap-bar').style.width = ((i + 1) * 20) + '%';
    document.getElementById('cap-next').textContent = i === 4 ? 'Voltar ao início' : 'Próximo capítulo →';
    document.getElementById('cap-link').href = 'minha-historia/#capitulo-' + (i + 1);
  }
  document.getElementById('cap-prev').addEventListener('click', function () { show((cur + 4) % 5); });
  document.getElementById('cap-next').addEventListener('click', function () { show((cur + 1) % 5); });
  show(0);
})();
