// 通知システムモジュール
app.notification = {
    init() {
        // ブラウザ通知の許可をリクエスト
        this.requestPermission();
        
        // 起動時に自動チェック
        this.checkDeadlines();
        
        // 定期的にチェック（5分ごと）
        setInterval(() => {
            this.checkDeadlines();
        }, 5 * 60 * 1000);
    },

    requestPermission() {
        if ('Notification' in window) {
            if (Notification.permission === 'default') {
                Notification.requestPermission().then(permission => {
                    if (permission === 'granted') {
                        console.log('通知が許可されました');
                        this.showWelcomeNotification();
                    }
                });
            }
        }
    },

    showWelcomeNotification() {
        this.showDesktopNotification(
            '在留資格管理システム',
            'デスクトップ通知が有効になりました。期限が近づくと自動的に通知します。',
            'success'
        );
    },

    checkDeadlines() {
        const today = app.formatDate(new Date());
        const settings = JSON.parse(localStorage.getItem('emailSettings') || '{}');
        
        if (!settings.autoEmailEnabled) return;

        // 今日が期限のメンバーを検索
        const alertMembers = app.data.members.filter(member => {
            if (member.completed) return false;
            return member.alert1 === today || member.alert2 === today || member.alert3 === today || member.deadline === today;
        });

        if (alertMembers.length > 0) {
            this.showDeadlineAlerts(alertMembers, today);
        }
    },

    showDeadlineAlerts(members, today) {
        members.forEach(member => {
            let alertType = '';
            let urgency = 'normal';
            let alertColor = '#2196F3';
            
            if (member.deadline === today) {
                alertType = '最終期限当日';
                urgency = 'danger';
                alertColor = '#F44336';
            } else if (member.alert3 === today) {
                alertType = '緊急タスク（30日以内）';
                urgency = 'danger';
                alertColor = '#F44336';
            } else if (member.alert2 === today) {
                alertType = '期限が近いタスク（31〜60日）';
                urgency = 'warning';
                alertColor = '#FFC107';
            } else if (member.alert1 === today) {
                alertType = '猶予が長いタスク（60日以上）';
                urgency = 'info';
                alertColor = '#2196F3';
            }

            // デスクトップ通知
            this.showDesktopNotification(
                `⚠️ ${member.name}様の期限通知`,
                `${alertType}\n在留資格: ${member.taskType}\n最終期限: ${member.deadline}`,
                urgency
            );

            // シンプルなブラウザ内通知
            this.showSimpleBrowserNotification(member, alertType, alertColor);

            // 音声通知
            this.playNotificationSound(urgency);
        });

        // 通知センターに記録
        this.addToNotificationCenter(members, today);
    },

    showDesktopNotification(title, body, urgency = 'normal') {
        if ('Notification' in window && Notification.permission === 'granted') {
            const icon = urgency === 'danger' ? '🔴' : urgency === 'warning' ? '🟡' : '🔵';
            
            const notification = new Notification(title, {
                body: body,
                icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y="50" font-size="50">' + icon + '</text></svg>',
                badge: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y="50" font-size="50">📋</text></svg>',
                requireInteraction: urgency === 'danger', // 緊急時はユーザーが閉じるまで表示
                tag: 'deadline-alert',
                vibrate: urgency === 'danger' ? [200, 100, 200] : [100]
            });

            notification.onclick = () => {
                window.focus();
                notification.close();
            };

            // 10秒後に自動で閉じる（緊急時以外）
            if (urgency !== 'danger') {
                setTimeout(() => notification.close(), 10000);
            }
        }
    },

    showSimpleBrowserNotification(member, alertType, alertColor) {
        const notification = document.createElement('div');
        notification.className = 'browser-notification';
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            min-width: 350px;
            max-width: 450px;
            background: ${alertColor};
            color: white;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
            z-index: 10000;
            animation: slideInRight 0.5s ease-out;
        `;

        notification.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 10px;">
                <h3 style="margin: 0; font-size: 18px;">
                    ⚠️ 期限通知
                </h3>
                <button onclick="this.closest('.browser-notification').remove()" style="background: none; border: none; color: white; font-size: 24px; cursor: pointer; padding: 0; line-height: 1;">&times;</button>
            </div>
            <div style="font-size: 18px; font-weight: bold; margin-bottom: 10px;">
                ${member.name}様
            </div>
            <div style="font-size: 16px; margin-bottom: 8px; font-weight: bold;">
                ${alertType}
            </div>
            <div style="font-size: 14px; margin-bottom: 5px;">
                在留資格: ${member.taskType}
            </div>
            <div style="font-size: 16px; font-weight: bold; margin-top: 10px;">
                最終期限: ${member.deadline}
            </div>
            <div style="margin-top: 15px; text-align: right;">
                <button onclick="app.members.editMember('${member.id}'); this.closest('.browser-notification').remove();" style="background: white; color: ${alertColor}; border: none; padding: 10px 20px; border-radius: 4px; cursor: pointer; font-weight: bold; font-size: 14px;">
                    詳細を見る
                </button>
            </div>
        `;

        document.body.appendChild(notification);

        // 30秒後に自動で閉じる
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.5s ease-out';
            setTimeout(() => notification.remove(), 500);
        }, 30000);
    },

    playNotificationSound(urgency) {
        // Web Audio APIで通知音を生成
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        // 緊急度に応じて音を変える
        if (urgency === 'danger') {
            // 緊急: 高い音を3回
            oscillator.frequency.value = 880;
            gainNode.gain.value = 0.3;
            oscillator.start();
            oscillator.stop(audioContext.currentTime + 0.1);
            
            setTimeout(() => {
                const osc2 = audioContext.createOscillator();
                const gain2 = audioContext.createGain();
                osc2.connect(gain2);
                gain2.connect(audioContext.destination);
                osc2.frequency.value = 880;
                gain2.gain.value = 0.3;
                osc2.start();
                osc2.stop(audioContext.currentTime + 0.1);
            }, 150);
            
            setTimeout(() => {
                const osc3 = audioContext.createOscillator();
                const gain3 = audioContext.createGain();
                osc3.connect(gain3);
                gain3.connect(audioContext.destination);
                osc3.frequency.value = 880;
                gain3.gain.value = 0.3;
                osc3.start();
                osc3.stop(audioContext.currentTime + 0.1);
            }, 300);
        } else if (urgency === 'warning') {
            // 警告: 中程度の音を2回
            oscillator.frequency.value = 660;
            gainNode.gain.value = 0.2;
            oscillator.start();
            oscillator.stop(audioContext.currentTime + 0.1);
            
            setTimeout(() => {
                const osc2 = audioContext.createOscillator();
                const gain2 = audioContext.createGain();
                osc2.connect(gain2);
                gain2.connect(audioContext.destination);
                osc2.frequency.value = 660;
                gain2.gain.value = 0.2;
                osc2.start();
                osc2.stop(audioContext.currentTime + 0.1);
            }, 150);
        } else {
            // 通常: 低い音を1回
            oscillator.frequency.value = 440;
            gainNode.gain.value = 0.15;
            oscillator.start();
            oscillator.stop(audioContext.currentTime + 0.1);
        }
    },

    addToNotificationCenter(members, date) {
        const notifications = JSON.parse(localStorage.getItem('notifications') || '[]');
        
        members.forEach(member => {
            let alertType = '';
            if (member.deadline === date) alertType = '最終期限当日';
            else if (member.alert3 === date) alertType = '緊急タスク（30日以内）';
            else if (member.alert2 === date) alertType = '期限が近いタスク（31〜60日）';
            else if (member.alert1 === date) alertType = '猶予が長いタスク（60日以上）';

            notifications.unshift({
                id: Date.now() + Math.random(),
                memberId: member.id,
                memberName: member.name,
                taskType: member.taskType,
                deadline: member.deadline,
                alertType: alertType,
                timestamp: new Date().toISOString(),
                read: false
            });
        });

        // 最新100件のみ保持
        if (notifications.length > 100) notifications.length = 100;
        
        localStorage.setItem('notifications', JSON.stringify(notifications));
        this.updateNotificationBadge();
    },

    updateNotificationBadge() {
        const notifications = JSON.parse(localStorage.getItem('notifications') || '[]');
        const unreadCount = notifications.filter(n => !n.read).length;
        
        const badge = document.getElementById('notificationBadge');
        if (badge) {
            if (unreadCount > 0) {
                badge.textContent = unreadCount > 99 ? '99+' : unreadCount;
                badge.style.display = 'inline-block';
            } else {
                badge.style.display = 'none';
            }
        }
    },

    showNotificationCenter() {
        const notifications = JSON.parse(localStorage.getItem('notifications') || '[]');
        
        const modal = document.createElement('div');
        modal.className = 'modal active';
        modal.style.zIndex = '10000';
        
        modal.innerHTML = `
            <div class="modal-content" style="max-width: 700px;">
                <div class="modal-header">
                    <h2>🔔 通知センター</h2>
                    <button class="close" onclick="this.closest('.modal').remove()">&times;</button>
                </div>
                <div style="padding: 20px;">
                    <div style="margin-bottom: 15px; display: flex; justify-content: space-between;">
                        <button class="btn btn-small" onclick="app.notification.markAllAsRead(); this.closest('.modal').remove(); app.notification.showNotificationCenter();">すべて既読にする</button>
                        <button class="btn btn-small btn-secondary" onclick="app.notification.clearAllNotifications(); this.closest('.modal').remove();">すべて削除</button>
                    </div>
                    <div style="max-height: 500px; overflow-y: auto;">
                        ${notifications.length === 0 ? 
                            '<div style="text-align: center; padding: 40px; color: #666;">通知はありません</div>' :
                            notifications.map(n => `
                                <div style="padding: 15px; margin-bottom: 10px; background: ${n.read ? '#f5f5f5' : '#fff3cd'}; border-left: 4px solid ${n.read ? '#ddd' : '#ff9800'}; border-radius: 4px;">
                                    <div style="display: flex; justify-content: space-between; align-items: start;">
                                        <div style="flex: 1;">
                                            <div style="font-weight: bold; font-size: 16px; margin-bottom: 5px;">
                                                ${n.memberName}様 - ${n.alertType}
                                            </div>
                                            <div style="font-size: 14px; color: #666; margin-bottom: 3px;">
                                                在留資格: ${n.taskType}
                                            </div>
                                            <div style="font-size: 14px; color: #666; margin-bottom: 3px;">
                                                最終期限: ${n.deadline}
                                            </div>
                                            <div style="font-size: 12px; color: #999;">
                                                ${new Date(n.timestamp).toLocaleString('ja-JP')}
                                            </div>
                                        </div>
                                        <div>
                                            <button class="btn btn-small" onclick="app.members.editMember('${n.memberId}'); this.closest('.modal').remove();" style="margin-right: 5px;">詳細</button>
                                            <button class="btn btn-small btn-secondary" onclick="app.notification.deleteNotification('${n.id}'); this.closest('.modal').remove(); app.notification.showNotificationCenter();">削除</button>
                                        </div>
                                    </div>
                                </div>
                            `).join('')
                        }
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // すべて既読にする
        this.markAllAsRead();
    },

    markAllAsRead() {
        const notifications = JSON.parse(localStorage.getItem('notifications') || '[]');
        notifications.forEach(n => n.read = true);
        localStorage.setItem('notifications', JSON.stringify(notifications));
        this.updateNotificationBadge();
    },

    deleteNotification(id) {
        let notifications = JSON.parse(localStorage.getItem('notifications') || '[]');
        notifications = notifications.filter(n => n.id != id);
        localStorage.setItem('notifications', JSON.stringify(notifications));
        this.updateNotificationBadge();
    },

    clearAllNotifications() {
        if (confirm('すべての通知を削除しますか？')) {
            localStorage.setItem('notifications', '[]');
            this.updateNotificationBadge();
        }
    },

    testNotification() {
        // テスト通知を表示
        this.showDesktopNotification(
            'テスト通知',
            'これはテスト通知です。実際の通知はこのように表示されます。',
            'info'
        );

        const testMember = {
            id: 'test',
            name: 'テスト太郎',
            taskType: '技能実習1号ロ',
            deadline: '2025-12-31'
        };

        this.showSimpleBrowserNotification(testMember, '猶予が長いタスク（60日以上）', '#2196F3');
        this.playNotificationSound('info');
    }
};

// CSSアニメーションを追加
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }

    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }

    .browser-notification {
        transition: all 0.3s ease;
    }

    .browser-notification:hover {
        transform: scale(1.02);
        box-shadow: 0 6px 16px rgba(0,0,0,0.4);
    }
`;
document.head.appendChild(style);
