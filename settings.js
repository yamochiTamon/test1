// 設定モジュール
app.settings = {
    render() {
        const container = document.getElementById('taskTypeSettings');
        container.innerHTML = '';

        Object.keys(app.data.taskTypeSettings).forEach(taskType => {
            const settings = app.data.taskTypeSettings[taskType];
            
            const panel = document.createElement('div');
            panel.className = 'settings-panel';
            
            const totalDays = (settings.years || 0) * 365 + (settings.days || 0);
            
            const defaultTasks = ['技能実習1号イ', '技能実習1号ロ', '技能実習2号イ', '技能実習2号ロ', '特定技能1号-4ヶ月更新', '特定技能1号-6ヶ月更新', '特定技能1号-12ヶ月更新', '特定技能2号-6ヶ月更新', '特定技能2号-1年更新', '特定技能2号-3年更新'];
            const isCustomTask = !defaultTasks.includes(taskType);
            const yearLabel = isCustomTask ? 'タスク期限(年)' : '在留期間(年)';
            const daysLabel = isCustomTask ? 'タスク日数' : '在留期間(日数)';
            
            panel.innerHTML = `
                <div class="form-group">
                    <label>タスク名</label>
                    <input type="text" id="taskName-${this.escapeId(taskType)}" value="${taskType}" ${isCustomTask ? '' : 'readonly'} style="${isCustomTask ? '' : 'background: #f5f5f5;'}">
                    ${isCustomTask ? '<small style="color: #666;">カスタムタスクの名前は編集できます</small>' : '<small style="color: #666;">デフォルトタスクの名前は変更できません</small>'}
                </div>
                
                <div class="form-group">
                    <label>${yearLabel}</label>
                    <input type="number" id="years-${this.escapeId(taskType)}" value="${settings.years || 0}" min="0" max="10" onchange="app.settings.updateTotalDays('${this.escapeId(taskType)}')">
                </div>
                
                <div class="form-group">
                    <label>${daysLabel}</label>
                    <input type="number" id="days-${this.escapeId(taskType)}" value="${settings.days || 0}" min="0" max="3650" onchange="app.settings.updateTotalDays('${this.escapeId(taskType)}')">
                </div>
                
                <div class="form-group">
                    <label>最終日数（年数×365 + 日数）</label>
                    <input type="number" id="totalDays-${this.escapeId(taskType)}" value="${totalDays}" readonly style="background: #f5f5f5;">
                </div>
                
                <div class="form-group">
                    <label>設定期限1（最終期日までの日数）</label>
                    <input type="number" id="alert1Days-${this.escapeId(taskType)}" value="${settings.alert1Days}" min="1" max="3650">
                </div>
                
                <div class="form-group">
                    <label>設定期限2（最終期日までの日数）</label>
                    <input type="number" id="alert2Days-${this.escapeId(taskType)}" value="${settings.alert2Days}" min="1" max="3650">
                </div>
                
                <div class="form-group">
                    <label>設定期限3（最終期日までの日数）</label>
                    <input type="number" id="alert3Days-${this.escapeId(taskType)}" value="${settings.alert3Days}" min="1" max="3650">
                </div>
            `;
            
            container.appendChild(panel);
        });
        
        this.renderCustomTasks();
    },

    escapeId(str) {
        return str.replace(/[^a-zA-Z0-9]/g, '_');
    },

    updateTotalDays(escapedType) {
        const years = parseInt(document.getElementById(`years-${escapedType}`).value) || 0;
        const days = parseInt(document.getElementById(`days-${escapedType}`).value) || 0;
        const totalDays = years * 365 + days;
        document.getElementById(`totalDays-${escapedType}`).value = totalDays;
    },

    save() {
        const defaultTasks = ['技能実習1号ロ', '技能実習2号ロ', '特定技能1号-4ヶ月更新', '特定技能1号-6ヶ月更新', '特定技能1号-12ヶ月更新', '特定技能2号-6ヶ月更新', '特定技能2号-1年更新', '特定技能2号-3年更新'];
        const newSettings = {};
        
        Object.keys(app.data.taskTypeSettings).forEach(taskType => {
            const escapedType = this.escapeId(taskType);
            
            // カスタムタスクの場合、名前の変更をチェック
            let newTaskName = taskType;
            if (!defaultTasks.includes(taskType)) {
                const nameInput = document.getElementById(`taskName-${escapedType}`);
                if (nameInput) {
                    newTaskName = nameInput.value.trim();
                    if (!newTaskName) {
                        alert('タスク名を空にすることはできません');
                        return;
                    }
                }
            }
            
            const years = parseInt(document.getElementById(`years-${escapedType}`).value) || 0;
            const days = parseInt(document.getElementById(`days-${escapedType}`).value) || 0;
            const alert1Days = parseInt(document.getElementById(`alert1Days-${escapedType}`).value);
            const alert2Days = parseInt(document.getElementById(`alert2Days-${escapedType}`).value);
            const alert3Days = parseInt(document.getElementById(`alert3Days-${escapedType}`).value);
            
            newSettings[newTaskName] = {
                years,
                days,
                alert1Days,
                alert2Days,
                alert3Days
            };
            
            // タスク名が変更された場合、メンバーのタスクタイプも更新
            if (newTaskName !== taskType) {
                app.data.members.forEach(member => {
                    if (member.taskType === taskType) {
                        member.taskType = newTaskName;
                    }
                });
            }
        });
        
        app.data.taskTypeSettings = newSettings;
        app.saveData();
        this.render();
        app.members.render();
        alert('設定を保存しました');
    },

    reset() {
        if (!confirm('設定をデフォルトに戻してもよろしいですか?')) return;
        
        app.data.taskTypeSettings = {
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
        };
        
        app.saveData();
        this.render();
        alert('設定をデフォルトに戻しました');
    },

    addCustomTask(event) {
        event.preventDefault();
        
        const taskName = document.getElementById('customTaskName').value;
        const years = parseInt(document.getElementById('customTaskYears').value) || 0;
        const days = parseInt(document.getElementById('customTaskDays').value) || 0;
        const alert1Days = parseInt(document.getElementById('customTaskAlert1').value);
        const alert2Days = parseInt(document.getElementById('customTaskAlert2').value);
        const alert3Days = parseInt(document.getElementById('customTaskAlert3').value);
        
        if (app.data.taskTypeSettings[taskName]) {
            alert('このタスク名は既に存在します');
            return;
        }
        
        app.data.taskTypeSettings[taskName] = {
            years,
            days,
            alert1Days,
            alert2Days,
            alert3Days
        };
        
        app.saveData();
        this.render();
        this.renderCustomTasks();
        document.getElementById('customTaskForm').reset();
        alert(`カスタムタスク「${taskName}」を追加しました`);
    },

    renderCustomTasks() {
        const container = document.getElementById('customTasksList');
        const defaultTasks = ['技能実習1号ロ', '技能実習2号ロ', '特定技能1号-4ヶ月更新', '特定技能1号-6ヶ月更新', '特定技能1号-12ヶ月更新', '特定技能2号-6ヶ月更新', '特定技能2号-1年更新', '特定技能2号-3年更新'];
        const customTasks = Object.keys(app.data.taskTypeSettings).filter(task => !defaultTasks.includes(task));
        
        if (customTasks.length === 0) {
            container.innerHTML = '<p style="color: #666;">カスタムタスクはまだありません</p>';
            return;
        }
        
        container.innerHTML = '<h3>追加されたカスタムタスク</h3>';
        customTasks.forEach(taskName => {
            const settings = app.data.taskTypeSettings[taskName];
            const div = document.createElement('div');
            div.className = 'settings-panel';
            div.innerHTML = `
                <div style="display: flex; justify-content: space-between; align-items: center;">
                    <div>
                        <strong>${taskName}</strong>
                        <div style="font-size: 12px; color: #666; margin-top: 5px;">
                            期間: ${settings.years}年 + ${settings.days || 0}日 (合計${(settings.years || 0) * 365 + (settings.days || 0)}日) | 期限1: ${settings.alert1Days}日前 | 期限2: ${settings.alert2Days}日前 | 期限3: ${settings.alert3Days}日前
                        </div>
                    </div>
                    <button class="btn btn-danger btn-small" onclick="app.settings.deleteCustomTask('${taskName}')">削除</button>
                </div>
            `;
            container.appendChild(div);
        });
    },

    deleteCustomTask(taskName) {
        if (!confirm(`カスタムタスク「${taskName}」を削除してもよろしいですか？`)) return;
        
        delete app.data.taskTypeSettings[taskName];
        app.saveData();
        this.render();
        this.renderCustomTasks();
        alert(`カスタムタスク「${taskName}」を削除しました`);
    }
};
