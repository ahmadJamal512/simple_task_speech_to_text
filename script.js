// Basic UI bindings
const startBtn = document.getElementById("startBtn");
const stopBtn = document.getElementById("stopBtn");
const clearBtn = document.getElementById("clearBtn");
const copyBtn = document.getElementById("copyBtn");
const speakBtn = document.getElementById("speakBtn");
const downloadTxtBtn = document.getElementById("downloadTxtBtn");
const languageSelect = document.getElementById("language");
const micDot = document.getElementById("micDot");
const statusText = document.getElementById("statusText");
const titleText = document.getElementById("titleText");
const labelLanguage = document.getElementById("labelLanguage");
const transcriptHeading = document.getElementById("transcriptHeading");
const recordingHeading = document.getElementById("recordingHeading");
const recordingHint = document.getElementById("recordingHint");
const ttsHeading = document.getElementById("ttsHeading");
const ttsRateLabel = document.getElementById("ttsRateLabel");
const ttsPitchLabel = document.getElementById("ttsPitchLabel");
const footerBrand = document.getElementById("footerBrand");
const rightsText = document.getElementById("rightsText");
const supportsText = document.getElementById("supportsText");
const heroCta = document.getElementById("heroCta");
const aboutLink = document.getElementById("aboutLink");
const privacyLink = document.getElementById("privacyLink");
const sourceLink = document.getElementById("sourceLink");
const scrollTopBtn = document.getElementById("scrollTopBtn");
const transcriptBox = document.getElementById("transcript");
const finalTextBox = document.getElementById("finalText");
const interimTextBox = document.getElementById("interimText");

const audioPlayback = document.getElementById("audioPlayback");
const downloadLink = document.getElementById("downloadLink");
const timerEl = document.getElementById("timer");
// TTS (custom)
const ttsText = document.getElementById("ttsText");
const ttsRate = document.getElementById("ttsRate");
const ttsPitch = document.getElementById("ttsPitch");
const ttsSpeakBtn = document.getElementById("ttsSpeakBtn");
const ttsStopBtn = document.getElementById("ttsStopBtn");

let recognition = null;
let isRecording = false;
let mediaRecorder = null;
let mediaStream = null;
let recordedChunks = [];
let finalTranscript = "";
let timerInterval = null;
let elapsedSeconds = 0;

// I18N for status line
let currentLangKey = 'ar';
let lastStatusKey = 'ready';
let lastStatusParam = '';
let lastStatusListening = false;
const statusI18n = {
  ar: {
    label: 'الحالة:',
    ready: 'جاهز',
    listening: 'يستمع...',
    stopped: 'متوقف',
    copied: 'تم نسخ النص إلى الحافظة',
    mic_denied: 'تم رفض إذن الميكروفون',
    error_prefix: 'خطأ:'
  },
  en: {
    label: 'Status:',
    ready: 'Ready',
    listening: 'Listening...',
    stopped: 'Stopped',
    copied: 'Copied text to clipboard',
    mic_denied: 'Microphone permission denied',
    error_prefix: 'Error:'
  },
  uk: {
    label: 'Статус:',
    ready: 'Готово',
    listening: 'Прослуховування...',
    stopped: 'Зупинено',
    copied: 'Текст скопійовано',
    mic_denied: 'Відмовлено в доступі до мікрофона',
    error_prefix: 'Помилка:'
  },
  ru: {
    label: 'Статус:',
    ready: 'Готово',
    listening: 'Прослушивание...',
    stopped: 'Остановлено',
    copied: 'Текст скопирован',
    mic_denied: 'Доступ к микрофону отклонен',
    error_prefix: 'Ошибка:'
  }
};

