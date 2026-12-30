/**
 * 星球信息卡：显示名称、数据、趣味知识，带朗读与“回到全景”操作。
 */
export class InfoCard {
  constructor({ onClose, onSpeakToggle }) {
    this.el = document.getElementById('info-card');
    this.kindEl = document.getElementById('card-kind');
    this.nameEl = document.getElementById('card-name');
    this.enEl = document.getElementById('card-en');
    this.statsEl = document.getElementById('card-stats');
    this.factsEl = document.getElementById('card-facts');
    this.speakBtn = document.getElementById('btn-speak');
    this.homeBtn = document.getElementById('btn-home');
    this.closeBtn = document.getElementById('btn-close');

    this.closeBtn.addEventListener('click', onClose);
    this.homeBtn.addEventListener('click', onClose);
    this.speakBtn.addEventListener('click', onSpeakToggle);
  }

  show(data) {
    this.el.style.setProperty('--accent', data.accent);
    this.kindEl.textContent = data.kind;
    this.nameEl.textContent = data.name;
    this.enEl.textContent = data.en;
    this.statsEl.innerHTML = data.stats
      .map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`)
      .join('');
    this.factsEl.innerHTML = data.facts.map((f) => `<li>${f}</li>`).join('');

    // 重新触发入场动画
    this.el.hidden = true;
    void this.el.offsetWidth;
    this.el.hidden = false;
    document.body.classList.add('has-card');
    this.el.scrollTop = 0;
    this.setSpeaking(false);
  }

  hide() {
    if (this.el.hidden) return;
    this.el.hidden = true;
    document.body.classList.remove('has-card');
  }

  setSpeaking(speaking) {
    this.speakBtn.textContent = speaking ? '停止朗读' : '朗读介绍';
    this.speakBtn.classList.toggle('is-speaking', speaking);
  }

  /** 不支持语音朗读的环境隐藏按钮 */
  disableSpeech() {
    this.speakBtn.hidden = true;
  }
}
