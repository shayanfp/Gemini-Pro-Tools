(function() {
    let gplShowLeaveMessage = true;
    let gplCustomFont = "";
    let customStyleEl = null;
    let leaveMessageListenerActive = false;

    function handleBeforeUnload(e) {
        if (gplShowLeaveMessage) {
            e.preventDefault();
            e.returnValue = '';
        }
    }

    function updateLeaveMessageListener() {
        if (gplShowLeaveMessage && !leaveMessageListenerActive) {
            window.addEventListener('beforeunload', handleBeforeUnload);
            leaveMessageListenerActive = true;
        } else if (!gplShowLeaveMessage && leaveMessageListenerActive) {
            window.removeEventListener('beforeunload', handleBeforeUnload);
            leaveMessageListenerActive = false;
        }
    }

    function updateCustomStyles() {
        if (!customStyleEl) {
            customStyleEl = document.createElement('style');
            customStyleEl.id = 'gpl-custom-settings-styles';
            if (document.head) {
                document.head.appendChild(customStyleEl);
            } else {
                document.documentElement.appendChild(customStyleEl);
            }
        }

        let css = '';
        const targetSelectorsNormal = `body, button, input, textarea, select, :root .light-theme:where(.gm2-theme) .gmat-body-1, .gb_ha, .gb_dd, strong, h1, h2, h3, h4, h5, h6, .markdown h1, .markdown h2, .markdown h3, .markdown h4, .markdown h5, .markdown h6`;
        const targetSelectorsImportant = `p, h1, h2, h3, h4, h5, h6, .markdown h1, .markdown h2, .markdown h3, .markdown h4, .markdown h5, .markdown h6, .gds-label-l, .gds-body-m, .markdown table td, .gds-body-s, .gds-emphasized-body-s, .mat-mdc-text-field-wrapper textarea, .gds-body-l`;
        const codeSelectors = `.markdown code, .markdown code > span.selected, section[data-test-id="model-response"] code, section[data-test-id="model-response"] pre, pre code`;

        if (gplCustomFont && gplCustomFont.trim() !== '') {
            const fontName = gplCustomFont.trim();
            document.documentElement.style.setProperty('--gpl-active-font', `"${fontName}"`);
            css += `
                ${targetSelectorsNormal} { font-family: "${fontName}"; }
                ${targetSelectorsImportant} { font-family: "${fontName}" !important; }
                ${codeSelectors} { font-family: 'Google Sans Mono', monospace !important; }
            `;
        } else {
            // Respect the page's default font and any user-installed font extension
            document.documentElement.style.removeProperty('--gpl-active-font');
        }

        css += `
            .gpl-rtl-list-item::before {
                left: unset !important;
                right: 0 !important;
            }
        `;

        customStyleEl.textContent = css;
    }

    const persianRegex = /[ابپتثجچحخدذرزژسشصضطظعغفقکگلمنوهی]/;

    function processMarkdownLists() {
        // New Luminous UI renders native dir="rtl" SVG bullets without .markdown containers
        if (document.querySelector('declared-route-island-page') && !document.querySelector('.markdown')) {
            return;
        }
        const listItems = document.querySelectorAll('.markdown ul > li:not(.gpl-rtl-processed), .markdown ol > li:not(.gpl-rtl-processed)');
        listItems.forEach(li => {
            li.classList.add('gpl-rtl-processed');
            const textContent = li.textContent || "";
            if (persianRegex.test(textContent)) {
                li.classList.add('gpl-rtl-list-item');
            }
        });
    }

    function nodeMayContainMarkdownList(node) {
        if (!node || node.nodeType !== Node.ELEMENT_NODE) return false;
        if (node.matches && node.matches('.markdown, li, ul, ol')) {
            return !!(node.closest && node.closest('.markdown')) || (node.matches('.markdown') || !!node.querySelector('.markdown'));
        }
        return !!(node.querySelector && node.querySelector('.markdown ul > li, .markdown ol > li'));
    }

    let domObserverDebounce = null;
    const domObserver = new MutationObserver((mutations) => {
        // Fast bail-out on Luminous UI when no legacy .markdown exists
        if (document.querySelector('declared-route-island-page') && !document.querySelector('.markdown')) {
            return;
        }
        let shouldProcess = false;
        for (let i = 0; i < mutations.length; i++) {
            const added = mutations[i].addedNodes;
            for (let j = 0; j < added.length; j++) {
                if (nodeMayContainMarkdownList(added[j])) {
                    shouldProcess = true;
                    break;
                }
            }
            if (shouldProcess) break;
        }
        if (shouldProcess) {
            if (domObserverDebounce) clearTimeout(domObserverDebounce);
            domObserverDebounce = setTimeout(() => {
                processMarkdownLists();
            }, 300);
        }
    });

    function initObserver() {
        if (document.body) {
            domObserver.observe(document.body, { childList: true, subtree: true });
            processMarkdownLists();
        } else {
            setTimeout(initObserver, 100);
        }
    }
    initObserver();

    chrome.storage.local.get({
        gpl_show_leave_message: true,
        gpl_custom_font: ""
    }, (data) => {
        gplShowLeaveMessage = data.gpl_show_leave_message;
        gplCustomFont = data.gpl_custom_font;
        
        updateLeaveMessageListener();
        updateCustomStyles();
    });

    chrome.storage.onChanged.addListener((changes, area) => {
        if (area === 'local') {
            if (changes.gpl_show_leave_message !== undefined) {
                gplShowLeaveMessage = changes.gpl_show_leave_message.newValue;
                updateLeaveMessageListener();
            }
            if (changes.gpl_custom_font !== undefined) {
                gplCustomFont = changes.gpl_custom_font.newValue;
                updateCustomStyles();
            }
        }
    });
})();
