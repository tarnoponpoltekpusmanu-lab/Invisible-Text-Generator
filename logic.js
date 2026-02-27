//#######################################################################
// WEBSITE https://floworkos.com
// File NAME : C:\Users\User\Music\web\public\store\send-secret-whatsapp-message\logic.js total lines 154 
//#1. Dynamic Component Discovery (DCD): Hub wajib melakukan scanning file secara otomatis.
//#2. Lazy Loading: Modul hanya di-import ke RAM saat dipanggil (On-Demand).
//#3. Atomic Isolation: 1 File = 1 Fungsi dengan nama file yang identik dengan nama fungsi aslinya.
//#4. Zero Logic Mutation: Dilarang merubah alur logika, nama variabel, atau struktur if/try/loop.
//#######################################################################

module.exports = {
state: { tab: 'info', phantomMode: 'hide', form: false, zoom: 1, panX: 0, panY: 0, isDragging: false, startX: 0, startY: 0, img: null },
  sys: null,

  menus: {
    sidebar: [
      { id: 'side-hide', icon: '🔒', labelKey: 'modeHide', active: true },
      { id: 'side-reveal', icon: '🔓', labelKey: 'modeReveal' }
    ],
    mainDock: [
      { id: 'tab-info', icon: '💡', labelKey: 'home', active: true },
      { id: 'tab-app', icon: '🚀', labelKey: 'tools' }
    ],
    actionDock: []
  },

  mount(sys) {
    this.sys = sys;
    this.bindEvents();
    this.updateView();
  },

  unmount() { this.sys.root.innerHTML = ''; },
  find(selector) { return this.sys.root.querySelector(selector); },

  onMenuAction(actionId) {
    const t = this.sys.t;
    if (actionId === 'tab-info') { this.state.tab = 'info'; this.updateView(); }
    if (actionId === 'tab-app') { this.state.tab = 'app'; this.updateView(); }
    if (actionId === 'side-hide') {
        this.state.phantomMode = 'hide';
        this.sys.setSide(actionId);
        this.updateView();
    }
    if (actionId === 'side-reveal') {
        this.state.phantomMode = 'reveal';
        this.sys.setSide(actionId);
        this.updateView();
    }
    if (actionId === 'act-generate') {
        const publicStr = this.find('#pt-public-input').value;
        const secretStr = this.find('#pt-secret-input').value;
        if (!publicStr || !secretStr) return this.sys.toast(t.toastEmpty, 'error');

        const encoded = this.encodePhantom(publicStr, secretStr);
        this.find('#pt-output').value = encoded;
        this.sys.toast(t.statusSecure, 'success');
    }

    if (actionId === 'act-decrypt') {
        const suspStr = this.find('#pt-suspicious-input').value;
        if (!suspStr) return this.sys.toast(t.toastZonk, 'error');

        const decoded = this.decodePhantom(suspStr);
        if (decoded) {
            this.find('#pt-decrypted').value = decoded;
            this.sys.toast(t.toastFound, 'success');
        } else {
            this.find('#pt-decrypted').value = '';
            this.sys.toast(t.toastZonk, 'error');
        }
    }

    if (actionId === 'act-copy') {
        const out = this.find('#pt-output');
        if (!out.value) return;
        out.select();
        document.execCommand('copy');
        this.sys.toast(t.toastCopied, 'success');
    }

    if (actionId === 'act-clear') {
        if (this.state.phantomMode === 'hide') {
            this.find('#pt-public-input').value = '';
            this.find('#pt-secret-input').value = '';
            this.find('#pt-output').value = '';
        } else {
            this.find('#pt-suspicious-input').value = '';
            this.find('#pt-decrypted').value = '';
        }
        this.sys.toast(t.actionClear, 'success');
    }
  },

  bindEvents() {
    const f = (s) => this.find(s);

    const ctaButtons = this.sys.root.querySelectorAll('.cta-go-app');
    if(ctaButtons) {
        ctaButtons.forEach(btn => {
            btn.addEventListener('click', () => { this.onMenuAction('tab-app'); });
        });
    }
  },

  updateView() {
    const f = (s) => this.find(s);
    ['#view-info', '#view-app', '#phantom-hide-view', '#phantom-reveal-view'].forEach(id => {
        if(f(id)) f(id).classList.add('hidden');
    });

    this.sys.setNav(this.state.tab === 'info' ? 'tab-info' : 'tab-app');
    document.body.classList.toggle('hide-sidebar', this.state.tab === 'info');

    if (this.state.tab === 'info') {
        if(f('#view-info')) f('#view-info').classList.remove('hidden');
        this.sys.setActionDock([]);
    } else {
        if(f('#view-app')) f('#view-app').classList.remove('hidden');
        if (this.state.phantomMode === 'hide') {
            if(f('#phantom-hide-view')) f('#phantom-hide-view').classList.remove('hidden');
            this.sys.setActionDock([
                { id: 'act-clear', icon: '🗑️', labelKey: 'actionClear', color: 'danger' },
                { id: 'act-copy', icon: '📋', labelKey: 'btnCopy', color: 'blue' },
                { id: 'act-generate', icon: '⚡', labelKey: 'btnGenerate', color: 'green' }
            ]);
        } else {
            if(f('#phantom-reveal-view')) f('#phantom-reveal-view').classList.remove('hidden');
            this.sys.setActionDock([
                { id: 'act-clear', icon: '🗑️', labelKey: 'actionClear', color: 'danger' },
                { id: 'act-decrypt', icon: '🔍', labelKey: 'btnDecrypt', color: 'yellow' }
            ]);
        }
    }
  },

  applyTransform() {
      const zc = this.find('#zoom-container');
      if (zc) zc.style.transform = `translate(${this.state.panX}px, ${this.state.panY}px) scale(${this.state.zoom})`;
  },

  encodePhantom(publicMsg, secretMsg) {
      const bin = secretMsg.split('').map(char => char.charCodeAt(0).toString(2).padStart(16, '0')).join('');
      const hidden = Array.from(bin).map(b => b === '1' ? '\u200D' : '\u200C').join('');
      return publicMsg.charAt(0) + hidden + publicMsg.slice(1);
  },

  decodePhantom(text) {
      const hiddenBin = Array.from(text)
          .filter(c => c === '\u200C' || c === '\u200D')
          .map(c => c === '\u200D' ? '1' : '0')
          .join('');

      if (!hiddenBin) return "";
      const arr = hiddenBin.match(/.{1,16}/g) || [];
      return arr.map(b => String.fromCharCode(parseInt(b, 2))).join('');
  }
};