function getSpeechRecognitionConstructor() {
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

function updateDirectionByLanguage(langCode) {
  const isArabicLike = /^(ar)(-|$)/i.test(langCode);
  // اتجاه واجهة الصفحة يتبدل أيضًا حسب اللغة
  document.documentElement.setAttribute('dir', isArabicLike ? 'rtl' : 'ltr');
  transcriptBox.setAttribute("dir", isArabicLike ? "rtl" : "ltr");
}

function applyUiLanguage(lang) {
  // نصوص بسيطة للواجهة (دون ملفات إضافية)
  const map = {
    'ar': {
      title: ' تسجيل الصوت وتحويله إلى نص🎤',
      cta: 'ابدأ الآن',
      choose: 'اختر اللغة التي تناسبك:',
      transcript: 'النص المستخرج',
      rec: 'تسجيل الصوت (اختياري)',
      hint: 'سيظهر التسجيل هنا بعد الإيقاف إذا كان المتصفح يدعم MediaRecorder.',
      tts: 'تحويل النص إلى صوت',
      rate: 'السرعة:',
      pitch: 'النبرة:',
      brand: '🎤 محول الصوت إلى نص',
      rights: `© ${new Date().getFullYear()} جميع الحقوق محفوظة`,
      supports: 'يدعم: العربية، الإنجليزية، الأوكرانية، الروسية',
      btn_start: '⏺ بدء التسجيل',
      btn_stop: '⏹ إيقاف',
      btn_clear: '🧹 تفريغ النص',
      btn_copy: '📋 نسخ النص',
      btn_speak: '🔊 قراءة النص',
      btn_download: '⬇️ تنزيل النص',
      btn_tts_speak: '🔊 تشغيل الصوت',
      btn_tts_stop: '⏹ إيقاف الصوت',
      tts_placeholder: 'اكتب النص هنا...',
      download_recording: 'تحميل التسجيل',
      about: 'حول',
      privacy: 'الخصوصية',
      source: 'المصدر',
      backTop: 'العودة للأعلى ↑'
    },
    'en': {
      title: ' Speech to Text 🎤',
      cta: 'Get Started',
      choose: 'Choose your language:',
      transcript: 'Transcript',
      rec: 'Audio Recording (optional)',
      hint: 'Your recording will appear here if MediaRecorder is supported.',
      tts: 'Text to Speech',
      rate: 'Rate:',
      pitch: 'Pitch:',
      brand: '🎤 Speech to Text',
      rights: `© ${new Date().getFullYear()} All rights reserved`,
      supports: 'Supports: Arabic, English, Ukrainian, Russian',
      btn_start: '⏺ Start',
      btn_stop: '⏹ Stop',
      btn_clear: '🧹 Clear',
      btn_copy: '📋 Copy',
      btn_speak: '🔊 Read aloud',
      btn_download: '⬇️ Download text',
      btn_tts_speak: '🔊 Speak',
      btn_tts_stop: '⏹ Stop voice',
      tts_placeholder: 'Type your text here...',
      download_recording: 'Download recording',
      about: 'About',
      privacy: 'Privacy',
      source: 'Source',
      backTop: 'Back to top ↑'
    },
    'uk': {
      title: ' Перетворення мови на текст 🎤',
      cta: 'Почати',
      choose: 'Оберіть вашу мову:',
      transcript: 'Транскрипція',
      rec: 'Запис аудіо (необовʼязково)',
      hint: 'Запис з’явиться тут, якщо підтримується MediaRecorder.',
      tts: 'Синтез мовлення',
      rate: 'Швидкість:',
      pitch: 'Висота тону:',
      brand: '🎤 Перетворення мови на текст',
      rights: `© ${new Date().getFullYear()} Всі права захищено`,
      supports: 'Підтримує: арабську, англійську, українську, російську',
      btn_start: '⏺ Почати',
      btn_stop: '⏹ Зупинити',
      btn_clear: '🧹 Очистити',
      btn_copy: '📋 Копіювати',
      btn_speak: '🔊 Озвучити',
      btn_download: '⬇️ Завантажити текст',
      btn_tts_speak: '🔊 Відтворити',
      btn_tts_stop: '⏹ Зупинити озвучення',
      tts_placeholder: 'Введіть текст тут...',
      download_recording: 'Завантажити запис',
      about: 'Про застосунок',
      privacy: 'Конфіденційність',
      source: 'Джерело',
      backTop: 'Нагору ↑'
    },
    'ru': {
      title: ' Преобразование речи в текст 🎤',
      cta: 'Начать',
      choose: 'Выберите язык:',
      transcript: 'Транскрипция',
      rec: 'Запись аудио (необязательно)',
      hint: 'Запись появится здесь, если поддерживается MediaRecorder.',
      tts: 'Синтез речи',
      rate: 'Скорость:',
      pitch: 'Высота:',
      brand: '🎤 Преобразование речи в текст',
      rights: `© ${new Date().getFullYear()} Все права защищены`,
      supports: 'Поддерживает: арабский, английский, украинский, русский',
      btn_start: '⏺ Начать',
      btn_stop: '⏹ Остановить',
      btn_clear: '🧹 Очистить',
      btn_copy: '📋 Копировать',
      btn_speak: '🔊 Озвучить',
      btn_download: '⬇️ Скачать текст',
      btn_tts_speak: '🔊 Воспроизвести',
      btn_tts_stop: '⏹ Остановить озвучивание',
      tts_placeholder: 'Введите текст здесь...',
      download_recording: 'Скачать запись',
      about: 'О приложении',
      privacy: 'Конфиденциальность',
      source: 'Исходный код',
      backTop: 'Наверх ↑'
    },
  };

  const key = (lang || '').split('-')[0];
  const t = map[key] || map['en'];
  currentLangKey = key;
  if (titleText) titleText.textContent = t.title;
  if (heroCta) heroCta.textContent = t.cta;
  if (labelLanguage) labelLanguage.textContent = t.choose;
  if (transcriptHeading) transcriptHeading.textContent = t.transcript;
  if (recordingHeading) recordingHeading.textContent = t.rec;
  if (recordingHint) recordingHint.textContent = t.hint;
  if (ttsHeading) ttsHeading.textContent = t.tts;
  if (ttsRateLabel) ttsRateLabel.textContent = t.rate;
  if (ttsPitchLabel) ttsPitchLabel.textContent = t.pitch;
  if (footerBrand) footerBrand.textContent = t.brand;
  if (rightsText) rightsText.innerHTML = t.rights.replace(/\d{4}/, new Date().getFullYear());
  if (supportsText) supportsText.textContent = t.supports;
  if (downloadLink) downloadLink.textContent = t.download_recording;

  // Localize language list option labels
  if (languageSelect) {
    const localizedNames = {
      ar: {
        'ar-SA': 'العربية (السعودية)',
        'en-US': 'الإنجليزية (الولايات المتحدة)',
        'uk-UA': 'الأوكرانية (أوكرانيا)',
        'ru-RU': 'الروسية (روسيا)'
      },
      en: {
        'ar-SA': 'Arabic (Saudi Arabia)',
        'en-US': 'English (United States)',
        'uk-UA': 'Ukrainian (Ukraine)',
        'ru-RU': 'Russian (Russia)'
      },
      uk: {
        'ar-SA': 'Арабська (Саудівська Аравія)',
        'en-US': 'Англійська (США)',
        'uk-UA': 'Українська (Україна)',
        'ru-RU': 'Російська (Росія)'
      },
      ru: {
        'ar-SA': 'Арабский (Саудовская Аравия)',
        'en-US': 'Английский (США)',
        'uk-UA': 'Украинский (Украина)',
        'ru-RU': 'Русский (Россия)'
      }
    };
    const names = localizedNames[key] || localizedNames.en;
    for (const opt of Array.from(languageSelect.options)) {
      if (names[opt.value]) opt.textContent = names[opt.value];
    }
  }

  // Footer links & scroll button
  if (aboutLink) aboutLink.textContent = t.about;
  if (privacyLink) privacyLink.textContent = t.privacy;
  if (sourceLink) sourceLink.textContent = t.source;
  if (scrollTopBtn) {
    scrollTopBtn.textContent = t.backTop;
    scrollTopBtn.setAttribute('title', t.backTop.replace(/\s*↑$/, ''));
  }

  // Buttons and inputs
  if (startBtn) startBtn.textContent = t.btn_start;
  if (stopBtn) stopBtn.textContent = t.btn_stop;
  if (clearBtn) clearBtn.textContent = t.btn_clear;
  if (copyBtn) copyBtn.textContent = t.btn_copy;
  if (speakBtn) speakBtn.textContent = t.btn_speak;
  if (downloadTxtBtn) {
    downloadTxtBtn.textContent = t.btn_download;
    downloadTxtBtn.setAttribute('title', t.btn_download);
  }
  if (ttsSpeakBtn) ttsSpeakBtn.textContent = t.btn_tts_speak;
  if (ttsStopBtn) ttsStopBtn.textContent = t.btn_tts_stop;
  if (ttsText) ttsText.placeholder = t.tts_placeholder;
  // update placeholder alignment class per language
  if (ttsText) {
    const isArabicLike = key === 'ar';
    ttsText.classList.toggle('rtl-ph', isArabicLike);
    ttsText.setAttribute('dir', isArabicLike ? 'rtl' : 'ltr');
  }

  // Rerender last status in new language
  const st = statusI18n[currentLangKey] || statusI18n.en;
  const translatedCore = st[lastStatusKey] || lastStatusKey;
  statusText.textContent = `${st.label} ${translatedCore}`;
  if (lastStatusListening) {
    micDot.classList.add("listening");
  } else {
    micDot.classList.remove("listening");
  }
}

function setStatus(text, listening = false) {
  // store last status intent to re-render on language change
  lastStatusKey = text;
  lastStatusListening = listening;
  const t = statusI18n[currentLangKey] || statusI18n.en;
  let translatedCore = t[text] || text;
  if (text === 'error_prefix' && lastStatusParam) {
    translatedCore = `${t.error_prefix} ${lastStatusParam}`;
  }
  statusText.textContent = `${t.label} ${translatedCore}`;
  if (listening) {
    micDot.classList.add("listening");
  } else {
    micDot.classList.remove("listening");
  }
}

function initRecognition() {
  const SR = getSpeechRecognitionConstructor();
  if (!SR) {
    setStatus("المتصفح لا يدعم Web Speech API");
    alert("المتصفح الحالي لا يدعم التعرف على الكلام (جرّب Google Chrome).\nيمكنك أيضاً استخدام واجهات خارجية مثل Whisper API.");
    return null;
  }

  const rec = new SR();
  rec.lang = languageSelect.value;
  rec.continuous = true;
  rec.interimResults = true;

  rec.onstart = () => {
    setStatus('listening', true);
  };

  rec.onerror = (event) => {
    // Display meaningful errors but try to keep recognition running for benign cases
    const { error } = event;
    if (error === "no-speech") {
      // benign; happens if user is silent
      return;
    }
    console.warn("SpeechRecognition error:", event);
    lastStatusParam = error || '';
    setStatus('error_prefix', false);
  };

  rec.onend = () => {
    // Chrome may auto-stop; restart if user still recording
    if (isRecording) {
      try {
        rec.start();
      } catch (_) {
        // If restart fails (usually 'not-allowed' or already started), just ignore
      }
    } else {
      setStatus('stopped', false);
    }
  };

  rec.onresult = (event) => {
    let interim = "";
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const result = event.results[i];
      const transcript = result[0].transcript;
      if (result.isFinal) {
        finalTranscript += (finalTranscript ? "\n" : "") + transcript.trim();
      } else {
        interim += transcript;
      }
    }
    finalTextBox.textContent = finalTranscript;
    interimTextBox.textContent = interim;
  };

  return rec;
}

