// カレンダーモジュール
app.calendar = {
    currentDate: new Date(),
    currentYear: new Date().getFullYear(),
    currentMonth: new Date().getMonth(),

    init() {
        this.populateYearSelect();
        this.render();
    },

    populateYearSelect() {
        const select = document.getElementById('yearSelect');
        const currentYear = new Date().getFullYear();
        
        // 過去5年から未来10年まで
        for (let year = currentYear - 5; year <= currentYear + 10; year++) {
            const option = document.createElement('option');
            option.value = year;
            option.textContent = year + '年';
            select.appendChild(option);
        }
        
        select.value = this.currentYear;
    },

    changeYear() {
        const select = document.getElementById('yearSelect');
        this.currentYear = parseInt(select.value);
        this.currentDate = new Date(this.currentYear, this.currentMonth, 1);
        this.render();
    },

    render() {
        const year = this.currentYear;
        const month = this.currentMonth;
        
        // 年セレクトを更新
        const yearSelect = document.getElementById('yearSelect');
        if (yearSelect) {
            yearSelect.value = year;
        }
        
        document.getElementById('currentMonth').textContent = `${month + 1}月`;
        
        const grid = document.getElementById('calendarGrid');
        grid.innerHTML = '';
        
        const dayHeaders = ['日', '月', '火', '水', '木', '金', '土'];
        dayHeaders.forEach(day => {
            const header = document.createElement('div');
            header.className = 'calendar-day-header';
            header.textContent = day;
            grid.appendChild(header);
        });
        
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const startDay = firstDay.getDay();
        const daysInMonth = lastDay.getDate();
        
        const prevMonthLastDay = new Date(year, month, 0).getDate();
        for (let i = startDay - 1; i >= 0; i--) {
            const day = prevMonthLastDay - i;
            grid.appendChild(this.createDayCell(year, month - 1, day, true));
        }
        
        for (let day = 1; day <= daysInMonth; day++) {
            grid.appendChild(this.createDayCell(year, month, day, false));
        }
        
        const remainingCells = 42 - (startDay + daysInMonth);
        for (let day = 1; day <= remainingCells; day++) {
            grid.appendChild(this.createDayCell(year, month + 1, day, true));
        }
    },

    createDayCell(year, month, day, isOtherMonth) {
        const cell = document.createElement('div');
        cell.className = 'calendar-day';
        if (isOtherMonth) cell.classList.add('other-month');
        
        const dateStr = app.formatDate(new Date(year, month, day));
        cell.setAttribute('data-date', dateStr);
        
        // 土日の判定
        const date = new Date(year, month, day);
        const dayOfWeek = date.getDay();
        if (dayOfWeek === 0 || dayOfWeek === 6) {
            cell.classList.add('weekend');
        }
        
        const dayNumber = document.createElement('div');
        dayNumber.className = 'calendar-day-number';
        dayNumber.textContent = day;
        cell.appendChild(dayNumber);
        
        const tasks = this.getTasksForDate(dateStr);
        tasks.forEach(task => {
            const taskEl = document.createElement('div');
            taskEl.className = `calendar-task ${task.status}`;
            taskEl.textContent = `${task.member} - ${task.type}`;
            taskEl.onclick = (e) => {
                e.stopPropagation();
                this.showTaskDetail(task);
            };
            cell.appendChild(taskEl);
        });
        
        cell.onclick = () => {
            if (tasks.length > 0) this.showDayTasks(dateStr, tasks);
        };
        
        return cell;
    },

    getTasksForDate(dateStr) {
        const tasks = [];
        
        app.data.members.forEach(member => {
            if (member.completed) return;
            
            if (member.deadline === dateStr) {
                tasks.push({
                    member: member.name,
                    type: '最終期日',
                    taskType: member.taskType,
                    date: dateStr,
                    status: app.getTaskStatus(dateStr),
                    details: member
                });
            }
            
            if (member.alert1 === dateStr) {
                tasks.push({
                    member: member.name,
                    type: '設定期限1',
                    taskType: member.taskType,
                    date: dateStr,
                    status: 'normal',
                    details: member
                });
            }
            
            if (member.alert2 === dateStr) {
                tasks.push({
                    member: member.name,
                    type: '設定期限2',
                    taskType: member.taskType,
                    date: dateStr,
                    status: 'warning',
                    details: member
                });
            }
            
            if (member.alert3 === dateStr) {
                tasks.push({
                    member: member.name,
                    type: '設定期限3',
                    taskType: member.taskType,
                    date: dateStr,
                    status: 'danger',
                    details: member
                });
            }
        });
        
        return tasks;
    },

    showTaskDetail(task) {
        const modal = document.getElementById('taskModal');
        const content = document.getElementById('taskModalContent');
        
        const emailButton = task.details.email 
            ? `<button class="btn btn-success" onclick="app.calendar.sendEmailFromCalendar('${task.details.id}')">📧 メール送信</button>`
            : '<p style="color: #999;">メールアドレスが登録されていません</p>';
        
        const completeButton = task.details.completed
            ? `<button class="btn" onclick="app.calendar.toggleCompleteFromCalendar('${task.details.id}')">未完了に戻す</button>`
            : `<button class="btn btn-success" onclick="app.calendar.toggleCompleteFromCalendar('${task.details.id}')">✓ 完了</button>`;
        
        content.innerHTML = `
            <div style="margin-bottom: 15px;"><strong>メンバー名:</strong> ${task.details.name}</div>
            <div style="margin-bottom: 15px;"><strong>個人コード:</strong> ${task.details.code}</div>
            <div style="margin-bottom: 15px;"><strong>在留資格:</strong> ${task.details.taskType}</div>
            <div style="margin-bottom: 15px;"><strong>期限タイプ:</strong> ${task.type}</div>
            <div style="margin-bottom: 15px;"><strong>日付:</strong> ${task.date}</div>
            <div style="margin-bottom: 15px;"><strong>最終期日:</strong> ${task.details.deadline}</div>
            <div style="margin-bottom: 15px;"><strong>設定期限1:</strong> ${task.details.alert1 || '-'}</div>
            <div style="margin-bottom: 15px;"><strong>設定期限2:</strong> ${task.details.alert2 || '-'}</div>
            <div style="margin-bottom: 15px;"><strong>設定期限3:</strong> ${task.details.alert3 || '-'}</div>
            <div style="margin-bottom: 15px;"><strong>メールアドレス:</strong> ${task.details.email || '-'}</div>
            <div style="margin-top: 20px; display: flex; gap: 10px;">
                ${emailButton}
                ${completeButton}
            </div>
        `;
        
        modal.classList.add('active');
    },

    sendEmailFromCalendar(memberId) {
        const member = app.data.members.find(m => m.id === memberId);
        if (!member) return;
        
        const today = app.formatDate(new Date());
        app.sendEmailAlert(member, today);
    },

    toggleCompleteFromCalendar(memberId) {
        app.members.toggleComplete(memberId);
        this.closeTaskModal();
    },

    showDayTasks(dateStr, tasks) {
        const modal = document.getElementById('taskModal');
        const content = document.getElementById('taskModalContent');
        
        let html = `<h3 style="margin-bottom: 15px;">${dateStr} のタスク</h3>`;
        
        tasks.forEach(task => {
            html += `
                <div style="padding: 10px; margin-bottom: 10px; background-color: #f8f9fa; border-radius: 4px;">
                    <div><strong>${task.member}</strong></div>
                    <div>タイプ: ${task.type}</div>
                    <div>在留資格: ${task.taskType}</div>
                    <div>ステータス: <span class="status-badge status-${task.status}">${this.getStatusText(task.status)}</span></div>
                </div>
            `;
        });
        
        content.innerHTML = html;
        modal.classList.add('active');
    },

    getStatusText(status) {
        const statusMap = {
            'normal': '通常',
            'warning': '警告',
            'danger': '緊急',
            'completed': '完了'
        };
        return statusMap[status] || status;
    },

    closeTaskModal() {
        document.getElementById('taskModal').classList.remove('active');
    },

    previousMonth() {
        this.currentMonth--;
        if (this.currentMonth < 0) {
            this.currentMonth = 11;
            this.currentYear--;
        }
        this.currentDate = new Date(this.currentYear, this.currentMonth, 1);
        this.render();
    },

    nextMonth() {
        this.currentMonth++;
        if (this.currentMonth > 11) {
            this.currentMonth = 0;
            this.currentYear++;
        }
        this.currentDate = new Date(this.currentYear, this.currentMonth, 1);
        this.render();
    },

    today() {
        const now = new Date();
        this.currentYear = now.getFullYear();
        this.currentMonth = now.getMonth();
        this.currentDate = new Date(this.currentYear, this.currentMonth, 1);
        this.render();
    }
};
