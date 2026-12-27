(function() {
    if (window.__GPL_CLIPBOARD_BRIDGE_INITIALIZED__) return;
    window.__GPL_CLIPBOARD_BRIDGE_INITIALIZED__ = true;

    const BRIDGE_VERSION = 1;
    const MAX_CAPTURE_TTL_MS = 25000;

    let activeCapture = null;
    let expiryTimer = null;

    function clearExpiryTimer() {
        if (expiryTimer !== null) {
            clearTimeout(expiryTimer);
            expiryTimer = null;
        }
    }

    function clearCapture(captureId) {
        if (!captureId || (activeCapture && activeCapture.id === captureId)) {
            activeCapture = null;
            clearExpiryTimer();
        }
    }

    function getActiveCapture() {
        if (!activeCapture) return null;
        if (Date.now() - activeCapture.armedAt > activeCapture.ttlMs) {
            clearCapture(activeCapture.id);
            return null;
        }
        return activeCapture;
    }

    function emit(eventName, detail) {
        try {
            document.dispatchEvent(new CustomEvent(eventName, { detail }));
        } catch (err) {}
    }

    function emitCaptured(cap, text, source) {
        emit('GPL_BRIDGE_CAPTURED', {
            captureId: cap.id,
            text: text,
            source: source,
            ts: Date.now()
        });
    }

    // Handshake so the isolated content script can verify bridge presence reliably
    document.addEventListener('GPL_BRIDGE_PING', (event) => {
        const requestId = event && event.detail ? event.detail.requestId : null;
        emit('GPL_BRIDGE_PONG', {
            requestId: requestId,
            version: BRIDGE_VERSION,
            hasClipboardWriteText: !!(navigator.clipboard && typeof navigator.clipboard.writeText === 'function'),
            hasClipboardWrite: !!(navigator.clipboard && typeof navigator.clipboard.write === 'function')
        });
    });

    document.addEventListener('GPL_BRIDGE_ARM', (event) => {
        const detail = (event && event.detail) || {};
        if (!detail.captureId) return;

        clearExpiryTimer();
        const ttlMs = Math.min(Math.max(Number(detail.ttlMs) || 20000, 1000), MAX_CAPTURE_TTL_MS);
        activeCapture = {
            id: String(detail.captureId),
            suppressClipboard: detail.suppressClipboard !== false,
            armedAt: Date.now(),
            ttlMs: ttlMs
        };

        expiryTimer = setTimeout(() => {
            if (activeCapture && activeCapture.id === detail.captureId) {
                activeCapture = null;
            }
            expiryTimer = null;
        }, ttlMs);

        emit('GPL_BRIDGE_ARMED', { captureId: activeCapture.id });
    });

    document.addEventListener('GPL_BRIDGE_DISARM', (event) => {
        const detail = (event && event.detail) || {};
        clearCapture(detail.captureId ? String(detail.captureId) : null);
    });

    // Synchronous LaTeX -> MathML bridge via page's KaTeX (for native Word Equation copy on tables)
    document.addEventListener('GPL_RENDER_MATHML', (event) => {
        const detail = (event && event.detail) || {};
        const requestId = detail.requestId;
        const latexList = Array.isArray(detail.latexList) ? detail.latexList : [];
        const katexObj = window.katex;
        const results = latexList.map((latex) => {
            if (!katexObj || typeof katexObj.renderToString !== 'function' || !latex) return null;
            try {
                return katexObj.renderToString(String(latex), { output: 'mathml', throwOnError: false });
            } catch (err) {
                return null;
            }
        });
        emit('GPL_RENDER_MATHML_RESULT', {
            requestId: requestId,
            hasKatex: !!(katexObj && typeof katexObj.renderToString === 'function'),
            results: results
        });
    });

    // Helper to extract text from ClipboardItem[]
    async function extractTextFromClipboardItems(items) {
        if (!items) return '';
        let htmlFallback = '';
        for (const item of items) {
            if (!item || !item.types) continue;
            try {
                if (item.types.includes('text/plain')) {
                    const blob = await item.getType('text/plain');
                    const txt = await blob.text();
                    if (typeof txt === 'string' && txt.length > 0) {
                        return txt;
                    }
                } else if (!htmlFallback && item.types.includes('text/html')) {
                    const blob = await item.getType('text/html');
                    htmlFallback = await blob.text();
                }
            } catch (err) {}
        }
        if (htmlFallback && htmlFallback.length > 0) {
            try {
                const tmp = document.createElement('div');
                tmp.textContent = '';
                const parser = new DOMParser();
                const doc = parser.parseFromString(htmlFallback, 'text/html');
                return (doc.body && (doc.body.innerText || doc.body.textContent)) || '';
            } catch (err) {}
        }
        return '';
    }

    function patchClipboardWriteText(protoOrObj) {
        if (!protoOrObj || typeof protoOrObj.writeText !== 'function') return false;
        const original = protoOrObj.writeText;
        if (original.__gplWrapped) return true;

        const wrapped = function writeText(text) {
            const cap = getActiveCapture();
            const normalized = text == null ? '' : String(text);

            if (cap) {
                if (normalized.length > 0) {
                    clearCapture(cap.id);
                    emitCaptured(cap, normalized, 'writeText');
                }
                if (cap.suppressClipboard) {
                    return Promise.resolve();
                }
                return original.apply(this, arguments);
            }

            // Passive event for any legacy listeners only when not armed
            if (!cap && normalized.length > 0) {
                emit('GPL_ClipboardWrite', normalized);
            }

            return original.apply(this, arguments);
        };
        wrapped.__gplWrapped = true;

        try {
            Object.defineProperty(protoOrObj, 'writeText', {
                value: wrapped,
                configurable: true,
                writable: true,
                enumerable: true
            });
            return true;
        } catch (err) {
            try {
                protoOrObj.writeText = wrapped;
                return true;
            } catch (err2) {
                return false;
            }
        }
    }

    function patchClipboardWrite(protoOrObj) {
        if (!protoOrObj || typeof protoOrObj.write !== 'function') return false;
        const original = protoOrObj.write;
        if (original.__gplWrapped) return true;

        const wrapped = async function write(data) {
            const cap = getActiveCapture();
            if (cap) {
                let extracted = '';
                try {
                    extracted = await extractTextFromClipboardItems(data);
                } catch (err) {}

                if (extracted && extracted.length > 0) {
                    // Only consume if this capture is still active (not timed out / replaced)
                    if (activeCapture && activeCapture.id === cap.id) {
                        clearCapture(cap.id);
                    }
                    emitCaptured(cap, extracted, 'write');
                    if (cap.suppressClipboard) {
                        return;
                    }
                }
                return original.apply(this, arguments);
            }

            // Passive non-armed passthrough
            try {
                const extracted = await extractTextFromClipboardItems(data);
                if (extracted) {
                    emit('GPL_ClipboardWrite', extracted);
                }
            } catch (err) {}
            return original.apply(this, arguments);
        };
        wrapped.__gplWrapped = true;

        try {
            Object.defineProperty(protoOrObj, 'write', {
                value: wrapped,
                configurable: true,
                writable: true,
                enumerable: true
            });
            return true;
        } catch (err) {
            try {
                protoOrObj.write = wrapped;
                return true;
            } catch (err2) {
                return false;
            }
        }
    }

    // Prefer patching Clipboard.prototype so cached references are also covered
    const patchedProtoText = typeof Clipboard !== 'undefined' && patchClipboardWriteText(Clipboard.prototype);
    const patchedProtoWrite = typeof Clipboard !== 'undefined' && patchClipboardWrite(Clipboard.prototype);

    if (navigator.clipboard) {
        if (!patchedProtoText) patchClipboardWriteText(navigator.clipboard);
        if (!patchedProtoWrite) patchClipboardWrite(navigator.clipboard);
    }

    // Intercept document.execCommand('copy') as fallback for pages using hidden textarea copy
    if (typeof document.execCommand === 'function') {
        const originalExecCommand = document.execCommand;
        if (!originalExecCommand.__gplWrapped) {
            const wrappedExecCommand = function execCommand(command, ui, value) {
                if (typeof command === 'string' && command.toLowerCase() === 'copy') {
                    const cap = getActiveCapture();
                    let copiedText = '';

                    if (cap) {
                        // Also capture text placed via copy event listeners when possible
                        let eventSetText = '';
                        const onCopyCapture = (e) => {
                            try {
                                const dt = e.clipboardData;
                                if (dt && typeof dt.getData === 'function') {
                                    const d = dt.getData('text/plain');
                                    if (d) eventSetText = d;
                                }
                            } catch (err) {}
                        };
                        // If we have a direct textarea/input or selection text, read it first
                        try {
                            const activeEl = document.activeElement;
                            if (activeEl && (activeEl.tagName === 'TEXTAREA' || activeEl.tagName === 'INPUT')) {
                                const start = activeEl.selectionStart;
                                const end = activeEl.selectionEnd;
                                if (typeof start === 'number' && typeof end === 'number' && end > start) {
                                    copiedText = activeEl.value.substring(start, end);
                                } else {
                                    copiedText = activeEl.value || '';
                                }
                            } else {
                                const sel = window.getSelection();
                                copiedText = sel ? sel.toString() : '';
                            }
                        } catch (err) {}

                        if (copiedText && copiedText.length > 0) {
                            clearCapture(cap.id);
                            emitCaptured(cap, copiedText, 'execCommand');
                            if (cap.suppressClipboard) {
                                return true;
                            }
                        }

                        document.addEventListener('copy', onCopyCapture, false);
                        let result = false;
                        try {
                            result = originalExecCommand.apply(this, arguments);
                        } finally {
                            document.removeEventListener('copy', onCopyCapture, false);
                        }
                        if (eventSetText && eventSetText.length > 0) {
                            clearCapture(cap.id);
                            emitCaptured(cap, eventSetText, 'execCommand-event');
                        }
                        return result;
                    }

                    // Passive listener when not armed
                    try {
                        const activeEl = document.activeElement;
                        if (activeEl && (activeEl.tagName === 'TEXTAREA' || activeEl.tagName === 'INPUT')) {
                            copiedText = activeEl.value.substring(activeEl.selectionStart, activeEl.selectionEnd) || activeEl.value;
                        } else {
                            const sel = window.getSelection();
                            copiedText = sel ? sel.toString() : '';
                        }
                        if (copiedText) {
                            emit('GPL_ClipboardWrite', copiedText);
                        }
                    } catch (err) {}
                }
                return originalExecCommand.apply(this, arguments);
            };
            wrappedExecCommand.__gplWrapped = true;
            try {
                document.execCommand = wrappedExecCommand;
            } catch (err) {}
        }
    }
})();
