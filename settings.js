document.addEventListener('DOMContentLoaded', () => {
    const themeSelect = document.getElementById('theme-select');
    const fontSizeSelect = document.getElementById('fontsize-select');
    const clearDataBtn = document.getElementById('clear-data-btn');

    // Load current values into inputs
    const savedTheme = localStorage.getItem('theme') || 'dark';
    const savedFontSize = localStorage.getItem('fontSize') || 'medium';

    if (themeSelect) {
        themeSelect.value = savedTheme;
        themeSelect.addEventListener('change', (e) => {
            applyTheme(e.target.value);
        });
    }

    if (fontSizeSelect) {
        fontSizeSelect.value = savedFontSize;
        fontSizeSelect.addEventListener('change', (e) => {
            applyFontSize(e.target.value);
        });
    }

    if (clearDataBtn) {
        clearDataBtn.addEventListener('click', () => {
            if (confirm('Are you sure you want to clear all data? This cannot be undone.')) {
                localStorage.clear();
                // Re-apply settings because clearing localStorage wipes them too
                applyTheme('dark');
                applyFontSize('medium');
                // Reset inputs
                if (themeSelect) themeSelect.value = 'dark';
                if (fontSizeSelect) fontSizeSelect.value = 'medium';
                alert('Data cleared.');
            }
        });
    }
});