async function startRecording() {
  if (isRecording) return;

  updateDirectionByLanguage(languageSelect.value);
  finalTranscript = "";
  finalTextBox.textContent = "";
  interimTextBox.textContent = "";

  // Init recognition
  recognition = initRecognition();
  if (!recognition) return;

  // Init mic stream and optional recorder
  try {
    mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch (err) {
    console.error(err);
    setStatus("تم رفض إذن الميكروفون", false);
    alert("يحتاج التطبيق إلى إذن لاستخدام الميكروفون");
    return;
  }

  setupMediaRecorder(mediaStream);

  // Start both
  try {
    recognition.start();
  } catch (e) {
    // start may throw if called too fast; ignore
  }
  if (mediaRecorder) {
    recordedChunks = [];
    try { mediaRecorder.start(); } catch (_) { /* ignore */ }
  }

  isRecording = true;
  startBtn.disabled = true;
  stopBtn.disabled = false;
  startTimer();
}

function stopRecording() {
  if (!isRecording) return;
  isRecording = false;

  try { recognition && recognition.stop(); } catch (_) {}
  try { mediaRecorder && mediaRecorder.stop(); } catch (_) {}
  if (mediaStream) {
    mediaStream.getTracks().forEach(t => t.stop());
    mediaStream = null;
  }

  setStatus('stopped', false);
  startBtn.disabled = false;
  stopBtn.disabled = true;
  stopTimer();
}

function setupMediaRecorder(stream) {
  // Not all browsers support MediaRecorder
  if (typeof MediaRecorder === "undefined") {
    mediaRecorder = null;
    return;
  }
  try {
    mediaRecorder = new MediaRecorder(stream, { mimeType: "audio/webm" });
  } catch (_) {
    // Fallback to default
    try {
      mediaRecorder = new MediaRecorder(stream);
    } catch (e) {
      console.warn("MediaRecorder not available:", e);
      mediaRecorder = null;
    }
  }

  if (!mediaRecorder) return;

  mediaRecorder.ondataavailable = (e) => {
    if (e.data && e.data.size > 0) {
      recordedChunks.push(e.data);
    }
  };

  mediaRecorder.onstop = () => {
    if (!recordedChunks.length) return;
    const blob = new Blob(recordedChunks, { type: recordedChunks[0]?.type || "audio/webm" });
    const url = URL.createObjectURL(blob);
    audioPlayback.src = url;
    downloadLink.href = url;
    downloadLink.hidden = false;
  };
}

function clearTranscript() {
  finalTranscript = "";
  finalTextBox.textContent = "";
  interimTextBox.textContent = "";
}

function copyTranscript() {
  const text = [finalTranscript, interimTextBox.textContent].filter(Boolean).join("\n");
  if (!text) return;
  navigator.clipboard.writeText(text).then(() => {
    setStatus('copied', false);
    setTimeout(() => setStatus(isRecording ? 'listening' : 'ready', isRecording), 1500);
  });
}

function speakTranscript() {
  const text = [finalTranscript, interimTextBox.textContent].filter(Boolean).join("\n");
  if (!text) return;
  const utter = new SpeechSynthesisUtterance(text);
  const lang = languageSelect.value;
  utter.lang = lang;
  // choose an appropriate voice if available
  const voices = window.speechSynthesis.getVoices();
  const match = voices.find(v => v.lang && v.lang.toLowerCase().startsWith(lang.toLowerCase()));
  if (match) utter.voice = match;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utter);
}

