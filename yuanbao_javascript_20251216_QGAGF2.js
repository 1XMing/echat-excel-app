// 分享功能增强
class ShareManager {
    constructor() {
        this.shareData = null;
        this.init();
    }
    
    init() {
        this.setupShareListeners();
        this.setupClipboard();
    }
    
    setupShareListeners() {
        // 监听页面可见性变化，用于返回时刷新
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden) {
                this.checkForSharedData();
            }
        });
        
        // 监听存储变化（多标签页同步）
        window.addEventListener('storage', (e) => {
            if (e.key === 'excelData' && e.newValue) {
                if (confirm('检测到其他标签页更新了数据，是否同步？')) {
                    try {
                        const data = JSON.parse(e.newValue);
                        window.excelApp.tableData = data.tableData || [];
                        window.excelApp.rowCount = data.rowCount || 0;
                        window.excelApp.colCount = data.colCount || 0;
                        window.excelApp.renderTable();
                        window.excelApp.saveData();
                        window.excelApp.showToast('数据已从其他标签页同步');
                    } catch (error) {
                        console.error('同步数据失败:', error);
                    }
                }
            }
        });
    }
    
    setupClipboard() {
        // 复制功能增强
        document.addEventListener('copy', (e) => {
            const selection = window.getSelection();
            if (selection.toString().includes('\t')) {
                e.clipboardData.setData('text/plain', this.formatTableForClipboard(selection.toString()));
                e.preventDefault();
            }
        });
    }
    
    formatTableForClipboard(text) {
        // 将制表符分隔的文本转换为更易读的格式
        const rows = text.split('\n');
        const formattedRows = rows.map(row => {
            const cells = row.split('\t');
            return cells.join(' | ');
        });
        return formattedRows.join('\n');
    }
    
    checkForSharedData() {
        // 检查是否有来自其他应用的共享数据
        if (window.location.search.includes('data=')) {
            window.excelApp.checkUrlParams();
        }
    }
    
    // 生成短链接（如果需要可以对接短链接服务）
    async generateShortUrl(longUrl) {
        try {
            // 这里可以使用第三方短链接服务
            // 例如：https://tinyurl.com/api-create.php?url=
            const response = await fetch(`https://tinyurl.com/api-create.php?url=${encodeURIComponent(longUrl)}`);
            if (response.ok) {
                return await response.text();
            }
        } catch (error) {
            console.error('生成短链接失败:', error);
        }
        return longUrl; // 失败时返回原链接
    }
    
    // 分享到微信（需要微信JSSDK）
    shareToWeChat() {
        if (typeof wx === 'undefined') {
            this.showWeChatTips();
            return;
        }
        
        const shareUrl = window.location.href;
        const title = '共享表格数据';
        const desc = '点击查看和编辑共享表格数据';
        
        wx.onMenuShareTimeline({
            title: title,
            link: shareUrl,
            imgUrl: 'https://example.com/logo.png' // 替换为你的logo
        });
        
        wx.onMenuShareAppMessage({
            title: title,
            desc: desc,
            link: shareUrl,
            imgUrl: 'https://example.com/logo.png',
            type: 'link',
            dataUrl: ''
        });
    }
    
    showWeChatTips() {
        const tips = `
            <div style="text-align: center; padding: 20px;">
                <h3>微信分享提示</h3>
                <p>1. 点击右上角分享按钮</p>
                <p>2. 选择"发送给朋友"或"分享到朋友圈"</p>
                <p>3. 好友点击链接即可查看和编辑表格</p>
            </div>
        `;
        
        alert('请使用微信内置分享功能');
    }
}

// 初始化分享管理器
document.addEventListener('DOMContentLoaded', () => {
    window.shareManager = new ShareManager();
});

// 工具函数
function getShareableLink(data) {
    const jsonStr = JSON.stringify(data);
    const base64 = btoa(encodeURIComponent(jsonStr));
    return `${window.location.origin}${window.location.pathname}?share=${base64}`;
}

function parseShareableLink() {
    const params = new URLSearchParams(window.location.search);
    const shareParam = params.get('share');
    
    if (shareParam) {
        try {
            const jsonStr = decodeURIComponent(atob(shareParam));
            return JSON.parse(jsonStr);
        } catch (error) {
            console.error('解析分享链接失败:', error);
            return null;
        }
    }
    return null;
}

// 监听键盘快捷键
document.addEventListener('keydown', (e) => {
    // Ctrl+S 保存
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        window.excelApp.saveData();
        window.excelApp.showToast('已保存');
    }
    
    // Ctrl+Z 撤销（简易版）
    if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        e.preventDefault();
        // 可以扩展撤销功能
    }
});

// 页面关闭前提示保存
window.addEventListener('beforeunload', (e) => {
    // 如果有未保存的更改，可以在这里提示
    // 目前自动保存，所以不需要提示
});