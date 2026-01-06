/**
 * LinkedIn Content Optimizer - Content Script
 * Integrates with LinkedIn page to detect and analyze post drafts
 */

(function () {
    'use strict';

    // State
    let analysisPanelOpen = false;
    let floatingButton = null;
    let analysisPanel = null;

    /**
     * Selectors for LinkedIn post editor
     */
    const SELECTORS = {
        // Post creation modal/editor
        postEditor: '.ql-editor[data-placeholder], .editor-content[contenteditable="true"], [data-test-ql-editor-contenteditable="true"]',
        postModal: '.share-creation-state, .share-box-feed-entry__trigger, [data-test-modal]',
        postTextarea: '.ql-editor, .share-creation-state__text-editor, [contenteditable="true"]',
        // Alternative selectors for different LinkedIn states
        altEditors: [
            '[aria-label="Text editor for creating content"]',
            '.share-box-v2__modal .ql-editor',
            '.share-creation-state .ql-editor',
            '[data-test-ql-editor-contenteditable]'
        ]
    };

    /**
     * Find the post editor element
     */
    function findPostEditor() {
        // Try main selector first
        let editor = document.querySelector(SELECTORS.postEditor);
        if (editor) return editor;

        // Try alternative selectors
        for (const selector of SELECTORS.altEditors) {
            editor = document.querySelector(selector);
            if (editor) return editor;
        }

        // Try contenteditable in share modal
        const shareModal = document.querySelector('.share-box-v2, .share-creation-state');
        if (shareModal) {
            editor = shareModal.querySelector('[contenteditable="true"]');
            if (editor) return editor;
        }

        return null;
    }

    /**
     * Get content from editor
     */
    function getEditorContent() {
        const editor = findPostEditor();
        if (!editor) return '';

        // Get text content, preserving line breaks
        const text = editor.innerText || editor.textContent || '';
        return text.trim();
    }

    /**
     * Create and show the floating analyze button
     */
    function createFloatingButton() {
        if (floatingButton) return;

        floatingButton = document.createElement('button');
        floatingButton.id = 'li-optimizer-btn';
        floatingButton.innerHTML = `
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M12 2L2 7L12 12L22 7L12 2Z"/>
        <path d="M2 17L12 22L22 17"/>
        <path d="M2 12L12 17L22 12"/>
      </svg>
      <span>Optimize</span>
    `;
        floatingButton.addEventListener('click', toggleAnalysisPanel);
        document.body.appendChild(floatingButton);
    }

    /**
     * Remove floating button
     */
    function removeFloatingButton() {
        if (floatingButton) {
            floatingButton.remove();
            floatingButton = null;
        }
    }

    /**
     * Toggle analysis panel
     */
    function toggleAnalysisPanel() {
        if (analysisPanelOpen) {
            closeAnalysisPanel();
        } else {
            openAnalysisPanel();
        }
    }

    /**
     * Open and populate analysis panel
     */
    function openAnalysisPanel() {
        const content = getEditorContent();

        if (!content || content.length < 10) {
            showNotification('Please write some content first!', 'warning');
            return;
        }

        // Run analysis
        const analysis = window.LinkedInAnalyzer.analyze(content);
        const improvement = window.LinkedInImprover.improve(content, analysis);

        createAnalysisPanel(content, analysis, improvement);
        analysisPanelOpen = true;
    }

    /**
     * Close analysis panel
     */
    function closeAnalysisPanel() {
        if (analysisPanel) {
            analysisPanel.classList.add('closing');
            setTimeout(() => {
                analysisPanel.remove();
                analysisPanel = null;
            }, 200);
        }
        analysisPanelOpen = false;
    }

    /**
     * Create the analysis panel UI
     */
    function createAnalysisPanel(content, analysis, improvement) {
        if (analysisPanel) {
            analysisPanel.remove();
        }

        analysisPanel = document.createElement('div');
        analysisPanel.id = 'li-optimizer-panel';
        analysisPanel.innerHTML = `
      <div class="panel-header">
        <div class="header-content">
          <h2>📊 Post Analysis</h2>
          <div class="overall-score ${getScoreClass(analysis.overall.score)}">
            <span class="score-value">${analysis.overall.score}</span>
            <span class="score-grade">${analysis.overall.grade}</span>
          </div>
        </div>
        <button class="close-btn" aria-label="Close">×</button>
      </div>
      
      <div class="panel-body">
        <div class="tabs">
          <button class="tab-btn active" data-tab="analysis">Analysis</button>
          <button class="tab-btn" data-tab="improved">Improved Version</button>
          <button class="tab-btn" data-tab="tips">Tips</button>
        </div>
        
        <div class="tab-content active" id="tab-analysis">
          ${renderAnalysisSection('🎣 Hook', analysis.hook)}
          ${renderAnalysisSection('📐 Structure', analysis.structure, analysis.structure.stats)}
          ${renderAnalysisSection('#️⃣ Hashtags', analysis.hashtags)}
          ${renderAnalysisSection('📣 Call-to-Action', analysis.cta)}
          ${renderAnalysisSection('💬 Engagement', analysis.engagement)}
          ${renderAnalysisSection('✨ Formatting', analysis.formatting)}
        </div>
        
        <div class="tab-content" id="tab-improved">
          <div class="improved-content">
            <div class="content-box">
              <h4>Improved Version</h4>
              <div class="content-text" id="improvedText">${escapeHtml(improvement.improved)}</div>
              <button class="copy-btn" id="copyImprovedBtn">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                </svg>
                Copy
              </button>
            </div>
            ${improvement.changes.length > 0 ? `
              <div class="changes-list">
                <h4>Changes Made</h4>
                <ul>
                  ${improvement.changes.map(c => `<li>${c}</li>`).join('')}
                </ul>
              </div>
            ` : ''}
            ${renderHashtagSuggestions(content)}
          </div>
        </div>
        
        <div class="tab-content" id="tab-tips">
          <div class="tips-content">
            <div class="tip-card">
              <h4>🎯 Hook Tips</h4>
              <p>Start with a bold statement, intriguing question, or surprising fact. Avoid weak openers like "I think" or "Just wanted to share".</p>
            </div>
            <div class="tip-card">
              <h4>📏 Optimal Length</h4>
              <p>1,242-2,500 characters is the sweet spot. Posts under 1,000 characters lose potential engagement.</p>
            </div>
            <div class="tip-card">
              <h4>#️⃣ Hashtag Strategy</h4>
              <p>Use 3-5 relevant hashtags. Place them in the post body, not comments. Mix niche with broader tags.</p>
            </div>
            <div class="tip-card">
              <h4>📱 Format for Mobile</h4>
              <p>Use short paragraphs (2-3 sentences), line breaks, and emojis to organize content visually.</p>
            </div>
            <div class="tip-card">
              <h4>⚠️ What to Avoid</h4>
              <ul>
                <li>External links (25-35% less reach)</li>
                <li>Engagement bait ("Comment YES")</li>
                <li>Generic AI-generated content</li>
                <li>Wall of text without breaks</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    `;

        document.body.appendChild(analysisPanel);

        // Add event listeners
        const closeBtn = analysisPanel.querySelector('.close-btn');
        closeBtn.addEventListener('click', closeAnalysisPanel);

        const tabBtns = analysisPanel.querySelectorAll('.tab-btn');
        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => switchTab(btn.dataset.tab));
        });

        const copyBtn = analysisPanel.querySelector('#copyImprovedBtn');
        if (copyBtn) {
            copyBtn.addEventListener('click', () => copyToClipboard(improvement.improved));
        }
    }

    /**
     * Render an analysis section
     */
    function renderAnalysisSection(title, data, stats = null) {
        const scoreClass = getScoreClass(data.score);

        return `
      <div class="analysis-section">
        <div class="section-header">
          <span class="section-title">${title}</span>
          <span class="section-score ${scoreClass}">${data.score}/100</span>
        </div>
        ${stats ? `
          <div class="stats-row">
            <span>${stats.characters} chars</span>
            <span>${stats.words} words</span>
            <span>${stats.paragraphs} paragraphs</span>
          </div>
        ` : ''}
        ${data.issues.length > 0 ? `
          <div class="issues">
            ${data.issues.map(i => `<div class="issue">⚠️ ${i}</div>`).join('')}
          </div>
        ` : ''}
        ${data.suggestions.filter(s => s.startsWith('✓')).length > 0 ? `
          <div class="positives">
            ${data.suggestions.filter(s => s.startsWith('✓')).map(s => `<div class="positive">${s}</div>`).join('')}
          </div>
        ` : ''}
        ${data.suggestions.filter(s => !s.startsWith('✓')).length > 0 ? `
          <div class="suggestions">
            ${data.suggestions.filter(s => !s.startsWith('✓')).map(s => `<div class="suggestion">💡 ${s}</div>`).join('')}
          </div>
        ` : ''}
      </div>
    `;
    }

    /**
     * Render hashtag suggestions
     */
    function renderHashtagSuggestions(content) {
        const suggestions = window.LinkedInImprover.suggestHashtags(content);

        if (suggestions.length === 0) return '';

        return `
      <div class="hashtag-suggestions">
        <h4>Suggested Hashtags</h4>
        <div class="hashtag-list">
          ${suggestions.map(tag => `<span class="hashtag-chip">${tag}</span>`).join('')}
        </div>
      </div>
    `;
    }

    /**
     * Get score class for styling
     */
    function getScoreClass(score) {
        if (score >= 80) return 'score-high';
        if (score >= 60) return 'score-medium';
        return 'score-low';
    }

    /**
     * Switch tabs
     */
    function switchTab(tabId) {
        const tabs = analysisPanel.querySelectorAll('.tab-btn');
        const contents = analysisPanel.querySelectorAll('.tab-content');

        tabs.forEach(t => t.classList.remove('active'));
        contents.forEach(c => c.classList.remove('active'));

        analysisPanel.querySelector(`[data-tab="${tabId}"]`).classList.add('active');
        analysisPanel.querySelector(`#tab-${tabId}`).classList.add('active');
    }

    /**
     * Copy text to clipboard
     */
    async function copyToClipboard(text) {
        try {
            await navigator.clipboard.writeText(text);
            showNotification('Copied to clipboard!', 'success');
        } catch (err) {
            showNotification('Failed to copy', 'error');
        }
    }

    /**
     * Show notification
     */
    function showNotification(message, type = 'info') {
        const existing = document.querySelector('.li-optimizer-notification');
        if (existing) existing.remove();

        const notification = document.createElement('div');
        notification.className = `li-optimizer-notification ${type}`;
        notification.textContent = message;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.classList.add('fade-out');
            setTimeout(() => notification.remove(), 300);
        }, 2500);
    }

    /**
     * Escape HTML
     */
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML.replace(/\n/g, '<br>');
    }

    /**
     * Watch for post editor
     */
    function watchForEditor() {
        const observer = new MutationObserver(() => {
            const editor = findPostEditor();

            if (editor) {
                createFloatingButton();
            } else {
                removeFloatingButton();
                if (analysisPanelOpen) {
                    closeAnalysisPanel();
                }
            }
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });

        // Initial check
        if (findPostEditor()) {
            createFloatingButton();
        }
    }

    /**
     * Listen for messages from popup
     */
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
        if (request.action === 'checkPostEditor') {
            const editor = findPostEditor();
            const content = getEditorContent();
            sendResponse({
                hasEditor: !!editor,
                charCount: content.length
            });
        }

        if (request.action === 'analyzePost') {
            openAnalysisPanel();
            sendResponse({ success: true });
        }

        return true;
    });

    // Initialize
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', watchForEditor);
    } else {
        watchForEditor();
    }

})();
