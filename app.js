// アプリケーションメインオブジェクト
const app = {
    data: {
        members: [],
        taskTypeSettings: {
            '技能実習1号イ': { years: 1, days: 0, alert1Days: 90, alert2Days: 60, alert3Days: 30 },
            '技能実習1号ロ': { years: 1, days: 0, alert1Days: 90, alert2Days: 60, alert3Days: 30 },
            '技能実習2号イ': { years: 2, days: 0, alert1Days: 90, alert2Days: 60, alert3Days: 30 },
            '技能実習2号ロ': { years: 2, days: 0, alert1Days: 90, alert2Days: 60, alert3Days: 30 },
            '特定技能1号-4ヶ月更新': { years: 0, days: 120, alert1Days: 90, alert2Days: 60, alert3Days: 30 },
            '特定技能1号-6ヶ月更新': { years: 0, days: 180, alert1Days: 90, alert2Days: 60, alert3Days: 30 },
            '特定技能1号-12ヶ月更新': { years: 0, days: 365, alert1Days: 90, alert2Days: 60, alert3Days: 30 },
            '特定技能2号-6ヶ月更新': { years: 0, days: 180, alert1Days: 90, alert2Days: 60, alert3Days: 30 },
            '特定技能2号-1年更新': { years: 1, days: 0, alert1Days: 90, alert2Days: 60, alert3Days: 30 },
            '特定技能2号-3年更新': { years: 3, days: 0, alert1Days: 90, alert2Days: 60, alert3Days: 30 }
        },
        visibleColumns: ['name', 'code', 'birthDate', 'nationality', 'generation', 'taskType', 'periodYears', 'periodDays', 'startDate', 'deadline', 'alert1', 'alert2', 'alert3', 'email', 'completed'],
        columnNames: {
            name: 'メンバー名',
            code: '個人コード',
            birthDate: '生年月日',
            nationality: '国籍',
            generation: '何期生',
            taskType: '期限タスク',
            periodYears: '期限(年)',
            periodDays: '計算用期限(日)',
            startDate: '期限取得日',
            deadline: '最終期日',
            alert1: '設定期限1',
            alert2: '設定期限2',
            alert3: '設定期限3',
            email: 'メールアドレス',
            completed: '完了状態'
        },
        customTasks: []
    },

    init() {
        this.loadData();
        this.loadTitle();
        this.setupTabs();
        this.calendar.init();
        this.members.render();
        this.taskview.init();
        this.datatable.init();
        this.settings.render();
        this.notification.init();
    },

    loadTitle() {
        const savedTitle = localStorage.getItem('appTitle');
        if (savedTitle) {
            document.getElementById('appTitle').value = savedTitle;
        }
    },

    saveTitle() {
        const title = document.getElementById('appTitle').value;
        localStorage.setItem('appTitle', title);
        document.title = title;
    },

    loadData() {
        const savedMembers = localStorage.getItem('members');
        const savedSettings = localStorage.getItem('taskTypeSettings');
        const savedColumns = localStorage.getItem('visibleColumns');

        if (savedMembers) this.data.members = JSON.parse(savedMembers);
        if (savedSettings) this.data.taskTypeSettings = JSON.parse(savedSettings);
        if (savedColumns) this.data.visibleColumns = JSON.parse(savedColumns);
    },

    saveData() {
        localStorage.setItem('members', JSON.stringify(this.data.members));
        localStorage.setItem('taskTypeSettings', JSON.stringify(this.data.taskTypeSettings));
        localStorage.setItem('visibleColumns', JSON.stringify(this.data.visibleColumns));
    },

    setupTabs() {
        const tabButtons = document.querySelectorAll('.tab-button');
        const tabContents = document.querySelectorAll('.tab-content');

        tabButtons.forEach(button => {
            button.addEventListener('click', () => {
                const tabName = button.getAttribute('data-tab');
                tabButtons.forEach(btn => btn.classList.remove('active'));
                tabContents.forEach(content => content.classList.remove('active'));
                button.classList.add('active');
                document.getElementById(tabName).classList.add('active');

                if (tabName === 'calendar') this.calendar.render();
                else if (tabName === 'taskview') {
                    this.taskview.updateTaskTypeFilter();
                    this.taskview.loadMemo();
                    this.taskview.render();
                }
                else if (tabName === 'datatable') this.datatable.render();
            });
        });
    },

    formatDate(date) {
        if (!date) return '';
        const d = new Date(date);
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    },

    addDays(date, days) {
        const result = new Date(date);
        result.setDate(result.getDate() + days);
        return result;
    },

    daysDiff(date1, date2) {
        const d1 = new Date(date1);
        const d2 = new Date(date2);
        return Math.ceil((d2 - d1) / (1000 * 60 * 60 * 24));
    },

    getTaskStatus(deadline) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const deadlineDate = new Date(deadline);
        deadlineDate.setHours(0, 0, 0, 0);
        const daysUntil = this.daysDiff(today, deadlineDate);
        
        if (daysUntil < 0) return 'danger'; // 期限切れ（赤）
        if (daysUntil <= 60) return 'warning'; // 60日以内（黄色）
        if (daysUntil <= 90) return 'info'; // 90日以内（水色）
        return 'normal';
    }
};

// 初期化
document.addEventListener('DOMContentLoaded', () => {
    app.init();
});
