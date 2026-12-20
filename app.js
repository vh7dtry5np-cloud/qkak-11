(() => {
  'use strict';

  const LS_SETTINGS = 'lingyi-translator-settings-v1';
  const LS_HISTORY = 'lingyi-translator-history-v1';
  const $ = (id) => document.getElementById(id);

  const DEFAULT_SETTINGS = {
    themeMode: 'light',
    accent: '#5b6cff',
    bgMode: 'aurora',
    glassBlur: 22,
    glassOpacity: 58,
    radius: 22,
    fontSize: 16,
    fontFamily: 'system',
    customCss: '',
    engine: 'google',
    style: 'auto',
    autoTranslate: true,
    debounce: 600,
    showAlternatives: true,
    showAmbiguity: true,
    dictionaryLookup: true,
    glossaryReplace: false,
    autoSpeak: false,
    saveHistory: true,
    historyLimit: 100,
    defaultSource: 'auto',
    defaultTarget: 'zh-CN',
    customLanguages: [],
    glossary: [],
    favorites: [],
    mymemoryEmail: '',
    libreEndpoint: 'https://libretranslate.com',
    libreKey: '',
    openaiBase: 'https://api.openai.com/v1',
    openaiKey: '',
    openaiModel: 'gpt-4o-mini',
    openaiPrompt: '',
    deeplEndpoint: '',
    deeplKey: ''
  };

  const AUTO_OPTION = { code: 'auto', zh: '自动检测', native: 'Auto detect', flag: '🌐' };
  const ENGINE_LABELS = {
    google: 'Google GTX · 免费',
    mymemory: 'MyMemory · 免费',
    libre: 'LibreTranslate',
    openai: '自定义 AI',
    deepl: 'DeepL 兼容代理'
  };

  const LOCAL_AMBIGUITY = {
    bank: 'bank 可表示“银行”或“河岸”：金融语境通常是银行，河流/地理语境可能是河岸。',
    book: 'book 可作名词“书”，也可作动词“预订”；如 book a room 是预订房间。',
    date: 'date 可指“日期”“约会”或“枣椰果”，需结合语境。',
    like: 'like 可作动词“喜欢”，也可作介词“像……一样”，还可作名词“喜好”。',
    right: 'right 可表示“正确的”“右边”“权利”，也可作副词“正好/向右”。',
    bear: 'bear 可指动物“熊”，也可作动词“忍受、承担、生育”。',
    spring: 'spring 可指“春天”“泉水”“弹簧”或动词“跳跃”。',
    match: 'match 可指“比赛”“火柴”“匹配”，也可作动词“相配”。',
    mean: 'mean 可作动词“意思是/意味着”，形容词“刻薄的/平均的”，名词“平均值”。',
    present: 'present 可作名词“礼物/现在”，形容词“在场的/当前的”，动词“呈现/颁发”。',
    fine: 'fine 可表示“好的”“精细的”“罚款”，也可作动词“处以罚款”。',
    watch: 'watch 可作名词“手表/观看”，也可作动词“观看/看守”。',
    crane: 'crane 可指“鹤”或“起重机”，也可作动词“伸长脖子”。',
    orange: 'orange 可指“橙子”“橙色”，也可作形容词“橙色的”。',
    plain: 'plain 可表示“朴素的”“清楚的”，也可作名词“平原”。',
    意思: '中文“意思”可指含义、意图、情趣或礼节性表示；“小意思”“没意思”“意思一下”需按语境理解。',
    方便: '“方便”可表示便利，也可委婉指如厕；“方便的时候”通常指有空。',
    随便: '“随便”可表示随意、不拘束，也可能表示“不认真、马虎”，语气差异明显。',
    加油: '“加油”可用于鼓励、给车辆/设备加注燃料，也可在比赛中助威。',
    麻烦: '“麻烦”可作名词“麻烦事”、形容词“繁琐”或动词“打扰/劳驾”。',
    便宜: '“便宜”可表示价格低，也可表示“占了便宜”或“使得到好处”，贬义语境需注意。',
    东西: '“东西”可指物品，也可指方向（东边和西边），口语中还可能带亲昵或贬义。',
    行: '“行”可表示可以、行走、一行/行列，也可指行业或能力；读音和词性不同。',
    好: '“好”可表示优秀、友好、完成、容易，也可表示“很”或反话，需结合语气。',
    会: '“会”可表示能够、将会、聚会/会议，也可作名词“会”。',
    问题: '“问题”可指疑问、难题、故障或麻烦，不一定都是需要回答的问句。'
  };

  const LANGUAGE_NOTES = {
    ja: '日语存在敬语、简体/礼貌体、性别与上下级关系差异；「あなた」在日常口语中可能显得生硬，称呼应按关系调整。',
    ko: '韩语有敬语、平阶、哈体等语体差异，称呼、年龄和上下关系会影响译文选择。',
    mn: '蒙古语存在格、敬语和方言差异，书面语与口语、正式与非正式表达可能不同。',
    ar: '阿拉伯语有性别、数、敬称和方言差异；现代标准阿拉伯语与海湾、埃及等方言不宜混用。',
    'zh-CN': '中文语气词、量词、多音字和上下文可能造成歧义；“方便、意思、随便、加油”等表达尤其需要场景判断。',
    'zh-TW': '繁体中文在台湾、香港等地的常用词和语气可能不同，例如“软体/软件”“网路/网络”。',
    en: '英语多义词、词性、英式/美式拼写和正式程度可能改变含义；短单词尤其需要上下文。'
  };

  function safeParse(raw, fallback) {
    try { return raw ? JSON.parse(raw) : fallback; } catch (e) { return fallback; }
  }

  function loadSettings() {
    const parsed = safeParse(localStorage.getItem(LS_SETTINGS), {});
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      customLanguages: Array.isArray(parsed.customLanguages) ? parsed.customLanguages : [],
      glossary: Array.isArray(parsed.glossary) ? parsed.glossary : [],
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : []
    };
  }

  function loadHistory() {
    const parsed = safeParse(localStorage.getItem(LS_HISTORY), []);
    return Array.isArray(parsed) ? parsed : [];
  }

  let settings = loadSettings();
  let history = loadHistory();
  const state = {
    source: settings.defaultSource || 'auto',
    target: settings.defaultTarget || 'zh-CN',
    abortController: null,
    currentResult: null,
    autoTimer: null
  };

  function saveSettings() {
    localStorage.setItem(LS_SETTINGS, JSON.stringify(settings));
  }

  function saveHistory() {
    localStorage.setItem(LS_HISTORY, JSON.stringify(history.slice(0, settings.historyLimit || 100)));
  }

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }

  function getLanguages() {
    const base = window.TRANSLATOR_LANGUAGES || [];
    const custom = settings.customLanguages || [];
    const map = new Map();
    [...base, ...custom].forEach((lang) => {
      if (lang && lang.code) map.set(lang.code, { ...lang });
    });
    return [...map.values()];
  }

  function getLang(code) {
    if (!code || code === 'auto') return null;
    return getLanguages().find((l) => l.code === code) || null;
  }

  function langName(code) {
    if (code === 'auto') return '自动检测';
    const lang = getLang(code);
    return lang ? lang.zh : code;
  }

  function langNative(code) {
    if (code === 'auto') return 'Auto detect';
    const lang = getLang(code);
    return lang ? (lang.native || lang.code) : code;
  }

  function langFlag(code) {
    if (code === 'auto') return '🌐';
    const lang = getLang(code);
    return lang ? (lang.flag || '🌐') : '🌐';
  }

  function toast(message, type = 'info', duration = 2600) {
    const wrap = $('toastWrap');
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = message;
    wrap.appendChild(el);
    window.setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity .25s ease';
      window.setTimeout(() => el.remove(), 280);
    }, duration);
  }

  function setStatus(message, loading = false) {
    const line = $('statusLine');
    if (loading) {
      line.innerHTML = `<span class="spinner"></span><span>${escapeHtml(message)}</span>`;
    } else {
      line.textContent = message;
    }
  }

  function updateCharCounts() {
    const source = $('sourceText').value || '';
    const result = $('resultText').value || '';
    $('charCount').textContent = `${source.length} 字符`;
    $('resultCharCount').textContent = `${result.length} 字符`;
  }

  function updateEngineBadge() {
    $('engineBadge').textContent = ENGINE_LABELS[settings.engine] || settings.engine;
  }

  /* ========== 外观与设置应用 ========== */
  function applyAppearance() {
    const mode = settings.themeMode;
    const resolved = mode === 'auto'
      ? (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
      : mode;
    document.documentElement.dataset.theme = resolved;
    document.documentElement.dataset.bg = settings.bgMode || 'aurora';

    const root = document.documentElement.style;
    root.setProperty('--accent', settings.accent);
    root.setProperty('--accent-2', `color-mix(in srgb, ${settings.accent} 58%, #9b5cff)`);
    root.setProperty('--accent-soft', `color-mix(in srgb, ${settings.accent} 14%, transparent)`);
    root.setProperty('--glass-blur', `${settings.glassBlur}px`);
    root.setProperty('--radius', `${settings.radius}px`);
    root.setProperty('--font-size', `${settings.fontSize}px`);

    const op = Number(settings.glassOpacity) / 100;
    if (resolved === 'dark') {
      root.setProperty('--glass', `rgba(17, 24, 39, ${op})`);
      root.setProperty('--glass-strong', `rgba(22, 30, 48, ${Math.min(0.94, op + 0.18)})`);
    } else {
      root.setProperty('--glass', `rgba(255, 255, 255, ${op})`);
      root.setProperty('--glass-strong', `rgba(255, 255, 255, ${Math.min(0.94, op + 0.18)})`);
    }

    const fontMap = {
      system: `-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif`,
      noto: `"Inter", "Noto Sans SC", -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif`,
      serif: `"Noto Serif SC", "Songti SC", "SimSun", Georgia, "Times New Roman", serif`,
      mono: `"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`
    };
    root.setProperty('--font-family', fontMap[settings.fontFamily] || fontMap.system);

    let styleEl = $('customCssStyle');
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'customCssStyle';
      document.head.appendChild(styleEl);
    }
    styleEl.textContent = settings.customCss || '';

    $('glassBlurValue').textContent = `${settings.glassBlur}px`;
    $('glassOpacityValue').textContent = `${settings.glassOpacity}%`;
    $('radiusValue').textContent = `${settings.radius}px`;
    $('fontSizeValue').textContent = `${settings.fontSize}px`;
    $('debounceValue').textContent = `${settings.debounce}ms`;
    $('historyLimitValue').textContent = `${settings.historyLimit}`;

    document.querySelectorAll('#themeMode [data-theme-value]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.themeValue === settings.themeMode);
    });
    document.querySelectorAll('#bgMode [data-bg-value]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.bgValue === settings.bgMode);
    });
    document.querySelectorAll('#accentColor .color-dot').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.accent.toLowerCase() === String(settings.accent).toLowerCase());
    });
  }

  function applySettings() {
    applyAppearance();
    $('engineSelect').value = settings.engine;
    $('engineSelectSettings').value = settings.engine;
    $('autoTranslateToggle').checked = !!settings.autoTranslate;
    $('autoTranslate').checked = !!settings.autoTranslate;
    $('showAlternatives').checked = !!settings.showAlternatives;
    $('showAmbiguity').checked = !!settings.showAmbiguity;
    $('dictionaryLookup').checked = !!settings.dictionaryLookup;
    $('glossaryReplace').checked = !!settings.glossaryReplace;
    $('autoSpeak').checked = !!settings.autoSpeak;
    $('saveHistory').checked = !!settings.saveHistory;
    $('styleSelect').value = settings.style;
    $('fontFamilySelect').value = settings.fontFamily;
    $('mymemoryEmail').value = settings.mymemoryEmail || '';
    $('libreEndpoint').value = settings.libreEndpoint || '';
    $('libreKey').value = settings.libreKey || '';
    $('openaiBase').value = settings.openaiBase || '';
    $('openaiKey').value = settings.openaiKey || '';
    $('openaiModel').value = settings.openaiModel || '';
    $('openaiPrompt').value = settings.openaiPrompt || '';
    $('deeplEndpoint').value = settings.deeplEndpoint || '';
    $('deeplKey').value = settings.deeplKey || '';
    $('customCss').value = settings.customCss || '';
    updateEngineBadge();
    applyInsightVisibility();
  }

  function populateSettings() {
    $('glassBlur').value = settings.glassBlur;
    $('glassOpacity').value = settings.glassOpacity;
    $('radiusRange').value = settings.radius;
    $('fontSizeRange').value = settings.fontSize;
    $('debounceRange').value = settings.debounce;
    $('historyLimit').value = settings.historyLimit;
    populateDefaultSelects();
    renderGlossary();
    renderCustomLanguages();
    applySettings();
  }

  function populateDefaultSelects() {
    const source = $('defaultSource');
    const target = $('defaultTarget');
    const languages = getLanguages();
    source.innerHTML = `<option value="auto">自动检测</option>` + languages.map((l) => `<option value="${escapeHtml(l.code)}">${escapeHtml(l.zh)} · ${escapeHtml(l.native || l.code)}</option>`).join('');
    target.innerHTML = languages.map((l) => `<option value="${escapeHtml(l.code)}">${escapeHtml(l.zh)} · ${escapeHtml(l.native || l.code)}</option>`).join('');
    source.value = settings.defaultSource || 'auto';
    target.value = settings.defaultTarget || 'zh-CN';
  }

  /* ========== 语言下拉 ========== */
  function renderLangList(side) {
    const isSource = side === 'source';
    const listEl = $(isSource ? 'sourceLangList' : 'targetLangList');
    const searchEl = $(isSource ? 'sourceLangSearch' : 'targetLangSearch');
    const selected = isSource ? state.source : state.target;
    const query = (searchEl.value || '').trim().toLowerCase();
    let items = getLanguages();

    if (query) {
      items = items.filter((l) => `${l.code} ${l.zh} ${l.native || ''}`.toLowerCase().includes(query));
    } else {
      items.sort((a, b) => {
        const score = (l) => (settings.favorites.includes(l.code) ? 2 : 0) + (l.popular ? 1 : 0);
        const diff = score(b) - score(a);
        return diff !== 0 ? diff : a.zh.localeCompare(b.zh, 'zh-CN');
      });
    }

    if (isSource && (!query || `自动检测 auto detect`.includes(query))) {
      items = [AUTO_OPTION, ...items.filter((l) => l.code !== 'auto')];
    }

    listEl.innerHTML = '';
    if (!items.length) {
      const empty = document.createElement('div');
      empty.className = 'lang-empty';
      empty.textContent = '没有匹配语言，可在设置中追加自定义语言代码。';
      listEl.appendChild(empty);
      return;
    }

    items.forEach((lang) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `lang-option${lang.code === selected ? ' active' : ''}`;
      btn.dataset.code = lang.code;
      const fav = settings.favorites.includes(lang.code);
      btn.innerHTML = `
        <span class="lang-flag">${escapeHtml(lang.flag || '🌐')}</span>
        <span class="lang-option-text">
          <strong>${escapeHtml(lang.zh)}</strong>
          <small>${escapeHtml(lang.native || lang.code)}</small>
        </span>
        <span class="fav-btn" role="button" aria-label="收藏 ${escapeHtml(lang.zh)}">${fav ? '⭐' : '☆'}</span>
      `;
      btn.addEventListener('click', (event) => {
        if (event.target.closest('.fav-btn')) {
          toggleFavorite(lang.code);
          return;
        }
        setLanguage(side, lang.code);
        closeLangDropdown(side);
      });
      listEl.appendChild(btn);
    });
  }

  function updateLangButton(side) {
    const isSource = side === 'source';
    const code = isSource ? state.source : state.target;
    $(isSource ? 'sourceLangFlag' : 'targetLangFlag').textContent = langFlag(code);
    $(isSource ? 'sourceLangName' : 'targetLangName').textContent = langName(code);
    $(isSource ? 'sourceLangNative' : 'targetLangNative').textContent = langNative(code);
  }

  function updateLangHints() {
    $('sourceLangHint').textContent = `源语言：${langName(state.source)}`;
    $('resultLangHint').textContent = `目标语言：${langName(state.target)}`;
  }

  function openLangDropdown(side) {
    closeLangDropdown(side === 'source' ? 'target' : 'source');
    const select = $(side === 'source' ? 'sourceLangSelect' : 'targetLangSelect');
    select.classList.add('open');
    const button = $(side === 'source' ? 'sourceLangButton' : 'targetLangButton');
    button.setAttribute('aria-expanded', 'true');
    renderLangList(side);
    window.setTimeout(() => $(side === 'source' ? 'sourceLangSearch' : 'targetLangSearch').focus(), 30);
  }

  function closeLangDropdown(side) {
    const select = $(side === 'source' ? 'sourceLangSelect' : 'targetLangSelect');
    select.classList.remove('open');
    const button = $(side === 'source' ? 'sourceLangButton' : 'targetLangButton');
    button.setAttribute('aria-expanded', 'false');
  }

  function setLanguage(side, code) {
    if (side === 'target' && code === 'auto') code = 'zh-CN';
    if (side === 'source') state.source = code;
    else state.target = code;
    updateLangButton(side);
    updateLangHints();
    renderLangList(side);
    if (settings.autoTranslate && $('sourceText').value.trim()) scheduleTranslate();
  }

  function toggleFavorite(code) {
    const idx = settings.favorites.indexOf(code);
    if (idx >= 0) settings.favorites.splice(idx, 1);
    else settings.favorites.push(code);
    saveSettings();
    renderLangList('source');
    renderLangList('target');
    toast(idx >= 0 ? '已取消常用语言' : '已加入常用语言', 'success');
  }

  function setupLanguageSelect(side) {
    const button = $(side === 'source' ? 'sourceLangButton' : 'targetLangButton');
    const search = $(side === 'source' ? 'sourceLangSearch' : 'targetLangSearch');
    button.addEventListener('click', () => {
      const select = $(side === 'source' ? 'sourceLangSelect' : 'targetLangSelect');
      if (select.classList.contains('open')) closeLangDropdown(side);
      else openLangDropdown(side);
    });
    search.addEventListener('input', () => renderLangList(side));
    search.addEventListener('click', (e) => e.stopPropagation());
  }

  function swapLanguages() {
    const oldSource = state.source;
    const oldTarget = state.target;
    if (oldSource === 'auto') {
      state.source = oldTarget;
      state.target = 'en';
    } else {
      state.source = oldTarget;
      state.target = oldSource;
    }
    const result = $('resultText').value;
    if (result.trim()) {
      $('sourceText').value = result;
      $('resultText').value = '';
      updateCharCounts();
    }
    updateLangButton('source');
    updateLangButton('target');
    updateLangHints();
    renderLangList('source');
    renderLangList('target');
    if (settings.autoTranslate && $('sourceText').value.trim()) scheduleTranslate();
  }

  /* ========== 翻译引擎 ========== */
  function applyGlossary(text) {
    let output = text;
    const entries = [...(settings.glossary || [])]
      .filter((g) => g && g.source && g.target)
      .sort((a, b) => b.source.length - a.source.length);
    entries.forEach((g) => {
      const escaped = g.source.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      output = output.replace(new RegExp(escaped, 'gi'), g.target);
    });
    return output;
  }

  function chunkTextByBytes(text, maxBytes = 450) {
    const chunks = [];
    let current = '';
    const pushCurrent = () => { if (current) chunks.push(current); current = ''; };
    const append = (piece) => {
      if (new TextEncoder().encode(current + piece).length <= maxBytes) {
        current += piece;
        return;
      }
      pushCurrent();
      if (new TextEncoder().encode(piece).length <= maxBytes) {
        current = piece;
      } else {
        let buffer = '';
        for (const ch of piece) {
          if (new TextEncoder().encode(buffer + ch).length > maxBytes) {
            chunks.push(buffer);
            buffer = ch;
          } else buffer += ch;
        }
        current = buffer;
      }
    };
    text.split(/(\n)/).forEach((part) => append(part));
    pushCurrent();
    return chunks.length ? chunks : [text];
  }

  async function translateGoogle(text, source, target, signal) {
    const sl = source === 'auto' ? 'auto' : source;
    const params = new URLSearchParams();
    params.set('client', 'gtx');
    params.append('dt', 't');
    params.append('dt', 'bd');
    params.append('dt', 'md');
    params.set('sl', sl);
    params.set('tl', target);
    params.set('q', text);
    let url = 'https://translate.googleapis.com/translate_a/single';
    const options = text.length > 1200
      ? { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: params, signal }
      : { method: 'GET', signal };
    if (text.length <= 1200) url += `?${params.toString()}`;
    const res = await fetch(url, options);
    if (!res.ok) throw new Error(`Google HTTP ${res.status}`);
    const data = await res.json();
    const translated = (data[0] || []).map((seg) => seg[0] || '').join('');
    return {
      text: translated,
      detected: data[2] || (source === 'auto' ? '' : source),
      dictionary: parseGoogleDictionary(data),
      alternatives: []
    };
  }

  function parseGoogleDictionary(data) {
    const out = [];
    if (!Array.isArray(data[1])) return out;
    data[1].forEach((group) => {
      if (!Array.isArray(group)) return;
      const pos = group[0] || '';
      const words = Array.isArray(group[1]) ? group[1] : [];
      words.slice(0, 4).forEach((word) => {
        out.push({ pos, definition: typeof word === 'string' ? word : JSON.stringify(word) });
      });
    });
    return out;
  }

  async function translateMyMemory(text, source, target, signal) {
    const langpair = `${source === 'auto' ? 'autodetect' : source}|${target}`;
    const chunks = chunkTextByBytes(text, 450);
    const parts = [];
    const alternatives = [];
    let detected = '';
    for (const chunk of chunks) {
      const params = new URLSearchParams({ q: chunk, langpair });
      if (settings.mymemoryEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(settings.mymemoryEmail)) {
        params.set('de', settings.mymemoryEmail);
      }
      const res = await fetch(`https://api.mymemory.translated.net/get?${params.toString()}`, { signal });
      if (!res.ok) throw new Error(`MyMemory HTTP ${res.status}`);
      const data = await res.json();
      if (data.responseStatus !== 200) throw new Error(data.responseDetails || `MyMemory HTTP ${data.responseStatus}`);
      const translated = data.responseData?.translatedText || '';
      if (/^MYMEMORY WARNING/i.test(translated)) throw new Error(translated);
      parts.push(translated);
      detected = data.responseData?.detectedLanguage || detected;
      (data.matches || []).forEach((m) => {
        if (m && m.translation && m.translation !== translated) alternatives.push(m.translation);
      });
    }
    return {
      text: parts.join(''),
      detected,
      dictionary: [],
      alternatives: [...new Set(alternatives)].slice(0, 6)
    };
  }

  function libreSourceCode(code) {
    if (code === 'auto') return 'auto';
    return window.TRANSLATOR_LIBRE_MAP?.[code] || code;
  }

  async function translateLibre(text, source, target, signal) {
    let endpoint = (settings.libreEndpoint || 'https://libretranslate.com').replace(/\/+$/, '');
    if (!/\/translate$/.test(endpoint)) endpoint += '/translate';
    const body = {
      q: text,
      source: libreSourceCode(source),
      target: libreSourceCode(target),
      format: 'text',
      alternatives: 3
    };
    if (settings.libreKey) body.api_key = settings.libreKey;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal
    });
    if (!res.ok) throw new Error(`LibreTranslate HTTP ${res.status}`);
    const data = await res.json();
    if (data.error) throw new Error(data.error);
    return {
      text: data.translatedText || '',
      detected: data.detectedLanguage?.language || '',
      dictionary: [],
      alternatives: Array.isArray(data.alternatives) ? data.alternatives : []
    };
  }

  function buildAIUserMessage(text, source, target) {
    const sourceName = source === 'auto' ? '自动检测的源语言' : langName(source);
    const targetName = langName(target);
    const styleLabel = {
      auto: '自动判断最合适的风格',
      standard: '标准自然',
      spoken: '口语化',
      formal: '正式书面',
      business: '商务',
      technical: '技术文档',
      literary: '文学化',
      concise: '简洁直译'
    }[settings.style] || '标准自然';
    const glossary = (settings.glossary || [])
      .filter((g) => g.source && g.target)
      .map((g) => `- ${g.source} => ${g.target}`)
      .join('\n');
    return [
      `请将以下文本从${sourceName}翻译为${targetName}。`,
      `翻译风格：${styleLabel}。`,
      glossary ? `术语表（必须优先遵守）：\n${glossary}` : '',
      '请严格返回 JSON，不要输出 JSON 以外的内容：',
      '{"translation":"主译文","alternatives":["备选译法1"],"ambiguity":"说明多义、歧义、语体、敬语、文化语境或不确定点；若无明显歧义，说明未发现明显歧义。","detectedLanguage":"源语言"}',
      `待翻译文本：\n"""\n${text}\n"""`
    ].filter(Boolean).join('\n');
  }

  function parseAIJson(content) {
    const cleaned = String(content || '').replace(/```json/gi, '').replace(/```/g, '').trim();
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start >= 0 && end > start) {
      try { return JSON.parse(cleaned.slice(start, end + 1)); } catch (e) { /* fallthrough */ }
    }
    return { translation: cleaned, alternatives: [], ambiguity: '' };
  }

  async function translateOpenAI(text, source, target, signal) {
    if (!settings.openaiKey) throw new Error('请先在设置中填写 OpenAI 兼容 API Key。');
    let base = (settings.openaiBase || 'https://api.openai.com/v1').replace(/\/+$/, '');
    let endpoint = base.endsWith('/chat/completions') ? base : `${base}/chat/completions`;
    const systemPrompt = settings.openaiPrompt || `你是专业翻译与语境分析助手。请翻译用户文本，并严格返回 JSON：
{
  "translation": "主译文",
  "alternatives": ["备选译法1", "备选译法2"],
  "ambiguity": "说明多义、歧义、语体、敬语、文化语境或不确定点；若无明显歧义，说明未发现明显歧义。",
  "detectedLanguage": "源语言"
}
不要输出 JSON 以外的内容。若文本有多个含义，优先给出最符合语境的主译文，并列出其他可能。`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${settings.openaiKey}`
      },
      body: JSON.stringify({
        model: settings.openaiModel || 'gpt-4o-mini',
        temperature: 0.2,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: buildAIUserMessage(text, source, target) }
        ]
      }),
      signal
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`AI 接口 HTTP ${res.status} ${errText.slice(0, 160)}`);
    }
    const data = await res.json();
    const content = data.choices?.[0]?.message?.content || '';
    const parsed = parseAIJson(content);
    return {
      text: parsed.translation || content,
      detected: parsed.detectedLanguage || '',
      dictionary: [],
      alternatives: Array.isArray(parsed.alternatives) ? parsed.alternatives : [],
      ambiguity: parsed.ambiguity || ''
    };
  }

  function deeplCode(code, isTarget = false) {
    const map = {
      'zh-CN': 'ZH', 'zh-TW': 'ZH', 'en': isTarget ? 'EN-US' : 'EN', 'pt': isTarget ? 'PT-PT' : 'PT',
      'no': 'NB', 'ja': 'JA', 'ko': 'KO', 'fr': 'FR', 'es': 'ES', 'de': 'DE', 'it': 'IT',
      'ru': 'RU', 'ar': 'AR', 'hi': 'HI', 'th': 'TH', 'vi': 'VI', 'id': 'ID', 'ms': 'MS',
      'tr': 'TR', 'nl': 'NL', 'pl': 'PL', 'sv': 'SV', 'da': 'DA', 'fi': 'FI', 'el': 'EL',
      'he': 'HE', 'fa': 'FA', 'uk': 'UK', 'cs': 'CS', 'sk': 'SK', 'hu': 'HU', 'ro': 'RO',
      'bg': 'BG', 'hr': 'HR', 'sr': 'SR', 'sl': 'SL', 'lt': 'LT', 'lv': 'LV', 'et': 'ET'
    };
    return map[code] || code.toUpperCase();
  }

  async function translateDeepL(text, source, target, signal) {
    if (!settings.deeplEndpoint) throw new Error('请填写 DeepL 兼容代理地址；官方接口通常不允许浏览器直接跨域调用。');
    const endpoint = settings.deeplEndpoint.replace(/\/+$/, '');
    const body = {
      text: [text],
      target_lang: deeplCode(target, true)
    };
    if (source !== 'auto') body.source_lang = deeplCode(source, false);
    const headers = { 'Content-Type': 'application/json' };
    if (settings.deeplKey) headers.Authorization = `DeepL-Auth-Key ${settings.deeplKey}`;
    const res = await fetch(endpoint, { method: 'POST', headers, body: JSON.stringify(body), signal });
    if (!res.ok) throw new Error(`DeepL 代理 HTTP ${res.status}`);
    const data = await res.json();
    const translation = data.translations?.[0]?.text || '';
    if (!translation) throw new Error('DeepL 代理未返回译文。');
    return {
      text: translation,
      detected: data.translations?.[0]?.detected_source_language || '',
      dictionary: [],
      alternatives: []
    };
  }

  async function callEngine(engine, sendText, originalText, signal) {
    if (engine === 'google') return translateGoogle(sendText, state.source, state.target, signal);
    if (engine === 'mymemory') return translateMyMemory(sendText, state.source, state.target, signal);
    if (engine === 'libre') return translateLibre(sendText, state.source, state.target, signal);
    if (engine === 'openai') return translateOpenAI(originalText, state.source, state.target, signal);
    if (engine === 'deepl') return translateDeepL(originalText, state.source, state.target, signal);
    throw new Error(`未知引擎：${engine}`);
  }

  /* ========== 词典与歧义 ========== */
  async function lookupEnglishDictionary(word, signal) {
    const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`, { signal });
    if (!res.ok) throw new Error(`Dictionary HTTP ${res.status}`);
    const data = await res.json();
    const out = [];
    if (!Array.isArray(data)) return out;
    data.slice(0, 2).forEach((entry) => {
      (entry.meanings || []).slice(0, 3).forEach((meaning) => {
        const def = meaning.definitions?.[0];
        if (def) {
          out.push({
            pos: meaning.partOfSpeech || '',
            definition: def.definition || '',
            example: def.example || ''
          });
        }
      });
    });
    return out;
  }

  function getLocalAmbiguity(text) {
    const lower = text.toLowerCase().trim();
    const notes = [];
    Object.entries(LOCAL_AMBIGUITY).forEach(([key, note]) => {
      if (lower.includes(key.toLowerCase())) notes.push(note);
    });
    const sourceNote = LANGUAGE_NOTES[state.source];
    const targetNote = LANGUAGE_NOTES[state.target];
    if (sourceNote && !notes.includes(sourceNote)) notes.push(sourceNote);
    if (targetNote && !notes.includes(targetNote)) notes.push(targetNote);
    return notes.slice(0, 3);
  }

  function applyInsightVisibility() {
    const ambiguityCard = $('ambiguityContent').closest('.insight-card');
    const alternativesCard = $('alternativesContent').closest('.insight-card');
    ambiguityCard.style.display = settings.showAmbiguity ? '' : 'none';
    alternativesCard.style.display = settings.showAlternatives ? '' : 'none';
  }

  function renderAmbiguity(result) {
    const container = $('ambiguityContent');
    const blocks = [];
    const localNotes = getLocalAmbiguity($('sourceText').value);
    localNotes.forEach((note) => blocks.push(`<p>${escapeHtml(note)}</p>`));
    if (result.ambiguity) blocks.push(`<p>${escapeHtml(result.ambiguity).replace(/\n/g, '<br>')}</p>`);
    if (Array.isArray(result.dictionary) && result.dictionary.length) {
      blocks.push('<div class="dictionary-block">');
      result.dictionary.slice(0, 6).forEach((item) => {
        blocks.push(`
          <div class="alt-item">
            <div class="alt-text">
              <div class="dict-word">${escapeHtml(item.pos ? `${item.pos} · ` : '')}释义</div>
              <div class="dict-meaning">${escapeHtml(item.definition || '')}</div>
              ${item.example ? `<div class="dict-example">例：${escapeHtml(item.example)}</div>` : ''}
            </div>
          </div>`);
      });
      blocks.push('</div>');
    }
    if (!blocks.length) {
      container.innerHTML = `<div class="empty-note">当前接口未返回额外释义。免费机器翻译通常只给出一个主译文；多义词、敬语、俚语和文化语境建议切换到自定义 AI 引擎获取更完整说明。</div>`;
    } else {
      container.innerHTML = blocks.join('');
    }
  }

  function renderAlternatives(result) {
    const container = $('alternativesContent');
    const alts = (result.alternatives || [])
      .map((item) => typeof item === 'string' ? item : item?.translation || item?.text || '')
      .filter(Boolean)
      .filter((value, index, arr) => arr.indexOf(value) === index)
      .slice(0, 6);
    if (!alts.length) {
      container.innerHTML = `<div class="empty-note">当前引擎未返回备选译法。可尝试 MyMemory、LibreTranslate（alternatives）或自定义 AI 引擎。</div>`;
      return;
    }
    container.innerHTML = `<div class="alt-list">${alts.map((alt, i) => `
      <div class="alt-item">
        <div class="alt-text">
          <div>${escapeHtml(alt)}</div>
          <div class="alt-meta">备选 ${i + 1}</div>
        </div>
        <button class="btn small" type="button" data-alt-index="${i}">采用</button>
      </div>`).join('')}</div>`;
    container.querySelectorAll('[data-alt-index]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const value = alts[Number(btn.dataset.altIndex)];
        $('resultText').value = value;
        updateCharCounts();
        toast('已替换为备选译法', 'success');
      });
    });
  }

  /* ========== 翻译主流程 ========== */
  async function translate() {
    const text = $('sourceText').value.trim();
    if (!text) {
      toast('请先输入要翻译的文本', 'error');
      return;
    }
    if (state.target === 'auto') {
      toast('目标语言不能是“自动检测”', 'error');
      return;
    }
    state.abortController?.abort();
    const controller = new AbortController();
    state.abortController = controller;
    $('translateBtn').disabled = true;
    setStatus('正在翻译…', true);

    try {
      const engine = settings.engine;
      const sendText = settings.glossaryReplace && engine !== 'openai' ? applyGlossary(text) : text;
      let result;
      try {
        result = await callEngine(engine, sendText, text, controller.signal);
        result.engineUsed = engine;
      } catch (err) {
        if (controller.signal.aborted) throw err;
        if (engine === 'google') {
          setStatus('Google 接口失败，正在尝试 MyMemory…', true);
          result = await callEngine('mymemory', sendText, text, controller.signal);
          result.engineUsed = 'mymemory';
          toast('Google 不可用，已使用 MyMemory 备用引擎', 'success');
        } else if (engine === 'mymemory') {
          setStatus('MyMemory 接口失败，正在尝试 Google GTX…', true);
          result = await callEngine('google', sendText, text, controller.signal);
          result.engineUsed = 'google';
          toast('MyMemory 不可用，已使用 Google GTX 备用引擎', 'success');
        } else {
          throw err;
        }
      }

      state.currentResult = result;
      $('resultText').value = result.text || '';
      updateCharCounts();
      renderAmbiguity(result);
      renderAlternatives(result);

      if (settings.dictionaryLookup && /^[A-Za-z][A-Za-z'-]{1,24}$/.test(text) && (state.source === 'en' || result.detected === 'en')) {
        try {
          const dict = await lookupEnglishDictionary(text, controller.signal);
          if (dict.length) {
            result.dictionary = [...(result.dictionary || []), ...dict];
            renderAmbiguity(result);
          }
        } catch (e) { /* 词典失败不影响译文 */ }
      }

      if (settings.saveHistory) addHistory(text, result);
      if (settings.autoSpeak && result.text) speak(result.text, state.target);
      const detected = result.detected ? `，检测到：${langName(result.detected)}` : '';
      setStatus(`翻译完成（${ENGINE_LABELS[result.engineUsed] || result.engineUsed}${detected}）。`);
    } catch (err) {
      if (err.name === 'AbortError') return;
      console.error(err);
      setStatus(`翻译失败：${friendlyError(err)}`);
      toast(friendlyError(err), 'error', 4200);
    } finally {
      $('translateBtn').disabled = false;
    }
  }

  function friendlyError(err) {
    const message = err?.message || String(err);
    if (/Failed to fetch|NetworkError|Load failed/i.test(message)) {
      return '网络请求失败，可能是跨域限制、接口不可达、限流或浏览器插件拦截。';
    }
    if (/HTTP 429/.test(message)) return '接口限流（429），请稍后重试或更换引擎。';
    if (/HTTP 401|HTTP 403/.test(message)) return '服务鉴权失败，请检查 API Key 或权限。';
    if (/HTTP 404/.test(message)) return '接口地址、模型或语言代码不存在。';
    return message;
  }

  function scheduleTranslate() {
    clearTimeout(state.autoTimer);
    if (!settings.autoTranslate) return;
    state.autoTimer = setTimeout(() => {
      if ($('sourceText').value.trim()) translate();
    }, Number(settings.debounce) || 600);
  }

  /* ========== 历史记录 ========== */
  function addHistory(sourceText, result) {
    const entry = {
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      source: state.source,
      target: state.target,
      sourceText,
      resultText: result.text,
      engine: result.engineUsed || settings.engine,
      time: Date.now()
    };
    const duplicate = history.find((h) => h.sourceText === sourceText && h.target === state.target && h.resultText === result.text);
    if (duplicate) {
      history = [duplicate, ...history.filter((h) => h.id !== duplicate.id)];
    } else {
      history.unshift(entry);
      history = history.slice(0, settings.historyLimit || 100);
    }
    saveHistory();
    renderHistory();
  }

  function renderHistory() {
    const list = $('historyList');
    if (!history.length) {
      list.innerHTML = `<div class="empty-note">暂无历史记录。开启“保存翻译历史”后，翻译结果会保存在当前浏览器。</div>`;
      return;
    }
    list.innerHTML = history.map((item) => `
      <div class="history-item" data-id="${escapeHtml(item.id)}">
        <div class="history-top">
          <span>${escapeHtml(langName(item.source))} → ${escapeHtml(langName(item.target))}</span>
          <span>· ${new Date(item.time).toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })}</span>
        </div>
        <div class="history-source">${escapeHtml(item.sourceText)}</div>
        <div class="history-target">${escapeHtml(item.resultText)}</div>
        <div class="history-actions">
          <button type="button" data-action="restore">恢复</button>
          <button type="button" data-action="copy">复制译文</button>
          <button type="button" data-action="delete">删除</button>
        </div>
      </div>`).join('');

    list.querySelectorAll('.history-item').forEach((card) => {
      const id = card.dataset.id;
      const item = history.find((h) => h.id === id);
      if (!item) return;
      card.addEventListener('click', (event) => {
        const action = event.target.closest('button')?.dataset.action;
        if (action === 'delete') {
          history = history.filter((h) => h.id !== id);
          saveHistory();
          renderHistory();
          toast('已删除该记录');
        } else if (action === 'copy') {
          copyText(item.resultText);
        } else {
          restoreHistory(item);
        }
      });
    });
  }

  function restoreHistory(item) {
    state.source = item.source;
    state.target = item.target;
    $('sourceText').value = item.sourceText;
    $('resultText').value = item.resultText;
    updateLangButton('source');
    updateLangButton('target');
    updateLangHints();
    renderLangList('source');
    renderLangList('target');
    updateCharCounts();
    closeDrawers();
    toast('已恢复历史译文', 'success');
  }

  /* ========== 语音、复制、导出 ========== */
  function speak(text, langCode) {
    if (!('speechSynthesis' in window)) {
      toast('当前浏览器不支持语音朗读', 'error');
      return;
    }
    if (!text) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = window.TRANSLATOR_SPEECH_MAP?.[langCode] || langCode;
    utterance.rate = 1;
    const voices = window.speechSynthesis.getVoices();
    const voice = voices.find((v) => v.lang === utterance.lang) || voices.find((v) => v.lang.startsWith(String(langCode).split('-')[0]));
    if (voice) utterance.voice = voice;
    window.speechSynthesis.speak(utterance);
  }

  async function copyText(text) {
    if (!text) {
      toast('没有可复制的内容', 'error');
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      toast('已复制到剪贴板', 'success');
    } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); toast('已复制到剪贴板', 'success'); }
      catch (err) { toast('复制失败，请手动选择文本', 'error'); }
      ta.remove();
    }
  }

  function downloadResult() {
    const text = $('resultText').value;
    if (!text) {
      toast('暂无译文可导出', 'error');
      return;
    }
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `translation-${state.target}-${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    toast('已导出 TXT 文件', 'success');
  }

  async function pasteText() {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        $('sourceText').value = text;
        updateCharCounts();
        if (settings.autoTranslate) scheduleTranslate();
        toast('已粘贴', 'success');
      }
    } catch (e) {
      $('sourceText').focus();
      toast('浏览器未授权读取剪贴板，请手动粘贴', 'error');
    }
  }

  /* ========== 抽屉 ========== */
  function openDrawer(which) {
    closeDrawers();
    const drawer = $(which === 'history' ? 'historyDrawer' : 'settingsDrawer');
    drawer.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
    $('backdrop').classList.add('show');
  }

  function closeDrawers() {
    ['historyDrawer', 'settingsDrawer'].forEach((id) => {
      $(id).classList.remove('open');
      $(id).setAttribute('aria-hidden', 'true');
    });
    $('backdrop').classList.remove('show');
  }

  /* ========== 设置控件 ========== */
  function bindSetting(id, key, type = 'value') {
    const el = $(id);
    if (!el) return;
    const handler = () => {
      settings[key] = type === 'checkbox' ? el.checked : type === 'number' ? Number(el.value) : el.value;
      applySettings();
      saveSettings();
    };
    el.addEventListener('input', handler);
    el.addEventListener('change', handler);
  }

  function renderGlossary() {
    const container = $('glossaryList');
    if (!settings.glossary.length) {
      container.innerHTML = `<div class="empty-note">暂无术语。添加后，AI 引擎会优先采用；免费引擎可在开启替换后生效。</div>`;
      return;
    }
    container.innerHTML = settings.glossary.map((g, i) => `
      <div class="glossary-item">
        <input class="field" value="${escapeHtml(g.source)}" readonly aria-label="术语原文" />
        <input class="field" value="${escapeHtml(g.target)}" readonly aria-label="术语译文" />
        <button class="btn danger small" type="button" data-glossary-index="${i}">删除</button>
      </div>`).join('');
    container.querySelectorAll('[data-glossary-index]').forEach((btn) => {
      btn.addEventListener('click', () => {
        settings.glossary.splice(Number(btn.dataset.glossaryIndex), 1);
        saveSettings();
        renderGlossary();
      });
    });
  }

  function renderCustomLanguages() {
    const row = $('customLangCode').closest('.setting-row');
    let box = $('customLangList');
    if (!box) {
      box = document.createElement('div');
      box.id = 'customLangList';
      box.className = 'glossary-list';
      row.appendChild(box);
    }
    if (!settings.customLanguages.length) {
      box.innerHTML = '';
      return;
    }
    box.innerHTML = settings.customLanguages.map((l, i) => `
      <div class="glossary-item">
        <input class="field" value="${escapeHtml(l.code)}" readonly aria-label="语言代码" />
        <input class="field" value="${escapeHtml(l.zh || '')} / ${escapeHtml(l.native || '')}" readonly aria-label="语言名称" />
        <button class="btn danger small" type="button" data-custom-lang-index="${i}">删除</button>
      </div>`).join('');
    box.querySelectorAll('[data-custom-lang-index]').forEach((btn) => {
      btn.addEventListener('click', () => {
        settings.customLanguages.splice(Number(btn.dataset.customLangIndex), 1);
        saveSettings();
        populateDefaultSelects();
        renderLangList('source');
        renderLangList('target');
        renderCustomLanguages();
      });
    });
  }

  function bindSettingsEvents() {
    bindSetting('glassBlur', 'glassBlur', 'number');
    bindSetting('glassOpacity', 'glassOpacity', 'number');
    bindSetting('radiusRange', 'radius', 'number');
    bindSetting('fontSizeRange', 'fontSize', 'number');
    bindSetting('debounceRange', 'debounce', 'number');
    bindSetting('historyLimit', 'historyLimit', 'number');
    bindSetting('fontFamilySelect', 'fontFamily');
    bindSetting('customCss', 'customCss');
    bindSetting('styleSelect', 'style');
    bindSetting('autoTranslate', 'autoTranslate', 'checkbox');
    bindSetting('showAlternatives', 'showAlternatives', 'checkbox');
    bindSetting('showAmbiguity', 'showAmbiguity', 'checkbox');
    bindSetting('dictionaryLookup', 'dictionaryLookup', 'checkbox');
    bindSetting('glossaryReplace', 'glossaryReplace', 'checkbox');
    bindSetting('autoSpeak', 'autoSpeak', 'checkbox');
    bindSetting('saveHistory', 'saveHistory', 'checkbox');
    bindSetting('mymemoryEmail', 'mymemoryEmail');
    bindSetting('libreEndpoint', 'libreEndpoint');
    bindSetting('libreKey', 'libreKey');
    bindSetting('openaiBase', 'openaiBase');
    bindSetting('openaiKey', 'openaiKey');
    bindSetting('openaiModel', 'openaiModel');
    bindSetting('openaiPrompt', 'openaiPrompt');
    bindSetting('deeplEndpoint', 'deeplEndpoint');
    bindSetting('deeplKey', 'deeplKey');

    document.querySelectorAll('#themeMode [data-theme-value]').forEach((btn) => {
      btn.addEventListener('click', () => {
        settings.themeMode = btn.dataset.themeValue;
        saveSettings();
        applySettings();
      });
    });
    document.querySelectorAll('#bgMode [data-bg-value]').forEach((btn) => {
      btn.addEventListener('click', () => {
        settings.bgMode = btn.dataset.bgValue;
        saveSettings();
        applySettings();
      });
    });
    document.querySelectorAll('#accentColor .color-dot').forEach((btn) => {
      btn.addEventListener('click', () => {
        settings.accent = btn.dataset.accent;
        saveSettings();
        applySettings();
      });
    });

    $('engineSelect').addEventListener('change', (e) => {
      settings.engine = e.target.value;
      $('engineSelectSettings').value = settings.engine;
      saveSettings();
      updateEngineBadge();
    });
    $('engineSelectSettings').addEventListener('change', (e) => {
      settings.engine = e.target.value;
      $('engineSelect').value = settings.engine;
      saveSettings();
      updateEngineBadge();
    });
    $('autoTranslateToggle').addEventListener('change', (e) => {
      settings.autoTranslate = e.target.checked;
      $('autoTranslate').checked = settings.autoTranslate;
      saveSettings();
    });

    $('defaultSource').addEventListener('change', (e) => {
      settings.defaultSource = e.target.value;
      state.source = settings.defaultSource;
      updateLangButton('source');
      updateLangHints();
      renderLangList('source');
      saveSettings();
    });
    $('defaultTarget').addEventListener('change', (e) => {
      settings.defaultTarget = e.target.value;
      state.target = settings.defaultTarget;
      updateLangButton('target');
      updateLangHints();
      renderLangList('target');
      saveSettings();
    });

    $('addCustomLangBtn').addEventListener('click', () => {
      const code = $('customLangCode').value.trim();
      const zh = $('customLangZh').value.trim();
      const native = $('customLangNative').value.trim();
      if (!code || !zh) {
        toast('至少填写语言代码和中文名', 'error');
        return;
      }
      const existing = settings.customLanguages.find((l) => l.code === code);
      if (existing) {
        existing.zh = zh;
        existing.native = native || zh;
      } else {
        settings.customLanguages.push({ code, zh, native: native || zh, flag: '🌐' });
      }
      $('customLangCode').value = '';
      $('customLangZh').value = '';
      $('customLangNative').value = '';
      saveSettings();
      populateDefaultSelects();
      renderLangList('source');
      renderLangList('target');
      renderCustomLanguages();
      toast('已追加自定义语言', 'success');
    });

    $('addGlossaryBtn').addEventListener('click', () => {
      const source = $('glossarySource').value.trim();
      const target = $('glossaryTarget').value.trim();
      if (!source || !target) {
        toast('请填写术语原文和固定译法', 'error');
        return;
      }
      settings.glossary.push({ source, target });
      $('glossarySource').value = '';
      $('glossaryTarget').value = '';
      saveSettings();
      renderGlossary();
      toast('已添加术语', 'success');
    });

    $('exportSettingsBtn').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(settings, null, 2)], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `lingyi-translator-settings-${Date.now()}.json`;
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast('设置已导出', 'success');
    });

    $('importSettingsFile').addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const imported = JSON.parse(String(reader.result));
          settings = {
            ...DEFAULT_SETTINGS,
            ...imported,
            customLanguages: Array.isArray(imported.customLanguages) ? imported.customLanguages : [],
            glossary: Array.isArray(imported.glossary) ? imported.glossary : [],
            favorites: Array.isArray(imported.favorites) ? imported.favorites : []
          };
          saveSettings();
          populateSettings();
          state.source = settings.defaultSource || 'auto';
          state.target = settings.defaultTarget || 'zh-CN';
          updateLangButton('source');
          updateLangButton('target');
          updateLangHints();
          renderLangList('source');
          renderLangList('target');
          toast('设置已导入', 'success');
        } catch (err) {
          toast('导入失败：JSON 格式不正确', 'error');
        } finally {
          e.target.value = '';
        }
      };
      reader.readAsText(file);
    });

    $('clearHistoryBtn').addEventListener('click', () => {
      if (!history.length) return toast('历史已经是空的');
      if (window.confirm('确定清空全部翻译历史吗？此操作不可恢复。')) {
        history = [];
        saveHistory();
        renderHistory();
        toast('历史已清空', 'success');
      }
    });
    $('resetAllBtn').addEventListener('click', () => {
      if (window.confirm('确定恢复全部默认设置吗？自定义语言、术语表和 API 配置会被清除；历史记录保留。')) {
        localStorage.removeItem(LS_SETTINGS);
        window.location.reload();
      }
    });
    $('resetSettingsBtn').addEventListener('click', () => {
      populateSettings();
      toast('已恢复为当前保存的设置');
    });
    $('saveSettingsBtn').addEventListener('click', () => {
      saveSettings();
      closeDrawers();
      toast('设置已保存', 'success');
    });
  }

  /* ========== 事件绑定与初始化 ========== */
  function bindEvents() {
    setupLanguageSelect('source');
    setupLanguageSelect('target');
    $('swapBtn').addEventListener('click', swapLanguages);
    $('translateBtn').addEventListener('click', translate);
    $('clearBtn').addEventListener('click', () => {
      $('sourceText').value = '';
      $('resultText').value = '';
      state.currentResult = null;
      updateCharCounts();
      renderAmbiguity({});
      renderAlternatives({});
      setStatus('已清空。');
      $('sourceText').focus();
    });
    $('pasteBtn').addEventListener('click', pasteText);
    $('copyBtn').addEventListener('click', () => copyText($('resultText').value));
    $('downloadBtn').addEventListener('click', downloadResult);
    $('sourceSpeakBtn').addEventListener('click', () => speak($('sourceText').value, state.source));
    $('resultSpeakBtn').addEventListener('click', () => speak($('resultText').value, state.target));
    $('saveResultBtn').addEventListener('click', () => {
      if (!$('resultText').value) return toast('暂无译文可收藏', 'error');
      addHistory($('sourceText').value.trim(), { text: $('resultText').value, engine: settings.engine });
      toast('已加入历史记录', 'success');
    });
    $('sourceText').addEventListener('input', () => {
      updateCharCounts();
      scheduleTranslate();
    });

    $('historyBtn').addEventListener('click', () => openDrawer('history'));
    $('settingsBtn').addEventListener('click', () => openDrawer('settings'));
    $('historyCloseBtn').addEventListener('click', closeDrawers);
    $('settingsCloseBtn').addEventListener('click', closeDrawers);
    $('backdrop').addEventListener('click', closeDrawers);
    $('historyClearBtn').addEventListener('click', () => {
      if (!history.length) return toast('历史已经是空的');
      if (window.confirm('确定清空全部翻译历史吗？')) {
        history = [];
        saveHistory();
        renderHistory();
        toast('历史已清空', 'success');
      }
    });

    document.addEventListener('click', (event) => {
      if (!event.target.closest('#sourceLangSelect')) closeLangDropdown('source');
      if (!event.target.closest('#targetLangSelect')) closeLangDropdown('target');
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        closeDrawers();
        closeLangDropdown('source');
        closeLangDropdown('target');
      }
      if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
        event.preventDefault();
        translate();
      }
      if (event.altKey && event.key.toLowerCase() === 's') {
        event.preventDefault();
        swapLanguages();
      }
    });

    if ('speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = () => {};
    }
    if (window.matchMedia) {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      mq.addEventListener?.('change', () => {
        if (settings.themeMode === 'auto') applyAppearance();
      });
    }
  }

  function init() {
    populateSettings();
    bindSettingsEvents();
    bindEvents();
    updateLangButton('source');
    updateLangButton('target');
    updateLangHints();
    renderLangList('source');
    renderLangList('target');
    renderHistory();
    updateCharCounts();
    updateEngineBadge();
    applyInsightVisibility();
    setStatus('准备就绪。免费接口可能因网络或限流不可用，可在设置中切换引擎。');
  }

  document.addEventListener('DOMContentLoaded', init);
})();
