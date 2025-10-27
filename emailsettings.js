// メール設定モジュール（簡素化版）
app.emailSettings = {
    defaultSettings: {
        autoEmailEnabled: true
    },
    
    init() {
        this.load();
    },

    load() {
        const settings = JSON.parse(localStorage.getItem('emailSettings') || '{}');
        const checkbox = document.getElementById('autoEmailEnabled');
        if (checkbox) {
            checkbox.checked = settings.autoEmailEnabled !== false;
        }
    },

    save() {
        const settings = {
            autoEmailEnabled: document.getElementById('autoEmailEnabled').checked
        };
        
        localStorage.setItem('emailSettings', JSON.stringify(settings));
        alert('設定を保存しました');
    },

    reset() {
        if (!confirm('設定をデフォルトに戻してもよろしいですか?')) return;
        
        localStorage.removeItem('emailSettings');
        this.load();
        alert('設定をデフォルトに戻しました');
    },

    getSettings() {
        const saved = localStorage.getItem('emailSettings');
        return saved ? JSON.parse(saved) : this.defaultSettings;
    }
};