function speakCustomText() {
  const text = (ttsText && ttsText.value || '').trim();
  if (!text) return;
  const utter = new SpeechSynthesisUtterance(text);
  const lang = languageSelect.value;
  utter.lang = lang;
  // Set textarea direction RTL for Arabic only
  if (ttsText) {
    const isArabicLike = /^(ar)(-|$)/i.test(lang);
    ttsText.setAttribute('dir', isArabicLike ? 'rtl' : 'ltr');
  }
  utter.rate = Number(ttsRate?.value || 1);
  utter.pitch = Number(ttsPitch?.value || 1);
  const voices = window.speechSynthesis.getVoices();
  const match = voices.find(v => v.lang && v.lang.toLowerCase().startsWith(lang.toLowerCase()));
  if (match) utter.voice = match;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utter);
}

function stopCustomSpeech() {
  window.speechSynthesis.cancel();
}

function downloadTranscript() {
  const text = [finalTranscript, interimTextBox.textContent].filter(Boolean).join("\n");
  if (!text) return;
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "transcript.txt";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function startTimer() {
  elapsedSeconds = 0;
  updateTimer();
  clearInterval(timerInterval);
  timerInterval = setInterval(() => {
    elapsedSeconds += 1;
    updateTimer();
  }, 1000);
}

function stopTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
}

