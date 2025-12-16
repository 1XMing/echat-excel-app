class ExcelApp {
    constructor() {
        this.tableData = [];
        this.rowCount = 0;
        this.colCount = 0;
        this.maxRows = 50;
        this.maxCols = 26;
        
        this.init();
    }
    
    init() {
        this.loadData();
        this.setupEventListeners();
        this.renderTable();
        this.updateInfo();
        
        // 自动保存
        setInterval(() => this.saveData(), 30000);
        
        // 检查URL参数
        this.checkUrlParams();
    }
    
    loadData() {
        const saved = localStorage.getItem('excelData');
        if (saved) {
            try {
                const data = JSON.parse(saved);
                this.tableData = data.tableData || [];
                this.rowCount = data.rowCount || 0;
                this.colCount = data.colCount || 0;
            } catch (e) {
                console.error('加载数据失败:', e);
                this.createDefaultTable();
            }
        } else {
            this.createDefaultTable();
        }
    }
    
    createDefaultTable() {
        this.tableData = [
            ['姓名', '年龄', '城市', '职业'],
            ['张三', '25', '北京', '工程师'],
            ['李四', '30', '上海', '设计师'],
            ['王五', '28', '深圳', '产品经理']
        ];
        this.rowCount = this.tableData.length;
        this.colCount = this.tableData[0] ? this.tableData[0].length : 0;
    }
    
    saveData() {
        const data = {
            tableData: this.tableData,
            rowCount: this.rowCount,
            colCount: this.colCount,
            lastUpdated: new Date().toISOString()
        };
        localStorage.setItem('excelData', JSON.stringify(data));
        
        // 更新最后修改时间
        document.getElementById('lastUpdated').textContent = 
            new Date().toLocaleString('zh-CN', { 
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit'
            });
    }
    
    renderTable() {
        const tableBody = document.getElementById('tableBody');
        const headerRow = document.getElementById('headerRow');
        
        // 清空表格
        tableBody.innerHTML = '';
        
        // 生成列标题
        headerRow.innerHTML = '<th class="corner-cell"><button id="clearAll" class="btn-icon" title="清空表格"><i class="fas fa-trash"></i></button></th>';
        
        for (let col = 0; col < this.colCount; col++) {
            const th = document.createElement('th');
            th.textContent = this.getColumnLetter(col);
            th.setAttribute('data-col', col);
            
            // 添加删除列按钮
            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'btn-icon delete-col';
            deleteBtn.innerHTML = '<i class="fas fa-times"></i>';
            deleteBtn.title = '删除此列';
            deleteBtn.onclick = (e) => {
                e.stopPropagation();
                this.deleteColumn(col);
            };
            
            th.appendChild(deleteBtn);
            headerRow.appendChild(th);
        }
        
        // 添加添加列按钮
        const addColTh = document.createElement('th');
        addColTh.className = 'add-col-cell';
        const addColBtn = document.createElement('button');
        addColBtn.className = 'btn-icon';
        addColBtn.innerHTML = '<i class="fas fa-plus"></i>';
        addColBtn.title = '添加列';
        addColBtn.onclick = () => this.addColumn();
        addColTh.appendChild(addColBtn);
        headerRow.appendChild(addColTh);
        
        // 生成表格行
        for (let row = 0; row < this.rowCount; row++) {
            const tr = document.createElement('tr');
            
            // 行号单元格
            const rowHeader = document.createElement('td');
            rowHeader.className = 'row-header';
            rowHeader.textContent = row + 1;
            
            // 添加删除行按钮
            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'btn-icon delete-row';
            deleteBtn.innerHTML = '<i class="fas fa-times"></i>';
            deleteBtn.title = '删除此行';
            deleteBtn.onclick = (e) => {
                e.stopPropagation();
                this.deleteRow(row);
            };
            rowHeader.appendChild(deleteBtn);
            
            tr.appendChild(rowHeader);
            
            // 数据单元格
            for (let col = 0; col < this.colCount; col++) {
                const td = document.createElement('td');
                const input = document.createElement('input');
                input.type = 'text';
                input.value = this.tableData[row] && this.tableData[row][col] ? this.tableData[row][col] : '';
                input.placeholder = `输入${this.getColumnLetter(col)}${row + 1}`;
                
                input.addEventListener('input', (e) => {
                    this.updateCell(row, col, e.target.value);
                });
                
                input.addEventListener('focus', (e) => {
                    e.target.select();
                });
                
                td.appendChild(input);
                tr.appendChild(td);
            }
            
            tableBody.appendChild(tr);
        }
        
        // 添加添加行
        if (this.rowCount < this.maxRows) {
            const addRowTr = document.createElement('tr');
            const addRowTd = document.createElement('td');
            addRowTd.colSpan = this.colCount + 1;
            addRowTd.className = 'add-row-cell';
            
            const addRowBtn = document.createElement('button');
            addRowBtn.className = 'btn btn-primary';
            addRowBtn.innerHTML = '<i class="fas fa-plus"></i> 添加新行';
            addRowBtn.onclick = () => this.addRow();
            
            addRowTd.appendChild(addRowBtn);
            addRowTr.appendChild(addRowTd);
            tableBody.appendChild(addRowTr);
        }
        
        this.updateInfo();
    }
    
    updateCell(row, col, value) {
        if (!this.tableData[row]) {
            this.tableData[row] = [];
        }
        this.tableData[row][col] = value;
        this.saveData();
    }
    
    addRow() {
        if (this.rowCount >= this.maxRows) {
            this.showToast('已达到最大行数限制');
            return;
        }
        
        this.rowCount++;
        this.renderTable();
        this.saveData();
        this.showToast('已添加新行');
    }
    
    addColumn() {
        if (this.colCount >= this.maxCols) {
            this.showToast('已达到最大列数限制');
            return;
        }
        
        this.colCount++;
        for (let row = 0; row < this.rowCount; row++) {
            if (!this.tableData[row]) {
                this.tableData[row] = [];
            }
            this.tableData[row].push('');
        }
        this.renderTable();
        this.saveData();
        this.showToast('已添加新列');
    }
    
    deleteRow(rowIndex) {
        if (confirm('确定要删除这一行吗？')) {
            this.tableData.splice(rowIndex, 1);
            this.rowCount = Math.max(0, this.rowCount - 1);
            this.renderTable();
            this.saveData();
            this.showToast('行已删除');
        }
    }
    
    deleteColumn(colIndex) {
        if (confirm('确定要删除这一列吗？')) {
            for (let row = 0; row < this.rowCount; row++) {
                if (this.tableData[row]) {
                    this.tableData[row].splice(colIndex, 1);
                }
            }
            this.colCount = Math.max(0, this.colCount - 1);
            this.renderTable();
            this.saveData();
            this.showToast('列已删除');
        }
    }
    
    getColumnLetter(col) {
        let letter = '';
        while (col >= 0) {
            letter = String.fromCharCode(65 + (col % 26)) + letter;
            col = Math.floor(col / 26) - 1;
        }
        return letter;
    }
    
    updateInfo() {
        document.getElementById('rowCount').textContent = this.rowCount;
        document.getElementById('colCount').textContent = this.colCount;
        
        const saved = localStorage.getItem('excelData');
        if (saved) {
            const data = JSON.parse(saved);
            if (data.lastUpdated) {
                document.getElementById('lastUpdated').textContent = 
                    new Date(data.lastUpdated).toLocaleString('zh-CN');
            }
        }
    }
    
    clearAll() {
        if (confirm('确定要清空所有数据吗？此操作不可撤销！')) {
            this.tableData = [];
            this.rowCount = 0;
            this.colCount = 0;
            this.renderTable();
            this.saveData();
            this.showToast('表格已清空');
        }
    }
    
    exportData() {
        const data = {
            data: this.tableData,
            metadata: {
                exported: new Date().toISOString(),
                rows: this.rowCount,
                cols: this.colCount
            }
        };
        
        const jsonStr = JSON.stringify(data, null, 2);
        const blob = new Blob([jsonStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `表格数据_${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.showToast('数据已导出');
    }
    
    importData(jsonStr) {
        try {
            const data = JSON.parse(jsonStr);
            if (data.data && Array.isArray(data.data)) {
                this.tableData = data.data;
                this.rowCount = this.tableData.length;
                this.colCount = this.tableData[0] ? this.tableData[0].length : 0;
                this.renderTable();
                this.saveData();
                this.showToast('数据导入成功');
                return true;
            } else {
                throw new Error('数据格式错误');
            }
        } catch (error) {
            this.showToast('导入失败：数据格式错误', 'error');
            return false;
        }
    }
    
    setupEventListeners() {
        // 添加行按钮
        document.getElementById('addRowBtn').addEventListener('click', () => this.addRow());
        
        // 添加列按钮
        document.getElementById('addColBtn').addEventListener('click', () => this.addColumn());
        
        // 清空表格
        document.addEventListener('click', (e) => {
            if (e.target.closest('#clearAll')) {
                this.clearAll();
            }
        });
        
        // 分享链接
        document.getElementById('shareLink').addEventListener('click', (e) => {
            e.preventDefault();
            this.showShareModal();
        });
        
        // 导出数据
        document.getElementById('exportData').addEventListener('click', (e) => {
            e.preventDefault();
            this.exportData();
        });
        
        // 导入数据
        document.getElementById('importData').addEventListener('click', (e) => {
            e.preventDefault();
            this.showImportModal();
        });
        
        // 关闭模态框
        document.querySelectorAll('.close-modal').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.modal').forEach(modal => {
                    modal.style.display = 'none';
                });
            });
        });
        
        // 点击模态框外部关闭
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                e.target.style.display = 'none';
            }
        });
        
        // 防止表格点击事件冒泡
        document.addEventListener('click', (e) => {
            if (e.target.closest('.dropdown-content')) {
                e.stopPropagation();
            }
        });
    }
    
    showShareModal() {
        const modal = document.getElementById('shareModal');
        const urlInput = document.getElementById('shareUrl');
        
        // 生成分享链接（使用URL参数包含数据）
        const dataStr = encodeURIComponent(JSON.stringify(this.tableData));
        const shareUrl = `${window.location.origin}${window.location.pathname}?data=${dataStr}`;
        
        urlInput.value = shareUrl;
        
        // 生成二维码
        const qrcodeDiv = document.getElementById('qrcode');
        qrcodeDiv.innerHTML = '';
        QRCode.toCanvas(qrcodeDiv, shareUrl, {
            width: 200,
            height: 200,
            margin: 1
        }, function (error) {
            if (error) console.error(error);
        });
        
        // 复制链接
        document.getElementById('copyLink').onclick = () => {
            urlInput.select();
            document.execCommand('copy');
            this.showToast('链接已复制到剪贴板');
        };
        
        modal.style.display = 'flex';
    }
    
    showImportModal() {
        const modal = document.getElementById('importModal');
        const textarea = document.getElementById('importDataText');
        textarea.value = '';
        modal.style.display = 'flex';
        
        // 确认导入
        document.getElementById('confirmImport').onclick = () => {
            if (this.importData(textarea.value)) {
                modal.style.display = 'none';
            }
        };
        
        // 取消导入
        document.getElementById('cancelImport').onclick = () => {
            modal.style.display = 'none';
        };
    }
    
    checkUrlParams() {
        const urlParams = new URLSearchParams(window.location.search);
        const dataParam = urlParams.get('data');
        
        if (dataParam) {
            try {
                const sharedData = JSON.parse(decodeURIComponent(dataParam));
                if (Array.isArray(sharedData) && sharedData.length > 0) {
                    if (confirm('检测到分享的数据，是否导入？')) {
                        this.tableData = sharedData;
                        this.rowCount = this.tableData.length;
                        this.colCount = this.tableData[0] ? this.tableData[0].length : 0;
                        this.renderTable();
                        this.saveData();
                        this.showToast('已导入分享的数据');
                        
                        // 清除URL参数
                        window.history.replaceState({}, document.title, window.location.pathname);
                    }
                }
            } catch (e) {
                console.error('解析分享数据失败:', e);
            }
        }
    }
    
    showToast(message, type = 'success') {
        const toast = document.getElementById('toast');
        toast.textContent = message;
        toast.style.display = 'block';
        toast.style.background = type === 'error' ? '#ff4444' : '#4CAF50';
        
        setTimeout(() => {
            toast.style.display = 'none';
        }, 3000);
    }
}

// 初始化应用
document.addEventListener('DOMContentLoaded', () => {
    window.excelApp = new ExcelApp();
});