
function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
}

function applyFontSize(size) {
    let fontSizeValue;
    switch(size) {
        case 'small': fontSizeValue = '14px'; break;
        case 'large': fontSizeValue = '18px'; break;
        default: fontSizeValue = '16px'; break;
    }
    document.documentElement.style.fontSize = fontSizeValue;
    localStorage.setItem('fontSize', size);
}

function loadSettings() {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    const savedFontSize = localStorage.getItem('fontSize') || 'medium';

    applyTheme(savedTheme);
    applyFontSize(savedFontSize);
}

// Apply settings immediately when the script loads to prevent flash
loadSettings();
