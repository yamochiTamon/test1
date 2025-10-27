// タスク別表示モジュール
app.taskview = {
    init() {
        this.updateTaskTypeFilter();
        this.loadMemo();
    },

    updateTaskTypeFilter() {
        const select = document.getElementById('taskTypeFilter');
        select.innerHTML = '<option value="">すべて</option>';
        
        Object.keys(app.data.taskTypeSettings).forEach(taskType => {
            const option = document.createElement('option');
            option.value = taskType;
            option.textContent = taskType;
            select.appendChild(option);
        });
    },

    render() {
        const selectedTask = document.getElementById('taskTypeFilter').value;
        const title = document.getElementById('taskViewTitle');
        
        if (selectedTask) {
            title.textContent = `${selectedTask} - タスク別表示`;
        } else {
            title.textContent = 'すべてのタスク';
        }
        
        let members = app.data.members.filter(m => !m.completed && m.deadline);
        
        if (selectedTask) {
            members = members.filter(m => m.taskType === selectedTask);
        }
        
        // 期限が短い順にソート
        members.sort((a, b) => {
            const dateA = new Date(a.deadline);
            const dateB = new Date(b.deadline);
            return dateA - dateB;
        });
        
        this.renderTimeline(members);
        this.loadMemo();
    },

    renderTimeline(members) {
        const container = document.getElementById('timelineContainer');
        
        if (members.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: #666; padding: 40px;">該当するメンバーがいません</p>';
            return;
        }
        
        // 日付範囲を計算（今日から最長期限まで）
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const maxDeadline = new Date(Math.max(...members.map(m => new Date(m.deadline))));
        const daysDiff = Math.ceil((maxDeadline - today) / (1000 * 60 * 60 * 24));
        const daysToShow = Math.max(daysDiff + 30, 90); // 最低90日表示
        
        // 日付配列を生成
        const dates = [];
        for (let i = 0; i < daysToShow; i++) {
            const date = new Date(today);
            date.setDate(date.getDate() + i);
            dates.push(date);
        }
        
        // タイムラインHTML生成
        let html = '<div class="timeline-wrapper">';
        html += '<table class="timeline-table">';
        
        // ヘッダー行を3段に分ける
        html += '<thead>';
        
        // 第1段: 月の表示（結合セル）
        html += '<tr>';
        html += '<th class="timeline-name-col" rowspan="3">名前</th>';
        html += '<th class="timeline-deadline-col" rowspan="3">最終期限</th>';
        
        let currentMonth = -1;
        let monthSpan = 0;
        const monthGroups = [];
        
        dates.forEach((date, index) => {
            const month = date.getMonth();
            if (month !== currentMonth) {
                if (monthSpan > 0) {
                    monthGroups.push({ month: currentMonth, span: monthSpan, startIndex: index - monthSpan });
                }
                currentMonth = month;
                monthSpan = 1;
            } else {
                monthSpan++;
            }
        });
        if (monthSpan > 0) {
            monthGroups.push({ month: currentMonth, span: monthSpan, startIndex: dates.length - monthSpan });
        }
        
        monthGroups.forEach(group => {
            html += `<th colspan="${group.span}" class="timeline-month-header">${group.month + 1}月</th>`;
        });
        html += '</tr>';
        
        // 第2段: 日付（数字のみ）
        html += '<tr>';
        dates.forEach(date => {
            const dayOfWeek = date.getDay();
            const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
            html += `<th class="timeline-date-col ${isWeekend ? 'weekend' : ''}">${date.getDate()}</th>`;
        });
        html += '</tr>';
        
        // 第3段: 曜日
        html += '<tr>';
        dates.forEach(date => {
            const dayOfWeek = date.getDay();
            const dayName = ['日', '月', '火', '水', '木', '金', '土'][dayOfWeek];
            let dayClass = '';
            if (dayOfWeek === 0) dayClass = 'sunday';
            else if (dayOfWeek === 6) dayClass = 'saturday';
            html += `<th class="timeline-date-col timeline-day-name ${dayClass}">${dayName}</th>`;
        });
        html += '</tr>';
        
        html += '</thead>';
        
        // メンバー行
        html += '<tbody>';
        members.forEach(member => {
            html += '<tr>';
            html += `<td class="timeline-name-col">${member.name}</td>`;
            html += `<td class="timeline-deadline-col"><strong>${member.deadline}</strong></td>`;
            
            dates.forEach(date => {
                const dateStr = app.formatDate(date);
                const dayOfWeek = date.getDay();
                const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
                
                let cellClass = isWeekend ? 'weekend' : '';
                let content = '';
                
                // タスク日付をチェック
                if (member.deadline === dateStr) {
                    content = '<div class="timeline-marker deadline">●</div>';
                } else if (member.alert1 === dateStr) {
                    content = '<div class="timeline-marker alert1">●</div>';
                } else if (member.alert2 === dateStr) {
                    content = '<div class="timeline-marker alert2">●</div>';
                } else if (member.alert3 === dateStr) {
                    content = '<div class="timeline-marker alert3">●</div>';
                }
                
                html += `<td class="timeline-date-col ${cellClass}">${content}</td>`;
            });
            
            html += '</tr>';
        });
        html += '</tbody>';
        
        html += '</table>';
        html += '</div>';
        
        container.innerHTML = html;
    },

    saveMemo() {
        const memo = document.getElementById('taskMemo').value;
        const selectedTask = document.getElementById('taskTypeFilter').value;
        const key = selectedTask || 'all';
        
        const memos = JSON.parse(localStorage.getItem('taskMemos') || '{}');
        memos[key] = memo;
        localStorage.setItem('taskMemos', JSON.stringify(memos));
    },

    loadMemo() {
        const selectedTask = document.getElementById('taskTypeFilter').value;
        const key = selectedTask || 'all';
        
        const memos = JSON.parse(localStorage.getItem('taskMemos') || '{}');
        document.getElementById('taskMemo').value = memos[key] || '';
    }
};
