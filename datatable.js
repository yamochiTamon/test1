// データテーブルモジュール
app.datatable = {
    filteredMembers: [],

    init() {
        this.renderColumnCheckboxes();
        this.render();
    },

    renderColumnCheckboxes() {
        const container = document.getElementById('columnCheckboxes');
        container.innerHTML = '';

        Object.keys(app.data.columnNames).forEach(key => {
            const div = document.createElement('div');
            div.className = 'checkbox-item';
            
            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.id = `col-${key}`;
            checkbox.checked = app.data.visibleColumns.includes(key);
            checkbox.onchange = () => this.toggleColumn(key);
            
            const label = document.createElement('label');
            label.htmlFor = `col-${key}`;
            label.textContent = app.data.columnNames[key];
            
            div.appendChild(checkbox);
            div.appendChild(label);
            container.appendChild(div);
        });
    },

    toggleColumn(columnKey) {
        const index = app.data.visibleColumns.indexOf(columnKey);
        if (index >= 0) {
            app.data.visibleColumns.splice(index, 1);
        } else {
            app.data.visibleColumns.push(columnKey);
        }
        
        app.saveData();
        this.render();
    },

    render() {
        this.filteredMembers = [...app.data.members];
        this.updateTable();
    },

    updateTable() {
        const thead = document.getElementById('datatableHead');
        const tbody = document.getElementById('datatableBody');
        
        thead.innerHTML = '';
        const headerRow = thead.insertRow();
        
        app.data.visibleColumns.forEach(key => {
            const th = document.createElement('th');
            th.textContent = app.data.columnNames[key];
            th.onclick = () => this.sort(key);
            headerRow.appendChild(th);
        });
        
        tbody.innerHTML = '';
        
        this.filteredMembers.forEach(member => {
            const row = tbody.insertRow();
            
            // 色分けロジック
            let rowBgColor = '';
            
            if (!member.completed) {
                // 最終期日の色分け
                if (member.deadline) {
                    const deadlineStatus = app.getTaskStatus(member.deadline);
                    if (deadlineStatus === 'danger') {
                        rowBgColor = '#ffcdd2'; // 薄い赤（期限切れまたは60日以内）
                    } else if (deadlineStatus === 'warning') {
                        rowBgColor = '#fff9c4'; // 薄い黄色（60日以内）
                    } else if (deadlineStatus === 'info') {
                        rowBgColor = '#b3e5fc'; // 薄い水色（90日以内）
                    }
                }
                
                // 設定期限も考慮
                if (!rowBgColor) {
                    if (member.alert1) {
                        const alert1Status = app.getTaskStatus(member.alert1);
                        if (alert1Status === 'danger') rowBgColor = '#ffcdd2';
                        else if (alert1Status === 'warning') rowBgColor = '#fff9c4';
                        else if (alert1Status === 'info') rowBgColor = '#b3e5fc';
                    }
                }
                
                if (!rowBgColor) {
                    if (member.alert2) {
                        const alert2Status = app.getTaskStatus(member.alert2);
                        if (alert2Status === 'danger') rowBgColor = '#ffcdd2';
                        else if (alert2Status === 'warning') rowBgColor = '#fff9c4';
                        else if (alert2Status === 'info') rowBgColor = '#b3e5fc';
                    }
                }
                
                if (!rowBgColor) {
                    if (member.alert3) {
                        const alert3Status = app.getTaskStatus(member.alert3);
                        if (alert3Status === 'danger') rowBgColor = '#ffcdd2';
                        else if (alert3Status === 'warning') rowBgColor = '#fff9c4';
                        else if (alert3Status === 'info') rowBgColor = '#b3e5fc';
                    }
                }
            }
            
            if (rowBgColor) {
                row.style.backgroundColor = rowBgColor;
            }
            
            if (member.completed) {
                row.style.backgroundColor = '#e0e0e0';
                row.style.opacity = '0.6';
                row.style.textDecoration = 'line-through';
            }
            
            app.data.visibleColumns.forEach(key => {
                const cell = row.insertCell();
                
                // セル個別の色分け
                let cellBg = '';
                if (!member.completed) {
                    if (key === 'deadline' && member.deadline) {
                        const status = app.getTaskStatus(member.deadline);
                        if (status === 'danger') cellBg = 'background-color: #ef9a9a; font-weight: bold;';
                        else if (status === 'warning') cellBg = 'background-color: #fff59d; font-weight: bold;';
                        else if (status === 'info') cellBg = 'background-color: #81d4fa; font-weight: bold;';
                    } else if (key === 'alert1' && member.alert1) {
                        const status = app.getTaskStatus(member.alert1);
                        if (status === 'danger') cellBg = 'background-color: #ef9a9a;';
                        else if (status === 'warning') cellBg = 'background-color: #fff59d;';
                        else if (status === 'info') cellBg = 'background-color: #81d4fa;';
                    } else if (key === 'alert2' && member.alert2) {
                        const status = app.getTaskStatus(member.alert2);
                        if (status === 'danger') cellBg = 'background-color: #ef9a9a;';
                        else if (status === 'warning') cellBg = 'background-color: #fff59d;';
                        else if (status === 'info') cellBg = 'background-color: #81d4fa;';
                    } else if (key === 'alert3' && member.alert3) {
                        const status = app.getTaskStatus(member.alert3);
                        if (status === 'danger') cellBg = 'background-color: #ef9a9a;';
                        else if (status === 'warning') cellBg = 'background-color: #fff59d;';
                        else if (status === 'info') cellBg = 'background-color: #81d4fa;';
                    }
                }
                
                if (cellBg) {
                    cell.setAttribute('style', cellBg);
                }
                
                cell.textContent = member[key] || '-';
            });
        });
    },

    sort(field) {
        this.filteredMembers.sort((a, b) => {
            let aVal = a[field] || '';
            let bVal = b[field] || '';
            
            if (aVal < bVal) return -1;
            if (aVal > bVal) return 1;
            return 0;
        });
        
        this.updateTable();
    },

    search() {
        const query = document.getElementById('datatableSearch').value.toLowerCase();
        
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

    exportCSV() {
        const headers = app.data.visibleColumns.map(key => app.data.columnNames[key]);
        
        // UTF-8 BOM付きでCSVを作成（Excelで文字化けしないように）
        let csv = '\uFEFF'; // UTF-8 BOM
        csv += headers.map(h => `"${h}"`).join(',') + '\n';
        
        this.filteredMembers.forEach(member => {
            const row = app.data.visibleColumns.map(key => {
                let value = member[key] || '';
                // 完了状態を日本語に変換
                if (key === 'completed') {
                    value = value ? '完了' : '未完了';
                }
                return value;
            });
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
    }
};
