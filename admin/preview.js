/* Адмінка 2.0: праві «живі» превʼю й кнопка інструкції. Усе у try/catch: якщо щось піде не так, редагування не ламається. */
(function () {
  if (typeof CMS === 'undefined') return;
  var h = window.h, createClass = window.createClass;

  CMS.registerPreviewStyle(
    'body{font:15px/1.5 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#121212;background:#F6F3EE;margin:0;padding:20px}' +
    '.pv h4{margin:0 0 10px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#6E7177}' +
    '.pv .card{background:#fff;border:1px solid rgba(18,18,18,.12);border-radius:18px;padding:18px 20px;margin-bottom:14px}' +
    '.pv .big{font-size:34px;font-weight:800;color:#E85D00;line-height:1.1}' +
    '.pv .muted{color:#55585E;font-size:14px}' +
    '.pv .bar{height:8px;border-radius:99px;background:rgba(18,18,18,.12);overflow:hidden;margin:10px 0 6px}' +
    '.pv .bar i{display:block;height:100%;background:#FF7900}' +
    '.pv .ok{color:#1B7F3B}.pv .bad{color:#D93A00}.pv .warn{color:#B34700}' +
    '.pv .row{display:flex;gap:10px;padding:7px 0;border-top:1px solid rgba(18,18,18,.08)}' +
    '.pv .row:first-of-type{border-top:0}.pv .row b{min-width:22px}' +
    '.pv .btn{display:inline-block;background:#FF7900;color:#121212;border-radius:99px;padding:10px 20px;font-weight:700}' +
    '.pv .btn.off{background:#ddd;color:#777}' +
    '.pv details{border-top:1px solid rgba(18,18,18,.1);padding:10px 0}.pv summary{font-weight:700;cursor:pointer}' +
    '.pv .tag{display:inline-block;font-size:12px;padding:2px 8px;border-radius:99px;background:#ECE6DC;margin-right:6px}' +
    '.pv .hid{opacity:.45}.pv img{max-width:100%;border-radius:12px}',
    {raw: true}
  );

  function D(entry) { try { var m = entry.get('data'); return (m && m.toJS) ? m.toJS() : {}; } catch (e) { return {}; } }
  function has(v) { return v !== undefined && v !== null && String(v).trim() !== ''; }
  function wrap(fn) {
    return createClass({
      render: function () {
        try { return fn(D(this.props.entry), this.props); }
        catch (e) { return h('div', {className: 'pv'}, 'Прев’ю тимчасово недоступне, але зберігати можна.'); }
      }
    });
  }
  function assetUrl(props, p) { try { return String(props.getAsset(p)); } catch (e) { return p; } }
  function daysTo(iso) {
    var t = Date.parse(iso); if (isNaN(t)) return null;
    return Math.ceil((t - Date.now()) / 86400000);
  }

  /* 1. Потік і місця */
  CMS.registerPreviewTemplate('flow', wrap(function (d) {
    var seats = +d.seats || 0, left = has(d.seatsLeft) ? +d.seatsLeft : null;
    var pct = (seats && left !== null) ? Math.max(0, Math.min(100, Math.round((seats - left) / seats * 100))) : 0;
    var days = has(d.startISO) ? daysTo(d.startISO) : null;
    var problems = [];
    if (left !== null && seats && left > seats) problems.push('«Залишилось місць» більше, ніж «Місць у групі»');
    if (has(d.startISO) && days !== null && days < 0) problems.push('Дата таймера вже минула: таймер на сайті зникне');
    if (!has(d.startISO)) problems.push('Дату для таймера не вказано: таймер на сайті прихований');
    if (!(+d.graduates > 0)) problems.push('Випускників 0: рядок про випускників у першому екрані прихований');
    return h('div', {className: 'pv'},
      h('div', {className: 'card'}, h('h4', {}, 'Плашка на першому екрані'),
        h('b', {}, 'Крипто-Компас. Набір на ' + (d.flowNumber || '?') + '-й потік відкрито')),
      h('div', {className: 'card'}, h('h4', {}, 'Місця'),
        left !== null ? h('div', {},
          h('div', {className: 'bar'}, h('i', {style: {width: pct + '%'}})),
          h('div', {className: 'muted'}, 'Залишилось ' + left + ' з ' + seats + ' місць · Старт ' + (d.startDate || '?'))) :
          h('div', {className: 'muted'}, 'Лічильник місць прихований (поле порожнє)')),
      h('div', {className: 'card'}, h('h4', {}, 'Таймер і розклад'),
        h('div', {className: 'big'}, days === null ? '—' : (days >= 0 ? days + ' дн до старту' : 'Старт минув')),
        h('div', {className: 'muted'}, d.lessonTime || '')),
      h('div', {className: 'card'}, h('h4', {}, 'Довіра'), h('b', {}, 'Випускників попередніх потоків: ' + (+d.graduates > 0 ? d.graduates : '— (рядок прихований)'))),
      problems.length ? h('div', {className: 'card'}, h('h4', {}, 'Зверніть увагу'),
        problems.map(function (p, i) { return h('div', {key: i, className: 'warn'}, '⚠ ' + p); })) : null
    );
  }));

  /* 2. Ціна */
  CMS.registerPreviewTemplate('price', wrap(function (d) {
    return h('div', {className: 'pv'},
      h('div', {className: 'card'}, h('h4', {}, 'Картка ціни'),
        h('div', {className: 'big'}, d.priceMain || '—'),
        has(d.priceAlt) ? h('div', {className: 'muted'}, d.priceAlt) : null,
        has(d.pricePerLesson) ? h('div', {className: 'muted'}, d.pricePerLesson) : null,
        has(d.installments) ? h('div', {className: 'muted'}, d.installments) : null,
        has(d.guarantee) ? h('p', {className: 'muted'}, d.guarantee) : null,
        h('p', {}, h('span', {className: 'btn'}, 'Зайняти місце'))),
      h('div', {className: 'card'}, h('h4', {}, 'Що буде після натискання'),
        has(d.payUrl) ? h('div', {className: 'ok'}, '✔ Людина піде на оплату: ' + d.payUrl)
          : h('div', {className: 'warn'}, '⚠ Посилання на оплату порожнє: людина побачить «Місце заброньовано», оплату надсилає куратор вручну')))
  }));

  /* 3. Відгуки */
  CMS.registerPreviewTemplate('reviews', wrap(function (d, props) {
    var list = d.reviews || [], shown = list.filter(function (r) { return r && (r.text || r.image) && !r.hidden; });
    return h('div', {className: 'pv'},
      h('div', {className: 'card'}, h('h4', {}, 'На сайті показується відгуків: ' + shown.length),
        shown.length === 0 ? h('div', {className: d.showPlaceholders ? 'warn' : 'bad'}, d.showPlaceholders ? 'Реальних відгуків немає: показуються сірі заглушки' : 'Реальних відгуків немає і заглушки вимкнено: блок відгуків прихований') : null),
      list.map(function (r, i) {
        if (!r) return null;
        var kind = r.text ? (String(r.text).length > 520 ? 'довгий текст' : 'текст') : (r.image ? (r.quote ? 'скриншот + цитата' : 'скриншот') : 'порожній');
        return h('div', {key: i, className: 'card' + (r.hidden || !(r.text || r.image) ? ' hid' : '')},
          h('span', {className: 'tag'}, kind), r.hidden ? h('span', {className: 'tag'}, 'приховано') : null,
          h('b', {}, ' ' + (r.name || '') + ' '), h('span', {className: 'muted'}, r.role || ''),
          r.text ? h('p', {}, String(r.text).slice(0, 260) + (String(r.text).length > 260 ? '…' : '')) : null,
          r.quote ? h('p', {}, '«' + r.quote + '»') : null,
          r.image ? h('img', {src: assetUrl(props, r.image), alt: r.imageAlt || ''}) : null);
      }));
  }));

  /* 4. FAQ */
  CMS.registerPreviewTemplate('faq', wrap(function (d) {
    var q = d.faq || [];
    return h('div', {className: 'pv'}, h('div', {className: 'card'}, h('h4', {}, 'Питань: ' + q.length),
      q.map(function (x, i) { return x ? h('details', {key: i}, h('summary', {}, x.q || '(без питання)'), h('p', {}, x.a || '')) : null; })));
  }));

  /* 5. Посилання: чек-лист готовності до запуску */
  CMS.registerPreviewTemplate('links', wrap(function (d) {
    var rows = [
      ['telegramUrl', 'Telegram менеджера', true, 'Кнопка Telegram не показується'],
      ['email', 'Email', true, 'У футері немає пошти'],
      ['formEndpoint', 'Адреса бота для заявок', true, 'Форми показують помилку і заявки не дійдуть. Обов’язково перед запуском'],
      ['botUrl', 'Telegram-бот', false, 'Кнопка на «Дякуємо» веде на Telegram менеджера'],
      ['freeLessonUrl', 'Безкоштовне заняття', false, 'Після форми контакт збирається, посилання надсилається вручну'],
      ['expertVideo', 'Відео експертів', false, 'Блок із відео прихований або показує заглушку'],
      ['offerUrl', 'Оферта', false, 'Відкривається сторінка /oferta/ (або власний текст)'],
      ['privacyUrl', 'Політика конфіденційності', false, 'Показується вбудований проєкт (потрібен юрист)'],
      ['refundUrl', 'Умови повернення', false, 'Показується текст з розділу «Юридичні документи»'],
      ['metaPixelId', 'Meta Pixel', false, 'Піксель не підключений'],
      ['ga4Id', 'Google Analytics 4', false, 'Аналітика не підключена']
    ];
    var need = rows.filter(function (r) { return r[2] && !has(d[r[0]]); }).length;
    return h('div', {className: 'pv'}, h('div', {className: 'card'},
      h('h4', {}, need ? 'До запуску не вистачає: ' + need : 'Обовʼязкове заповнено'),
      rows.map(function (r) {
        var on = has(d[r[0]]);
        return h('div', {key: r[0], className: 'row'}, h('b', {className: on ? 'ok' : (r[2] ? 'bad' : 'warn')}, on ? '✔' : (r[2] ? '✖' : '○')),
          h('div', {}, h('div', {}, r[1]), on ? h('div', {className: 'muted'}, String(d[r[0]]).slice(0, 70)) : h('div', {className: 'muted'}, r[3])));
      })));
  }));

  /* Кнопка «Інструкція» */
  function addHelp() {
    if (document.getElementById('kk-help')) return;
    var a = document.createElement('a');
    a.id = 'kk-help'; a.href = 'help/'; a.target = '_blank'; a.rel = 'noopener'; a.textContent = '? Інструкція';
    a.style.cssText = 'position:fixed;right:18px;bottom:18px;z-index:9999;background:#FF7900;color:#121212;font:700 14px system-ui,sans-serif;padding:10px 16px;border-radius:99px;text-decoration:none;box-shadow:0 4px 14px rgba(0,0,0,.25)';
    document.body.appendChild(a);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addHelp); else addHelp();
})();
