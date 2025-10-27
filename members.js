// メンバー管理モジュール
app.members = {
    currentSort: { field: null, ascending: true },
    filteredMembers: [],
    selectedMemberId: null,
    sortHistory: [],

    render() {
        this.filteredMembers = [...app.data.members];
        this.updateTable();
        this.updateUndoButton();
    },

    updateTable() {
        const tbody = document.getElementById('membersTableBody');
        tbody.innerHTML = '';

        this.filteredMembers.forEach((member, index) => {
            const row = tbody.insertRow();
            
            // ドラッグ&ドロップ機能
            row.draggable = true;
            row.setAttribute('data-member-id', member.id);
            row.style.cursor = 'move';
            
            row.ondragstart = (e) => {
                e.dataTransfer.effectAllowed = 'move';
                e.dataTransfer.setData('text/html', row.innerHTML);
                e.dataTransfer.setData('member-id', member.id);
                row.style.opacity = '0.5';
            };
            
            row.ondragend = (e) => {
                row.style.opacity = '1';
            };
            
            row.ondragover = (e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = 'move';
                row.style.borderTop = '3px solid #2196F3';
            };
            
            row.ondragleave = (e) => {
                row.style.borderTop = '';
            };
            
            row.ondrop = (e) => {
                e.preventDefault();
                row.style.borderTop = '';
                
                const draggedMemberId = e.dataTransfer.getData('member-id');
                const targetMemberId = member.id;
                
                if (draggedMemberId !== targetMemberId) {
                    this.swapMembers(draggedMemberId, targetMemberId);
                }
            };
            
            row.onclick = () => {
                this.selectedMemberId = member.id;
                // 選択行をハイライト
                document.querySelectorAll('#membersTableBody tr').forEach(r => r.style.outline = '');
                row.style.outline = '3px solid #2196F3';
            };
            
            // 色分けロジック
            let rowBgColor = '';
            let deadlineCellBg = '';
            let alert1CellBg = '';
            let alert2CellBg = '';
            let alert3CellBg = '';
            
            if (member.completed) {
                row.style.backgroundColor = '#e0e0e0';
                row.style.opacity = '0.6';
                row.style.textDecoration = 'line-through';
            } else {
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                
                // 最終期日の色分け
                if (member.deadline) {
                    const deadlineStatus = app.getTaskStatus(member.deadline);
                    if (deadlineStatus === 'danger') {
                        rowBgColor = '#ffcdd2'; // 薄い赤（期限切れまたは60日以内）
                        deadlineCellBg = 'background-color: #ef9a9a; font-weight: bold;';
                    } else if (deadlineStatus === 'warning') {
                        rowBgColor = '#fff9c4'; // 薄い黄色（60日以内）
                        deadlineCellBg = 'background-color: #fff59d; font-weight: bold;';
                    } else if (deadlineStatus === 'info') {
                        rowBgColor = '#b3e5fc'; // 薄い水色（90日以内）
                        deadlineCellBg = 'background-color: #81d4fa; font-weight: bold;';
                    }
                }
                
                // 設定期限1の色分け
                if (member.alert1) {
                    const alert1Status = app.getTaskStatus(member.alert1);
                    if (alert1Status === 'danger') {
                        alert1CellBg = 'background-color: #ef9a9a;';
                        if (!rowBgColor) rowBgColor = '#ffcdd2';
                    } else if (alert1Status === 'warning') {
                        alert1CellBg = 'background-color: #fff59d;';
                        if (!rowBgColor) rowBgColor = '#fff9c4';
                    } else if (alert1Status === 'info') {
                        alert1CellBg = 'background-color: #81d4fa;';
                        if (!rowBgColor) rowBgColor = '#b3e5fc';
                    }
                }
                
                // 設定期限2の色分け
                if (member.alert2) {
                    const alert2Status = app.getTaskStatus(member.alert2);
                    if (alert2Status === 'danger') {
                        alert2CellBg = 'background-color: #ef9a9a;';
                        if (!rowBgColor) rowBgColor = '#ffcdd2';
                    } else if (alert2Status === 'warning') {
                        alert2CellBg = 'background-color: #fff59d;';
                        if (!rowBgColor) rowBgColor = '#fff9c4';
                    } else if (alert2Status === 'info') {
                        alert2CellBg = 'background-color: #81d4fa;';
                        if (!rowBgColor) rowBgColor = '#b3e5fc';
                    }
                }
                
                // 設定期限3の色分け
                if (member.alert3) {
                    const alert3Status = app.getTaskStatus(member.alert3);
                    if (alert3Status === 'danger') {
                        alert3CellBg = 'background-color: #ef9a9a;';
                        if (!rowBgColor) rowBgColor = '#ffcdd2';
                    } else if (alert3Status === 'warning') {
                        alert3CellBg = 'background-color: #fff59d;';
                        if (!rowBgColor) rowBgColor = '#fff9c4';
                    } else if (alert3Status === 'info') {
                        alert3CellBg = 'background-color: #81d4fa;';
                        if (!rowBgColor) rowBgColor = '#b3e5fc';
                    }
                }
                
                if (rowBgColor) {
                    row.style.backgroundColor = rowBgColor;
                }
            }

            const completedBadge = member.completed ? '<span class="status-badge status-completed">完了</span>' : '';
            const completeBtn = member.completed 
                ? `<button class="btn btn-small" onclick="app.members.toggleComplete('${member.id}')">未完了に戻す</button>`
                : `<button class="btn btn-small btn-success" onclick="app.members.toggleComplete('${member.id}')">完了</button>`;

            const alert1Link = member.alert1 ? `<a href="#" onclick="app.members.goToCalendarDate('${member.alert1}'); return false;" style="color: #000; text-decoration: underline;">${member.alert1}</a>` : '-';
            const alert2Link = member.alert2 ? `<a href="#" onclick="app.members.goToCalendarDate('${member.alert2}'); return false;" style="color: #000; text-decoration: underline;">${member.alert2}</a>` : '-';
            const alert3Link = member.alert3 ? `<a href="#" onclick="app.members.goToCalendarDate('${member.alert3}'); return false;" style="color: #000; text-decoration: underline;">${member.alert3}</a>` : '-';

            row.innerHTML = `
                <td>${member.name} ${completedBadge}</td>
                <td>${member.code || '-'}</td>
                <td>${member.birthDate || '-'}</td>
                <td>${member.nationality || '-'}</td>
                <td>${member.generation || '-'}</td>
                <td>${member.taskType || '-'}</td>
                <td>${member.periodYears || '-'}</td>
                <td>${member.periodDays || '-'}</td>
                <td>${member.startDate || '-'}</td>
                <td style="${deadlineCellBg}"><strong>${member.deadline || '-'}</strong></td>
                <td style="${alert1CellBg}">${alert1Link}</td>
                <td style="${alert2CellBg}">${alert2Link}</td>
                <td style="${alert3CellBg}">${alert3Link}</td>
                <td>
                    ${completeBtn}
                    <button class="btn btn-small" onclick="app.members.editMember('${member.id}')">編集</button>
                    <button class="btn btn-small btn-danger" onclick="app.members.deleteMember('${member.id}')">削除</button>
                    <button class="btn btn-small" onclick="app.members.openSettingsForTask('${member.taskType}')">期限設定変更</button>
                </td>
            `;
        });
    },

    showAddModal() {
        document.getElementById('memberModalTitle').textContent = 'メンバー追加';
        document.getElementById('memberForm').reset();
        document.getElementById('memberId').value = '';
        this.updateTaskTypeOptions();
        
        // 選択行の設定をコピー
        if (this.selectedMemberId) {
            const selectedMember = app.data.members.find(m => m.id === this.selectedMemberId);
            if (selectedMember) {
                document.getElementById('memberName').value = selectedMember.name;
                document.getElementById('memberCode').value = selectedMember.code || '';
                document.getElementById('memberBirthDate').value = selectedMember.birthDate || '';
                document.getElementById('memberNationality').value = selectedMember.nationality || '';
                document.getElementById('memberGeneration').value = selectedMember.generation || '';
                document.getElementById('memberTaskType').value = selectedMember.taskType || '';
                document.getElementById('memberStartDate').value = '';
                document.getElementById('memberDeadline').value = '';
                
                // メッセージ表示
                const message = document.createElement('div');
                message.style.cssText = 'background: #e3f2fd; padding: 10px; margin-bottom: 15px; border-radius: 4px; color: #1976d2;';
                message.textContent = `✓ 選択している横の行の設定をコピーしました（${selectedMember.name}）`;
                const form = document.getElementById('memberForm');
                form.insertBefore(message, form.firstChild);
                setTimeout(() => message.remove(), 5000);
            }
        }
        
        document.getElementById('memberModal').classList.add('active');
    },

    updateTaskTypeOptions() {
        const select = document.getElementById('memberTaskType');
        select.innerHTML = '<option value="">選択してください</option>';
        
        Object.keys(app.data.taskTypeSettings).forEach(taskType => {
            const option = document.createElement('option');
            option.value = taskType;
            option.textContent = taskType;
            select.appendChild(option);
        });
    },

    editMember(id) {
        const member = app.data.members.find(m => m.id === id);
        if (!member) return;

        document.getElementById('memberModalTitle').textContent = 'メンバー編集';
        this.updateTaskTypeOptions();
        document.getElementById('memberId').value = member.id;
        document.getElementById('memberName').value = member.name;
        document.getElementById('memberCode').value = member.code || '';
        document.getElementById('memberBirthDate').value = member.birthDate || '';
        document.getElementById('memberNationality').value = member.nationality || '';
        document.getElementById('memberGeneration').value = member.generation || '';
        document.getElementById('memberTaskType').value = member.taskType || '';
        document.getElementById('memberStartDate').value = member.startDate || '';
        document.getElementById('memberDeadline').value = member.deadline || '';
        
        // タスクタイプの設定情報を表示
        this.updateTaskTypeFields();
        
        document.getElementById('memberModal').classList.add('active');
    },

    calculateFromDeadline() {
        const deadline = document.getElementById('memberDeadline').value;
        const taskType = document.getElementById('memberTaskType').value;
        
        if (!deadline || !taskType) return;
        
        const settings = app.data.taskTypeSettings[taskType];
        if (!settings) return;
        
        // 期限から設定期限を逆算
        const deadlineDate = new Date(deadline);
        
        const alert1Date = new Date(deadlineDate);
        alert1Date.setDate(alert1Date.getDate() - settings.alert1Days);
        
        const alert2Date = new Date(deadlineDate);
        alert2Date.setDate(alert2Date.getDate() - settings.alert2Days);
        
        const alert3Date = new Date(deadlineDate);
        alert3Date.setDate(alert3Date.getDate() - settings.alert3Days);
        
        console.log('期限から逆算:');
        console.log('最終期限:', deadline);
        console.log('設定期限1:', app.formatDate(alert1Date));
        console.log('設定期限2:', app.formatDate(alert2Date));
        console.log('設定期限3:', app.formatDate(alert3Date));
    },

    toggleComplete(id) {
        const member = app.data.members.find(m => m.id === id);
        if (!member) return;
        
        member.completed = !member.completed;
        app.saveData();
        this.render();
        app.calendar.render();
    },

    goToCalendarDate(dateStr) {
        console.log('=== goToCalendarDate START ===');
        console.log('Target date:', dateStr);
        
        // 日付文字列を解析（YYYY-MM-DD形式）
        const parts = dateStr.split('-');
        if (parts.length !== 3) {
            console.error('Invalid date format:', dateStr);
            return;
        }
        
        const year = parseInt(parts[0], 10);
        const month = parseInt(parts[1], 10) - 1; // 月は0始まり（0-11）
        const day = parseInt(parts[2], 10);
        
        console.log('Parsed:', { year, month: month + 1, day });
        console.log('Before - Calendar state:', { 
            currentYear: app.calendar.currentYear, 
            currentMonth: app.calendar.currentMonth + 1 
        });
        
        // カレンダーの年月を設定
        app.calendar.currentYear = year;
        app.calendar.currentMonth = month;
        app.calendar.currentDate = new Date(year, month, 1);
        
        console.log('After - Calendar state:', { 
            currentYear: app.calendar.currentYear, 
            currentMonth: app.calendar.currentMonth + 1 
        });
        
        // タブを切り替え
        document.querySelectorAll('.tab-button').forEach(btn => btn.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
        
        const calendarTab = document.querySelector('[data-tab="calendar"]');
        const calendarContent = document.getElementById('calendar');
        
        if (calendarTab && calendarContent) {
            calendarTab.classList.add('active');
            calendarContent.classList.add('active');
        }
        
        console.log('Calling calendar.render()...');
        // カレンダーを再描画
        app.calendar.render();
        
        console.log('Render called, waiting for DOM update...');
        
        // 十分な遅延を取ってセルを検索
        setTimeout(() => {
            console.log('--- Searching for cell ---');
            console.log('Target date:', dateStr);
            
            const cells = document.querySelectorAll('.calendar-day');
            console.log('Total cells found:', cells.length);
            
            // すべてのセルの日付を確認
            const allDates = [];
            cells.forEach(cell => {
                const cellDate = cell.getAttribute('data-date');
                if (cellDate) allDates.push(cellDate);
            });
            console.log('All dates in calendar:', allDates.slice(0, 10), '...'); // 最初の10個だけ表示
            
            let found = false;
            let targetCell = null;
            
            cells.forEach(cell => {
                const cellDate = cell.getAttribute('data-date');
                if (cellDate === dateStr) {
                    console.log('✓ FOUND matching cell!');
                    found = true;
                    targetCell = cell;
                    
                    // 既存のハイライトをクリア
                    document.querySelectorAll('.calendar-day').forEach(c => {
                        c.style.border = '';
                        c.style.boxShadow = '';
                        c.style.backgroundColor = '';
                    });
                    
                    // 新しいハイライトを適用
                    cell.style.border = '3px solid #2196F3';
                    cell.style.boxShadow = '0 0 15px rgba(33, 150, 243, 0.6)';
                    cell.style.backgroundColor = '#e3f2fd';
                    
                    // スクロールして表示
                    cell.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
            });
            
            if (!found) {
                console.error('✗ Date cell not found:', dateStr);
                console.error('Expected format: YYYY-MM-DD');
                console.error('Calendar is showing:', app.calendar.currentYear, '年', app.calendar.currentMonth + 1, '月');
            } else if (targetCell) {
                // さらに少し遅延させてタスクを自動的に開く
                setTimeout(() => {
                    const tasks = app.calendar.getTasksForDate(dateStr);
                    if (tasks && tasks.length > 0) {
                        console.log('Opening', tasks.length, 'task(s) for date:', dateStr);
                        app.calendar.showDayTasks(dateStr, tasks);
                    } else {
                        console.log('No tasks found for date:', dateStr);
                    }
                }, 400);
            }
            
            console.log('=== goToCalendarDate END ===');
        }, 500);
    },

    deleteMember(id) {
        if (!confirm('このメンバーを削除してもよろしいですか?')) return;
        
        app.data.members = app.data.members.filter(m => m.id !== id);
        app.saveData();
        this.render();
        app.calendar.render();
    },

    closeModal() {
        document.getElementById('memberModal').classList.remove('active');
    },

    saveMember(event) {
        event.preventDefault();

        const id = document.getElementById('memberId').value || Date.now().toString();
        const name = document.getElementById('memberName').value;
        
        if (!name) {
            alert('メンバー名は必須です');
            return;
        }

        const code = document.getElementById('memberCode').value;
        const birthDate = document.getElementById('memberBirthDate').value;
        const nationality = document.getElementById('memberNationality').value;
        const generation = document.getElementById('memberGeneration').value;
        const taskType = document.getElementById('memberTaskType').value;
        const startDate = document.getElementById('memberStartDate').value;
        const inputDeadline = document.getElementById('memberDeadline').value;

        const existingIndex = app.data.members.findIndex(m => m.id === id);
        const existingCompleted = existingIndex >= 0 ? app.data.members[existingIndex].completed : false;

        let periodYears = null;
        let periodDays = null;
        let deadline = null;
        let alert1 = null;
        let alert2 = null;
        let alert3 = null;

        // 優先順位: 1. 期限直接入力 2. 期限取得日から計算
        if (inputDeadline && taskType) {
            // 期限が直接入力されている場合
            const settings = app.data.taskTypeSettings[taskType];
            if (settings) {
                deadline = inputDeadline;
                
                // 期限から設定期限を逆算
                const deadlineDate = new Date(deadline);
                
                const alert1Date = new Date(deadlineDate);
                alert1Date.setDate(alert1Date.getDate() - settings.alert1Days);
                alert1 = app.formatDate(alert1Date);
                
                const alert2Date = new Date(deadlineDate);
                alert2Date.setDate(alert2Date.getDate() - settings.alert2Days);
                alert2 = app.formatDate(alert2Date);
                
                const alert3Date = new Date(deadlineDate);
                alert3Date.setDate(alert3Date.getDate() - settings.alert3Days);
                alert3 = app.formatDate(alert3Date);
                
                // 期限取得日を逆算（オプション）
                if (settings.years) {
                    periodYears = settings.years;
                    periodDays = periodYears * 365;
                }
            }
        } else if (taskType && startDate) {
            // 期限取得日から計算
            const settings = app.data.taskTypeSettings[taskType];
            if (settings) {
                periodYears = settings.years || 0;
                const additionalDays = settings.days || 0;
                periodDays = (periodYears * 365) + additionalDays;
                
                deadline = app.formatDate(app.addDays(startDate, periodDays));
                alert1 = app.formatDate(app.addDays(deadline, -settings.alert1Days));
                alert2 = app.formatDate(app.addDays(deadline, -settings.alert2Days));
                alert3 = app.formatDate(app.addDays(deadline, -settings.alert3Days));
            }
        }

        const member = {
            id, name, code, birthDate, nationality, generation,
            taskType, periodYears, periodDays, startDate,
            deadline, alert1, alert2, alert3,
            completed: existingCompleted
        };

        if (existingIndex >= 0) {
            app.data.members[existingIndex] = member;
        } else {
            app.data.members.push(member);
        }

        // 自動並び替えを削除（手動で並び替えボタンを使用）

        app.saveData();
        this.closeModal();
        this.render();
        app.calendar.render();
    },

    updateTaskTypeFields() {
        const taskType = document.getElementById('memberTaskType').value;
        const infoDiv = document.getElementById('taskTypeInfo');
        const infoContent = document.getElementById('taskTypeInfoContent');
        
        if (taskType && app.data.taskTypeSettings[taskType]) {
            const settings = app.data.taskTypeSettings[taskType];
            const totalDays = (settings.years || 0) * 365 + (settings.days || 0);
            
            infoContent.innerHTML = `
                <div style="color: #666;">
                    • 期間: ${settings.years || 0}年 + ${settings.days || 0}日 = <strong>${totalDays}日</strong><br>
                    • 設定期限1: 最終期日の <strong>${settings.alert1Days}日前</strong><br>
                    • 設定期限2: 最終期日の <strong>${settings.alert2Days}日前</strong><br>
                    • 設定期限3: 最終期日の <strong>${settings.alert3Days}日前</strong>
                </div>
            `;
            infoDiv.style.display = 'block';
        } else {
            infoDiv.style.display = 'none';
        }
        
        // 期限を再計算
        this.calculateDeadlines();
    },

    calculateDeadlines() {
        const taskType = document.getElementById('memberTaskType').value;
        const startDate = document.getElementById('memberStartDate').value;
        
        if (taskType && startDate) {
            const settings = app.data.taskTypeSettings[taskType];
            const periodDays = settings.years * 365;
            const deadline = app.formatDate(app.addDays(startDate, periodDays));
            console.log('計算された最終期日:', deadline);
        }
    },

    sort(field) {
        if (this.currentSort.field === field) {
            this.currentSort.ascending = !this.currentSort.ascending;
        } else {
            this.currentSort.field = field;
            this.currentSort.ascending = true;
        }

        this.filteredMembers.sort((a, b) => {
            let aVal = a[field] || '';
            let bVal = b[field] || '';
            
            if (aVal < bVal) return this.currentSort.ascending ? -1 : 1;
            if (aVal > bVal) return this.currentSort.ascending ? 1 : -1;
            return 0;
        });

        this.updateTable();
    },

    saveSortHistory() {
        // 現在の並び順を履歴に保存
        const currentOrder = app.data.members.map(m => ({ id: m.id, name: m.name }));
        this.sortHistory.push(JSON.parse(JSON.stringify(app.data.members)));
        
        // 履歴は最大10件まで保持
        if (this.sortHistory.length > 10) {
            this.sortHistory.shift();
        }
        
        // 戻るボタンの表示を更新
        this.updateUndoButton();
    },

    undoSort() {
        if (this.sortHistory.length === 0) {
            alert('戻る履歴がありません');
            return;
        }
        
        // 履歴から1つ前の状態を復元
        const previousState = this.sortHistory.pop();
        app.data.members = previousState;
        
        app.saveData();
        this.render();
        this.updateUndoButton();
        alert('1個前の並び順に戻しました');
    },

    updateUndoButton() {
        const undoBtn = document.getElementById('undoSortBtn');
        if (undoBtn) {
            if (this.sortHistory.length > 0) {
                undoBtn.disabled = false;
                undoBtn.style.opacity = '1';
            } else {
                undoBtn.disabled = true;
                undoBtn.style.opacity = '0.5';
            }
        }
    },

    swapMembers(draggedId, targetId) {
        // 現在の状態を履歴に保存
        this.saveSortHistory();
        
        const draggedIndex = app.data.members.findIndex(m => m.id === draggedId);
        const targetIndex = app.data.members.findIndex(m => m.id === targetId);
        
        if (draggedIndex !== -1 && targetIndex !== -1) {
            // 配列の要素を入れ替え
            const temp = app.data.members[draggedIndex];
            app.data.members[draggedIndex] = app.data.members[targetIndex];
            app.data.members[targetIndex] = temp;
            
            app.saveData();
            this.render();
        }
    },

    manualSort() {
        // 現在の状態を履歴に保存
        this.saveSortHistory();
        
        // 手動並び替え: 名前 → コード → 期限
        app.data.members.sort((a, b) => {
            // 1. 名前で並び替え
            if (a.name !== b.name) {
                return a.name.localeCompare(b.name, 'ja');
            }
            // 2. 同じ名前ならコードで並び替え（数値として比較）
            const codeA = parseInt(a.code) || 0;
            const codeB = parseInt(b.code) || 0;
            if (codeA !== codeB) {
                return codeA - codeB;
            }
            // 3. 同じコードなら期限で並び替え
            if (a.deadline && b.deadline) {
                return a.deadline.localeCompare(b.deadline);
            }
            return 0;
        });
        
        app.saveData();
        this.render();
        alert('並び替えを実行しました');
    },

    search() {
        const query = document.getElementById('memberSearch').value.toLowerCase();
        
        if (!query) {
            this.filteredMembers = [...app.data.members];
        } else {
            this.filteredMembers = app.data.members.filter(member => {
                return Object.values(member).some(val => 
                    String(val).toLowerCase().includes(query)
                );
            });
        }
        
        this.updateTable();
    },

    openCsvImport() {
        document.getElementById('memberCsvUpload').click();
    },

    importCSV(event) {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const text = e.target.result;
                const lines = text.split('\n').filter(line => line.trim());
                const dataLines = lines.slice(1);
                
                let importCount = 0;
                dataLines.forEach(line => {
                    const cols = line.split(',').map(col => col.trim());
                    
                    if (cols.length >= 7) {
                        const [name, code, birthDate, nationality, generation, taskType, startDate, email] = cols;
                        
                        const settings = app.data.taskTypeSettings[taskType];
                        if (!settings) {
                            console.warn(`タスクタイプ "${taskType}" が見つかりません`);
                            return;
                        }
                        
                        const periodYears = settings.years;
                        const periodDays = periodYears * 365;
                        
                        const deadline = app.formatDate(app.addDays(startDate, periodDays));
                        const alert1 = app.formatDate(app.addDays(deadline, -settings.alert1Days));
                        const alert2 = app.formatDate(app.addDays(deadline, -settings.alert2Days));
                        const alert3 = app.formatDate(app.addDays(deadline, -settings.alert3Days));

                        const member = {
                            id: Date.now().toString() + Math.random(),
                            name, code, birthDate, nationality, generation,
                            taskType, periodYears, periodDays, startDate,
                            deadline, alert1, alert2, alert3,
                            email: email || '',
                            completed: false
                        };
                        
                        app.data.members.push(member);
                        importCount++;
                    }
                });
                
                app.saveData();
                this.render();
                app.calendar.render();
                alert(`CSVインポートが完了しました（${importCount}件のメンバーを追加）`);
            } catch (error) {
                alert('CSVの読み込みに失敗しました: ' + error.message);
            }
        };
        
        reader.readAsText(file, 'UTF-8');
        event.target.value = '';
    },

    exportCSV() {
        const headers = ['メンバー名', '個人コード', '生年月日', '国籍', '何期生', '期限タスク', '期限(年)', '計算用期限(日)', '期限取得日', '最終期日', '設定期限1', '設定期限2', '設定期限3', 'メールアドレス', '完了状態'];
        
        // UTF-8 BOM付きでCSVを作成（Excelで文字化けしないように）
        let csv = '\uFEFF'; // UTF-8 BOM
        csv += headers.map(h => `"${h}"`).join(',') + '\n';
        
        app.data.members.forEach(member => {
            const row = [
                member.name || '',
                member.code || '',
                member.birthDate || '',
                member.nationality || '',
                member.generation || '',
                member.taskType || '',
                member.periodYears || '',
                member.periodDays || '',
                member.startDate || '',
                member.deadline || '',
                member.alert1 || '',
                member.alert2 || '',
                member.alert3 || '',
                member.email || '',
                member.completed ? '完了' : '未完了'
            ];
            // カンマやダブルクォートを含むデータをエスケープ
            csv += row.map(field => {
                const str = String(field);
                if (str.includes(',') || str.includes('"') || str.includes('\n')) {
                    return `"${str.replace(/"/g, '""')}"`;
                }
                return `"${str}"`;
            }).join(',') + '\n';
        });
        
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = '期限エクスポート.csv';
        link.click();
    },

    openSettingsForTask(taskType) {
        // 設定タブに切り替え
        document.querySelectorAll('.tab-button').forEach(btn => btn.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
        
        const settingsTab = document.querySelector('[data-tab="settings"]');
        const settingsContent = document.getElementById('settings');
        
        if (settingsTab && settingsContent) {
            settingsTab.classList.add('active');
            settingsContent.classList.add('active');
        }
        
        // 設定ページを再描画
        app.settings.render();
        
        // 該当するタスクタイプの設定パネルまでスクロール
        setTimeout(() => {
            const escapedType = app.settings.escapeId(taskType);
            const targetInput = document.getElementById(`taskName-${escapedType}`);
            if (targetInput) {
                const panel = targetInput.closest('.settings-panel');
                if (panel) {
                    panel.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    panel.style.border = '3px solid #2196F3';
                    panel.style.boxShadow = '0 0 15px rgba(33, 150, 243, 0.6)';
                    setTimeout(() => {
                        panel.style.border = '';
                        panel.style.boxShadow = '';
                    }, 3000);
                }
            }
        }, 300);
    }
};
