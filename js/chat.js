/* Front-desk chat. It's Rosa's scripts, basically: a keyword knowledge
   base built from the questions the desk actually gets, plus two things
   it can DO — hand you into the booking page with your service picked,
   and take a message that lands in the admin page. No pretending to be
   a person beyond "the front desk", and anything it doesn't know
   becomes a message for a human.
   ChatKB (the knowledge base) is kept separate from the widget code so
   the matching can be tested on its own. */

/* ================= knowledge base ================= */

var ChatKB = (function () {
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  function priceLine(s) { return '<strong>' + s.name + ' — ' + s.priceLabel + '</strong>'; }

  function bookBtn(serviceId, label) {
    var href = 'book.html' + (serviceId ? '?service=' + serviceId : '');
    return '<a class="chat-link-btn" href="' + href + '">' + (label || 'Open the booking page') + '</a>';
  }

  /* Order matters: checked top to bottom, and specific things (a named
     treatment) win over general ones (prices in general). */
  var INTENTS = [
    {
      key: 'emergency',
      match: ['in pain', 'hurt', 'hurts', 'ache', 'aches', 'toothache', 'emergency', 'swollen', 'swelling', 'bleeding', 'broke my tooth', 'broken tooth', 'chipped', 'knocked out', 'abscess'],
      reply: function () {
        return pick([
          '<p>I\'m sorry — tooth pain is miserable. We hold <strong>two emergency slots every weekday morning</strong> and they go fast, so please call us right now at <a href="' + PARKVIEW.phoneHref + '"><strong>' + PARKVIEW.phone + '</strong></a> rather than waiting on chat.</p><p>An emergency visit with an X-ray is $65, and that comes off the treatment if you go ahead the same day. If it\'s after hours, call anyway — the voicemail says which dentist is on call.</p>',
          '<p>That sounds like it can\'t wait. Please call <a href="' + PARKVIEW.phoneHref + '"><strong>' + PARKVIEW.phone + '</strong></a> — we keep emergency slots every weekday morning, and the on-call dentist covers nights and Sundays. Emergency visit + X-ray is $65, deducted from treatment if you go ahead the same day.</p>'
        ]);
      }
    },
    {
      key: 'whitening-price',
      match: ['whitening', 'whiten', 'yellow teeth', 'stained teeth'],
      reply: function () {
        return '<p>' + priceLine(serviceById('whitening')) + ', in the chair with Dr. Raman, about 90 minutes.</p><p>One honest note: she\'ll tell you at the consult how much lift your teeth will actually take. Some teeth won\'t go as white, and we\'d rather say that before you pay.</p>' + bookBtn('whitening', 'Book whitening');
      }
    },
    {
      key: 'implant-price',
      match: ['implant', 'implants'],
      reply: function () {
        return '<p>The <strong>implant consult is free</strong> — it includes a 3D scan and a written plan. The implant itself, with the crown, is <strong>from $3,200</strong>; most people land between $3,200 and $3,900 depending on whether a bone graft is needed. You\'ll know your number at the consult, not after.</p><p>Dr. Okafor does implants start to finish here.</p>' + bookBtn('implant-consult', 'Book a free implant consult');
      }
    },
    {
      key: 'braces',
      match: ['braces', 'orthodontics', 'orthodontist', 'straighten', 'invisalign', 'crooked teeth'],
      reply: function () {
        return '<p>Two answers, honestly: <strong>Invisalign — yes</strong>, that\'s Dr. Raman, and the consult is free. Full treatment runs from $3,800 depending on how much movement you need.</p><p><strong>Traditional braces — we refer out</strong> to Dr. Whitfield\'s orthodontics practice two blocks away. They\'re better at it than we\'d be, and we send your X-rays over free.</p>' + bookBtn('invisalign', 'Book a free Invisalign consult');
      }
    },
    {
      key: 'kids',
      match: ['kid', 'kids', 'child', 'children', 'toddler', 'my son', 'my daughter', 'pediatric', 'paediatric'],
      reply: function () {
        return '<p>We see kids from about age 3. ' + priceLine(serviceById('kids-cleaning')) + ', usually with Dr. Beckett — children ask for him by name, which we still find surprising. Parents can stay in the room the whole time.</p>' + bookBtn('kids-cleaning', 'Book a kids\' cleaning');
      }
    },
    {
      key: 'cleaning-price',
      match: ['cleaning', 'cleanings', 'cleaned', 'clean', 'checkup', 'check-up', 'check up', 'exam', 'exams'],
      reply: function () {
        return '<p>' + priceLine(serviceById('cleaning')) + ' — that\'s the full first visit: exam, cleaning, and X-rays, about an hour. If you only want the checkup without a cleaning it\'s $85.</p><p>Appointments are a proper 40 minutes, not a rushed fifteen.</p>' + bookBtn('cleaning', 'Book a cleaning');
      }
    },
    {
      key: 'repair-price',
      match: ['filling', 'fillings', 'crown', 'crowns', 'root canal', 'extraction', 'extractions', 'pull my tooth', 'pull a tooth', 'wisdom'],
      reply: function (text) {
        var bits = [];
        if (text.indexOf('filling') > -1) bits.push(priceLine(serviceById('filling')) + ' depending on size');
        if (text.indexOf('crown') > -1) bits.push(priceLine(serviceById('crown')) + ', porcelain, includes the temporary');
        if (text.indexOf('root canal') > -1) bits.push(priceLine(serviceById('root-canal')) + ' — front teeth lower, molars higher');
        if (text.indexOf('extraction') > -1 || text.indexOf('pull') > -1 || text.indexOf('wisdom') > -1) bits.push(priceLine(serviceById('extraction')) + ' — Dr. Okafor does these');
        if (!bits.length) bits.push('Repairs: fillings $180–$260, crowns $950, root canals from $780, extractions $220–$340');
        return '<p>' + bits.join('. ') + '.</p><p>Those are the cash prices. If something changes mid-treatment, we stop and re-quote before carrying on — house rule.</p><p><a href="services.html">See the full price list</a></p>';
      }
    },
    {
      key: 'prices-general',
      match: ['price', 'prices', 'cost', 'costs', 'how much', 'fee', 'fees', 'charge', 'charges'],
      reply: function () {
        return '<p>Happy to — the short version: cleaning &amp; exam <strong>$120</strong>, kids\' cleaning <strong>$75</strong>, fillings <strong>$180–$260</strong>, crowns <strong>$950</strong>, whitening <strong>$450</strong>, emergency visit <strong>$65</strong>. Implant and Invisalign consults are free.</p><p>The full list is on the <a href="services.html">services page</a> — same list that\'s pinned up at the desk. Or ask me about a specific treatment.</p>';
      }
    },
    {
      key: 'hours',
      match: ['hour', 'hours', 'open', 'opens', 'close', 'closed', 'closes', 'when are you', 'saturday', 'sunday', 'weekend'],
      reply: function () {
        var now = new Date();
        var today = PARKVIEW.hours[now.getDay()];
        var todayLine = !today
          ? 'We\'re closed today (Sunday).'
          : 'Today we\'re open ' + fmtTime(today.open) + ' – ' + fmtTime(today.close) + '.';
        return '<p>Our hours: <strong>Mon–Fri 8:00 AM – 6:00 PM, Saturday 9:00 AM – 2:00 PM, closed Sundays.</strong> ' + todayLine + '</p><p>We close for lunch 12:00–1:00 on weekdays, phones too.</p>';
      }
    },
    {
      key: 'insurance',
      match: ['insurance', 'delta', 'cigna', 'aetna', 'metlife', 'coverage', 'covered', 'plan', 'plans'],
      reply: function () {
        return '<p>We bill these directly: <strong>' + INSURERS.join(', ') + '</strong>. You just pay your share at the desk.</p><p>If yours isn\'t on the list, call us at ' + PARKVIEW.phone + ' before you book — we\'ll check your out-of-network coverage free and tell you honestly whether it\'s worth using.</p>';
      }
    },
    {
      key: 'parking',
      match: ['park', 'parking', 'garage', 'drive', 'driving'],
      reply: function () {
        return '<p>Use the <strong>city garage on 5th Street</strong> — two minutes\' walk. Bring your ticket to the front desk and we validate for 2 hours, which covers any appointment we\'ve ever run. There\'s metered parking on Treadwell too, but the garage is easier.</p>';
      }
    },
    {
      key: 'location',
      match: ['where', 'address', 'located', 'direction', 'directions', 'get there', 'get to you'],
      reply: function () {
        return '<p>We\'re at <strong>' + PARKVIEW.addressLines[0] + ', ' + PARKVIEW.addressLines[1] + '</strong> — east side of South Lamar, two blocks south of Barton Springs Rd, same building as the pharmacy. Look for the green door. The 3 and 300 buses stop right outside.</p>';
      }
    },
    {
      key: 'cancel-policy',
      match: ['cancel', 'reschedule', 'move my', 'change my appointment', 'cancellation', 'miss my'],
      reply: function () {
        return '<p>No problem — call us or reply to your confirmation text at least <strong>24 hours ahead</strong> and there\'s no charge. Inside 24 hours it\'s $40 because the slot sits empty, but if something real came up, tell us — we waive it most of the time.</p><p>To actually move a booking I\'ll need a human: ' + PARKVIEW.phone + ', or leave me your number here and we\'ll call you.</p>';
      }
    },
    {
      key: 'book',
      match: ['book', 'booking', 'appointment', 'appointments', 'schedule', 'see a dentist', 'visit'],
      reply: function () {
        return '<p>Easy — the booking page shows real availability for the next two weeks, Sundays excluded (we\'re closed). Pick a service, a day, a time, and we\'ll text you to confirm.</p>' + bookBtn(null, 'Open the booking page');
      }
    },
    {
      key: 'spanish',
      match: ['spanish', 'español', 'espanol', 'habla'],
      reply: function () {
        return '<p>Sí, hablamos español — Rosa at the front desk and Dr. Beckett both do. Mention it when you book and we\'ll make sure you\'re with the right people. Puede llamarnos al ' + PARKVIEW.phone + '.</p>';
      }
    },
    {
      key: 'human',
      startsLead: true,
      match: ['human', 'real person', 'call me', 'call back', 'callback', 'phone me', 'leave a message', 'message'],
      reply: function () {
        return '<p>Of course. I\'ll take a message and Rosa will call you back during opening hours. First — what\'s your name?</p>';
      }
    },
    {
      key: 'thanks',
      match: ['thank', 'thanks', 'great', 'perfect', 'awesome'],
      reply: function () {
        return pick([
          '<p>Any time. Anything else — prices, hours, booking — just ask.</p>',
          '<p>You\'re welcome. We\'re here until 6 most days if anything else comes up.</p>'
        ]);
      }
    },
    {
      key: 'greeting',
      match: ['hello', 'hi', 'hey', 'good morning', 'good afternoon'],
      reply: function () {
        return pick([
          '<p>Hello — welcome to Parkview. Ask me about prices, hours, insurance, or booking, and if I can\'t answer it I\'ll take a message for a human.</p>',
          '<p>Hi there. I can help with prices, opening hours, insurance, directions, or getting you booked in. What do you need?</p>'
        ]);
      }
    }
  ];

  // Whole-word matching. Plain substring search was a bug farm:
  // "gift cards" matched parking (car), "in person" matched kids (son),
  // "this" matched the greeting (hi). Plurals are listed explicitly.
  function keywordRegex(kw) {
    return new RegExp('\\b' + kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b');
  }

  function matchIntent(text) {
    var t = text.toLowerCase();
    for (var i = 0; i < INTENTS.length; i++) {
      for (var j = 0; j < INTENTS[i].match.length; j++) {
        if (keywordRegex(INTENTS[i].match[j]).test(t)) return INTENTS[i];
      }
    }
    return null;
  }

  return { matchIntent: matchIntent, INTENTS: INTENTS };
})();

/* ================= the widget ================= */

(function () {
  var root = document.getElementById('chat-root');
  if (!root) return;

  root.innerHTML =
    '<button class="chat-launcher" id="chat-launcher" aria-label="Chat with the front desk">' +
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-8.5 8.5c-1.5 0-3-.4-4.2-1.1L3 20l1.1-5.3A8.5 8.5 0 1 1 21 11.5z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>' +
      'Front desk chat</button>' +
    '<div class="chat-panel hidden" id="chat-panel" role="dialog" aria-label="Chat with Parkview Dental front desk">' +
      '<div class="chat-head"><div><div class="chat-title">Parkview front desk</div>' +
      '<div class="chat-sub">Rosa\'s team · replies in a few seconds</div></div>' +
      '<button class="chat-close" id="chat-close" aria-label="Close chat">×</button></div>' +
      '<div class="chat-body" id="chat-body"></div>' +
      '<div class="chat-quick" id="chat-quick"></div>' +
      '<form class="chat-form" id="chat-form">' +
        '<input id="chat-input" type="text" placeholder="Ask about prices, hours, booking…" autocomplete="off">' +
        '<button type="submit">Send</button></form>' +
    '</div>';

  var panel = document.getElementById('chat-panel');
  var launcher = document.getElementById('chat-launcher');
  var body = document.getElementById('chat-body');
  var input = document.getElementById('chat-input');
  var quick = document.getElementById('chat-quick');
  var greeted = false;
  var leadFlow = null; // { step: 'name'|'phone'|'message', data: {} }

  var QUICK = ['What does a cleaning cost?', 'Opening hours', 'Book an appointment', 'Do you take my insurance?', "I'm in pain"];

  function esc(s) {
    return s.replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function addMsg(html, who) {
    var div = document.createElement('div');
    div.className = 'msg ' + (who === 'user' ? 'msg-user' : 'msg-bot');
    div.innerHTML = html;
    body.appendChild(div);
    body.scrollTop = body.scrollHeight;
    return div;
  }
  function addUserMsg(text) { addMsg('<p>' + esc(text) + '</p>', 'user'); }

  function showTyping() {
    var div = document.createElement('div');
    div.className = 'msg msg-bot msg-typing';
    div.innerHTML = '<span></span><span></span><span></span>';
    body.appendChild(div);
    body.scrollTop = body.scrollHeight;
    return div;
  }

  function botReply(html) {
    var typing = showTyping();
    // Rosa types fast but not instantly; longer answers take a beat longer
    var delay = 750 + Math.min(html.length * 2.2, 900);
    setTimeout(function () {
      typing.remove();
      addMsg(html, 'bot');
    }, delay);
  }

  /* ---------- message-taking (lead) flow ---------- */

  function handleLeadStep(text) {
    if (/^(cancel|never mind|stop)$/i.test(text.trim())) {
      leadFlow = null;
      botReply('<p>No problem — message cancelled. Anything else I can help with?</p>');
      return;
    }
    if (leadFlow.step === 'name') {
      leadFlow.data.name = text.trim();
      leadFlow.step = 'phone';
      botReply('<p>Thanks, ' + esc(text.trim().split(' ')[0]) + '. What\'s the best number to reach you on?</p>');
    } else if (leadFlow.step === 'phone') {
      var digits = text.replace(/\D/g, '');
      if (digits.length < 10) {
        botReply('<p>That number looks a bit short — could you check it and send it again? Or type "cancel" to stop.</p>');
        return;
      }
      leadFlow.data.phone = text.trim();
      leadFlow.step = 'message';
      botReply('<p>Got it. Last thing — what should we tell Rosa it\'s about?</p>');
    } else if (leadFlow.step === 'message') {
      leadFlow.data.message = text.trim();
      var lead = addLead({
        name: leadFlow.data.name,
        phone: leadFlow.data.phone,
        message: 'Left in the website chat: ' + leadFlow.data.message,
        source: 'chat'
      });
      leadFlow = null;
      botReply('<p>Done — your message is with the front desk and we\'ll call <strong>' + esc(lead.phone) + '</strong> back during opening hours (Mon–Fri 8–6, Sat 9–2). If it turns into pain in the meantime, don\'t wait on us: ' + PARKVIEW.phone + '.</p>');
    }
  }

  /* ---------- wiring ---------- */

  var unknownCount = 0;
  function handleUserText(raw) {
    var text = raw.trim();
    if (!text) return;
    addUserMsg(text);

    if (leadFlow) { handleLeadStep(text); return; }

    var intent = ChatKB.matchIntent(text);
    if (intent) {
      unknownCount = 0;
      if (intent.startsLead) leadFlow = { step: 'name', data: {} };
      botReply(intent.reply(text.toLowerCase()));
    } else {
      unknownCount++;
      if (unknownCount >= 2) {
        leadFlow = { step: 'name', data: {} };
        botReply('<p>I don\'t want to guess at that and get it wrong. Let me take a message instead — Rosa will call you back with a real answer. What\'s your name? <span style="color:var(--ink-soft)">(or type "cancel")</span></p>');
      } else {
        botReply('<p>Hmm, I\'m not sure about that one — I\'m a simple front-desk chat and I\'d rather not make something up. I can help with <strong>prices, hours, insurance, parking, directions, booking, or cancellations</strong>. Or type <strong>"leave a message"</strong> and a human will call you back.</p>');
      }
    }
  }

  document.getElementById('chat-form').addEventListener('submit', function (ev) {
    ev.preventDefault();
    var v = input.value;
    input.value = '';
    handleUserText(v);
  });

  QUICK.forEach(function (q) {
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = q;
    b.addEventListener('click', function () { handleUserText(q); });
    quick.appendChild(b);
  });

  launcher.addEventListener('click', function () {
    panel.classList.remove('hidden');
    launcher.classList.add('hidden');
    if (!greeted) {
      greeted = true;
      botReply('<p>Hi, this is the Parkview front desk chat. I can answer questions about <strong>prices, hours, insurance, and booking</strong> — and take a message for a human when I can\'t. What do you need?</p>');
    }
    input.focus();
  });
  document.getElementById('chat-close').addEventListener('click', function () {
    panel.classList.add('hidden');
    launcher.classList.remove('hidden');
  });
})();

// node tests reach the matcher here; browsers ignore this
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { matchIntent: ChatKB.matchIntent };
}
