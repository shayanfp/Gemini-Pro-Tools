(function() {
    // --- MAIN-world Clipboard Bridge Client (MV3 world: "MAIN", CSP/Trusted-Types safe) ---
    let gplBridgeConfirmed = false;
    let gplBridgeCheckPromise = null;

    function checkClipboardBridge(timeoutMs = 180) {
        if (gplBridgeConfirmed) return Promise.resolve(true);
        if (gplBridgeCheckPromise) return gplBridgeCheckPromise;

        gplBridgeCheckPromise = new Promise((resolve) => {
            const requestId = `ping_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
            let done = false;
            let timer = null;

            const finish = (ok) => {
                if (done) return;
                done = true;
                if (timer) clearTimeout(timer);
                document.removeEventListener('GPL_BRIDGE_PONG', onPong);
                if (ok) gplBridgeConfirmed = true;
                gplBridgeCheckPromise = null;
                resolve(ok);
            };

            const onPong = (e) => {
                if (e && e.detail && e.detail.requestId === requestId) {
                    finish(true);
                }
            };

            document.addEventListener('GPL_BRIDGE_PONG', onPong);
            timer = setTimeout(() => finish(false), timeoutMs);
            document.dispatchEvent(new CustomEvent('GPL_BRIDGE_PING', { detail: { requestId } }));
        });
        return gplBridgeCheckPromise;
    }

    function captureTextViaBridge(nativeCopyBtn, options = {}) {
        const {
            captureId = `gpl_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
            timeoutMs = 12000,
            slowThresholdMs = 2500,
            isCancelledFn = () => false,
            onSlow = null,
            suppressClipboard = true
        } = options;

        return new Promise((resolve) => {
            let settled = false;
            let armed = false;
            let armTimer = null;
            let captureTimer = null;
            let slowTimer = null;
            let cancelPoll = null;

            const cleanup = () => {
                if (armTimer) clearTimeout(armTimer);
                if (captureTimer) clearTimeout(captureTimer);
                if (slowTimer) clearTimeout(slowTimer);
                if (cancelPoll) clearInterval(cancelPoll);
                document.removeEventListener('GPL_BRIDGE_ARMED', onArmed);
                document.removeEventListener('GPL_BRIDGE_CAPTURED', onCaptured);
                document.dispatchEvent(new CustomEvent('GPL_BRIDGE_DISARM', { detail: { captureId } }));
            };

            const finish = (text) => {
                if (settled) return;
                settled = true;
                cleanup();
                resolve(typeof text === 'string' && text.length > 0 ? text : null);
            };

            const onCaptured = (e) => {
                const detail = e && e.detail;
                if (detail && detail.captureId === captureId && typeof detail.text === 'string' && detail.text.length > 0) {
                    finish(detail.text);
                }
            };

            const onArmed = (e) => {
                const detail = e && e.detail;
                if (!detail || detail.captureId !== captureId || armed || settled) return;
                armed = true;
                if (armTimer) {
                    clearTimeout(armTimer);
                    armTimer = null;
                }

                // Now it is guaranteed safe to click the native copy button
                try { nativeCopyBtn.focus(); } catch (err) {}
                try {
                    nativeCopyBtn.click();
                } catch (err) {
                    finish(null);
                    return;
                }

                if (typeof onSlow === 'function') {
                    slowTimer = setTimeout(() => {
                        if (!settled) onSlow();
                    }, slowThresholdMs);
                }

                captureTimer = setTimeout(() => finish(null), timeoutMs);
            };

            document.addEventListener('GPL_BRIDGE_ARMED', onArmed);
            document.addEventListener('GPL_BRIDGE_CAPTURED', onCaptured);

            cancelPoll = setInterval(() => {
                if (isCancelledFn()) finish(null);
            }, 120);

            armTimer = setTimeout(() => {
                if (!armed) finish(null);
            }, 500);

            document.dispatchEvent(new CustomEvent('GPL_BRIDGE_ARM', {
                detail: {
                    captureId,
                    suppressClipboard,
                    ttlMs: Math.min(timeoutMs + 4000, 25000)
                }
            }));
        });
    }

    function getCurrentGeminiChatId() {
        const match = location.pathname.match(/\/app\/([a-zA-Z0-9_-]+)/);
        return match ? match[1] : null;
    }

    function findRealChatScrollContainer() {
        const candidates = Array.from(document.querySelectorAll('infinite-scroller.chat-history, [data-chat-scrollport], .chat-history-scroll-container, infinite-scroller'));
        let best = null;
        let maxOverflow = 0;
        for (const el of candidates) {
            const overflow = el.scrollHeight - el.clientHeight;
            if (overflow > maxOverflow) {
                maxOverflow = overflow;
                best = el;
            }
        }
        return best || document.querySelector('[data-chat-scrollport], .chat-history-scroll-container, infinite-scroller.chat-history') || document.documentElement;
    }

    // Safe/slow mode toggle is kept in source code as a fallback for future Gemini changes.
    // Set to true if you ever want to expose the manual Safe Mode switch in the export popover again.
    const GPL_SHOW_SAFE_MODE_TOGGLE = false;

    // Isolated Content Script State
    let isRtlModeActiveForTab = false;
    let isPromptRtlActive = true; 
    let isCustomTablesEnabled = true;
    let isExportBarCollapsed = false;
    let exportOptions = {
        scope: 'all', // 'all' | 'last_n' | 'ai_only' | 'user_only'
        lastN: 5,
        safeMode: false
    };
    let isNotificationActive = false;
    let isAlarmActive = false;
    let alarmAudioContext = null;
    let alarmInterval = null;
    let alarmOscillator = null;
    let alarmGainNode = null;
    let alarmTimeout = null;

    function createButton(text, iconSvg, clickHandler, className = '') {
        const button = document.createElement('button');
        button.className = `gpl-button ${className}`;
        
        const icon = document.createElement('span');
        icon.innerHTML = iconSvg;
        icon.style.cssText = 'width: 16px; height: 16px; display: flex; align-items: center; justify-content: center;';
        button.appendChild(icon);

        if (text) {
            const textSpan = document.createElement('span');
            textSpan.className = 'gpt-button-text';
            textSpan.textContent = text;
            button.appendChild(textSpan);
        }
        
        button.onclick = clickHandler;
        return button;
    }

    function savePrompt(promptText, button) {
        chrome.storage.local.get({ prompts: [] }, (data) => {
            const prompts = data.prompts;
            const textToSave = promptText;
            
            if (prompts.some(p => p.text === textToSave)) {
                const originalHTML = button.innerHTML;
                button.textContent = GPL.t('alreadySaved');
                setTimeout(() => { button.innerHTML = originalHTML; }, 2000);
                return;
            }
            
            const cleanTitle = textToSave.trim().replace(/\n/g, ' ').substring(0, 40) + '...';
            const newPrompt = { id: Date.now(), title: cleanTitle, text: textToSave };
            
            prompts.push(newPrompt);
            chrome.storage.local.set({ prompts }, () => {
                const originalHTML = button.innerHTML;
                const originalBorder = button.style.borderColor;
                button.textContent = GPL.t('savedSuccess');
                button.style.borderColor = '#34a853';
                setTimeout(() => { 
                    button.innerHTML = originalHTML; 
                    button.style.borderColor = originalBorder;
                }, 2000);
            });
        });
    }

    const MESSAGE_SELECTOR = 'user-query, model-response, [data-test-id="user-query"], [data-test-id="model-response"], [data-testid="user-query"], [data-testid="model-response"]';

    function isUserQueryElement(el) {
        if (!el) return false;
        return el.tagName.toLowerCase() === 'user-query' ||
            el.getAttribute('data-test-id') === 'user-query' ||
            el.getAttribute('data-testid') === 'user-query';
    }

    function isModelResponseElement(el) {
        if (!el) return false;
        return el.tagName.toLowerCase() === 'model-response' ||
            el.getAttribute('data-test-id') === 'model-response' ||
            el.getAttribute('data-testid') === 'model-response';
    }

    function getCleanPromptFromDOM(userQuery) {
        if (!userQuery) return "";
        const lines = userQuery.querySelectorAll('.query-text-line');
        if (lines.length > 0) {
            return Array.from(lines).map(line => {
                let txt = line.textContent;
                if (txt.startsWith(' ')) txt = txt.substring(1);
                if (txt.endsWith(' ')) txt = txt.substring(0, txt.length - 1);
                return txt;
            }).join('\n');
        }
        const queryText = userQuery.querySelector('.query-text') || userQuery.querySelector('[data-testid="user-prompt-content"]');
        if (queryText) {
            const clone = queryText.cloneNode(true);
            const hidden = clone.querySelectorAll('.cdk-visually-hidden');
            hidden.forEach(el => el.remove());
            const ourBtns = clone.querySelectorAll('.gemini-pro-tools-buttons');
            ourBtns.forEach(el => el.remove());
            const inner = (clone.innerText || '').trim();
            if (inner) return inner;
            const blockSelector = 'p, li, pre, tr, h1, h2, h3, h4, h5, h6';
            const blocks = Array.from(clone.querySelectorAll(blockSelector)).filter(b => !b.parentElement?.closest(blockSelector));
            if (blocks.length > 0) {
                return blocks.map(b => (b.textContent || '').trim()).filter(Boolean).join('\n\n');
            }
            return (clone.textContent || '').trim();
        }
        return "";
    }

    function isCodeBlockElement(el) {
        if (!el) return false;
        return !!el.closest('code-block, .code-block, pre, .formatted-code-block-internal-container');
    }

    function isCodeCopyButton(btn) {
        if (!btn) return false;
        if (isCodeBlockElement(btn)) return true;

        const aria = (btn.getAttribute('aria-label') || '').toLowerCase();
        const tooltip = (btn.getAttribute('gemtooltip') || '').toLowerCase();
        const parentAria = (btn.parentElement?.getAttribute('arialabel') || '').toLowerCase();
        const parentTooltip = (btn.parentElement?.getAttribute('gemtooltip') || '').toLowerCase();
        const testId = (btn.getAttribute('data-test-id') || btn.parentElement?.getAttribute('data-test-id') || '').toLowerCase();
        const btnClass = (btn.className || '') + ' ' + (btn.parentElement?.className || '');

        if (testId.includes('gem-copy-button') || testId.includes('code')) return true;
        if (aria.includes('code') || aria.includes('کد')) return true;
        if (tooltip.includes('code') || tooltip.includes('کد')) return true;
        if (parentAria.includes('code') || parentAria.includes('کد')) return true;
        if (parentTooltip.includes('code') || parentTooltip.includes('کد')) return true;
        if (btnClass.includes('download-button')) return true;

        return false;
    }

    function findUserQueryCopyButton(userQuery) {
        if (!userQuery) return null;
        const btn = userQuery.querySelector(
            'button[data-testid="user-turn-copy-button"], ' +
            '[data-testid="user-turn-actions"] button[aria-label*="Copy"], ' +
            '[data-testid="user-turn-actions"] button[aria-label*="کپی"], ' +
            'button[data-test-id="prompt-copy-button"], ' +
            '[data-test-id="prompt-copy-button"] button, ' +
            'gem-icon-button[data-test-id="prompt-copy-button"] button, ' +
            'button[aria-label="Copy prompt"], ' +
            'button[aria-label*="Copy prompt"], ' +
            'button[aria-label*="کپی پرامپت"], ' +
            'gem-icon-button[arialabel="Copy prompt"] button, ' +
            'gem-icon-button[arialabel*="کپی"] button, ' +
            '.luminous-actions-container button[aria-label*="Copy"], ' +
            '.luminous-actions-container button[aria-label*="کپی"]'
        );
        if (btn && !isCodeCopyButton(btn)) return btn;

        const icon = userQuery.querySelector('.luminous-actions-container mat-icon[fonticon="copy"], .luminous-actions-container mat-icon[data-mat-icon-name="copy"]');
        if (icon) {
            const b = icon.closest('button');
            if (b && !isCodeCopyButton(b)) return b;
        }

        return null;
    }

    function findModelResponseCopyButton(modelResponse) {
        if (!modelResponse) return null;

        // 1. Primary & safest: Look inside the footer / message-actions container
        const actionsContainer = modelResponse.querySelector('message-actions, .response-container-footer, .actions-container-v2, [data-testid="chat-response-action-bar"]');
        if (actionsContainer) {
            // Priority 1: <copy-button> Angular custom element or new UI response copy button
            const copyBtnInsideTag = actionsContainer.querySelector('copy-button button, button[data-testid="response-copy-button"]');
            if (copyBtnInsideTag && !isCodeCopyButton(copyBtnInsideTag)) {
                return copyBtnInsideTag;
            }

            // Priority 2: Buttons in actionsContainer with exact copy labels
            const exactBtn = actionsContainer.querySelector(
                'button[aria-label="Copy"], ' +
                'button[aria-label="کپی"], ' +
                'button[aria-label="Copy response"], ' +
                'button[aria-label="کپی پاسخ"], ' +
                'gem-icon-button[gemtooltip="Copy response"] button, ' +
                'gem-icon-button[gemtooltip="کپی پاسخ"] button, ' +
                'gem-icon-button[arialabel="Copy"] button, ' +
                'gem-icon-button[arialabel="کپی"] button, ' +
                '[data-test-id="copy-button"] button, ' +
                'button[data-test-id="copy-button"]'
            );
            if (exactBtn && !isCodeCopyButton(exactBtn)) {
                return exactBtn;
            }

            // Priority 3: Fallback inside actionsContainer by icon
            const icon = actionsContainer.querySelector('mat-icon[fonticon="copy"], mat-icon[data-mat-icon-name="copy"]');
            if (icon) {
                const btn = icon.closest('button');
                if (btn && !isCodeCopyButton(btn)) {
                    return btn;
                }
            }
        }

        // 2. Secondary: <copy-button> tag anywhere in modelResponse (strictly excluding code blocks)
        const allCopyButtonTags = modelResponse.querySelectorAll('copy-button button');
        for (const btn of allCopyButtonTags) {
            if (!isCodeCopyButton(btn)) return btn;
        }

        // 3. Last fallback: any button in modelResponse with exact "Copy" or "کپی" label, strictly excluding code blocks
        const candidates = modelResponse.querySelectorAll(
            'button[data-testid="response-copy-button"], button[aria-label="Copy"], button[aria-label="کپی"], button[aria-label="Copy response"], button[aria-label="کپی پاسخ"], [data-test-id="copy-button"] button, button[data-test-id="copy-button"]'
        );
        for (const btn of candidates) {
            if (!isCodeCopyButton(btn)) return btn;
        }

        return null;
    }

    function addExportChatButton() {
        if (document.getElementById('gpl-export-wrapper')) return;

        if (!document.getElementById('gpl-export-btn-styles')) {
            const style = document.createElement('style');
            style.id = 'gpl-export-btn-styles';
            style.textContent = `
                .gpl-toggle-switch {
                    position: relative;
                    display: inline-block;
                    width: 38px;
                    height: 22px;
                    flex-shrink: 0;
                    margin: 0;
                }
                .gpl-toggle-switch input { opacity: 0; width: 0; height: 0; }
                .gpl-toggle-slider {
                    position: absolute;
                    cursor: pointer;
                    inset: 0;
                    transition: background-color 0.22s ease;
                    border-radius: 9999px;
                    background-color: var(--gpl-toggle-off-bg, rgba(0,0,0,0.18));
                    border: none;
                }
                .gpl-toggle-slider:before {
                    position: absolute;
                    content: "";
                    height: 16px;
                    width: 16px;
                    left: 3px;
                    top: 3px;
                    background-color: var(--gpl-toggle-knob, #ffffff);
                    transition: transform 0.22s cubic-bezier(0.2, 0, 0, 1);
                    border-radius: 50%;
                    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.22);
                }
                .gpl-toggle-switch input:checked + .gpl-toggle-slider {
                    background-color: var(--gpl-primary-color, #0b57d0);
                }
                .gpl-toggle-switch input:checked + .gpl-toggle-slider:before {
                    transform: translateX(16px);
                    background-color: #ffffff;
                }
            `;
            document.head.appendChild(style);
        }

        const oldBtn = document.getElementById('gpl-export-chat-btn');
        if (oldBtn) oldBtn.remove();

        const wrapper = document.createElement('div');
        wrapper.id = 'gpl-export-wrapper';
        wrapper.className = 'gpl-export-wrapper' + (isExportBarCollapsed ? ' gpl-collapsed' : '');

        const popover = document.createElement('div');
        popover.id = 'gpl-export-popover';
        popover.className = 'gpl-export-popover' + (GPL.currentLang === 'en' ? ' gpl-lang-en' : '');
        popover.innerHTML = `
            <div class="gpl-popover-title">
                <span data-gpl-pop-title>${GPL.t('exportOptionsTitle')}</span>
                <button type="button" class="gpl-popover-close-btn" id="gpl-popover-close-btn" title="${GPL.t('closeTooltip')}" aria-label="${GPL.t('closeTooltip')}">×</button>
            </div>
            <div class="gpl-scope-grid">
                <button type="button" class="gpl-scope-chip" data-scope="all">${GPL.t('exportScopeAll')}</button>
                <button type="button" class="gpl-scope-chip" data-scope="last_n">${GPL.t('exportScopeLastN')}</button>
                <button type="button" class="gpl-scope-chip" data-scope="ai_only">${GPL.t('exportScopeAiOnly')}</button>
                <button type="button" class="gpl-scope-chip" data-scope="user_only">${GPL.t('exportScopeUserOnly')}</button>
            </div>
            <div class="gpl-popover-last-n" id="gpl-popover-last-n-row" style="display: none;">
                <label for="gpl-export-last-n-input">${GPL.t('exportLastNLabel')}</label>
                <input type="number" id="gpl-export-last-n-input" min="1" max="500" value="${exportOptions.lastN}">
            </div>
            <div class="gpl-popover-preview-count" id="gpl-popover-preview-count" style="display: none;"></div>
            ${GPL_SHOW_SAFE_MODE_TOGGLE ? `
            <label class="gpl-popover-toggle-row">
                <span>${GPL.t('exportSafeModeLabel')}</span>
                <span class="gpl-toggle-switch">
                    <input type="checkbox" id="gpl-force-human-mode" ${exportOptions.safeMode ? 'checked' : ''}>
                    <span class="gpl-toggle-slider"></span>
                </span>
            </label>` : ''}
            <div class="gpl-popover-bridge-badge" id="gpl-bridge-status-badge">
                <span class="gpl-popover-bridge-dot"></span>
                <span id="gpl-bridge-status-text">${GPL.t('exportModeFallback')}</span>
            </div>
            <button type="button" class="gpl-btn gpl-btn-primary" id="gpl-popover-start-export-btn" style="width: 100%; padding: 9px 14px; font-size: 13px;">${GPL.t('startExportBtn')}</button>
        `;
        document.body.appendChild(popover);

        const getAllMessageElements = () => {
            const raw = Array.from(document.querySelectorAll(MESSAGE_SELECTOR));
            return raw.filter(el => !raw.some(other => other !== el && other.contains(el)));
        };

        const filterMessagesByOptions = (elements, opts) => {
            if (!opts || opts.scope === 'all') return elements;
            if (opts.scope === 'ai_only') return elements.filter(isModelResponseElement);
            if (opts.scope === 'user_only') return elements.filter(isUserQueryElement);
            if (opts.scope === 'last_n') {
                const count = Math.max(1, parseInt(opts.lastN, 10) || 1);
                return elements.length > count ? elements.slice(-count) : elements;
            }
            return elements;
        };

        const getUserBubbleEl = (userQueryEl) => {
            if (!userQueryEl) return null;
            return userQueryEl.querySelector('[data-testid="user-prompt-bubble"]') ||
                userQueryEl.querySelector('.user-query-bubble-with-background') ||
                userQueryEl.querySelector('.query-content') ||
                userQueryEl;
        };

        const getModelColumnEl = (modelEl) => {
            if (!modelEl) return null;
            if (modelEl.tagName.toLowerCase() === 'model-response') {
                return modelEl.querySelector('.response-container-header') ||
                    modelEl.querySelector('.markdown-main-panel > p') ||
                    modelEl.querySelector('.markdown-main-panel > *') ||
                    null;
            }
            return null;
        };

        const getPreviewScrollerLeft = () => {
            const scroller = document.querySelector('[data-chat-scrollport], infinite-scroller.chat-history');
            return scroller ? scroller.getBoundingClientRect().left : 0;
        };

        let lastBadgeSignature = '';
        let badgeRecords = [];

        const clearPreviewHighlights = () => {
            document.querySelectorAll('.gpl-export-preview-user-bubble').forEach(el => {
                el.classList.remove('gpl-export-preview-user-bubble');
            });
            document.querySelectorAll('.gpl-export-preview-model').forEach(el => {
                el.classList.remove('gpl-export-preview-model');
            });
            document.querySelectorAll('.gpl-export-preview-model-col').forEach(el => {
                el.classList.remove('gpl-export-preview-model-col');
                el.style.removeProperty('--gpl-hl-left');
                el.style.removeProperty('--gpl-hl-right');
            });
            document.querySelectorAll('.gpl-msg-badge-rail').forEach(el => el.remove());
            document.querySelectorAll('.gpl-msg-index-badge').forEach(el => el.remove());
            document.querySelectorAll('.gpl-msg-badge-anchor').forEach(el => {
                el.classList.remove('gpl-msg-badge-anchor');
                el.style.removeProperty('--gpl-badge-left');
                el.style.removeProperty('--gpl-badge-pad-top');
            });
            badgeRecords = [];
            lastBadgeSignature = '';
        };

        const applySelectionHighlights = (allEls, selectedSet, modelColMetrics) => {
            document.querySelectorAll('.gpl-export-preview-user-bubble').forEach(el => {
                el.classList.remove('gpl-export-preview-user-bubble');
            });
            document.querySelectorAll('.gpl-export-preview-model').forEach(el => {
                el.classList.remove('gpl-export-preview-model');
            });
            document.querySelectorAll('.gpl-export-preview-model-col').forEach(el => {
                el.classList.remove('gpl-export-preview-model-col');
                el.style.removeProperty('--gpl-hl-left');
                el.style.removeProperty('--gpl-hl-right');
            });

            if (exportOptions.scope !== 'all') {
                allEls.forEach(el => {
                    if (!selectedSet.has(el)) return;
                    if (isUserQueryElement(el)) {
                        const bubble = getUserBubbleEl(el);
                        if (bubble) bubble.classList.add('gpl-export-preview-user-bubble');
                    } else if (isModelResponseElement(el)) {
                        const metrics = modelColMetrics.get(el);
                        if (metrics) {
                            el.classList.add('gpl-export-preview-model-col');
                            el.style.setProperty('--gpl-hl-left', `${Math.max(0, Math.round(metrics.rawLeft - 18))}px`);
                            el.style.setProperty('--gpl-hl-right', `${Math.max(0, Math.round(metrics.rawRight - 18))}px`);
                        } else {
                            el.classList.add('gpl-export-preview-model');
                        }
                    }
                });
            }

            badgeRecords.forEach(rec => {
                rec.badge.classList.toggle('gpl-badge-selected', selectedSet.has(rec.el));
            });
        };

        const selectLastNFromBadge = (numFromBottom) => {
            const val = Math.min(500, Math.max(1, parseInt(numFromBottom, 10) || 1));
            exportOptions.scope = 'last_n';
            exportOptions.lastN = val;
            const input = document.getElementById('gpl-export-last-n-input');
            if (input) {
                input.value = val;
                input.classList.remove('gpl-input-pulse');
                void input.offsetWidth;
                input.classList.add('gpl-input-pulse');
            }
            syncFilterIndicators();
            updatePreviewHighlights(true);
            persistExportOptions();
        };

        const updatePreviewHighlights = (selectionOnly = false) => {
            const isOpen = popover.classList.contains('gpl-show');
            const previewCountEl = document.getElementById('gpl-popover-preview-count');

            const allEls = getAllMessageElements();
            const selectedEls = filterMessagesByOptions(allEls, exportOptions);
            const selectedSet = new Set(selectedEls);

            // Always show live loaded message count (and selected count when filtered)
            if (previewCountEl) {
                previewCountEl.style.display = 'block';
                if (exportOptions.scope === 'all') {
                    previewCountEl.classList.remove('gpl-is-filtered');
                    previewCountEl.textContent = GPL.t('exportLoadedCount', { total: allEls.length });
                } else {
                    previewCountEl.classList.add('gpl-is-filtered');
                    previewCountEl.textContent = GPL.t('exportSelectedCount', { selected: selectedEls.length, total: allEls.length });
                }
            }

            if (!isOpen) {
                if (badgeRecords.length) clearPreviewHighlights();
                return;
            }

            const scrollerLeft = getPreviewScrollerLeft();

            // Precompute column metrics for Legacy Angular model-response elements
            const modelColMetrics = new Map();
            if (exportOptions.scope !== 'all') {
                allEls.forEach(el => {
                    if (!isModelResponseElement(el)) return;
                    const colEl = getModelColumnEl(el);
                    if (!colEl) return;
                    const mrRect = el.getBoundingClientRect();
                    const colRect = colEl.getBoundingClientRect();
                    if (mrRect.width > 0 && colRect.width > 0 && mrRect.width - colRect.width > 120) {
                        const rawLeft = colRect.left - mrRect.left;
                        const rawRight = mrRect.right - colRect.right;
                        modelColMetrics.set(el, { mrRect, colRect, rawLeft, rawRight });
                    }
                });
            }

            const firstConnected = allEls.length ? allEls[0].isConnected : false;
            const structuralSig = `${exportOptions.scope}|${allEls.length}|${firstConnected}|${Math.round(scrollerLeft)}`;

            // Fast in-place update: avoids tearing down clickable badges during scrolling or clicking
            if (exportOptions.scope === 'last_n' && (selectionOnly || structuralSig === lastBadgeSignature) && badgeRecords.length === allEls.length && badgeRecords.every(r => r.badge.isConnected)) {
                applySelectionHighlights(allEls, selectedSet, modelColMetrics);
                return;
            }

            clearPreviewHighlights();
            lastBadgeSignature = structuralSig;

            // Show bottom-up sticky clickable index badges (1 = newest/last message) in 'last_n' mode
            if (exportOptions.scope === 'last_n') {
                const total = allEls.length;
                allEls.forEach((el, idx) => {
                    const numFromBottom = total - idx;
                    const isUser = isUserQueryElement(el);
                    const anchor = isUser ? getUserBubbleEl(el) : el;
                    if (!anchor) return;
                    const anchorRect = anchor.getBoundingClientRect();

                    let badgeLeftPx = -40;
                    let padTopPx = isUser ? 20 : 10;

                    if (!isUser) {
                        const metrics = modelColMetrics.get(el);
                        if (metrics) {
                            const colEdge = Math.max(0, metrics.rawLeft - 18);
                            const badgeEdge = metrics.mrRect.left + colEdge - 40;
                            if (badgeEdge - scrollerLeft >= 4) {
                                badgeLeftPx = Math.round(colEdge - 40);
                            } else {
                                badgeLeftPx = 8;
                            }
                            padTopPx = 18;
                        } else if (anchorRect.left - scrollerLeft < 44) {
                            badgeLeftPx = 8;
                        }
                    } else if (anchorRect.left - scrollerLeft < 44) {
                        badgeLeftPx = 8;
                        padTopPx = 6;
                    }

                    anchor.classList.add('gpl-msg-badge-anchor');
                    anchor.style.setProperty('--gpl-badge-left', `${badgeLeftPx}px`);
                    anchor.style.setProperty('--gpl-badge-pad-top', `${padTopPx}px`);

                    const rail = document.createElement('div');
                    rail.className = 'gpl-msg-badge-rail';
                    rail.setAttribute('data-hide-from-message-actions', '');
                    rail.setAttribute('aria-hidden', 'true');

                    const badge = document.createElement('span');
                    badge.className = 'gpl-msg-index-badge' + (selectedSet.has(el) ? ' gpl-badge-selected' : '');
                    badge.textContent = String(numFromBottom);
                    badge.title = GPL.t('badgeClickHint', { n: numFromBottom });
                    badge.dataset.gplMsgIndex = String(numFromBottom);
                    badge.setAttribute('data-hide-from-message-actions', '');
                    badge.addEventListener('mousedown', (ev) => {
                        ev.stopPropagation();
                    });
                    badge.addEventListener('click', (ev) => {
                        ev.preventDefault();
                        ev.stopPropagation();
                        selectLastNFromBadge(numFromBottom);
                    });

                    rail.appendChild(badge);
                    anchor.appendChild(rail);
                    badgeRecords.push({ el, badge });
                });
            }

            applySelectionHighlights(allEls, selectedSet, modelColMetrics);
        };

        // Expose live refresh hook so scrolling/new messages update the open popover count & badges automatically
        window.__gplRefreshExportPreview = () => {
            if (popover.classList.contains('gpl-show')) {
                updatePreviewHighlights();
            }
        };

        const syncFilterIndicators = () => {
            const hasFilter = exportOptions.scope !== 'all';
            const optBtn = document.getElementById('gpl-export-options-btn');
            if (optBtn) optBtn.classList.toggle('gpl-has-filter', hasFilter);

            const badge = document.getElementById('gpl-export-scope-badge');
            if (badge) {
                if (!hasFilter) {
                    badge.style.display = 'none';
                    badge.textContent = '';
                } else {
                    badge.style.display = 'inline-flex';
                    if (exportOptions.scope === 'last_n') {
                        badge.textContent = String(exportOptions.lastN);
                    } else if (exportOptions.scope === 'ai_only') {
                        badge.textContent = GPL.t('exportScopeBadgeAi');
                    } else if (exportOptions.scope === 'user_only') {
                        badge.textContent = GPL.t('exportScopeBadgeUser');
                    }
                }
            }
        };

        const syncPopoverUI = () => {
            popover.querySelectorAll('.gpl-scope-chip').forEach(chip => {
                chip.classList.toggle('active', chip.dataset.scope === exportOptions.scope);
            });
            const lastNRow = document.getElementById('gpl-popover-last-n-row');
            if (lastNRow) lastNRow.style.display = exportOptions.scope === 'last_n' ? 'flex' : 'none';
            const lastNInput = document.getElementById('gpl-export-last-n-input');
            if (lastNInput && document.activeElement !== lastNInput) lastNInput.value = exportOptions.lastN;
            const safeChk = document.getElementById('gpl-force-human-mode');
            if (safeChk) safeChk.checked = !!exportOptions.safeMode;
            syncFilterIndicators();
            updatePreviewHighlights();
        };

        // Scope always resets to 'all' on page refresh; persist only lastN & safeMode preference
        const persistExportOptions = () => {
            chrome.storage.local.set({
                gpl_export_options: {
                    lastN: exportOptions.lastN,
                    safeMode: exportOptions.safeMode
                }
            });
        };

        const updateBridgeBadge = async () => {
            const ok = await checkClipboardBridge();
            const badge = document.getElementById('gpl-bridge-status-badge');
            const text = document.getElementById('gpl-bridge-status-text');
            if (badge && text) {
                badge.classList.toggle('gpl-bridge-on', ok);
                text.textContent = ok ? GPL.t('exportModeBridge') : GPL.t('exportModeFallback');
            }
        };

        const closePopover = () => {
            popover.classList.remove('gpl-show');
            optionsBtn.classList.remove('active');
            clearPreviewHighlights();
        };

        popover.querySelectorAll('.gpl-scope-chip').forEach(chip => {
            chip.onclick = () => {
                exportOptions.scope = chip.dataset.scope;
                syncPopoverUI();
                persistExportOptions();
            };
        });

        const lastNInput = popover.querySelector('#gpl-export-last-n-input');
        if (lastNInput) {
            lastNInput.addEventListener('input', () => {
                const rawVal = parseInt(lastNInput.value, 10);
                if (!isNaN(rawVal) && rawVal >= 1) {
                    exportOptions.lastN = Math.min(500, rawVal);
                    syncFilterIndicators();
                    updatePreviewHighlights();
                }
            });
            lastNInput.addEventListener('change', () => {
                const val = Math.min(500, Math.max(1, parseInt(lastNInput.value, 10) || 5));
                exportOptions.lastN = val;
                lastNInput.value = val;
                syncFilterIndicators();
                updatePreviewHighlights();
                persistExportOptions();
            });
        }

        const safeChk = popover.querySelector('#gpl-force-human-mode');
        if (safeChk) {
            safeChk.addEventListener('change', () => {
                exportOptions.safeMode = safeChk.checked;
                persistExportOptions();
            });
        }

        const closePopoverBtn = popover.querySelector('#gpl-popover-close-btn');
        if (closePopoverBtn) {
            closePopoverBtn.onclick = (e) => {
                e.stopPropagation();
                closePopover();
            };
        }

        const popoverStartBtn = popover.querySelector('#gpl-popover-start-export-btn');
        if (popoverStartBtn) {
            popoverStartBtn.onclick = async () => {
                closePopover();
                await exportEntireChat(GPL_SHOW_SAFE_MODE_TOGGLE ? exportOptions.safeMode : false, exportOptions);
            };
        }

        const exportBtn = document.createElement('button');
        exportBtn.type = 'button';
        exportBtn.id = 'gpl-export-chat-btn';
        exportBtn.className = 'gpl-floating-btn gpl-export-collapsible';
        exportBtn.style.cssText = 'position: relative; right: auto; bottom: auto; left: auto; top: auto; margin: 0; flex-shrink: 0;';
        exportBtn.innerHTML = `
            <span class="gpl-icon">${GPL.icons.markdown}</span>
            <span class="gpl-text">${GPL.t('markdownExportBtn')}</span>
            <span class="gpl-scope-badge" id="gpl-export-scope-badge" style="display: none;"></span>
        `;
        exportBtn.onclick = async () => {
            closePopover();
            await exportEntireChat(GPL_SHOW_SAFE_MODE_TOGGLE ? exportOptions.safeMode : false, exportOptions);
        };

        const dividerOptions = document.createElement('span');
        dividerOptions.className = 'gpl-export-divider gpl-export-collapsible';

        const optionsBtn = document.createElement('button');
        optionsBtn.type = 'button';
        optionsBtn.id = 'gpl-export-options-btn';
        optionsBtn.className = 'gpl-floating-btn gpl-floating-icon-btn gpl-export-collapsible';
        optionsBtn.title = GPL.t('exportOptionsTooltip');
        optionsBtn.innerHTML = `<span class="gpl-icon">${GPL.icons.sliders}</span>`;
        optionsBtn.onclick = (e) => {
            e.stopPropagation();
            const willOpen = !popover.classList.contains('gpl-show');
            if (willOpen) {
                popover.classList.add('gpl-show');
                optionsBtn.classList.add('active');
                syncPopoverUI();
                updateBridgeBadge();
            } else {
                closePopover();
            }
        };

        const dividerTables = document.createElement('span');
        dividerTables.className = 'gpl-export-divider gpl-export-collapsible';

        const toggleTablesBtn = document.createElement('button');
        toggleTablesBtn.type = 'button';
        toggleTablesBtn.id = 'gpl-toggle-tables-btn';
        toggleTablesBtn.className = 'gpl-floating-btn gpl-floating-icon-btn gpl-export-collapsible' + (isCustomTablesEnabled ? ' active' : '');
        toggleTablesBtn.title = GPL.t(isCustomTablesEnabled ? 'toggleTablesOnTooltip' : 'toggleTablesOffTooltip');
        toggleTablesBtn.innerHTML = `<span class="gpl-icon">${GPL.icons.table}</span>`;
        toggleTablesBtn.onclick = () => {
            setCustomTablesEnabled(!isCustomTablesEnabled, true);
        };

        const dividerCollapse = document.createElement('span');
        dividerCollapse.className = 'gpl-export-divider gpl-export-collapsible';

        const collapseBtn = document.createElement('button');
        collapseBtn.type = 'button';
        collapseBtn.id = 'gpl-collapse-bar-btn';
        collapseBtn.className = 'gpl-floating-btn gpl-floating-icon-btn';
        const syncCollapseIcon = () => {
            wrapper.classList.toggle('gpl-collapsed', isExportBarCollapsed);
            collapseBtn.innerHTML = `<span class="gpl-icon">${isExportBarCollapsed ? GPL.icons.markdown : GPL.icons.chevronRight}</span>`;
            collapseBtn.title = GPL.t(isExportBarCollapsed ? 'expandBarTooltip' : 'collapseBarTooltip');
        };
        collapseBtn.onclick = () => {
            isExportBarCollapsed = !isExportBarCollapsed;
            if (isExportBarCollapsed) closePopover();
            syncCollapseIcon();
            chrome.storage.local.set({ gpl_export_bar_collapsed: isExportBarCollapsed });
        };
        syncCollapseIcon();
        syncPopoverUI();
        checkClipboardBridge();

        let lastScrollActivityAt = 0;
        window.addEventListener('scroll', () => { lastScrollActivityAt = Date.now(); }, { passive: true, capture: true });

        document.addEventListener('click', (e) => {
            if (!popover.classList.contains('gpl-show')) return;
            const target = e.target;
            if (popover.contains(target) || optionsBtn.contains(target)) return;
            // Never close when clicking a message index badge/rail
            if (target && target.closest && target.closest('.gpl-msg-index-badge, .gpl-msg-badge-rail')) return;
            // Never close while scrolling or clicking/dragging a scrollbar
            if (Date.now() - lastScrollActivityAt < 300) return;
            if (target && target.nodeType === Node.ELEMENT_NODE) {
                const isScrollerEl = target.matches && target.matches('infinite-scroller, [data-chat-scrollport]');
                if (isScrollerEl) return;
                const rect = target.getBoundingClientRect ? target.getBoundingClientRect() : null;
                if (rect && ((e.clientX >= rect.left + target.clientWidth && target.scrollHeight > target.clientHeight) ||
                    (e.clientY >= rect.top + target.clientHeight && target.scrollWidth > target.clientWidth))) {
                    return;
                }
            }
            // In 'last_n' mode keep settings open while user browses, scrolls, expands turns, and clicks badges
            if (exportOptions.scope === 'last_n') return;
            closePopover();
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && popover.classList.contains('gpl-show')) {
                closePopover();
            }
        });

        wrapper.appendChild(exportBtn);
        wrapper.appendChild(dividerOptions);
        wrapper.appendChild(optionsBtn);
        wrapper.appendChild(dividerTables);
        wrapper.appendChild(toggleTablesBtn);
        wrapper.appendChild(dividerCollapse);
        wrapper.appendChild(collapseBtn);

        document.body.appendChild(wrapper);
    }

    function applyCustomTablesVisibility() {
        document.body.classList.toggle('gpl-tables-disabled', !isCustomTablesEnabled);
        const toggleBtn = document.getElementById('gpl-toggle-tables-btn');
        if (toggleBtn) {
            toggleBtn.classList.toggle('active', isCustomTablesEnabled);
            toggleBtn.title = GPL.t(isCustomTablesEnabled ? 'toggleTablesOnTooltip' : 'toggleTablesOffTooltip');
        }

        if (!isCustomTablesEnabled) {
            // 1. Stop width & lazy observers completely (0ms overhead when disabled)
            disconnectTableWidthObserver();
            disconnectTableLazyObserver();
            // 2. Restore every native table cleanly & clear metadata
            document.querySelectorAll('[data-gpl-enhanced="true"]').forEach(block => {
                const hiddenTarget = block._gplHiddenTarget || block;
                if (block._gplHiddenClass) hiddenTarget.classList.remove(block._gplHiddenClass);
                block.removeAttribute('data-gpl-enhanced');
                delete block._gplWrapper;
                delete block._gplCustomTable;
                delete block._gplLastFingerprint;
                delete block._gplLastUpdated;
                delete block._gplHiddenTarget;
                delete block._gplHiddenClass;
                delete block._gplUserShowOriginal;
            });
            // 3. Physically detach ALL custom table DOM nodes (reclaims ~2,650 nodes / -21.7% DOM!)
            document.querySelectorAll('.gpl-custom-table-wrapper').forEach(w => w.remove());
        } else {
            // Clean fresh pass: removes any orphans, sets --gpl-table-width once, rebuilds every table
            cleanupOrphanedWrappers();
            initTableWidthObserver();
            updateTableWidthVar(true);
            enhanceTables(true);
        }
    }

    function setCustomTablesEnabled(enabled, persist = false) {
        isCustomTablesEnabled = !!enabled;
        applyCustomTablesVisibility();
        if (persist) {
            chrome.storage.local.set({ gpl_custom_tables_enabled: isCustomTablesEnabled });
        }
    }

    async function readCurrentClipboard() {
        try {
            return await navigator.clipboard.readText();
        } catch (err) {
            try {
                const ta = document.createElement('textarea');
                ta.style.position = 'fixed';
                ta.style.opacity = '0';
                document.body.appendChild(ta);
                ta.focus();
                document.execCommand('paste');
                const val = ta.value;
                document.body.removeChild(ta);
                if (val) return val;
            } catch(e) {}
            return null;
        }
    }

    function extractTextCriticalMethod(el) {
        const markdownEl = el.querySelector('.markdown') ||
            el.querySelector('[data-model-response-turn-id]') ||
            el.querySelector('[data-highlight-to-ask-host]');
        if (markdownEl) {
            const inner = (markdownEl.innerText || '').trim();
            if (inner) return inner;
            const clone = markdownEl.cloneNode(true);
            clone.querySelectorAll('[data-testid="chat-response-action-bar"], [data-testid="table-more-options-button"]').forEach(n => n.remove());
            const blockSelector = 'p, li, pre, tr, h1, h2, h3, h4, h5, h6';
            const blocks = Array.from(clone.querySelectorAll(blockSelector)).filter(b => !b.parentElement?.closest(blockSelector));
            if (blocks.length > 0) {
                return blocks.map(b => (b.textContent || '').trim()).filter(Boolean).join('\n\n');
            }
            return (clone.textContent || '').trim() || GPL.t('textExtractionError');
        }
        return GPL.t('textExtractionError');
    }

    async function copyToClipboardRobust(text) {
        if (!text) return false;
        
        // 1. Primary: Modern Asynchronous Clipboard API
        try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
                await navigator.clipboard.writeText(text);
                return true;
            }
        } catch (e1) {
            console.warn('writeText failed, falling back to ClipboardItem...', e1);
        }

        // 2. Fallback: ClipboardItem with Blob
        try {
            if (navigator.clipboard && navigator.clipboard.write && typeof ClipboardItem !== 'undefined') {
                const blob = new Blob([text], { type: 'text/plain' });
                const item = new ClipboardItem({ 'text/plain': blob });
                await navigator.clipboard.write([item]);
                return true;
            }
        } catch (e2) {
            console.warn('ClipboardItem failed, falling back to execCommand...', e2);
        }

        // 3. Fallback: High-reliability textarea selection execCommand
        try {
            const ta = document.createElement('textarea');
            ta.value = text;
            ta.setAttribute('readonly', '');
            ta.style.position = 'fixed';
            ta.style.top = '0';
            ta.style.left = '0';
            ta.style.width = '2em';
            ta.style.height = '2em';
            ta.style.padding = '0';
            ta.style.border = 'none';
            ta.style.outline = 'none';
            ta.style.boxShadow = 'none';
            ta.style.background = 'transparent';
            ta.style.opacity = '0.01';
            ta.style.zIndex = '-1';
            document.body.appendChild(ta);
            ta.focus();
            ta.select();
            ta.setSelectionRange(0, ta.value.length);
            const success = document.execCommand('copy');
            document.body.removeChild(ta);
            if (success) return true;
        } catch (e3) {
            console.error('All copy methods failed:', e3);
        }

        return false;
    }

    async function writeToClipboardSafe(text) {
        return await copyToClipboardRobust(text);
    }

    async function exportEntireChat(forceHumanMode, optionsOverride = null) {
        if (document.getElementById('gpl-export-panel')) return;
        applyTheme();
        const activeOptions = optionsOverride || exportOptions || { scope: 'all', lastN: 5, safeMode: !!forceHumanMode };
        if (!document.getElementById('gpl-export-styles')) {
            const style = document.createElement('style');
            style.id = 'gpl-export-styles';
            style.textContent = `
                @keyframes gpl-spin { 100% { transform: rotate(360deg); } }
                @keyframes gpl-shimmer {
                    0% { background-position: 200% 0; }
                    100% { background-position: -200% 0; }
                }
                .gpl-floating-export-panel {
                    position: fixed; bottom: 72px; right: 20px;
                    background: var(--gpl-surface-glass, rgba(255,255,255,0.96));
                    color: var(--gpl-text-color, #1f1f1f);
                    padding: 16px 20px; border-radius: 20px;
                    box-shadow: 0 12px 32px var(--gpl-shadow-color, rgba(0,0,0,0.14)), 0 2px 6px rgba(0,0,0,0.06);
                    z-index: 10000; display: flex; flex-direction: column; gap: 10px;
                    direction: rtl;
                    border: 1px solid var(--gpl-border-color, rgba(0,0,0,0.09));
                    transition: opacity 0.25s ease, transform 0.25s ease;
                    width: 340px; max-width: calc(100vw - 40px);
                    box-sizing: border-box;
                }
                .gpl-export-panel-top {
                    display: flex; align-items: center; gap: 10px;
                }
                .gpl-export-meta {
                    display: flex; align-items: center; gap: 8px;
                    font-size: 11.5px; color: var(--gpl-secondary-text-color, #888);
                }
                .gpl-export-badge {
                    background: var(--gpl-primary-soft-bg, rgba(11,87,208,0.1));
                    color: var(--gpl-primary-color, #0b57d0);
                    padding: 2px 8px; border-radius: 9999px; font-weight: 600; font-size: 11px;
                }
                .gpl-progress-track {
                    width: 100%; height: 7px; border-radius: 9999px;
                    background: var(--gpl-secondary-color, rgba(0,0,0,0.06));
                    overflow: hidden; position: relative;
                }
                .gpl-progress-fill {
                    height: 100%; width: 0%; border-radius: 9999px;
                    background: linear-gradient(90deg, #0b57d0, #4285f4, #7baaf7);
                    transition: width 0.28s cubic-bezier(0.2, 0, 0, 1);
                }
                .gpl-theme-active-dark .gpl-progress-fill {
                    background: linear-gradient(90deg, #669df6, #8ab4f8, #a8c7fa);
                }
                .gpl-progress-fill.gpl-indeterminate {
                    width: 100% !important;
                    background: linear-gradient(90deg, transparent, #4285f4, #0b57d0, transparent);
                    background-size: 200% 100%;
                    animation: gpl-shimmer 1.4s ease-in-out infinite;
                }
                .gpl-export-spinner {
                    width: 18px; height: 18px; flex-shrink: 0;
                    border: 2.5px solid var(--gpl-border-color, rgba(255,255,255,0.15));
                    border-top-color: var(--gpl-primary-color, #0b57d0); border-radius: 50%;
                    animation: gpl-spin 0.85s linear infinite;
                }
                #gpl-cancel-export-btn {
                    border-radius: 9999px !important;
                    background: var(--gpl-danger-soft-bg, rgba(217,48,37,0.12)) !important;
                    color: var(--gpl-danger-color, #d93025) !important;
                    border: none !important;
                    padding: 5px 12px !important;
                    font-size: 12px !important;
                    font-weight: 600 !important;
                    cursor: pointer !important;
                    transition: all 0.16s ease !important;
                    flex-shrink: 0;
                }
                #gpl-cancel-export-btn:hover {
                    background: var(--gpl-danger-color, #d93025) !important;
                    color: #ffffff !important;
                }
                #gpl-cancel-export-btn:disabled {
                    opacity: 0.55 !important;
                    cursor: default !important;
                    pointer-events: none !important;
                }
                
                .gpl-name-modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.45); z-index: 100000; display: flex; align-items: center; justify-content: center; direction: rtl; opacity: 0; transition: opacity 0.2s ease; }
                .gpl-name-modal-overlay.gpl-lang-en { direction: ltr; }
                .gpl-name-modal-card { background: var(--gpl-bg-color, #ffffff); color: var(--gpl-text-color, #1f1f1f); border: 1px solid var(--gpl-border-color, rgba(0,0,0,0.09)); border-radius: 24px; padding: 28px 32px; width: 92%; max-width: 480px; box-shadow: 0 24px 64px var(--gpl-shadow-color, rgba(0,0,0,0.18)); transform: translateY(16px) scale(0.98); transition: transform 0.25s cubic-bezier(0.2, 0, 0, 1); }
                .gpl-name-modal-overlay.gpl-show { opacity: 1; }
                .gpl-name-modal-overlay.gpl-show .gpl-name-modal-card { transform: translateY(0) scale(1); }
                .gpl-name-modal-title { font-size: 19px; font-weight: 700; margin: 0 0 8px 0; }
                .gpl-name-modal-desc { font-size: 13px; color: var(--gpl-secondary-text-color, #aaa); margin: 0 0 18px 0; line-height: 1.6; }
                .gpl-name-modal-input { width: 100%; background: var(--gpl-secondary-color, transparent); border: 1px solid var(--gpl-border-color, #555); color: inherit; padding: 12px 16px; border-radius: 14px; font-size: 14.5px; outline: none; transition: border-color 0.2s, box-shadow 0.2s; box-sizing: border-box; margin-bottom: 14px; }
                .gpl-name-modal-input:focus { border-color: var(--gpl-primary-color, #0b57d0); box-shadow: 0 0 0 3px var(--gpl-glow-color, rgba(11,87,208,0.15)); }
                .gpl-name-modal-copy-btn {
                    width: 100%;
                    background: var(--gpl-primary-soft-bg, rgba(138, 180, 248, 0.14));
                    color: var(--gpl-primary-color, #8ab4f8);
                    border: 1px solid transparent;
                    padding: 11px 16px;
                    border-radius: 9999px;
                    font-size: 14px;
                    font-weight: 600;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 8px;
                    transition: all 0.2s ease;
                    box-sizing: border-box;
                    margin-bottom: 16px;
                    user-select: none;
                }
                .gpl-name-modal-copy-btn:hover {
                    filter: brightness(0.96);
                    transform: translateY(-1px);
                }
                .gpl-name-modal-copy-btn:active {
                    transform: translateY(0);
                }
                .gpl-name-modal-copy-btn.gpl-copied {
                    background: rgba(0, 128, 82, 0.14) !important;
                    color: #008052 !important;
                    border-color: rgba(0, 128, 82, 0.28) !important;
                }
                .gpl-theme-active-dark .gpl-name-modal-copy-btn.gpl-copied {
                    background: rgba(129, 201, 149, 0.18) !important;
                    color: #81c995 !important;
                    border-color: rgba(129, 201, 149, 0.35) !important;
                }
                .gpl-name-modal-btn { background: var(--gpl-primary-color, #0b57d0); color: var(--gpl-on-primary, #fff); border: none; padding: 11px 22px; border-radius: 9999px; font-size: 14.5px; font-weight: 600; cursor: pointer; width: 100%; transition: all 0.2s ease; }
                .gpl-name-modal-btn:hover { background: var(--gpl-primary-hover-color, #0842a0); transform: translateY(-1px); box-shadow: 0 4px 14px var(--gpl-glow-color, rgba(11,87,208,0.2)); }
                .gpl-name-modal-btn#gpl-final-filename-cancel { background: var(--gpl-secondary-color, #5f6368) !important; color: var(--gpl-text-color, #fff) !important; border: 1px solid var(--gpl-border-color, transparent) !important; box-shadow: none !important; }
                .gpl-name-modal-btn#gpl-final-filename-cancel:hover { background: var(--gpl-secondary-hover-color, #70757a) !important; transform: translateY(0); }
            `;
            document.head.appendChild(style);
        }

        const panel = document.createElement('div');
        panel.id = 'gpl-export-panel';
        panel.className = 'gpl-floating-export-panel' + (GPL.currentLang === 'en' ? ' gpl-lang-en' : '');
        panel.innerHTML = `
            <div class="gpl-export-panel-top">
                <div class="gpl-export-spinner" id="gpl-export-spinner-icon"></div>
                <p id="gpl-export-status" style="margin:0;font-size:13.5px;font-weight:600;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${GPL.t('preparing')}</p>
                <button type="button" id="gpl-cancel-export-btn">${GPL.t('stop')}</button>
            </div>
            <div class="gpl-progress-track">
                <div class="gpl-progress-fill gpl-indeterminate" id="gpl-export-progress-fill"></div>
            </div>
            <div class="gpl-export-meta">
                <span class="gpl-export-badge" id="gpl-export-count-badge" style="display:none;">0 / 0</span>
                <span id="gpl-export-percent" style="font-weight:600;"></span>
                <span id="gpl-export-elapsed" style="margin-inline-start:auto;"></span>
            </div>
            <p id="gpl-export-substatus" style="margin:0;font-size:11.5px;color:var(--gpl-secondary-text-color,#888);">${GPL.t('waitInTab')}</p>
        `;
        document.body.appendChild(panel);
        const statusText = document.getElementById('gpl-export-status');
        const subStatusText = document.getElementById('gpl-export-substatus');
        const spinnerIcon = document.getElementById('gpl-export-spinner-icon');
        const progressFill = document.getElementById('gpl-export-progress-fill');
        const countBadge = document.getElementById('gpl-export-count-badge');
        const percentText = document.getElementById('gpl-export-percent');
        const elapsedText = document.getElementById('gpl-export-elapsed');

        const exportStartTs = Date.now();
        const elapsedTimer = setInterval(() => {
            const sec = Math.max(0, Math.floor((Date.now() - exportStartTs) / 1000));
            if (elapsedText) elapsedText.textContent = GPL.t('exportElapsed', { sec });
        }, 500);

        const setProgress = (current, total) => {
            if (!total || total <= 0) return;
            const pct = Math.min(100, Math.round((current / total) * 100));
            if (progressFill) {
                progressFill.classList.remove('gpl-indeterminate');
                progressFill.style.width = `${pct}%`;
            }
            if (countBadge) {
                countBadge.style.display = 'inline-flex';
                countBadge.textContent = GPL.t('exportProgressCount', { current, total });
            }
            if (percentText) percentText.textContent = `${pct}%`;
        };

        let isExportCancelled = false;
        const cancelWaiters = new Set();
        const cancellableSleep = (ms) => new Promise((resolve) => {
            if (isExportCancelled) { resolve(); return; }
            const timer = setTimeout(() => {
                cancelWaiters.delete(wake);
                resolve();
            }, ms);
            const wake = () => {
                clearTimeout(timer);
                cancelWaiters.delete(wake);
                resolve();
            };
            cancelWaiters.add(wake);
        });

        const cancelBtn = panel.querySelector('#gpl-cancel-export-btn');
        if (cancelBtn) {
            const triggerCancel = (ev) => {
                ev.preventDefault();
                ev.stopPropagation();
                if (isExportCancelled) return;
                isExportCancelled = true;
                cancelBtn.disabled = true;
                statusText.innerText = GPL.t('stoppingAndSaving');
                spinnerIcon.style.display = 'none';
                cancelWaiters.forEach(fn => { try { fn(); } catch (err) {} });
                cancelWaiters.clear();
            };
            cancelBtn.addEventListener('click', triggerCancel);
        }

        let rawTitle = document.title || "";
        rawTitle = rawTitle.replace(" - Google Gemini", "").replace("Google Gemini", "").trim();
        rawTitle = rawTitle.replace(" - Gemini", "").replace("Gemini", "").trim();
        
        if (!rawTitle || rawTitle === "صفحه‌ی چت با AI" || rawTitle === "AI Chat Page" || rawTitle.toLowerCase() === "gemini") {
            const firstQueryEl = document.querySelector('user-query, [data-test-id="user-query"], [data-testid="user-query"]');
            if (firstQueryEl) {
                let firstText = getCleanPromptFromDOM(firstQueryEl).trim();
                firstText = firstText.replace(/\n/g, ' ').replace(/\s+/g, ' ');
                let snippet = firstText.length > 40 ? firstText.substring(0, 40) + "..." : firstText;
                rawTitle = snippet;
            } else {
                rawTitle = GPL.t('aiChatPage');
            }
        }

        const bridgeReady = await checkClipboardBridge();
        const scrollContainer = findRealChatScrollContainer();
        const originalScrollTop = scrollContainer.scrollTop;

        const countTopMessages = () => {
            const raw = Array.from(document.querySelectorAll(MESSAGE_SELECTOR));
            return raw.filter(el => !raw.some(other => other !== el && other.contains(el))).length;
        };

        const hasTopLoader = () => {
            const scRect = scrollContainer.getBoundingClientRect();
            const topLimit = scRect.top + 220;
            const bottomLimit = scRect.top - 40;
            const candidates = document.querySelectorAll('[role="progressbar"], mat-spinner, mat-progress-spinner, [data-testid*="loading-spinner"], .loading-history-spinner');
            for (let i = 0; i < candidates.length; i++) {
                const el = candidates[i];
                if (el.closest('.gpl-floating-export-panel, .turn-navigation-deferred-turn')) continue;
                const r = el.getBoundingClientRect();
                if (r.width > 0 && r.height > 0 && r.top <= topLimit && r.bottom >= bottomLimit) {
                    const cs = getComputedStyle(el);
                    if (cs.display !== 'none' && cs.visibility !== 'hidden' && cs.opacity !== '0') {
                        return true;
                    }
                }
            }
            return false;
        };

        // Load ALL older message batches iteratively until we truly reach the very top (no more growth and no top loader).
        // Skip scrolling completely in 'last_n' mode or if already cancelled.
        if (!isExportCancelled && activeOptions.scope !== 'last_n' && scrollContainer.scrollHeight > scrollContainer.clientHeight + 20) {
            const MAX_BATCHES = 80;
            const QUIET_MS_NO_LOADER = 1600;
            const MAX_WAIT_PER_BATCH_MS = 12000;
            const POLL_MS = 150;

            let knownMsgCount = countTopMessages();
            let knownHeight = scrollContainer.scrollHeight;
            statusText.innerText = GPL.t('loadingOlderCount', { count: knownMsgCount });

            for (let batch = 0; batch < MAX_BATCHES; batch++) {
                if (isExportCancelled) break;

                // Nudge scrollTop (1 -> 0) so Gemini's top IntersectionObserver sentinel reliably re-fires
                if (scrollContainer.scrollTop === 0) {
                    scrollContainer.scrollTop = 1;
                    await new Promise(r => requestAnimationFrame(r));
                    if (isExportCancelled) break;
                }
                scrollContainer.scrollTop = 0;

                const batchStart = Date.now();
                let lastGrowthAt = Date.now();
                let gotMore = false;

                while (!isExportCancelled && (Date.now() - batchStart) < MAX_WAIT_PER_BATCH_MS) {
                    await cancellableSleep(POLL_MS);
                    if (isExportCancelled) break;
                    const curMsgCount = countTopMessages();
                    const curHeight = scrollContainer.scrollHeight;

                    if (curMsgCount > knownMsgCount || curHeight > knownHeight + 8) {
                        knownMsgCount = curMsgCount;
                        knownHeight = curHeight;
                        lastGrowthAt = Date.now();
                        gotMore = true;
                        statusText.innerText = GPL.t('loadingOlderCount', { count: knownMsgCount });
                        // Keep pulling the next older batch from the top right away
                        break;
                    }

                    const loadingNow = hasTopLoader();
                    if (!loadingNow && (Date.now() - lastGrowthAt) >= QUIET_MS_NO_LOADER) {
                        break;
                    }
                    // Keep scroll anchored at top while waiting for Gemini to insert older turns
                    if (scrollContainer.scrollTop !== 0) {
                        scrollContainer.scrollTop = 0;
                    }
                }

                if (!gotMore || isExportCancelled) {
                    // Truly reached the very top or cancelled
                    break;
                }
            }

            // Hydrate any Angular deferred turns (.turn-navigation-deferred-turn) left in the page
            if (!isExportCancelled) {
                const deferred = Array.from(document.querySelectorAll('.turn-navigation-deferred-turn'));
                for (let d = 0; d < deferred.length && !isExportCancelled; d++) {
                    const node = deferred[d];
                    if (!node.isConnected || !node.classList.contains('turn-navigation-deferred-turn')) continue;
                    statusText.innerText = GPL.t('loadingOlderCount', { count: countTopMessages() });
                    try { node.scrollIntoView({ block: 'center', behavior: 'instant' }); } catch (err) {}
                    const waitStart = Date.now();
                    while (!isExportCancelled && node.isConnected && node.classList.contains('turn-navigation-deferred-turn') && (Date.now() - waitStart) < 2500) {
                        await cancellableSleep(120);
                    }
                }
            }
        }

        const rawElements = Array.from(document.querySelectorAll(MESSAGE_SELECTOR));
        let elements = rawElements.filter(el => !rawElements.some(other => other !== el && other.contains(el)));

        // Apply selected export scope
        if (activeOptions.scope === 'ai_only') {
            elements = elements.filter(isModelResponseElement);
        } else if (activeOptions.scope === 'user_only') {
            elements = elements.filter(isUserQueryElement);
        } else if (activeOptions.scope === 'last_n') {
            const count = Math.max(1, parseInt(activeOptions.lastN, 10) || 5);
            if (elements.length > count) {
                elements = elements.slice(-count);
            }
        }

        let hasCriticalFailures = false;
        let isModelButtonBroken = false;
        let isModelButtonConfirmedWorking = false;
        let isUserButtonBroken = false;
        let isUserButtonConfirmedWorking = false;

        const executeCopyProcess = async (el, index) => {
            const isUser = isUserQueryElement(el);
            const nativeCopyBtn = isUser ? findUserQueryCopyButton(el) : findModelResponseCopyButton(el);
            if (!nativeCopyBtn) return null;

            // PRIMARY (MV3 MAIN-world bridge): instant, exact capture, zero clipboard mutation, captureId-isolated.
            // Uses generous 15s timeout & up to 3 attempts by default so slow Gemini responses still succeed reliably
            // without exposing a separate Safe Mode switch. (The legacy slow/human fallback below is intentionally kept
            // in source code in case a future Gemini change ever needs GPL_SHOW_SAFE_MODE_TOGGLE = true.)
            if (bridgeReady) {
                const useSafePacing = GPL_SHOW_SAFE_MODE_TOGGLE && !!forceHumanMode;
                const maxAttempts = 3;
                const timeoutMs = useSafePacing ? 18000 : 15000;
                for (let attempt = 0; attempt < maxAttempts; attempt++) {
                    if (isExportCancelled) return null;
                    if (attempt > 0 && (el.hasAttribute('data-turn-content-visibility') || getComputedStyle(el).contentVisibility === 'auto')) {
                        try {
                            el.scrollIntoView({ block: 'center', behavior: 'instant' });
                            await new Promise(r => setTimeout(r, 80));
                        } catch (err) {}
                    }
                    const captureId = `gpl_${Date.now()}_${index}_${attempt}_${Math.random().toString(36).slice(2, 8)}`;
                    const captured = await captureTextViaBridge(nativeCopyBtn, {
                        captureId,
                        timeoutMs,
                        slowThresholdMs: 2500,
                        isCancelledFn: () => isExportCancelled,
                        onSlow: () => {
                            if (subStatusText) subStatusText.textContent = GPL.t('waitingGeminiSlow', { index: index + 1 });
                        },
                        suppressClipboard: true
                    });
                    if (subStatusText) subStatusText.textContent = GPL.t('waitInTab');
                    if (captured) {
                        if (useSafePacing) {
                            await new Promise(r => setTimeout(r, 300));
                        }
                        return captured;
                    }
                    if (attempt < maxAttempts - 1 && !isExportCancelled) {
                        statusText.innerText = GPL.t('retryingMessage', { index: index + 1 });
                        await new Promise(r => setTimeout(r, 700 * (attempt + 1)));
                    }
                }
                return null;
            }

            if (el.hasAttribute('data-turn-content-visibility') || getComputedStyle(el).contentVisibility === 'auto') {
                try {
                    el.scrollIntoView({ block: 'center', behavior: 'instant' });
                    await new Promise(r => setTimeout(r, 60));
                } catch(err) {}
            }

            // COMPATIBILITY FALLBACK (used only if tab wasn't refreshed after extension install/reload)
            if (!forceHumanMode) {
                const uniqueMarkerFast = `GEMINI_WAITING_FAST_${Date.now()}_${index}`;
                const markerWrittenFast = await writeToClipboardSafe(uniqueMarkerFast);
                
                if (markerWrittenFast) {
                    try { nativeCopyBtn.focus(); } catch(err) {}
                    nativeCopyBtn.click();

                    for (let i = 0; i < 40; i++) {
                        if (isExportCancelled) return null;
                        await new Promise(r => setTimeout(r, 100));
                        const currentText = await readCurrentClipboard();
                        if (currentText && currentText !== uniqueMarkerFast) {
                            return currentText;
                        }
                    }
                }
            }

            const uniqueMarkerStrict = `GEMINI_WAITING_STRICT_${Date.now()}_${index}`;
            const markerWrittenStrict = await writeToClipboardSafe(uniqueMarkerStrict);
            if (!markerWrittenStrict) return null;

            try { nativeCopyBtn.focus(); } catch(err) {}
            nativeCopyBtn.click();

            const hasVisibleToast = () => {
                const containers = document.querySelectorAll('.cdk-overlay-container, [data-luminous-snackbar-host]');
                for (const c of containers) {
                    if (c.innerHTML.trim() !== '') return true;
                }
                return false;
            };
            let toastAppeared = false;

            for (let i = 0; i < 120; i++) {
                if (isExportCancelled) return null;
                if (hasVisibleToast()) {
                    toastAppeared = true;
                    break;
                }
                await new Promise(r => setTimeout(r, 100));
            }

            if (toastAppeared) {
                for (let i = 0; i < 60; i++) {
                    if (isExportCancelled) return null;
                    if (!hasVisibleToast()) break;
                    await new Promise(r => setTimeout(r, 100));
                }

                let text = await readCurrentClipboard();
                if (text && text !== uniqueMarkerStrict) {
                    await new Promise(r => setTimeout(r, forceHumanMode ? 450 : 900));
                    return text;
                }
            }

            if (isExportCancelled) return null;
            statusText.innerText = GPL.t('retryingMessage', { index: index + 1 });
            await new Promise(r => setTimeout(r, 1000));
            if (isExportCancelled) return null;

            const retryMarker = `GEMINI_WAITING_RETRY_${Date.now()}_${index}`;
            await writeToClipboardSafe(retryMarker);
            try { nativeCopyBtn.focus(); } catch(err) {}
            nativeCopyBtn.click();

            toastAppeared = false;
            for (let i = 0; i < 120; i++) {
                if (isExportCancelled) return null;
                if (hasVisibleToast()) {
                    toastAppeared = true;
                    break;
                }
                await new Promise(r => setTimeout(r, 100));
            }

            if (toastAppeared) {
                for (let i = 0; i < 60; i++) {
                    if (isExportCancelled) return null;
                    if (!hasVisibleToast()) break;
                    await new Promise(r => setTimeout(r, 100));
                }
            }

            let finalText = await readCurrentClipboard();
            await new Promise(r => setTimeout(r, 600));
            if (finalText && finalText !== retryMarker) {
                return finalText;
            }

            return null;
        };

        let firstUserQueryText = null;
        let restOfChatMarkdown = '';

        setProgress(0, elements.length);
        for (let i = 0; i < elements.length; i++) {
            if (isExportCancelled) break;

            const el = elements[i];
            setProgress(i, elements.length);
            
            if (isUserQueryElement(el)) {
                statusText.innerText = GPL.t('extractingMessage', { index: i + 1, total: elements.length });
                let text = null;

                const hasBtn = !!findUserQueryCopyButton(el);
                if (!hasBtn || isUserButtonBroken) {
                    text = getCleanPromptFromDOM(el);
                } else {
                    text = await executeCopyProcess(el, i);
                    if (isExportCancelled) break;

                    if (text) {
                        isUserButtonConfirmedWorking = true;
                    } else {
                        if (isUserButtonConfirmedWorking) {
                            statusText.innerText = GPL.t('unusualDelay');
                            let retries = 0;
                            while (!text && retries < 2) {
                                if (isExportCancelled) break;
                                text = await executeCopyProcess(el, i);
                                retries++;
                            }
                            if (!isExportCancelled && !text) {
                                text = getCleanPromptFromDOM(el);
                            }
                        } else {
                            isUserButtonBroken = true;
                            text = getCleanPromptFromDOM(el);
                        }
                    }
                }

                if (!text) {
                    text = getCleanPromptFromDOM(el);
                }
                text = text.replace(/\u00A0/g, ' ');

                if (firstUserQueryText === null && restOfChatMarkdown === '') {
                    firstUserQueryText = text;
                } else {
                    restOfChatMarkdown += `### 👤 THE_User:\n${text}\n\n`;
                }
            } 
            else if (isModelResponseElement(el)) {
                statusText.innerText = GPL.t('extractingMessage', { index: i + 1, total: elements.length });
                
                let copiedContent = null;
                const hasBtn = !!findModelResponseCopyButton(el);

                if (!hasBtn || isModelButtonBroken) {
                    copiedContent = extractTextCriticalMethod(el);
                } else {
                    copiedContent = await executeCopyProcess(el, i);
                    
                    if (isExportCancelled) break;

                    if (copiedContent) {
                        isModelButtonConfirmedWorking = true;
                    } else {
                        if (isModelButtonConfirmedWorking) {
                            statusText.innerText = GPL.t('unusualDelay');
                            let retries = 0;
                            while (!copiedContent && retries < 3) {
                                if (isExportCancelled) break;
                                copiedContent = await executeCopyProcess(el, i);
                                retries++;
                            }
                            if (!isExportCancelled && !copiedContent) copiedContent = extractTextCriticalMethod(el);
                        } else {
                            isModelButtonBroken = true;
                            hasCriticalFailures = true;
                            copiedContent = extractTextCriticalMethod(el);
                        }
                    }
                }

                if (!isExportCancelled) {
                    restOfChatMarkdown += `### 🤖 THE_AI:\n${copiedContent}\n\n---\n\n`;
                }
            }
            setProgress(i + 1, elements.length);
        }

        clearInterval(elapsedTimer);
        if (!isExportCancelled) {
            setProgress(elements.length, elements.length);
        }

        // Handle 0-message outcome cleanly (no misleading "Export Success" modal)
        const hasAnyExtractedMessage = firstUserQueryText !== null || restOfChatMarkdown.trim().length > 0;
        if (!hasAnyExtractedMessage) {
            panel.remove();
            scrollContainer.scrollTop = originalScrollTop;
            if (GPL.toast) {
                GPL.toast(GPL.t(isExportCancelled ? 'exportStoppedEmptyToast' : 'exportNoMessagesToast'), 'warning');
            }
            return;
        }

        const dateFormatted = new Date().toLocaleString(GPL.currentLang === 'en' ? 'en-US' : 'fa-IR');

        const generateFullMarkdown = (title, includeHeader) => {
            let md = '';
            if (includeHeader) {
                md += `# 📝 ${GPL.t('chatTitle')}: ${title}\n\n*${GPL.t('date')}: ${dateFormatted}*\n\n---\n\n`;
                if (firstUserQueryText !== null) {
                    md += `### 👤 THE_User:\n${firstUserQueryText}\n\n`;
                }
            } else {
                if (firstUserQueryText !== null) {
                    md += `${firstUserQueryText}\n\n`;
                }
            }

            md += restOfChatMarkdown;

            if (isExportCancelled) {
                md += GPL.t('exportCancelledByUser');
            } else {
                md += `### 👤 THE_User:\n`;
            }

            if (hasCriticalFailures) {
                const warningText = GPL.t('extensionWarning');
                md = md.replace('---\n\n', warningText);
            }

            return md;
        };

        panel.remove();
        scrollContainer.scrollTop = originalScrollTop;

        const currentChatId = getCurrentGeminiChatId();
        const exportResult = await new Promise(resolve => {
            chrome.storage.local.get({
                gpl_export_include_header: true,
                gpl_export_download: true,
                gpl_export_save_library: true,
                gpl_markdown_chats: []
            }, (settings) => {
                const existingChat = currentChatId
                    ? (settings.gpl_markdown_chats || []).find(c => c.chatId === currentChatId)
                    : null;

                const overlay = document.createElement('div');
                overlay.className = 'gpl-name-modal-overlay' + (GPL.currentLang === 'en' ? ' gpl-lang-en' : '');
                overlay.innerHTML = `
                    <div class="gpl-name-modal-card">
                        <h2 class="gpl-name-modal-title">${GPL.t(isExportCancelled ? 'exportStoppedPartialTitle' : 'exportSuccessTitle')}</h2>
                        <p class="gpl-name-modal-desc">${GPL.t(isExportCancelled ? 'exportStoppedPartialDesc' : 'exportSuccessDesc')}</p>
                        <input type="text" class="gpl-name-modal-input" id="gpl-final-filename-input">
                        
                        <button type="button" class="gpl-name-modal-copy-btn" id="gpl-final-copy-btn">
                            <span class="gpl-copy-icon">📋</span>
                            <span id="gpl-final-copy-btn-text">${GPL.t('copyFullMarkdown')}</span>
                        </button>

                        <div style="display: flex; flex-direction: column; gap: 12px; margin-bottom: 24px; padding: 12px 16px; border-radius: 14px; background: var(--gpl-secondary-color); border: 1px solid var(--gpl-border-color);">
                            <label style="display: flex; align-items: center; gap: 8px; cursor: pointer; font-size: 13.5px; user-select: none;">
                                <input type="checkbox" id="gpl-opt-header" ${settings.gpl_export_include_header !== false ? 'checked' : ''} style="width: 16px; height: 16px; accent-color: var(--gpl-primary-color); cursor: pointer;">
                                <span>${GPL.t('includeHeaderOption')}</span>
                            </label>
                            <div style="display: flex; gap: 20px; flex-wrap: wrap;">
                                <label style="display: flex; align-items: center; gap: 8px; cursor: pointer; font-size: 13.5px; user-select: none;">
                                    <input type="checkbox" id="gpl-opt-download" ${settings.gpl_export_download ? 'checked' : ''} style="width: 16px; height: 16px; accent-color: var(--gpl-primary-color); cursor: pointer;">
                                    <span>${GPL.t('downloadMarkdownOption')}</span>
                                </label>
                                <label style="display: flex; align-items: center; gap: 8px; cursor: pointer; font-size: 13.5px; user-select: none;">
                                    <input type="checkbox" id="gpl-opt-library" ${settings.gpl_export_save_library ? 'checked' : ''} style="width: 16px; height: 16px; accent-color: var(--gpl-primary-color); cursor: pointer;">
                                    <span>${GPL.t('addToLibraryOption')}</span>
                                </label>
                            </div>
                            ${existingChat ? `
                            <label style="display: flex; align-items: center; gap: 8px; cursor: pointer; font-size: 13px; user-select: none; color: var(--gpl-primary-color);">
                                <input type="checkbox" id="gpl-opt-update-existing" checked style="width: 16px; height: 16px; accent-color: var(--gpl-primary-color); cursor: pointer;">
                                <span>${GPL.t('updateExistingChatOption')}</span>
                            </label>` : ''}
                        </div>
    
                        <div style="display: flex; gap: 10px;">
                            <button type="button" class="gpl-name-modal-btn" id="gpl-final-filename-submit" style="flex: 2;">${GPL.t('confirmAndFinish')}</button>
                            <button type="button" class="gpl-name-modal-btn" id="gpl-final-filename-cancel" style="flex: 1;">${GPL.t('cancel')}</button>
                        </div>
                    </div>
                `;
                document.body.appendChild(overlay);
                
                overlay.offsetHeight; 
                overlay.classList.add('gpl-show');
    
                const input = document.getElementById('gpl-final-filename-input');
                input.value = rawTitle;
                const copyBtn = document.getElementById('gpl-final-copy-btn');
                const copyBtnText = document.getElementById('gpl-final-copy-btn-text');
                const copyIcon = copyBtn ? copyBtn.querySelector('.gpl-copy-icon') : null;
                const submitBtn = document.getElementById('gpl-final-filename-submit');
                const cancelBtn = document.getElementById('gpl-final-filename-cancel');
                const chkHeader = document.getElementById('gpl-opt-header');
                const chkDownload = document.getElementById('gpl-opt-download');
                const chkLibrary = document.getElementById('gpl-opt-library');
                const chkUpdateExisting = document.getElementById('gpl-opt-update-existing');
                let copyResetTimeout = null;
    
                input.focus();
                input.select();

                if (chkHeader) {
                    chkHeader.addEventListener('change', (e) => {
                        chrome.storage.local.set({ gpl_export_include_header: e.target.checked });
                    });
                }
                if (chkDownload) {
                    chkDownload.addEventListener('change', (e) => {
                        chrome.storage.local.set({ gpl_export_download: e.target.checked });
                    });
                }
                if (chkLibrary) {
                    chkLibrary.addEventListener('change', (e) => {
                        chrome.storage.local.set({ gpl_export_save_library: e.target.checked });
                    });
                }

                if (copyBtn) {
                    copyBtn.onclick = async (e) => {
                        e.preventDefault();
                        e.stopPropagation();

                        const currentName = input.value.trim() || rawTitle;
                        const includeHeader = chkHeader ? chkHeader.checked : true;
                        const textToCopy = generateFullMarkdown(currentName, includeHeader);

                        const success = await copyToClipboardRobust(textToCopy);
                        if (success) {
                            copyBtn.classList.add('gpl-copied');
                            if (copyIcon) copyIcon.textContent = '✅';
                            if (copyBtnText) copyBtnText.textContent = GPL.t('copiedFullMarkdown');

                            if (copyResetTimeout) clearTimeout(copyResetTimeout);
                            copyResetTimeout = setTimeout(() => {
                                copyBtn.classList.remove('gpl-copied');
                                if (copyIcon) copyIcon.textContent = '📋';
                                if (copyBtnText) copyBtnText.textContent = GPL.t('copyFullMarkdown');
                            }, 2500);
                        } else {
                            if (copyBtnText) copyBtnText.textContent = GPL.t('copyError');
                            setTimeout(() => {
                                if (copyBtnText) copyBtnText.textContent = GPL.t('copyFullMarkdown');
                            }, 2500);
                        }
                    };
                }

                let closed = false;
                const onEscKey = (e) => {
                    if (e.key === 'Escape') {
                        e.preventDefault();
                        cancelModal();
                    }
                };
                const finish = () => {
                    if (closed) return;
                    closed = true;
                    document.removeEventListener('keydown', onEscKey);
                    const name = input.value.trim() || rawTitle;
                    const incHeader = chkHeader ? chkHeader.checked : true;
                    const dl = chkDownload.checked;
                    const lib = chkLibrary.checked;
                    const updateExisting = chkUpdateExisting ? chkUpdateExisting.checked : false;
    
                    overlay.classList.remove('gpl-show');
                    setTimeout(() => {
                        overlay.remove();
                        resolve({ finalTitle: name, doIncludeHeader: incHeader, doDownload: dl, doSaveLibrary: lib, updateExisting });
                    }, 220);
                };
                const cancelModal = () => {
                    if (closed) return;
                    closed = true;
                    document.removeEventListener('keydown', onEscKey);
                    overlay.classList.remove('gpl-show');
                    setTimeout(() => {
                        overlay.remove();
                        resolve({ cancelled: true });
                    }, 220);
                };
    
                submitBtn.onclick = finish;
                cancelBtn.onclick = cancelModal;
                overlay.onclick = (e) => {
                    if (e.target === overlay) cancelModal();
                };
                document.addEventListener('keydown', onEscKey);
    
                input.onkeydown = (e) => {
                    if (e.key === 'Enter') finish();
                };
            });
        });
    
        if (exportResult.cancelled) return;
        const { finalTitle, doIncludeHeader, doDownload, doSaveLibrary, updateExisting } = exportResult;
    
        const finalChatMarkdown = generateFullMarkdown(finalTitle, doIncludeHeader);
        
        if (doSaveLibrary) {
            chrome.storage.local.get({ gpl_markdown_chats: [] }, (data) => {
                const chats = data.gpl_markdown_chats;
                const existingIdx = (updateExisting && currentChatId)
                    ? chats.findIndex(c => c.chatId === currentChatId)
                    : -1;
                if (existingIdx !== -1) {
                    chats[existingIdx] = {
                        ...chats[existingIdx],
                        title: finalTitle,
                        date: new Date().toISOString(),
                        content: finalChatMarkdown,
                        chatId: currentChatId,
                        url: location.href
                    };
                } else {
                    chats.push({
                        id: Date.now(),
                        title: finalTitle,
                        date: new Date().toISOString(),
                        content: finalChatMarkdown,
                        chatId: currentChatId,
                        url: location.href
                    });
                }
                chrome.storage.local.set({ gpl_markdown_chats: chats });
            });
        }
    
        if (doDownload) {
            const safeFileName = finalTitle.replace(/[\\/:*?"<>|]/g, "_");
            const blob = new Blob([finalChatMarkdown], { type: 'text/markdown;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            
            const dateStr = new Date().toISOString().slice(0, 10);
            a.download = `${safeFileName} - ${dateStr}.md`;
            
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        }
    
        if (hasCriticalFailures) {
            setTimeout(() => {
                GPL.toast(GPL.t('exportSuccessAlert'), 'warning', 7500);
            }, 350);
        }
    }

    function createGplAudioBus(ctx, masterVolume = 0.7, withEcho = true) {
        const master = ctx.createGain();
        master.gain.value = masterVolume;

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 3200;
        filter.Q.value = 0.7;
        filter.connect(master);

        if (withEcho) {
            const delay = ctx.createDelay(1.0);
            delay.delayTime.value = 0.22;
            const fb = ctx.createGain();
            fb.gain.value = 0.24;
            const wet = ctx.createGain();
            wet.gain.value = 0.26;
            filter.connect(delay);
            delay.connect(fb);
            fb.connect(delay);
            delay.connect(wet);
            wet.connect(master);
        }

        master.connect(ctx.destination);
        return { input: filter, master };
    }

    function playGplTone(ctx, dest, freq, start, dur, type = 'sine', peak = 0.22, attack = 0.01) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.linearRampToValueAtTime(peak, start + attack);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(start);
        osc.stop(start + dur + 0.03);
    }

    // Warm Beacon (Option A): D-major ascending chime with soft sub-octave bed and gentle echo tail
    function playWarmBeaconPhrase(ctx, volumeScale = 1.0) {
        const now = ctx.currentTime;
        const { input } = createGplAudioBus(ctx, Math.min(1, Math.max(0.1, 0.75 * volumeScale)), true);
        const notes = [587.33, 739.99, 880.0, 1174.66];
        playGplTone(ctx, input, 293.66, now, 1.1, 'sine', 0.09, 0.04);
        notes.forEach((f, i) => {
            const t = now + i * 0.14;
            playGplTone(ctx, input, f, t, 0.55, 'sine', 0.22, 0.01);
            playGplTone(ctx, input, f * 2, t, 0.28, 'triangle', 0.05, 0.008);
        });
    }

    // Crystal Glass (Option 1): crisp E5 -> G5 -> C6 chime with subtle harmonic shimmer and echo tail
    function playCrystalGlassChime(ctx, volumeScale = 1.0) {
        const now = ctx.currentTime;
        const { input } = createGplAudioBus(ctx, Math.min(1, Math.max(0.1, 0.72 * volumeScale)), true);
        const notes = [659.25, 783.99, 1046.5];
        notes.forEach((f, i) => {
            const t = now + i * 0.09;
            playGplTone(ctx, input, f, t, 0.55, 'sine', 0.24, 0.008);
            playGplTone(ctx, input, f * 2, t, 0.35, 'triangle', 0.06, 0.008);
        });
    }

    function playNotificationSound() {
        try {
            const ctx = new (window.AudioContext || window.webkitAudioContext)();
            playCrystalGlassChime(ctx, 1.0);
            setTimeout(() => {
                try { ctx.close(); } catch (e) {}
            }, 1600);
        } catch (e) {}
    }

    function playAlarmSound() {
        try {
            if (alarmAudioContext || alarmInterval) stopAlarmSound();
            const ctx = new (window.AudioContext || window.webkitAudioContext)();
            alarmAudioContext = ctx;
            const startedAt = Date.now();

            const playNext = () => {
                if (!alarmAudioContext || alarmAudioContext !== ctx) return;
                const elapsedSec = (Date.now() - startedAt) / 1000;
                // Gentle escalation: calm at first, clearer after ~15s if still undismissed
                const scale = Math.min(1.0, 0.72 + (elapsedSec / 15) * 0.28);
                playWarmBeaconPhrase(ctx, scale);
            };

            playNext();
            alarmInterval = setInterval(playNext, 1900);
            alarmTimeout = setTimeout(stopAlarmSound, 180000);
        } catch (e) {}
    }

    let alarmKeydownHandler = null;

    function stopAlarmSound() {
        if (alarmInterval) {
            clearInterval(alarmInterval);
            alarmInterval = null;
        }
        if (alarmTimeout) {
            clearTimeout(alarmTimeout);
            alarmTimeout = null;
        }
        if (alarmAudioContext) {
            const ctxToClose = alarmAudioContext;
            alarmAudioContext = null;
            alarmOscillator = null;
            alarmGainNode = null;
            try { ctxToClose.close().catch(() => {}); } catch (e) {}
        }
        if (alarmKeydownHandler) {
            document.removeEventListener('keydown', alarmKeydownHandler, true);
            alarmKeydownHandler = null;
        }
        const popup = document.getElementById('gpl-alarm-popup');
        if (popup) popup.remove();
    }

    function showAlarmPopup() {
        applyTheme();
        const existingPopup = document.getElementById('gpl-alarm-popup');
        if (existingPopup) existingPopup.remove();
        if (alarmKeydownHandler) {
            document.removeEventListener('keydown', alarmKeydownHandler, true);
            alarmKeydownHandler = null;
        }

        const timeStr = new Date().toLocaleTimeString(
            GPL.currentLang === 'en' ? 'en-US' : 'fa-IR',
            { hour: '2-digit', minute: '2-digit' }
        );
        const hintHtml = GPL.t('alarmDismissHint', {
            esc: '<kbd>Esc</kbd>',
            enter: '<kbd>Enter</kbd>'
        });

        const popup = document.createElement('div');
        popup.id = 'gpl-alarm-popup';
        popup.setAttribute('role', 'alertdialog');
        popup.setAttribute('aria-modal', 'true');
        popup.innerHTML = `
            <div class="gpl-alarm-popup-content${GPL.currentLang === 'en' ? ' gpl-lang-en' : ''}">
                <div class="gpl-alarm-orb-wrap" aria-hidden="true">
                    <span class="gpl-alarm-ring"></span>
                    <span class="gpl-alarm-ring gpl-alarm-ring-2"></span>
                    <div class="gpl-alarm-orb">
                        <svg class="gpl-alarm-bell-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"></path>
                            <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"></path>
                            <path d="M4 2C2.8 3.7 2 5.7 2 8"></path>
                            <path d="M22 8c0-2.3-.8-4.3-2-6"></path>
                        </svg>
                    </div>
                </div>
                <div class="gpl-alarm-eq" aria-hidden="true">
                    <span></span><span></span><span></span><span></span><span></span>
                </div>
                <div>
                    <span class="gpl-alarm-status-pill">
                        <span class="gpl-alarm-status-dot"></span>
                        <span>${GPL.t('alarmActiveBadge')}</span>
                    </span>
                </div>
                <h2 class="gpl-alarm-title">${GPL.t('aiProcessingFinished')}</h2>
                <p class="gpl-alarm-subtitle">${GPL.t('alarmFinishedAt', { time: timeStr })}</p>
                <button type="button" id="gpl-stop-alarm-btn">
                    ${GPL.icons.check}
                    <span>${GPL.t('gotIt')}</span>
                </button>
                <p class="gpl-alarm-hint">${hintHtml}</p>
            </div>`;
        document.body.appendChild(popup);

        const stopBtn = document.getElementById('gpl-stop-alarm-btn');
        if (stopBtn) {
            stopBtn.onclick = stopAlarmSound;
            try { stopBtn.focus(); } catch (err) {}
        }

        alarmKeydownHandler = (e) => {
            if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                e.stopPropagation();
                stopAlarmSound();
            }
        };
        document.addEventListener('keydown', alarmKeydownHandler, true);
    }

    function getNewUiInputSlots() {
        const promptInput = document.querySelector('[data-testid="prompt-input"]') || document.querySelector('form [role="textbox"][contenteditable="true"]');
        if (!promptInput) return null;
        const form = promptInput.closest('form');
        if (!form) return null;
        const grid = Array.from(form.children).find(el => el.tagName === 'DIV' && el.children.length >= 3);
        if (!grid) return null;

        const leadingCol = grid.children[0];
        const trailingCol = grid.children[2];
        const leadingFlex = leadingCol?.querySelector('div') || leadingCol;
        const trailingFlex = trailingCol || null;
        return { form, grid, promptInput, leadingFlex, trailingFlex };
    }

    function getPromptEditorElement() {
        return document.querySelector('.ql-editor') ||
            document.querySelector('[data-testid="prompt-input"]') ||
            document.querySelector('form [role="textbox"][contenteditable="true"]');
    }

    // Strictly match Gemini's real generating/stop button (never sidebar chat titles containing "Stop"/"توقف")
    function findGeminiStopButton() {
        const candidates = document.querySelectorAll(
            'button[aria-label*="Stop" i], button[aria-label*="توقف"], button[data-testid*="stop" i]'
        );
        for (let i = 0; i < candidates.length; i++) {
            const btn = candidates[i];
            if (btn.closest('nav, aside, bard-sidenav, [data-testid*="sidebar" i], #gpl-export-panel, #gpl-export-popover, #gemini-prompt-library-modal, #gpl-alarm-popup')) {
                continue;
            }
            const label = (btn.getAttribute('aria-label') || '').trim();
            const testId = (btn.getAttribute('data-testid') || '').toLowerCase();
            if (label.length > 48) continue;
            if (!/^(stop|توقف)/i.test(label) && !testId.includes('stop')) {
                continue;
            }
            const r = btn.getBoundingClientRect();
            if (r.width <= 0 || r.height <= 0) continue;
            const cs = getComputedStyle(btn);
            if (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0') continue;
            return btn;
        }
        return null;
    }

    function handleNotifyFeature() {
        const stopButton = findGeminiStopButton();
        const oldButtonsWrapper = document.querySelector('input-area-v2 .input-buttons-wrapper-bottom');
        const newSlots = !oldButtonsWrapper ? getNewUiInputSlots() : null;
        const buttonsWrapper = oldButtonsWrapper || newSlots?.trailingFlex;

        if (stopButton && buttonsWrapper) {
            if (document.getElementById('gpl-notify-container')) return;

            const notifyContainer = document.createElement('div');
            notifyContainer.id = 'gpl-notify-container';
            notifyContainer.style.cssText = 'display: flex; align-items: center; gap: 6px;';

            if (oldButtonsWrapper) {
                const sendButtonContainer = oldButtonsWrapper.querySelector('.send-button-container');
                if (sendButtonContainer) {
                    oldButtonsWrapper.insertBefore(notifyContainer, sendButtonContainer);
                } else {
                    return;
                }
            } else {
                buttonsWrapper.insertBefore(notifyContainer, buttonsWrapper.firstChild);
            }

            chrome.storage.local.get({ gpl_notification_setting: 'none' }, (data) => {
                // Mutually exclusive: only 'notify', only 'alarm', or neither ('none')
                if (data.gpl_notification_setting === 'notify') {
                    isNotificationActive = true;
                    isAlarmActive = false;
                } else if (data.gpl_notification_setting === 'alarm') {
                    isNotificationActive = false;
                    isAlarmActive = true;
                } else {
                    isNotificationActive = false;
                    isAlarmActive = false;
                }

                const syncAlertButtons = () => {
                    const nb = document.getElementById('gpl-notify-btn');
                    const ab = document.getElementById('gpl-alarm-btn');
                    if (nb) {
                        nb.classList.toggle('active', isNotificationActive);
                        const iconSpan = nb.querySelector('span:first-child');
                        if (iconSpan) iconSpan.innerHTML = isNotificationActive ? GPL.icons.bell : GPL.icons.bellOff;
                    }
                    if (ab) {
                        ab.classList.toggle('active', isAlarmActive);
                    }
                };
                
                const notifyBtn = createButton(GPL.t('notifyMeBtn'), isNotificationActive ? GPL.icons.bell : GPL.icons.bellOff, (e) => {
                    e.stopPropagation();
                    if (isNotificationActive) {
                        isNotificationActive = false;
                    } else {
                        isNotificationActive = true;
                        isAlarmActive = false;
                    }
                    syncAlertButtons();
                }, 'gpl-notify-btn');
                notifyBtn.id = 'gpl-notify-btn';
                notifyBtn.title = GPL.t('notifyMeTooltip');

                const alarmBtn = createButton(GPL.t('alarmBtn'), GPL.icons.alarm, (e) => {
                    e.stopPropagation();
                    if (isAlarmActive) {
                        isAlarmActive = false;
                    } else {
                        isAlarmActive = true;
                        isNotificationActive = false;
                    }
                    syncAlertButtons();
                }, 'gpl-alarm-btn');
                alarmBtn.id = 'gpl-alarm-btn';
                alarmBtn.title = GPL.t('alarmTooltip');

                notifyContainer.appendChild(notifyBtn);
                notifyContainer.appendChild(alarmBtn);
                syncAlertButtons();
            });
            
        } else {
            const notifyContainer = document.getElementById('gpl-notify-container');
            if (notifyContainer) {
                if (isAlarmActive) { playAlarmSound(); showAlarmPopup(); } 
                else if (isNotificationActive) { playNotificationSound(); }
                isNotificationActive = false;
                isAlarmActive = false;
                notifyContainer.remove();
                enhanceTables(true);
            }
        }
    }

    function applyCanvasRtlStyle() {
        const rtlButton = document.getElementById('gpl-canvas-rtl-toggle-btn');
        const responseContainer = document.querySelector('immersive-panel .response-container');
        const immersiveEditor = document.querySelector('immersive-panel immersive-editor');
        if (!rtlButton) return;
        rtlButton.classList.toggle('active', isRtlModeActiveForTab);
        if (responseContainer) responseContainer.style.direction = isRtlModeActiveForTab ? 'rtl' : '';
        if (immersiveEditor) immersiveEditor.style.direction = isRtlModeActiveForTab ? 'rtl' : '';
    }

    function applyPromptRtlStyle() {
        const editor = getPromptEditorElement();
        const button = document.getElementById('gpl-prompt-rtl-toggle-btn');
        if (editor) {
            const dir = isPromptRtlActive ? 'rtl' : 'ltr';
            editor.style.direction = dir;
            editor.style.textAlign = isPromptRtlActive ? 'right' : 'left';
            editor.setAttribute('dir', dir);
            // Also align sibling placeholder overlay in new Gemini UI
            if (editor.hasAttribute('data-testid')) {
                const placeholder = editor.parentElement?.querySelector('span[aria-hidden], span');
                if (placeholder && !placeholder.contains(editor)) {
                    placeholder.style.direction = dir;
                    placeholder.style.textAlign = isPromptRtlActive ? 'right' : 'left';
                }
            }
        }
        if (button) button.classList.toggle('active', isPromptRtlActive);
    }

    function ensureLeadingInputSlot() {
        const oldSlot = document.querySelector('input-area-v2 .leading-actions-wrapper');
        if (oldSlot) return { container: oldSlot, isNewUi: false };
        const newSlots = getNewUiInputSlots();
        if (newSlots?.leadingFlex) {
            newSlots.leadingFlex.style.display = 'flex';
            newSlots.leadingFlex.style.alignItems = 'center';
            newSlots.leadingFlex.style.gap = '2px';
            return { container: newSlots.leadingFlex, isNewUi: true };
        }
        return null;
    }

    function initializeRtlFeatures() {
        const immersivePanel = document.querySelector('immersive-panel');
        if (immersivePanel) {
            if (!immersivePanel.hasAttribute('data-rtl-manual-override')) {
                const editorContent = immersivePanel.querySelector('.immersive-editor .ProseMirror');
                if (editorContent && editorContent.textContent.length > 10 && !immersivePanel.hasAttribute('data-rtl-initial-detect-done')) {
                    const initialText = editorContent.textContent.substring(0, 200);
                    const persianRegex = /[ابپتثجچحخدذرزژسشصضطظعغفقکگلمنوهی]/;
                    isRtlModeActiveForTab = persianRegex.test(initialText);
                    immersivePanel.setAttribute('data-rtl-initial-detect-done', 'true');
                }
            }
            if (!immersivePanel.querySelector('#gpl-canvas-rtl-toggle-btn')) {
                const toolbarLeftPanel = immersivePanel.querySelector('toolbar .left-panel');
                if (toolbarLeftPanel) {
                    const rtlButton = createButton('', GPL.icons.rtl, (e) => {
                        e.stopPropagation();
                        isRtlModeActiveForTab = !isRtlModeActiveForTab;
                        immersivePanel.setAttribute('data-rtl-manual-override', 'true'); 
                        applyCanvasRtlStyle();
                    });
                    rtlButton.id = 'gpl-canvas-rtl-toggle-btn';
                    rtlButton.title = GPL.t('canvasRtlTooltip');
                    rtlButton.classList.add('gpl-toolbar-icon-button');
                    
                    const formattingButtons = toolbarLeftPanel.querySelector('formatting-buttons');
                    if (formattingButtons) toolbarLeftPanel.insertBefore(rtlButton, formattingButtons);
                    else toolbarLeftPanel.appendChild(rtlButton);
                }
            }
            applyCanvasRtlStyle();
        }

        const slot = ensureLeadingInputSlot();
        if (slot && !document.getElementById('gpl-prompt-rtl-toggle-btn')) {
            const promptRtlButton = createButton('', GPL.icons.rtl, (e) => {
                e.stopPropagation();
                e.preventDefault();
                isPromptRtlActive = !isPromptRtlActive;
                applyPromptRtlStyle();
            });
            promptRtlButton.type = 'button';
            promptRtlButton.id = 'gpl-prompt-rtl-toggle-btn';
            promptRtlButton.title = GPL.t('inputRtlTooltip');
            promptRtlButton.classList.add(slot.isNewUi ? 'gpl-lumi-input-btn' : 'gpl-input-action-button');
            
            const libraryButton = document.getElementById('open-library-btn');
            if (libraryButton && libraryButton.parentNode === slot.container) {
                slot.container.insertBefore(promptRtlButton, libraryButton);
            } else {
                slot.container.appendChild(promptRtlButton);
            }
        }
        applyPromptRtlStyle();
    }

    function addActionButtonsToMessages() {
        const attachSaveHandler = (btn, userQuery) => async (e) => {
            e.stopPropagation();
            e.preventDefault();
            const nativeCopyBtn = findUserQueryCopyButton(userQuery);
            const originalHTML = btn.innerHTML;
            const markSaved = () => {
                btn.classList.add('gpl-save-confirmed');
                btn.innerHTML = `<span style="font-size:12px;">✓</span><span class="gpt-button-text">${GPL.t('savedSuccess')}</span>`;
                setTimeout(() => {
                    btn.classList.remove('gpl-save-confirmed');
                    btn.innerHTML = originalHTML;
                }, 2000);
            };
            
            const savePromptUnified = (text) => {
                chrome.storage.local.get({ prompts: [] }, (data) => {
                    const prompts = data.prompts;
                    if (prompts.some(p => p.text === text)) {
                        btn.innerHTML = `<span class="gpt-button-text">${GPL.t('alreadySaved')}</span>`;
                        setTimeout(() => { btn.innerHTML = originalHTML; }, 2000);
                        return;
                    }
                    const cleanTitle = text.trim().replace(/\n/g, ' ').substring(0, 40) + '...';
                    prompts.push({ id: Date.now(), title: cleanTitle, text });
                    chrome.storage.local.set({ prompts }, markSaved);
                });
            };

            if (nativeCopyBtn) {
                let textResult = null;
                const bridgeReady = await checkClipboardBridge();

                if (bridgeReady) {
                    textResult = await captureTextViaBridge(nativeCopyBtn, {
                        captureId: `gpl_save_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
                        timeoutMs: 8000,
                        suppressClipboard: true
                    });
                } else {
                    const marker = `GEMINI_PROMPT_SAVE_${Date.now()}`;
                    await writeToClipboardSafe(marker);
                    try { nativeCopyBtn.focus(); } catch(err) {}
                    nativeCopyBtn.click();
                    for (let s = 0; s < 30; s++) {
                        const clip = await readCurrentClipboard();
                        if (clip && clip !== marker) {
                            textResult = clip;
                            break;
                        }
                        await new Promise(r => setTimeout(r, 100));
                    }
                }
                
                if (!textResult) {
                    textResult = getCleanPromptFromDOM(userQuery);
                }
                savePromptUnified((textResult || '').replace(/\u00A0/g, ' '));
            } else {
                savePromptUnified(getCleanPromptFromDOM(userQuery).replace(/\u00A0/g, ' '));
            }
        };

        // Old Angular UI
        document.querySelectorAll('user-query:not(.gpl-processed)').forEach(userQuery => {
            const buttonContainer = document.createElement('div');
            buttonContainer.className = 'gemini-pro-tools-buttons';
            buttonContainer.style.marginTop = '8px';
            buttonContainer.style.textAlign = 'right';

            const savePromptBtn = createButton(GPL.t('savePromptBtn'), GPL.icons.save, null);
            savePromptBtn.type = 'button';
            savePromptBtn.onclick = attachSaveHandler(savePromptBtn, userQuery);

            buttonContainer.appendChild(savePromptBtn);
            userQuery.querySelector('.query-content')?.appendChild(buttonContainer);
            userQuery.classList.add('gpl-processed');
        });

        // New Luminous UI: integrate Save Prompt pill directly inside [data-testid="user-turn-actions"]
        document.querySelectorAll('section[data-test-id="user-query"]:not(.gpl-processed)').forEach(userQuery => {
            const actionsBar = userQuery.querySelector('[data-testid="user-turn-actions"]');
            if (!actionsBar) return;
            if (!actionsBar.querySelector('.gpl-lumi-turn-btn')) {
                const savePromptBtn = createButton(GPL.t('savePromptBtn'), GPL.icons.save, null, 'gpl-lumi-turn-btn');
                savePromptBtn.type = 'button';
                savePromptBtn.title = GPL.t('savePromptBtn');
                savePromptBtn.onclick = attachSaveHandler(savePromptBtn, userQuery);
                actionsBar.appendChild(savePromptBtn);
            }
            userQuery.classList.add('gpl-processed');
        });

        document.querySelectorAll('model-response:not(.gpl-processed), section[data-test-id="model-response"]:not(.gpl-processed)').forEach(modelResponse => {
            modelResponse.classList.add('gpl-processed');
        });
    }

    function applyTheme() {
        let isLightTheme = document.body.classList.contains('light-theme');
        if (!isLightTheme && !document.body.classList.contains('dark-theme')) {
            // Fallback: inspect body background luminance
            const rgb = getComputedStyle(document.body).backgroundColor.match(/\d+/g);
            if (rgb && rgb.length >= 3) {
                const luminance = (0.299 * +rgb[0] + 0.587 * +rgb[1] + 0.114 * +rgb[2]);
                isLightTheme = luminance > 128;
            }
        }
        document.body.classList.toggle('gpl-theme-active-light', isLightTheme);
        document.body.classList.toggle('gpl-theme-active-dark', !isLightTheme);
        const modal = document.getElementById('gemini-prompt-library-modal');
        if (modal) {
            modal.classList.toggle('gpl-light-theme', isLightTheme);
        }
    }

    function addLibraryButtonToInput() {
        const slot = ensureLeadingInputSlot();
        if (slot && !document.getElementById('open-library-btn')) {
            const libraryBtn = document.createElement('button');
            libraryBtn.type = 'button';
            libraryBtn.id = 'open-library-btn';
            libraryBtn.className = slot.isNewUi ? 'gpl-button gpl-lumi-input-btn' : 'gpl-button gpl-input-action-button';
            libraryBtn.innerHTML = GPL.icons.library;
            libraryBtn.title = GPL.t('openPromptLibraryTooltip');
            libraryBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                GPL.toggleModal();
            });
            slot.container.appendChild(libraryBtn);
        }
    }

    function updateGeminiUITranslations() {
        const exportBtn = document.getElementById('gpl-export-chat-btn');
        if (exportBtn) {
            const textEl = exportBtn.querySelector('.gpl-text');
            if (textEl) textEl.textContent = GPL.t('markdownExportBtn');
        }
        
        const forceHumanEl = document.getElementById('gpl-force-human-mode');
        if (forceHumanEl) {
            const labelEl = forceHumanEl.closest('.gpl-toggle-switch');
            if (labelEl) labelEl.title = GPL.t('forceHumanModeTitle');
        }

        const toggleTablesBtn = document.getElementById('gpl-toggle-tables-btn');
        if (toggleTablesBtn) {
            toggleTablesBtn.title = GPL.t(isCustomTablesEnabled ? 'toggleTablesOnTooltip' : 'toggleTablesOffTooltip');
        }
        
        const notifyBtn = document.getElementById('gpl-notify-btn');
        if (notifyBtn) {
            const textEl = notifyBtn.querySelector('.gpt-button-text');
            if (textEl) textEl.textContent = GPL.t('notifyMeBtn');
            notifyBtn.title = GPL.t('notifyMeTooltip');
        }
        
        const alarmBtn = document.getElementById('gpl-alarm-btn');
        if (alarmBtn) {
            const textEl = alarmBtn.querySelector('.gpt-button-text');
            if (textEl) textEl.textContent = GPL.t('alarmBtn');
            alarmBtn.title = GPL.t('alarmTooltip');
        }
        
        const canvasRtlBtn = document.getElementById('gpl-canvas-rtl-toggle-btn');
        if (canvasRtlBtn) {
            canvasRtlBtn.title = GPL.t('canvasRtlTooltip');
        }
        
        const promptRtlBtn = document.getElementById('gpl-prompt-rtl-toggle-btn');
        if (promptRtlBtn) {
            promptRtlBtn.title = GPL.t('inputRtlTooltip');
        }
        
        const openLibraryBtn = document.getElementById('open-library-btn');
        if (openLibraryBtn) {
            openLibraryBtn.title = GPL.t('openPromptLibraryTooltip');
        }

        document.querySelectorAll('.gemini-pro-tools-buttons button').forEach(btn => {
            const textSpan = btn.querySelector('.gpt-button-text');
            if (textSpan && (textSpan.textContent === GPL.locales['fa']['savePromptBtn'] || textSpan.textContent === GPL.locales['en']['savePromptBtn'])) {
                textSpan.textContent = GPL.t('savePromptBtn');
            }
        });
    }

    // --- Zero-Reflow Width Observer (ONE observer, width-only, updates ONE CSS variable) ---
    let gplTableWidthObserver = null;
    let gplObservedTranscriptEl = null;
    let gplWindowResizeTimer = null;
    let gplLastTranscriptWidth = 0;
    let gplLastTableWidthPx = 0;

    function getTranscriptContainer() {
        return document.querySelector('[data-testid="chat-split-transcript-column"]') ||
            document.querySelector('[data-chat-scrollport]') ||
            document.querySelector('chat-window') ||
            document.querySelector('infinite-scroller.chat-history') ||
            document.querySelector('infinite-scroller');
    }

    function updateTableWidthVar(force = false) {
        const transcriptEl = getTranscriptContainer();
        if (!transcriptEl) return;
        const scroller = document.querySelector('[data-chat-scrollport], infinite-scroller.chat-history');
        const containerRect = transcriptEl.getBoundingClientRect();
        const rawWidth = scroller && scroller.clientWidth
            ? Math.min(containerRect.width, scroller.clientWidth)
            : containerRect.width;
        if (rawWidth <= 0) return;

        if (!force && Math.abs(rawWidth - gplLastTranscriptWidth) <= 1) return;
        gplLastTranscriptWidth = rawWidth;

        const paddingPx = rawWidth < 640 ? 16 : 32;
        const targetWidth = Math.max(240, Math.round(rawWidth - paddingPx * 2));
        if (force || Math.abs(targetWidth - gplLastTableWidthPx) > 1) {
            gplLastTableWidthPx = targetWidth;
            document.documentElement.style.setProperty('--gpl-table-width', `${targetWidth}px`);
        }
    }

    function handleWindowResizeForTables() {
        if (gplWindowResizeTimer) clearTimeout(gplWindowResizeTimer);
        gplWindowResizeTimer = setTimeout(() => updateTableWidthVar(false), 120);
    }

    function initTableWidthObserver() {
        if (!isCustomTablesEnabled) return;
        const transcriptEl = getTranscriptContainer();
        if (!transcriptEl) return;

        if (gplTableWidthObserver && gplObservedTranscriptEl === transcriptEl) {
            return;
        }
        disconnectTableWidthObserver();

        if (window.ResizeObserver) {
            gplTableWidthObserver = new ResizeObserver((entries) => {
                if (!entries || !entries.length) return;
                const width = entries[0].contentRect ? entries[0].contentRect.width : transcriptEl.getBoundingClientRect().width;
                if (Math.abs(width - gplLastTranscriptWidth) > 1) {
                    updateTableWidthVar(true);
                }
            });
            gplTableWidthObserver.observe(transcriptEl);
            gplObservedTranscriptEl = transcriptEl;
        }
        window.addEventListener('resize', handleWindowResizeForTables, { passive: true });
        updateTableWidthVar(true);
    }

    function disconnectTableWidthObserver() {
        if (gplTableWidthObserver) {
            gplTableWidthObserver.disconnect();
            gplTableWidthObserver = null;
        }
        gplObservedTranscriptEl = null;
        if (gplWindowResizeTimer) {
            clearTimeout(gplWindowResizeTimer);
            gplWindowResizeTimer = null;
        }
        window.removeEventListener('resize', handleWindowResizeForTables);
    }

    // --- Single IntersectionObserver for Lazy Table Cloning (ideal for low-end CPUs / low RAM / GPU-less PCs) ---
    let gplTableLazyObserver = null;
    let gplLazyTableRegistry = new WeakMap();

    function disconnectTableLazyObserver() {
        if (gplTableLazyObserver) {
            gplTableLazyObserver.disconnect();
            gplTableLazyObserver = null;
        }
        gplLazyTableRegistry = new WeakMap();
    }

    function ensureTableLazyObserver() {
        if (gplTableLazyObserver || typeof IntersectionObserver === 'undefined') return gplTableLazyObserver;
        gplTableLazyObserver = new IntersectionObserver((entries) => {
            if (!isCustomTablesEnabled) return;
            const now = Date.now();
            for (let i = 0; i < entries.length; i++) {
                const entry = entries[i];
                if (!entry.isIntersecting) continue;
                const target = entry.target;
                gplTableLazyObserver.unobserve(target);
                const meta = gplLazyTableRegistry.get(target);
                if (!meta || !meta.originalTable.isConnected || !meta.block.isConnected) continue;
                gplLazyTableRegistry.delete(target);
                enhanceSingleTable(meta.block, meta.originalTable, meta.insertionTarget, meta.hiddenTarget, meta.hiddenClass, false, true, now);
            }
        }, { rootMargin: '800px 0px' });
        return gplTableLazyObserver;
    }

    function scheduleOrEnhanceTable(block, originalTable, insertionTarget, hiddenTarget, hiddenClass, isGenerating, forceUpdate, now, activeOnly) {
        // Already enhanced: check for updates directly
        if (block._gplWrapper && block._gplWrapper.isConnected && block._gplWrapper.parentNode === insertionTarget.parentNode) {
            enhanceSingleTable(block, originalTable, insertionTarget, hiddenTarget, hiddenClass, isGenerating, forceUpdate, now);
            return;
        }
        // Build immediately when actively streaming or if IntersectionObserver is unavailable
        const io = (!activeOnly && !isGenerating) ? ensureTableLazyObserver() : null;
        if (!io) {
            enhanceSingleTable(block, originalTable, insertionTarget, hiddenTarget, hiddenClass, isGenerating, forceUpdate, now);
            return;
        }
        // Also build immediately if already within ~800px of viewport to avoid any visible swap
        const rect = block.getBoundingClientRect();
        if (rect.height > 0 && rect.bottom >= -800 && rect.top <= window.innerHeight + 800) {
            enhanceSingleTable(block, originalTable, insertionTarget, hiddenTarget, hiddenClass, isGenerating, forceUpdate, now);
            return;
        }
        // Far offscreen: defer cloning until user scrolls within 800px (huge RAM/CPU savings on long chats!)
        if (!gplLazyTableRegistry.has(block)) {
            gplLazyTableRegistry.set(block, { block, originalTable, insertionTarget, hiddenTarget, hiddenClass });
            io.observe(block);
        }
    }

    // O(1) structural fingerprint — avoids cloning/allocating 316KB+ of innerHTML strings
    function getTableFingerprint(table) {
        const rows = table.rows;
        const rowCount = rows.length;
        if (rowCount === 0) return '0';
        const firstCells = rows[0].cells.length;
        const lastRow = rows[rowCount - 1];
        const lastCells = lastRow.cells.length;
        const lastCell = lastCells > 0 ? lastRow.cells[lastCells - 1] : null;
        const lastTextLen = lastCell ? (lastCell.textContent || '').length : 0;
        const firstLastCell = firstCells > 0 ? rows[0].cells[firstCells - 1] : null;
        const firstTextLen = firstLastCell ? (firstLastCell.textContent || '').length : 0;
        return `${rowCount}:${firstCells}:${lastCells}:${firstTextLen}:${lastTextLen}`;
    }

    function cleanupOrphanedWrappers() {
        const seenBlocks = new Set();
        document.querySelectorAll('.gpl-custom-table-wrapper').forEach(wrapper => {
            const block = wrapper._gplSourceBlock;
            const srcTable = wrapper._gplSourceTable;
            const target = wrapper._gplInsertionTarget || block;
            if (
                !block || !block.isConnected ||
                !srcTable || !srcTable.isConnected ||
                !target || !target.isConnected ||
                block._gplWrapper !== wrapper ||
                seenBlocks.has(block) ||
                wrapper.parentNode !== target.parentNode
            ) {
                wrapper.remove();
                return;
            }
            seenBlocks.add(block);
        });
    }

    const TABLE_NOISE_SELECTOR = [
        '[data-table-cell-divider]',
        'source-footnote',
        'sources-carousel-inline',
        'source-inline-chip',
        '.source-inline-chip-container',
        '.citation-marker',
        '[data-testid*="source"]',
        '[data-testid*="citation"]',
        '[data-test-id*="source"]',
        '[data-test-id*="citation"]',
        '.hide-from-message-actions',
        '.gpl-table-controls'
    ].join(', ');

    function renderMathMlSyncViaBridge(latexList) {
        if (!latexList || !latexList.length) return [];
        const requestId = `mml_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
        let results = null;
        const onResult = (e) => {
            if (e && e.detail && e.detail.requestId === requestId) {
                results = Array.isArray(e.detail.results) ? e.detail.results : null;
            }
        };
        document.addEventListener('GPL_RENDER_MATHML_RESULT', onResult);
        try {
            document.dispatchEvent(new CustomEvent('GPL_RENDER_MATHML', {
                detail: { requestId, latexList }
            }));
        } finally {
            document.removeEventListener('GPL_RENDER_MATHML_RESULT', onResult);
        }
        return results || latexList.map(() => null);
    }

    // Converts a KaTeX <math> element or rendered HTML string into clean W3C Presentation MathML
    // (unwraps <semantics> and drops <annotation>) so Microsoft Word parses it natively as an Equation (OMML).
    function toPurePresentationMathMl(mathElOrHtml) {
        if (typeof mathElOrHtml === 'string') {
            const match = mathElOrHtml.match(/<math\b[^>]*>([\s\S]*?)<\/math>/i);
            if (!match) return '';
            let inner = match[1]
                .replace(/<annotation(?:-xml)?\b[^>]*>[\s\S]*?<\/annotation(?:-xml)?>/gi, '')
                .replace(/<\/?semantics\b[^>]*>/gi, '')
                .replace(/[\u200b\u200e\u200f]/g, '')
                .trim();
            if (!inner) return '';
            return `<math xmlns="http://www.w3.org/1998/Math/MathML">${inner}</math>`;
        }
        let mathEl = null;
        if (mathElOrHtml && mathElOrHtml.nodeType === Node.ELEMENT_NODE) {
            mathEl = mathElOrHtml.tagName.toLowerCase() === 'math'
                ? mathElOrHtml.cloneNode(true)
                : (mathElOrHtml.querySelector('math') ? mathElOrHtml.querySelector('math').cloneNode(true) : null);
        }
        if (!mathEl) return '';

        const clone = mathEl.cloneNode(true);
        clone.querySelectorAll('annotation, annotation-xml').forEach(n => n.remove());
        const semantics = clone.querySelector('semantics');
        if (semantics && semantics.firstElementChild) {
            semantics.replaceWith(semantics.firstElementChild);
        }

        // Remove zero-width spaces so Word equations never render phantom boxes
        const walker = document.createTreeWalker(clone, NodeFilter.SHOW_TEXT);
        let tNode;
        while ((tNode = walker.nextNode())) {
            if (tNode.nodeValue) {
                tNode.nodeValue = tNode.nodeValue.replace(/[\u200b\u200e\u200f]/g, '');
            }
        }

        const inner = clone.innerHTML.trim();
        if (!inner) return '';
        return `<math xmlns="http://www.w3.org/1998/Math/MathML">${inner}</math>`;
    }

    // Splits top-level LaTeX lists on ',', ';' and prose \text{...} segments (e.g. "(1,1) \text{ تا } (10,1)")
    // into alternating { type: 'math' | 'text', value } tokens so Word renders Persian prose cleanly
    // and wraps naturally between equations without overflowing the table column.
    function tokenizeTopLevelLatex(latex) {
        if (!latex) return [];
        const tokens = [];
        let depth = 0;
        let current = '';

        const flushMath = () => {
            const trimmed = current.trim();
            if (trimmed) tokens.push({ type: 'math', value: trimmed });
            current = '';
        };

        const isProseText = (txt) => {
            if (!txt) return false;
            if (/[\s\u0600-\u06FF]/.test(txt)) return true;
            return /^(and|or|to|if|then|where|with|for|vs|تا|و|یا|اگر|که|از|به|در)$/i.test(txt.trim());
        };

        for (let i = 0; i < latex.length; i++) {
            const ch = latex[i];

            // Handle top-level \text{...} / \textrm{...} / \mathrm{...} prose words
            if (depth === 0 && ch === '\\') {
                const rest = latex.slice(i);
                const txtMatch = rest.match(/^\\(?:text|textrm|textsf|textbf|textit)\s*\{/);
                if (txtMatch) {
                    let j = i + txtMatch[0].length;
                    let bDepth = 1;
                    while (j < latex.length && bDepth > 0) {
                        if (latex[j] === '\\' && j + 1 < latex.length) {
                            j += 2;
                            continue;
                        }
                        if (latex[j] === '{') bDepth++;
                        else if (latex[j] === '}') bDepth--;
                        if (bDepth > 0) j++;
                    }
                    if (bDepth === 0) {
                        const textInner = latex.slice(i + txtMatch[0].length, j);
                        if (isProseText(textInner)) {
                            flushMath();
                            tokens.push({ type: 'text', value: textInner });
                            i = j;
                            continue;
                        }
                    }
                }
            }

            if (ch === '\\' && i + 1 < latex.length) {
                const next = latex[i + 1];
                if (next === '{') depth++;
                else if (next === '}') depth = Math.max(0, depth - 1);
                current += ch + next;
                i++;
                continue;
            }
            if (ch === '{' || ch === '(' || ch === '[') depth++;
            else if (ch === '}' || ch === ')' || ch === ']') depth = Math.max(0, depth - 1);

            if ((ch === ',' || ch === ';' || ch === '،' || ch === '؛') && depth === 0) {
                flushMath();
                tokens.push({ type: 'text', value: `${ch} ` });
            } else {
                current += ch;
            }
        }
        flushMath();
        return tokens.length ? tokens : [{ type: 'math', value: latex }];
    }

    // Universal clean table serializer supporting 3 modes (all include GFM Markdown in text/plain):
    //  - 'word_classic' (default): HTML with intact Presentation MathML (no wrap split) + Markdown with $...$
    //  - 'word_wrap': HTML with wrappable Presentation MathML (splits top-level ',', ';', prose \text{...}) + table-layout:fixed + Markdown with $...$
    //  - 'plain': clean HTML without <math> + Markdown without $...$
    function extractCleanTablePayload(sourceTable, isRtl = true, mode = 'word_classic') {
        const useWordMath = mode === 'word_classic' || mode === 'word_wrap';
        const useWrappedMath = mode === 'word_wrap';
        const useLatexInMd = mode !== 'plain';
        const escapeHtml = (str) => String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');

        const isNoiseEl = (el) => {
            if (!el || el.nodeType !== Node.ELEMENT_NODE) return false;
            const tag = el.tagName.toLowerCase();
            if (tag === 'button' || tag === 'svg' || tag === 'style' || tag === 'script') return true;
            if (tag === 'source-footnote' || tag === 'sources-carousel-inline' || tag === 'source-inline-chip') return true;
            if (el.matches && el.matches(TABLE_NOISE_SELECTOR)) return true;
            return false;
        };

        const getMathLatex = (el) => {
            const direct = el.getAttribute && el.getAttribute('data-math');
            if (direct) return direct.trim();
            const ann = el.querySelector && el.querySelector('annotation[encoding="application/x-tex"]');
            if (ann && ann.textContent) return ann.textContent.trim();
            return '';
        };

        const getMathDisplayText = (el) => {
            const khtml = el.querySelector && el.querySelector('.katex-html');
            if (khtml) {
                return (khtml.textContent || '')
                    .replace(/[\u200b\u200e\u200f]/g, '')
                    .replace(/,\s*/g, ', ')
                    .replace(/\s+/g, ' ')
                    .trim();
            }
            const latex = getMathLatex(el);
            if (latex) return latex;
            return (el.textContent || '').replace(/[\u200b\u200e\u200f]/g, '').replace(/\s+/g, ' ').trim();
        };

        // Batch-render MathML via MAIN-world KaTeX when in 'word' mode
        const mathMlCache = new Map();
        if (useWordMath) {
            const missingLatex = [];
            const queueLatex = (latex) => {
                if (latex && !mathMlCache.has(latex)) {
                    mathMlCache.set(latex, null);
                    missingLatex.push(latex);
                }
            };
            sourceTable.querySelectorAll('[data-math], .math-inline, .math-block, .katex').forEach(el => {
                if (el.parentElement && el.parentElement.closest('[data-math], .math-inline, .math-block, .katex')) return;
                const latex = getMathLatex(el);
                if (useWrappedMath) {
                    const tokens = latex ? tokenizeTopLevelLatex(latex) : [];
                    const isSplit = tokens.length > 1 || (tokens.length === 1 && tokens[0].type === 'text');
                    if (isSplit) {
                        tokens.forEach(t => { if (t.type === 'math') queueLatex(t.value); });
                        return;
                    }
                }
                const existingMath = el.querySelector('.katex-mathml math');
                if (!existingMath && latex) queueLatex(latex);
            });
            if (missingLatex.length) {
                const rendered = renderMathMlSyncViaBridge(missingLatex);
                missingLatex.forEach((latex, idx) => {
                    if (rendered[idx]) {
                        mathMlCache.set(latex, toPurePresentationMathMl(rendered[idx]));
                    }
                });
            }
        }

        const getWordMathHtml = (el) => {
            const latex = getMathLatex(el);
            if (useWrappedMath && latex) {
                const tokens = tokenizeTopLevelLatex(latex);
                const isSplit = tokens.length > 1 || (tokens.length === 1 && tokens[0].type === 'text');
                if (isSplit) {
                    const htmlParts = tokens.map(t => {
                        if (t.type === 'text') return escapeHtml(t.value);
                        return mathMlCache.get(t.value) || '';
                    });
                    if (tokens.every((t, idx) => t.type === 'text' || htmlParts[idx])) {
                        return htmlParts.join('');
                    }
                }
            }
            const existingMath = el.querySelector && el.querySelector('.katex-mathml math');
            if (existingMath) {
                const pure = toPurePresentationMathMl(existingMath);
                if (pure) return pure;
            }
            if (latex && mathMlCache.get(latex)) {
                return mathMlCache.get(latex);
            }
            return escapeHtml(getMathDisplayText(el));
        };

        const nodeToMarkdown = (node) => {
            if (node.nodeType === Node.TEXT_NODE) {
                return (node.nodeValue || '').replace(/[\u200b]/g, '');
            }
            if (node.nodeType !== Node.ELEMENT_NODE) return '';
            if (isNoiseEl(node)) return '';
            const tag = node.tagName.toLowerCase();
            if (node.classList.contains('katex-mathml')) return '';
            if (node.hasAttribute('data-math') || node.classList.contains('math-inline') || node.classList.contains('math-block') || node.classList.contains('katex')) {
                if (useLatexInMd) {
                    const latex = getMathLatex(node);
                    if (latex) {
                        const isBlock = node.classList.contains('math-block') || node.classList.contains('katex-display');
                        return isBlock ? `$$${latex}$$` : `$${latex}$`;
                    }
                }
                return getMathDisplayText(node);
            }
            if (tag === 'br') return '<br>';
            const inner = Array.from(node.childNodes).map(nodeToMarkdown).join('');
            if (!inner) return '';
            if (tag === 'strong' || tag === 'b') {
                const trimmed = inner.trim();
                return trimmed ? `**${trimmed}**` : '';
            }
            if (tag === 'em' || tag === 'i') {
                const trimmed = inner.trim();
                return trimmed ? `*${trimmed}*` : '';
            }
            if (tag === 'code') {
                const trimmed = inner.trim();
                return trimmed ? `\`${trimmed}\`` : '';
            }
            if (tag === 'a') {
                const href = node.getAttribute('href') || '';
                const text = inner.trim();
                return (href && /^https?:\/\//i.test(href)) ? `[${text || href}](${href})` : text;
            }
            if (tag === 'p' || tag === 'div' || tag === 'li') {
                const trimmed = inner.trim();
                return trimmed ? `${trimmed}<br>` : '';
            }
            return inner;
        };

        const nodeToPlainText = (node) => {
            if (node.nodeType === Node.TEXT_NODE) {
                return (node.nodeValue || '').replace(/[\u200b]/g, '');
            }
            if (node.nodeType !== Node.ELEMENT_NODE) return '';
            if (isNoiseEl(node)) return '';
            const tag = node.tagName.toLowerCase();
            if (node.classList.contains('katex-mathml')) return '';
            if (node.hasAttribute('data-math') || node.classList.contains('math-inline') || node.classList.contains('math-block') || node.classList.contains('katex')) {
                return getMathDisplayText(node);
            }
            if (tag === 'br') return ' ';
            const inner = Array.from(node.childNodes).map(nodeToPlainText).join('');
            if (tag === 'p' || tag === 'div' || tag === 'li') {
                const trimmed = inner.trim();
                return trimmed ? `${trimmed} ` : '';
            }
            return inner;
        };

        const nodeToCleanHtml = (node) => {
            if (node.nodeType === Node.TEXT_NODE) {
                return escapeHtml((node.nodeValue || '').replace(/[\u200b]/g, ''));
            }
            if (node.nodeType !== Node.ELEMENT_NODE) return '';
            if (isNoiseEl(node)) return '';
            const tag = node.tagName.toLowerCase();
            if (node.classList.contains('katex-mathml')) return '';
            if (node.hasAttribute('data-math') || node.classList.contains('math-inline') || node.classList.contains('math-block') || node.classList.contains('katex')) {
                return useWordMath ? getWordMathHtml(node) : escapeHtml(getMathDisplayText(node));
            }
            if (tag === 'br') return '<br>';
            const inner = Array.from(node.childNodes).map(nodeToCleanHtml).join('');
            if (tag === 'strong' || tag === 'b') return `<strong>${inner}</strong>`;
            if (tag === 'em' || tag === 'i') return `<em>${inner}</em>`;
            if (tag === 'code') return `<code>${inner}</code>`;
            if (tag === 'a') {
                const href = node.getAttribute('href') || '';
                return (href && /^https?:\/\//i.test(href))
                    ? `<a href="${escapeHtml(href)}">${inner}</a>`
                    : inner;
            }
            if (tag === 'p' || tag === 'div' || tag === 'li') {
                const trimmed = inner.trim();
                return trimmed ? `${trimmed}<br>` : '';
            }
            return inner;
        };

        const cleanCellMd = (cell) => {
            let md = nodeToMarkdown(cell)
                .replace(/\r?\n+/g, ' ')
                .replace(/(\s*<br>\s*)+/g, '<br>')
                .replace(/^(<br>)+|(<br>)+$/g, '')
                .replace(/[ \t]{2,}/g, ' ')
                .trim();
            md = md.replace(/\|/g, '\\|');
            return md;
        };

        const cleanCellPlain = (cell) => nodeToPlainText(cell).replace(/[\t\r\n]+/g, ' ').replace(/\s{2,}/g, ' ').trim();

        const cleanCellHtml = (cell) => {
            return nodeToCleanHtml(cell)
                .replace(/(\s*<br>\s*)+/g, '<br>')
                .replace(/^(<br>)+|(<br>)+$/g, '')
                .trim();
        };

        const readRows = (rowEls) => Array.from(rowEls).map(tr => {
            const cells = Array.from(tr.children).filter(el => el.tagName === 'TH' || el.tagName === 'TD');
            return cells.map(cell => ({
                md: cleanCellMd(cell),
                plain: cleanCellPlain(cell),
                html: cleanCellHtml(cell),
                isHeader: cell.tagName === 'TH',
                colspan: parseInt(cell.getAttribute('colspan'), 10) || 1,
                rowspan: parseInt(cell.getAttribute('rowspan'), 10) || 1
            }));
        }).filter(r => r.length > 0);

        const theadRows = readRows(sourceTable.querySelectorAll('thead tr'));
        let tbodyRows = readRows(sourceTable.querySelectorAll('tbody tr'));
        if (!tbodyRows.length) {
            tbodyRows = readRows(sourceTable.querySelectorAll('tr:not(thead tr)'));
        }

        let mdHeaderRows = theadRows;
        let mdBodyRows = tbodyRows;
        if (!mdHeaderRows.length && mdBodyRows.length) {
            mdHeaderRows = [mdBodyRows[0]];
            mdBodyRows = mdBodyRows.slice(1);
        }

        const expandMdRow = (row) => {
            const out = [];
            row.forEach(c => {
                out.push(c.md);
                for (let k = 1; k < c.colspan; k++) out.push('');
            });
            return out;
        };

        const mdAllHeader = mdHeaderRows.length ? expandMdRow(mdHeaderRows[0]) : [];
        const mdBodyExpanded = mdBodyRows.map(expandMdRow);
        const colCount = Math.max(mdAllHeader.length, ...mdBodyExpanded.map(r => r.length), 0);

        const formatMdLine = (arr) => {
            const padded = arr.slice();
            while (padded.length < colCount) padded.push('');
            return `| ${padded.join(' | ')} |`;
        };

        const mdLines = [];
        if (colCount > 0) {
            mdLines.push(formatMdLine(mdAllHeader));
            mdLines.push(`| ${Array(colCount).fill('---').join(' | ')} |`);
            mdBodyExpanded.forEach(r => mdLines.push(formatMdLine(r)));
        }
        const markdown = mdLines.join('\n');

        const tsv = [...theadRows, ...tbodyRows].map(r => r.map(c => c.plain).join('\t')).join('\n');

        const dir = isRtl ? 'rtl' : 'ltr';
        const align = isRtl ? 'right' : 'left';
        const renderHtmlRow = (row, tag) => {
            const cells = row.map(c => {
                const spanAttrs = (c.colspan > 1 ? ` colspan="${c.colspan}"` : '') + (c.rowspan > 1 ? ` rowspan="${c.rowspan}"` : '');
                const bg = tag === 'th' ? 'background-color:#f6f8fa;font-weight:bold;' : '';
                return `<${tag}${spanAttrs} style="border:1px solid #d0d7de;padding:6px 10px;text-align:${align};vertical-align:middle;word-wrap:break-word;overflow-wrap:break-word;${bg}">${c.html}</${tag}>`;
            }).join('');
            return `<tr>${cells}</tr>`;
        };

        const htmlHead = theadRows.length ? `<thead>${theadRows.map(r => renderHtmlRow(r, 'th')).join('')}</thead>` : '';
        const htmlBody = tbodyRows.length ? `<tbody>${tbodyRows.map(r => renderHtmlRow(r, 'td')).join('')}</tbody>` : '';
        const tableStyle = useWrappedMath
            ? `width:100%;table-layout:fixed;border-collapse:collapse;direction:${dir};font-family:Arial,sans-serif;font-size:13px;`
            : `border-collapse:collapse;direction:${dir};font-family:Arial,sans-serif;font-size:14px;`;
        const tableHtml = `<table dir="${dir}" style="${tableStyle}">${htmlHead}${htmlBody}</table>`;
        const fullHtml = `<!DOCTYPE html><html><head><meta charset="utf-8"></head><body><!--StartFragment-->${tableHtml}<!--EndFragment--></body></html>`;

        return { html: fullHtml, markdown, tsv };
    }

    async function copyTableToClipboard(sourceTable, isRtl, mode = 'word_classic') {
        const { html, markdown } = extractCleanTablePayload(sourceTable, isRtl, mode);
        if (!markdown && !html) return false;
        if (navigator.clipboard && typeof ClipboardItem !== 'undefined' && navigator.clipboard.write) {
            try {
                const item = new ClipboardItem({
                    'text/html': new Blob([html], { type: 'text/html' }),
                    'text/plain': new Blob([markdown], { type: 'text/plain' })
                });
                await navigator.clipboard.write([item]);
                return true;
            } catch (e) {
                // Fall back to plain Markdown write
            }
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(markdown);
            return true;
        }
        return false;
    }

    function populateCustomTable(originalTable, customTable) {
        const hasPersian = (text) => /[ابپتثجچحخدذرزژسشصضطظعغفقکگلمنوهیآأإءئؤ]/.test(text || '');

        const sanitizeHtml = (html) => (typeof DOMPurify !== 'undefined' && DOMPurify.sanitize)
            ? DOMPurify.sanitize(html)
            : html;

        const formatCellHtml = (cell) => {
            let rawHtml;
            if (cell.querySelector(TABLE_NOISE_SELECTOR)) {
                const clone = cell.cloneNode(true);
                clone.querySelectorAll(TABLE_NOISE_SELECTOR).forEach(n => n.remove());
                clone.querySelectorAll('response-element').forEach(el => {
                    if (!(el.textContent || '').trim() && !el.querySelector('img, svg, math, .katex')) el.remove();
                });
                rawHtml = clone.innerHTML;
            } else {
                rawHtml = cell.innerHTML;
            }
            const hasMath = !!cell.querySelector('.katex, math, [data-math]');
            if (hasMath || (!rawHtml.includes('*') && !rawHtml.includes('`'))) {
                return sanitizeHtml(rawHtml);
            }
            let fixed = rawHtml;
            fixed = fixed.replace(/\*\*([^\*]+)\*\*/g, '<strong>$1</strong>');
            fixed = fixed.replace(/\*([^\*]+)\*/g, '<em>$1</em>');
            fixed = fixed.replace(/`([^`]+)`/g, '<code>$1</code>');
            return sanitizeHtml(fixed);
        };

        const getCleanDirText = (cell) => {
            if (cell.querySelector('.katex-mathml, ' + TABLE_NOISE_SELECTOR)) {
                const clone = cell.cloneNode(true);
                clone.querySelectorAll('.katex-mathml, ' + TABLE_NOISE_SELECTOR).forEach(n => n.remove());
                return (clone.textContent || '').trim();
            }
            return (cell.textContent || '').trim();
        };

        const tableFrag = document.createDocumentFragment();
        const copyHeaders = originalTable.querySelectorAll('thead tr');
        if (copyHeaders.length) {
            const newThead = document.createElement('thead');
            copyHeaders.forEach(tr => {
                const newTr = document.createElement('tr');
                tr.querySelectorAll('th').forEach(th => {
                    const newTh = document.createElement('th');
                    newTh.innerHTML = formatCellHtml(th);
                    newTh.classList.add(hasPersian(getCleanDirText(th)) ? 'gpl-cell-rtl' : 'gpl-cell-ltr');
                    newTr.appendChild(newTh);
                });
                newThead.appendChild(newTr);
            });
            tableFrag.appendChild(newThead);
        }

        let copyBodyRows = originalTable.querySelectorAll('tbody tr');
        if (!copyBodyRows.length) {
            copyBodyRows = originalTable.querySelectorAll('tr:not(thead tr)');
        }
        const newTbody = document.createElement('tbody');
        copyBodyRows.forEach(tr => {
            const newTr = document.createElement('tr');
            tr.querySelectorAll('td').forEach(td => {
                const newTd = document.createElement('td');
                newTd.innerHTML = formatCellHtml(td);
                newTd.classList.add(hasPersian(getCleanDirText(td)) ? 'gpl-cell-rtl' : 'gpl-cell-ltr');
                newTr.appendChild(newTd);
            });
            newTbody.appendChild(newTr);
        });
        tableFrag.appendChild(newTbody);

        customTable.textContent = '';
        customTable.appendChild(tableFrag);
    }

    function enhanceSingleTable(block, originalTable, insertionTarget, hiddenTarget, hiddenClass, isGenerating, forceUpdate, now) {
        if (!block._gplWrapper || !block._gplWrapper.isConnected || block._gplWrapper.parentNode !== insertionTarget.parentNode) {
            if (block._gplWrapper) {
                block._gplWrapper.remove();
            }
            const rows = originalTable.rows;
            if (!rows || rows.length === 0) return;

            const hasExternalFooter = hiddenTarget !== block;
            block.setAttribute('data-gpl-enhanced', 'true');
            block._gplHiddenClass = hiddenClass;
            block._gplHiddenTarget = hiddenTarget;
            block._gplUserShowOriginal = false;
            hiddenTarget.classList.add(hiddenClass);

            const container = document.createElement('div');
            container.className = 'gpl-custom-table-wrapper' + (hasExternalFooter ? ' gpl-has-external-footer' : '');
            container._gplSourceBlock = block;
            container._gplSourceTable = originalTable;
            container._gplInsertionTarget = insertionTarget;
            
            const controls = document.createElement('div');
            controls.className = 'gpl-table-controls';
            controls.setAttribute('data-hide-from-message-actions', '');
            controls.setAttribute('unselectable', 'on');

            let isOriginalVisible = false;
            let isRtl = true;

            const copyGroup = document.createElement('div');
            copyGroup.className = 'gpl-table-copy-group';

            const copyTableBtn = document.createElement('button');
            copyTableBtn.type = 'button';
            copyTableBtn.className = 'gpl-table-control-btn gpl-table-copy-main';
            copyTableBtn.title = GPL.t('copyTableOptWordClassic');
            copyTableBtn.innerHTML = `<span>${GPL.icons.copy}</span> <span>${GPL.t('copyTableBtn')}</span>`;

            const copyMenuBtn = document.createElement('button');
            copyMenuBtn.type = 'button';
            copyMenuBtn.className = 'gpl-table-control-btn gpl-table-copy-chevron';
            copyMenuBtn.title = GPL.t('copyTableMenuTooltip');
            copyMenuBtn.setAttribute('aria-label', GPL.t('copyTableMenuTooltip'));
            copyMenuBtn.innerHTML = `<span style="font-size:10px;line-height:1;">▾</span>`;

            const copyMenu = document.createElement('div');
            copyMenu.className = 'gpl-table-copy-menu';
            [
                { mode: 'word_wrap', labelKey: 'copyTableOptWordWrap' },
                { mode: 'plain', labelKey: 'copyTableOptPlain' }
            ].forEach(({ mode, labelKey }) => {
                const item = document.createElement('button');
                item.type = 'button';
                item.className = 'gpl-table-copy-menu-item';
                item.textContent = GPL.t(labelKey);
                item.onclick = (ev) => {
                    ev.preventDefault();
                    ev.stopPropagation();
                    copyMenu.classList.remove('gpl-show');
                    performCopy(mode);
                };
                copyMenu.appendChild(item);
            });

            let copyResetTimer = null;
            const performCopy = async (mode) => {
                try {
                    const ok = await copyTableToClipboard(originalTable, isRtl, mode);
                    if (!ok) throw new Error('clipboard unavailable');
                    if (copyResetTimer) clearTimeout(copyResetTimer);
                    copyTableBtn.classList.add('gpl-copied');
                    copyTableBtn.innerHTML = `<span>${GPL.icons.check}</span> <span>${GPL.t('tableCopiedBtn')}</span>`;
                    copyResetTimer = setTimeout(() => {
                        copyTableBtn.classList.remove('gpl-copied');
                        copyTableBtn.innerHTML = `<span>${GPL.icons.copy}</span> <span>${GPL.t('copyTableBtn')}</span>`;
                    }, 1800);
                } catch (err) {
                    if (GPL.toast) GPL.toast(GPL.t('tableCopyFailedToast'), 'error');
                }
            };

            copyTableBtn.onclick = (ev) => {
                ev.preventDefault();
                ev.stopPropagation();
                copyMenu.classList.remove('gpl-show');
                performCopy('word_classic');
            };

            copyMenuBtn.onclick = (ev) => {
                ev.preventDefault();
                ev.stopPropagation();
                const willShow = !copyMenu.classList.contains('gpl-show');
                document.querySelectorAll('.gpl-table-copy-menu.gpl-show').forEach(m => m.classList.remove('gpl-show'));
                if (willShow) copyMenu.classList.add('gpl-show');
            };

            copyGroup.appendChild(copyTableBtn);
            copyGroup.appendChild(copyMenuBtn);
            copyGroup.appendChild(copyMenu);

            const toggleOriginalBtn = document.createElement('button');
            toggleOriginalBtn.type = 'button';
            toggleOriginalBtn.className = 'gpl-table-control-btn';
            toggleOriginalBtn.innerHTML = `<span>${GPL.icons.eye}</span> <span>${GPL.t('showOriginalTable')}</span>`;
            
            const flipDirBtn = document.createElement('button');
            flipDirBtn.type = 'button';
            flipDirBtn.className = 'gpl-table-control-btn';
            flipDirBtn.innerHTML = `<span>${GPL.icons.flip}</span> <span>${GPL.t('flipTableDirection')}</span>`;

            const tableContainer = document.createElement('div');
            tableContainer.className = 'gpl-custom-table-container gpl-custom-table-rtl';

            const tableScroll = document.createElement('div');
            tableScroll.className = 'gpl-custom-table-scroll';

            const customTable = document.createElement('table');
            customTable.className = 'gpl-custom-table';

            populateCustomTable(originalTable, customTable);
            tableScroll.appendChild(customTable);
            tableContainer.appendChild(tableScroll);

            toggleOriginalBtn.onclick = () => {
                isOriginalVisible = !isOriginalVisible;
                block._gplUserShowOriginal = isOriginalVisible;
                if (isOriginalVisible) {
                    hiddenTarget.classList.remove(hiddenClass);
                    toggleOriginalBtn.innerHTML = `<span>${GPL.icons.eyeOff}</span> <span>${GPL.t('hideOriginalTable')}</span>`;
                } else {
                    hiddenTarget.classList.add(hiddenClass);
                    toggleOriginalBtn.innerHTML = `<span>${GPL.icons.eye}</span> <span>${GPL.t('showOriginalTable')}</span>`;
                }
            };

            flipDirBtn.onclick = () => {
                isRtl = !isRtl;
                tableContainer.className = 'gpl-custom-table-container ' + (isRtl ? 'gpl-custom-table-rtl' : 'gpl-custom-table-ltr');
                flipDirBtn.classList.toggle('active', !isRtl);
            };

            controls.appendChild(copyGroup);
            controls.appendChild(flipDirBtn);
            controls.appendChild(toggleOriginalBtn);
            container.appendChild(controls);
            container.appendChild(tableContainer);

            insertionTarget.parentNode.insertBefore(container, insertionTarget);

            block._gplWrapper = container;
            block._gplCustomTable = customTable;
            block._gplLastFingerprint = getTableFingerprint(originalTable);
            block._gplLastUpdated = now;
        } else {
            const fingerprint = getTableFingerprint(originalTable);
            if (fingerprint !== block._gplLastFingerprint) {
                const timeSinceLastUpdate = now - (block._gplLastUpdated || 0);
                if (forceUpdate || !isGenerating || timeSinceLastUpdate >= 2000) {
                    populateCustomTable(originalTable, block._gplCustomTable);
                    block._gplLastFingerprint = fingerprint;
                    block._gplLastUpdated = now;
                }
            }
        }
    }

    function enhanceTables(forceUpdate = false, activeOnly = false) {
        if (!isCustomTablesEnabled) return;
        // Skip table work completely while MD export is scrolling/copying
        if (document.getElementById('gpl-export-panel')) return;

        cleanupOrphanedWrappers();
        initTableWidthObserver();

        const stopButton = findGeminiStopButton();
        const isGenerating = !!stopButton;
        const now = Date.now();

        let rootScope = document;
        if (activeOnly && isGenerating) {
            const responses = document.querySelectorAll('model-response, section[data-test-id="model-response"]');
            if (responses.length > 0) {
                rootScope = responses[responses.length - 1];
            }
        }

        // Old Angular UI tables wrapped in <table-block>
        rootScope.querySelectorAll('table-block').forEach(block => {
            const originalTable = block.querySelector('table');
            if (!originalTable) return;
            const insertionTarget = block.closest('.horizontal-scroll-wrapper') || block;
            scheduleOrEnhanceTable(block, originalTable, insertionTarget, block, 'gpl-original-table-hidden', isGenerating, forceUpdate, now, activeOnly);
        });

        // Old Angular UI bare tables inside model-response (e.g., .horizontal-scroll-wrapper > table without <table-block>)
        const bareAngularSelector = rootScope === document
            ? 'model-response table:not(.gpl-custom-table)'
            : 'table:not(.gpl-custom-table)';
        const isAngularRoot = rootScope === document || (rootScope.matches && rootScope.matches('model-response'));
        if (isAngularRoot) {
            rootScope.querySelectorAll(bareAngularSelector).forEach(originalTable => {
                if (originalTable.closest('.gpl-custom-table-wrapper')) return;
                if (originalTable.closest('table-block')) return;
                if (originalTable.closest('pre, code-block')) return;
                const insertionTarget = originalTable.closest('.horizontal-scroll-wrapper') || originalTable;
                if (!insertionTarget || !insertionTarget.parentNode) return;
                scheduleOrEnhanceTable(insertionTarget, originalTable, insertionTarget, insertionTarget, 'gpl-original-table-hidden', isGenerating, forceUpdate, now, activeOnly);
            });
        }

        // New Luminous UI tables (skip our own .gpl-custom-table)
        const lumiSelector = rootScope === document
            ? 'section[data-test-id="model-response"] table:not(.gpl-custom-table)'
            : 'table:not(.gpl-custom-table)';
        const isLumiRoot = rootScope === document || (rootScope.matches && rootScope.matches('section[data-test-id="model-response"]'));
        if (isLumiRoot) {
            rootScope.querySelectorAll(lumiSelector).forEach(originalTable => {
                if (originalTable.closest('.gpl-custom-table-wrapper')) return;
                let outerWrapper = originalTable;
                for (let i = 0; i < 4 && outerWrapper; i++) {
                    outerWrapper = outerWrapper.parentElement;
                }
                if (!outerWrapper || !outerWrapper.parentNode) return;
                let hiddenTarget = outerWrapper;
                if (outerWrapper.querySelector('[data-testid="table-more-options-button"]')) {
                    const tableChild = Array.from(outerWrapper.children).find(ch => ch.contains(originalTable) && !ch.querySelector('[data-testid="table-more-options-button"]'));
                    if (tableChild) hiddenTarget = tableChild;
                } else {
                    outerWrapper = originalTable.closest('[data-id$="-viewport"]') || originalTable.parentElement;
                    hiddenTarget = outerWrapper;
                }
                if (!outerWrapper || !outerWrapper.parentNode) return;
                scheduleOrEnhanceTable(outerWrapper, originalTable, outerWrapper, hiddenTarget, 'gpl-original-lumi-table-hidden', isGenerating, forceUpdate, now, activeOnly);
            });
        }
    }

    // Sync state changes across tabs
    chrome.storage.onChanged.addListener((changes, area) => {
        if (area === 'local' && changes.gpl_lang) {
            GPL.currentLang = changes.gpl_lang.newValue;
            if (GPL.currentLang === 'en') {
                document.body.classList.add('gpl-lang-en');
            } else {
                document.body.classList.remove('gpl-lang-en');
            }
            updateGeminiUITranslations();
            GPL.updateLanguageUI();
        }
        if (area === 'local' && changes.gpl_custom_tables_enabled !== undefined) {
            setCustomTablesEnabled(changes.gpl_custom_tables_enabled.newValue, false);
        }
    });

    // Load saved custom table toggle, collapse state & export options
    chrome.storage.local.get({
        gpl_custom_tables_enabled: true,
        gpl_export_bar_collapsed: false,
        gpl_export_options: { scope: 'all', lastN: 5, safeMode: false }
    }, (data) => {
        isCustomTablesEnabled = data.gpl_custom_tables_enabled !== false;
        isExportBarCollapsed = !!data.gpl_export_bar_collapsed;
        if (data.gpl_export_options && typeof data.gpl_export_options === 'object') {
            // Always reset scope to 'all' on every page refresh; restore only lastN & safeMode
            exportOptions = {
                scope: 'all',
                lastN: Math.min(500, Math.max(1, parseInt(data.gpl_export_options.lastN, 10) || 5)),
                safeMode: !!data.gpl_export_options.safeMode
            };
        }
        applyCustomTablesVisibility();
        const wrap = document.getElementById('gpl-export-wrapper');
        if (wrap) {
            wrap.classList.toggle('gpl-collapsed', isExportBarCollapsed);
            const cBtn = document.getElementById('gpl-collapse-bar-btn');
            if (cBtn) {
                cBtn.innerHTML = `<span class="gpl-icon">${isExportBarCollapsed ? GPL.icons.markdown : GPL.icons.chevronRight}</span>`;
                cBtn.title = GPL.t(isExportBarCollapsed ? 'expandBarTooltip' : 'collapseBarTooltip');
            }
        }
    });

        // Close any open table copy format menus when clicking outside
        document.addEventListener('click', (e) => {
            if (e.target && e.target.closest && e.target.closest('.gpl-table-copy-group')) return;
            document.querySelectorAll('.gpl-table-copy-menu.gpl-show').forEach(m => m.classList.remove('gpl-show'));
        });

        // Content script initialization
    GPL.loadLanguageAndInit(() => {
        if (GPL.currentLang === 'en') {
            document.body.classList.add('gpl-lang-en');
        } else {
            document.body.classList.remove('gpl-lang-en');
        }
        
        GPL.initCommon();

        let mainObserverTimer = null;
        let lastRunTime = 0;
        let pendingRun = false;
        let pendingTableChange = false;
        let wasGenerating = false;
        let generationTableInterval = null;
        let lastHandledUrl = location.href;

        const isOwnExtensionNode = (node) => {
            if (!node || node.nodeType !== Node.ELEMENT_NODE) return false;
            const id = node.id || '';
            if (id.startsWith('gpl-') || id === 'gemini-prompt-library-modal' || id === 'open-library-btn') return true;
            if (node.closest && node.closest('#gpl-export-wrapper, #gpl-export-popover, #gpl-export-panel, #gemini-prompt-library-modal, #gpl-toast-stack, #gpl-confirm-overlay, .gpl-custom-table-wrapper, .gpl-msg-badge-rail, .gpl-msg-index-badge, [data-luminous-snackbar-host], .cdk-overlay-container, [data-base-ui-portal]')) {
                return true;
            }
            return false;
        };

        const nodeTouchesTableOrTurn = (node) => {
            if (!node || node.nodeType !== Node.ELEMENT_NODE) return false;
            if (node.matches && node.matches('table, table-block, user-query, model-response, [data-test-id="user-query"], [data-test-id="model-response"]')) {
                return true;
            }
            return !!(node.querySelector && node.querySelector('table, table-block, user-query, model-response, [data-test-id="user-query"], [data-test-id="model-response"]'));
        };

        const runEnhancements = (forceTableUpdate = false, activeOnly = false, shouldCheckTables = true) => {
            // Track SPA route navigation to clean orphans and re-measure width once
            if (location.href !== lastHandledUrl) {
                lastHandledUrl = location.href;
                cleanupOrphanedWrappers();
                initTableWidthObserver();
                updateTableWidthVar(true);
                shouldCheckTables = true;
            }

            const stopButton = findGeminiStopButton();
            const isGenerating = !!stopButton;

            if (wasGenerating && !isGenerating) {
                if (generationTableInterval) {
                    clearInterval(generationTableInterval);
                    generationTableInterval = null;
                }
                cleanupOrphanedWrappers();
                enhanceTables(true, false);
                setTimeout(() => enhanceTables(true, false), 500);
            }
            wasGenerating = isGenerating;

            if (isGenerating && isCustomTablesEnabled) {
                const responses = document.querySelectorAll('model-response, section[data-test-id="model-response"]');
                const latest = responses.length ? responses[responses.length - 1] : null;
                const latestHasTable = !!(latest && latest.querySelector('table, table-block'));
                if (latestHasTable && !generationTableInterval) {
                    generationTableInterval = setInterval(() => {
                        const stillGen = !!findGeminiStopButton();
                        if (stillGen) {
                            enhanceTables(false, true);
                        } else {
                            clearInterval(generationTableInterval);
                            generationTableInterval = null;
                            cleanupOrphanedWrappers();
                            enhanceTables(true, false);
                        }
                    }, 2000);
                }
            } else if (generationTableInterval) {
                clearInterval(generationTableInterval);
                generationTableInterval = null;
            }

            addActionButtonsToMessages();
            addLibraryButtonToInput();
            addExportChatButton();
            handleNotifyFeature();
            initializeRtlFeatures();
            if (shouldCheckTables) {
                enhanceTables(forceTableUpdate, activeOnly);
            }
            if (typeof window.__gplRefreshExportPreview === 'function') {
                window.__gplRefreshExportPreview();
            }
        };

        const observer = new MutationObserver((mutations) => {
            let hasExternalElementChange = false;
            let touchedTables = false;

            for (let i = 0; i < mutations.length; i++) {
                const m = mutations[i];
                if (m.target && isOwnExtensionNode(m.target)) continue;

                const added = m.addedNodes;
                for (let j = 0; j < added.length; j++) {
                    const n = added[j];
                    if (n.nodeType === Node.ELEMENT_NODE && !isOwnExtensionNode(n)) {
                        hasExternalElementChange = true;
                        if (!touchedTables && nodeTouchesTableOrTurn(n)) touchedTables = true;
                    }
                }
                const removed = m.removedNodes;
                for (let j = 0; j < removed.length; j++) {
                    const n = removed[j];
                    if (n.nodeType === Node.ELEMENT_NODE && !isOwnExtensionNode(n)) {
                        hasExternalElementChange = true;
                        if (!touchedTables && nodeTouchesTableOrTurn(n)) touchedTables = true;
                    }
                }
                if (hasExternalElementChange && touchedTables) break;
            }

            if (!hasExternalElementChange) return;
            if (touchedTables) pendingTableChange = true;

            const now = Date.now();
            if (now - lastRunTime >= 800 && wasGenerating) {
                lastRunTime = now;
                const doTables = pendingTableChange;
                pendingTableChange = false;
                pendingRun = false;
                runEnhancements(false, true, doTables);
            } else if (!pendingRun) {
                pendingRun = true;
                if (mainObserverTimer) clearTimeout(mainObserverTimer);
                const delay = wasGenerating ? Math.max(250, 800 - (now - lastRunTime)) : 300;
                mainObserverTimer = setTimeout(() => {
                    lastRunTime = Date.now();
                    const doTables = pendingTableChange;
                    pendingTableChange = false;
                    pendingRun = false;
                    runEnhancements(!wasGenerating, wasGenerating, doTables);
                }, delay);
            }
        });
        observer.observe(document.body, { childList: true, subtree: true });

        let themeObserverTimer = null;
        const themeObserver = new MutationObserver(() => {
            if (themeObserverTimer) clearTimeout(themeObserverTimer);
            themeObserverTimer = setTimeout(() => applyTheme(), 150);
        });
        themeObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });

        // Apply detected Gemini theme immediately so there is zero flash on initial load
        applyTheme();
        addExportChatButton();

        setTimeout(() => {
            addActionButtonsToMessages();
            addLibraryButtonToInput();
            addExportChatButton();
            handleNotifyFeature();
            initializeRtlFeatures();
            initTableWidthObserver();
            enhanceTables(true, false);
            applyTheme();
        }, 1000);
    });
})();