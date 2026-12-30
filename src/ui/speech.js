/**
 * 中文语音朗读：浏览器自带 SpeechSynthesis，零依赖、零流量。
 * 不支持的环境（少数旧浏览器）静默降级，由调用方隐藏按钮。
 */
export class Narrator {
  constructor() {
    this.supported =
      typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      typeof SpeechSynthesisUtterance !== 'undefined';
    this.speaking = false;
    this.onChange = null;
    this.voices = [];
    this._current = null;
    this._seq = 0;

    if (this.supported) {
      const load = () => {
        this.voices = window.speechSynthesis.getVoices() || [];
      };
      load();
      window.speechSynthesis.addEventListener?.('voiceschanged', load);
    }
  }

  _pickVoice() {
    const zh = this.voices.filter((v) => /^zh([-_]|$)/i.test(v.lang));
    return (
      zh.find((v) => /zh[-_]CN/i.test(v.lang) && /xiaoxiao|tingting|meijia|xiaoyi|google|huihui|yaoyao/i.test(v.name)) ||
      zh.find((v) => /zh[-_]CN/i.test(v.lang)) ||
      zh[0] ||
      null
    );
  }

  _setSpeaking(v) {
    if (this.speaking === v) return;
    this.speaking = v;
    this.onChange?.(v);
  }

  /** 朗读一段中文文本；会先停掉上一段 */
  speak(text) {
    if (!this.supported || !text) return false;
    const synth = window.speechSynthesis;
    synth.cancel();

    // 每次递增序号：cancel 触发的 onend/onerror 不能把新一段的状态弄乱
    const seq = ++this._seq;
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'zh-CN';
    utter.rate = 0.95;
    utter.pitch = 1.05;
    const voice = this._pickVoice();
    if (voice) utter.voice = voice;

    const done = () => {
      if (this._seq === seq) {
        this._current = null;
        this._setSpeaking(false);
      }
    };
    utter.onstart = () => {
      if (this._seq === seq) this._setSpeaking(true);
    };
    utter.onend = done;
    utter.onerror = done;

    this._current = utter;
    this._setSpeaking(true);
    synth.speak(utter);
    return true;
  }

  stop() {
    if (!this.supported) return;
    this._seq += 1;
    window.speechSynthesis.cancel();
    this._current = null;
    this._setSpeaking(false);
  }
}

/** 把一条天体数据拼成孩子听得懂的朗读稿 */
export function buildSpeechText(data) {
  return `${data.name}。${data.intro}${data.facts.join('')}`;
}