function updateTimer() {
  if (!timerEl) return;
  const m = String(Math.floor(elapsedSeconds / 60)).padStart(2, '0');
  const s = String(elapsedSeconds % 60).padStart(2, '0');
  timerEl.textContent = `${m}:${s}`;
}

// no theme toggle: site is always dark

// Event listeners
startBtn.addEventListener("click", startRecording);
stopBtn.addEventListener("click", stopRecording);
clearBtn.addEventListener("click", () => {
  clearTranscript();
  setStatus("جاهز", false);
});
copyBtn.addEventListener("click", copyTranscript);
speakBtn.addEventListener("click", speakTranscript);
downloadTxtBtn.addEventListener("click", downloadTranscript);
ttsSpeakBtn && ttsSpeakBtn.addEventListener("click", speakCustomText);
ttsStopBtn && ttsStopBtn.addEventListener("click", stopCustomSpeech);

  languageSelect && languageSelect.addEventListener("change", () => {
  const lang = languageSelect.value;
  updateDirectionByLanguage(lang);
  applyUiLanguage(lang);
  if (isRecording) {
    try { recognition && recognition.stop(); } catch (_) {}
    recognition = initRecognition();
    try { recognition && recognition.start(); } catch (_) {}
  }
});

// Initialize direction on load
updateDirectionByLanguage(languageSelect.value);
applyUiLanguage(languageSelect.value);
setStatus('ready', false);


