document.addEventListener('DOMContentLoaded', () => {
    const searchBtn = document.getElementById('open-search-btn');
    const modal = document.getElementById('search-modal');
    const backdrop = document.getElementById('search-backdrop');
    const closeBtn = document.getElementById('close-search-btn');
    const input = document.getElementById('search-input');
    const resultsContainer = document.getElementById('search-results');

    let searchData = [];

    // Fetch JSON data for CNXHKH
    fetch('data/cnxhkh.json')
        .then(res => res.json())
        .then(data => {
            data.forEach(q => {
                searchData.push({
                    id: q.id,
                    category: 'Ôn Tập CNXHKH',
                    question: q.question,
                    answer: q.answer,
                    page: 'review',
                    hash: ''
                });
            });
        }).catch(() => console.error("Could not load cnxhkh.json for search"));

    function openModal() {
        if(modal) {
            modal.classList.add('active');
            input.value = '';
            input.focus();
            renderResults('');
        }
    }

    function closeModal() {
        if(modal) modal.classList.remove('active');
    }

    if(searchBtn) searchBtn.addEventListener('click', openModal);
    if(backdrop) backdrop.addEventListener('click', closeModal);
    if(closeBtn) closeBtn.addEventListener('click', closeModal);

    // Keyboard shortcut (Ctrl+K or Cmd+K)
    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            e.preventDefault();
            openModal();
        }
        if (e.key === 'Escape' && modal && modal.classList.contains('active')) {
            closeModal();
        }
    });

    function removeVietnameseTones(str) {
        if(!str) return '';
        str = str.replace(/à|á|ạ|ả|ã|â|ầ|ấ|ậ|ẩ|ẫ|ă|ằ|ắ|ặ|ẳ|ẵ/g,"a"); 
        str = str.replace(/è|é|ẹ|ẻ|ẽ|ê|ề|ế|ệ|ể|ễ/g,"e"); 
        str = str.replace(/ì|í|ị|ỉ|ĩ/g,"i"); 
        str = str.replace(/ò|ó|ọ|ỏ|õ|ô|ồ|ố|ộ|ổ|ỗ|ơ|ờ|ớ|ợ|ở|ỡ/g,"o"); 
        str = str.replace(/ù|ú|ụ|ủ|ũ|ư|ừ|ứ|ự|ử|ữ/g,"u"); 
        str = str.replace(/ỳ|ý|ỵ|ỷ|ỹ/g,"y"); 
        str = str.replace(/đ/g,"d");
        str = str.replace(/\u0300|\u0301|\u0303|\u0309|\u0323/g, "");
        str = str.replace(/\u02C6|\u0306|\u031B/g, "");
        return str;
    }

    if(input) {
        input.addEventListener('input', (e) => {
            renderResults(e.target.value);
        });
    }

    function renderResults(query) {
        if (!resultsContainer) return;
        
        resultsContainer.innerHTML = '';
        
        const cleanQuery = removeVietnameseTones(query.toLowerCase().trim());
        
        if (!cleanQuery) {
            resultsContainer.innerHTML = '<div class="search-empty">Gõ nội dung để tìm kiếm...</div>';
            return;
        }

        const filtered = searchData.filter(item => {
            return removeVietnameseTones((item.question || '').toLowerCase()).includes(cleanQuery) ||
                   removeVietnameseTones((item.answer || '').toLowerCase()).includes(cleanQuery) ||
                   removeVietnameseTones((item.category || '').toLowerCase()).includes(cleanQuery);
        });

        if (filtered.length === 0) {
            resultsContainer.innerHTML = '<div class="search-empty">Không tìm thấy kết quả nào.</div>';
            return;
        }

        // Limit results to 20 for performance
        const limited = filtered.slice(0, 20);

        resultsContainer.innerHTML = limited.map(item => {
            const hasDynamicLinks = document.querySelector('a[href^="?page="]') !== null;
            const linkPrefix = hasDynamicLinks ? '' : 'index.php';
            
            const highlight = (text, q) => {
                if (!q || !text) return text;
                const regex = new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
                return text.replace(regex, '<mark>$1</mark>');
            };

            const qNum = item.id;
            return `
                <a href="${linkPrefix}?page=${item.page}#qa-${qNum}" class="search-result-item" style="text-decoration: none; display: block; margin-bottom: 10px; border-bottom: 1px solid var(--border-color); padding-bottom: 10px;" onclick="document.getElementById('search-modal').classList.remove('active')">
                    <div class="search-result-category" style="font-size: 0.8rem; color: var(--primary-color); font-weight: bold; margin-bottom: 5px;">${item.category}</div>
                    <div class="search-result-title" style="font-size: 1rem; color: var(--text-color); font-weight: 500; margin-bottom: 5px;">
                        <span style="color: #3b82f6;">Câu ${qNum}:</span> ${highlight(item.question, query)}
                    </div>
                    ${item.answer ? `<div class="search-result-snippet" style="font-size: 0.9rem; color: #10b981; background: rgba(16, 185, 129, 0.1); padding: 8px; border-radius: 4px;"><span style="font-weight: bold;">Đáp án:</span> ${highlight(item.answer, query)}</div>` : ''}
                </a>
            `;
        }).join('');
    }
});
