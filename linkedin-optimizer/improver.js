/**
 * LinkedIn Content Improver - STRUCTURED OUTPUT VERSION
 * Generates improved versions with a clear, non-repeating structure:
 * 1. Hook (attention-grabbing opening)
 * 2. Main insights (expanded content)
 * 3. Personal perspective [PLACEHOLDER]
 * 4. Key takeaways
 * 5. CTA (call-to-action question)
 * 6. Hashtags (at the very end)
 */

const LinkedInImprover = {
    // Target optimal ranges
    OPTIMAL_CHAR_MIN: 1242,
    OPTIMAL_CHAR_MAX: 2500,
    OPTIMAL_HASHTAGS: 5,

    /**
     * Generate improved content with CLEAN STRUCTURE
     */
    improve(content, analysis) {
        const changes = [];
        const originalContent = content.trim();

        // Extract existing hashtags first (we'll move them to the end)
        const existingHashtags = content.match(/#\w+/g) || [];
        let contentWithoutHashtags = content.replace(/#\w+\s*/g, '').trim();

        // Remove any existing CTAs to prevent duplication
        contentWithoutHashtags = this.removeExistingCTA(contentWithoutHashtags);

        // Build the improved version in structured sections
        const sections = [];

        // SECTION 1: Improved Hook
        const hookResult = this.buildHook(contentWithoutHashtags, analysis.hook);
        sections.push(hookResult.content);
        if (hookResult.change) changes.push(hookResult.change);

        // SECTION 2: Expanded Main Content (if needed)
        const mainResult = this.buildMainContent(hookResult.remaining, analysis.structure);
        if (mainResult.content) {
            sections.push(mainResult.content);
            if (mainResult.change) changes.push(mainResult.change);
        }

        // SECTION 3: Personal Perspective Placeholder (for engagement)
        if (analysis.engagement.score < 80) {
            const personalSection = this.buildPersonalSection(originalContent);
            sections.push(personalSection);
            changes.push('Added placeholder for personal perspective');
        }

        // SECTION 4: Key Takeaways (if content is short)
        const currentLength = sections.join('\n\n').length;
        if (currentLength < this.OPTIMAL_CHAR_MIN - 200) {
            const takeaways = this.buildTakeaways(originalContent);
            sections.push(takeaways);
            changes.push('Added key takeaways section');
        }

        // SECTION 5: CTA (always at the end, before hashtags)
        const cta = this.buildCTA(originalContent, analysis.cta);
        sections.push(cta.content);
        if (cta.change) changes.push(cta.change);

        // SECTION 6: Hashtags (always last)
        const hashtags = this.buildHashtags(originalContent, existingHashtags, analysis.hashtags);
        sections.push(hashtags.content);
        if (hashtags.change) changes.push(hashtags.change);

        // Combine all sections with proper spacing
        const improved = sections
            .filter(s => s && s.trim())
            .join('\n\n')
            .replace(/\n{3,}/g, '\n\n'); // Clean up extra line breaks

        return {
            original: originalContent,
            improved: improved.trim(),
            changes: changes
        };
    },

    /**
     * Remove existing CTA patterns to prevent duplication
     */
    removeExistingCTA(content) {
        const ctaPatterns = [
            /\n*👇[^\n]*\?[^\n]*/gi,
            /\n*💬[^\n]*\?[^\n]*/gi,
            /\n*🤔[^\n]*\?[^\n]*/gi,
            /\n*📣[^\n]*\?[^\n]*/gi,
            /\n*What do you think\?[^\n]*/gi,
            /\n*What are your thoughts[^\n]*/gi,
            /\n*What's been your experience[^\n]*/gi,
            /\n*I'd love to hear[^\n]*/gi,
            /\n*Share your[^\n]*in the comments[^\n]*/gi,
            /\n*Agree or disagree\?[^\n]*/gi
        ];

        let cleaned = content;
        for (const pattern of ctaPatterns) {
            cleaned = cleaned.replace(pattern, '');
        }

        return cleaned.trim();
    },

    /**
     * Build an attention-grabbing hook
     */
    buildHook(content, hookAnalysis) {
        const lines = content.split('\n').filter(l => l.trim());
        if (lines.length === 0) {
            return { content: content, remaining: '', change: null };
        }

        let firstLine = lines[0].trim();
        let change = null;

        // Add emoji at start if missing
        const hasStartEmoji = /^[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/u.test(firstLine);
        if (!hasStartEmoji) {
            const hookEmojis = ['🚀', '💡', '⚡', '🎯', '🔥', '✨', '💥'];
            const randomEmoji = hookEmojis[Math.floor(Math.random() * hookEmojis.length)];
            firstLine = `${randomEmoji} ${firstLine}`;
            change = 'Added attention-grabbing emoji to hook';
        }

        // Enhance punctuation
        if (firstLine.endsWith('.') && firstLine.length < 120) {
            firstLine = firstLine.slice(0, -1) + '!';
            change = change || 'Enhanced hook punctuation';
        }

        // Remove weak openers
        const weakOpeners = ['I think', 'I believe', 'In my opinion', 'Just wanted to', 'Hey everyone', 'So,'];
        for (const opener of weakOpeners) {
            if (firstLine.toLowerCase().includes(opener.toLowerCase())) {
                const parts = firstLine.split(new RegExp(opener, 'i'));
                if (parts.length > 1 && parts[1].trim()) {
                    const afterOpener = parts[1].trim();
                    firstLine = firstLine.replace(new RegExp(opener + '\\s*', 'i'), '');
                    firstLine = firstLine.charAt(0).toUpperCase() + firstLine.slice(1);
                    change = `Removed weak opener "${opener}"`;
                }
                break;
            }
        }

        // The remaining content (after the hook)
        const remaining = lines.slice(1).join('\n').trim();

        return { content: firstLine, remaining: remaining, change: change };
    },

    /**
     * Build main content with proper formatting
     */
    buildMainContent(remainingContent, structureAnalysis) {
        if (!remainingContent || remainingContent.trim().length === 0) {
            return { content: '', change: null };
        }

        let improved = remainingContent;
        let change = null;

        // Add line breaks if content is dense (no paragraph breaks)
        if (!improved.includes('\n\n') && improved.length > 150) {
            const sentences = improved.split(/(?<=[.!?])\s+/).filter(s => s.trim());
            if (sentences.length >= 2) {
                const grouped = [];
                for (let i = 0; i < sentences.length; i += 2) {
                    const group = sentences.slice(i, Math.min(i + 2, sentences.length)).join(' ');
                    grouped.push(group);
                }
                improved = grouped.join('\n\n');
                change = 'Added paragraph breaks for readability';
            }
        }

        // Add emojis to paragraph starts for visual structure
        const paragraphs = improved.split('\n\n');
        const structureEmojis = ['📍', '💪', '🎯', '✨', '🔑', '📊', '💡', '⚡'];
        let emojiIndex = 0;

        const enhancedParagraphs = paragraphs.map((para, idx) => {
            const trimmed = para.trim();
            if (!trimmed) return '';

            // Skip if already has emoji or is a placeholder
            const hasEmoji = /^[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}✅💡🎯📌⚡🔹➡️📍💪🔑📊💬👇🤔📣]/u.test(trimmed);
            if (hasEmoji || trimmed.startsWith('[')) {
                return trimmed;
            }

            // Add emoji to every other paragraph for balance
            if (idx % 2 === 0 && emojiIndex < structureEmojis.length) {
                const emoji = structureEmojis[emojiIndex++];
                return `${emoji} ${trimmed}`;
            }
            return trimmed;
        });

        improved = enhancedParagraphs.filter(p => p).join('\n\n');

        return { content: improved, change: change || 'Enhanced content formatting' };
    },

    /**
     * Build personal perspective section
     */
    buildPersonalSection(originalContent) {
        const lowerContent = originalContent.toLowerCase();

        // Context-aware placeholder
        if (lowerContent.includes('learn') || lowerContent.includes('lesson')) {
            return `💬 My take:\n\n[SHARE YOUR INSIGHT: What's one thing you've learned about this? Example: "In my experience, the biggest challenge was..."]`;
        } else if (lowerContent.includes('team') || lowerContent.includes('company')) {
            return `💬 From my experience:\n\n[ADD YOUR STORY: How has this affected your team or organization? Example: "At my company, we saw this when..."]`;
        } else if (lowerContent.includes('career') || lowerContent.includes('job')) {
            return `💬 My perspective:\n\n[SHARE YOUR JOURNEY: How has this shaped your career? Example: "Early in my career, I realized that..."]`;
        } else {
            return `💬 My perspective:\n\n[ADD YOUR PERSONAL INSIGHT: Share a specific experience or observation. Example: "I've seen this firsthand when..."]`;
        }
    },

    /**
     * Build key takeaways section
     */
    buildTakeaways(originalContent) {
        const lowerContent = originalContent.toLowerCase();

        // Try to make takeaways relevant to the content
        let context = 'this';
        if (lowerContent.includes('ai')) context = 'AI';
        else if (lowerContent.includes('leadership')) context = 'leadership';
        else if (lowerContent.includes('career')) context = 'career growth';
        else if (lowerContent.includes('product')) context = 'product development';
        else if (lowerContent.includes('team')) context = 'team dynamics';

        return `🎯 Key takeaways for ${context}:\n\n✅ [TAKEAWAY 1: Your first actionable insight]\n\n✅ [TAKEAWAY 2: Your second key learning]\n\n✅ [TAKEAWAY 3: A practical next step]`;
    },

    /**
     * Build CTA (call-to-action) - only once, context-aware
     */
    buildCTA(originalContent, ctaAnalysis) {
        const lowerContent = originalContent.toLowerCase();
        let cta;
        let change = 'Added engaging call-to-action';

        // Already has a good CTA
        if (ctaAnalysis.score >= 80) {
            return { content: '', change: null };
        }

        // Context-aware CTAs
        if (lowerContent.includes('experience') || lowerContent.includes('learn')) {
            cta = '👇 What\'s been your experience with this? Drop your thoughts below!';
        } else if (lowerContent.includes('tip') || lowerContent.includes('advice')) {
            cta = '👇 What would you add to this? Share your best tip in the comments!';
        } else if (lowerContent.includes('challenge') || lowerContent.includes('problem') || lowerContent.includes('risk')) {
            cta = '👇 Have you faced something similar? How did you handle it?';
        } else if (lowerContent.includes('change') || lowerContent.includes('future') || lowerContent.includes('trend')) {
            cta = '👇 What changes are you seeing in your industry? Let\'s discuss!';
        } else if (lowerContent.includes('agree') || lowerContent.includes('opinion')) {
            cta = '👇 Agree or disagree? I\'d love to hear different perspectives!';
        } else {
            cta = '👇 What are your thoughts on this? Let me know in the comments!';
        }

        return { content: cta, change: change };
    },

    /**
     * Build optimized hashtags - always placed at the end
     */
    buildHashtags(originalContent, existingHashtags, hashtagAnalysis) {
        // Filter out generic hashtags
        const genericTags = ['#linkedin', '#post', '#content', '#life', '#work'];
        const goodExisting = existingHashtags.filter(
            t => !genericTags.includes(t.toLowerCase())
        );

        // Generate suggested hashtags
        const suggested = this.suggestHashtags(originalContent);

        // Combine and dedupe
        const allTags = [...new Set([...goodExisting, ...suggested])];

        // Take exactly 5 (or fewer if not enough)
        const finalTags = allTags.slice(0, this.OPTIMAL_HASHTAGS);

        const change = finalTags.length > goodExisting.length
            ? `Optimized to ${finalTags.length} relevant hashtags`
            : null;

        return {
            content: finalTags.join(' '),
            change: change
        };
    },

    /**
     * Suggest relevant niche hashtags based on content
     */
    suggestHashtags(content) {
        const lowerContent = content.toLowerCase();
        const suggestions = [];

        const hashtagMap = {
            'ai': ['#ai', '#artificialintelligence', '#machinelearning', '#genai', '#aitools'],
            'artificial intelligence': ['#ai', '#artificialintelligence', '#machinelearning'],
            'machine learning': ['#machinelearning', '#ml', '#datascience'],
            'shadow': ['#shadowit', '#enterprisetech', '#governance'],
            'startup': ['#startups', '#entrepreneurship', '#venturecapital'],
            'founder': ['#founders', '#startuplife', '#entrepreneurship'],
            'product': ['#productmanagement', '#productdevelopment', '#productleadership'],
            'marketing': ['#marketing', '#digitalmarketing', '#growthmarketing'],
            'tech': ['#technology', '#techtrends', '#innovation'],
            'data': ['#data', '#analytics', '#datadriven'],
            'career': ['#careeradvice', '#careergrowth', '#professionaldevelopment'],
            'leadership': ['#leadership', '#leadershipdevelopment', '#management'],
            'team': ['#teamwork', '#teambuilding', '#collaboration'],
            'business': ['#business', '#strategy', '#businessgrowth'],
            'innovation': ['#innovation', '#disruption', '#transformation'],
            'software': ['#software', '#softwareengineering', '#development'],
            'sales': ['#sales', '#b2bsales', '#salesstrategy'],
            'growth': ['#growth', '#growthmindset', '#scaleup'],
            'hire': ['#hiring', '#talent', '#recruiting'],
            'security': ['#cybersecurity', '#infosec', '#security'],
            'cloud': ['#cloud', '#cloudcomputing', '#devops'],
            'remote': ['#remotework', '#futureofwork', '#wfh'],
            'productivity': ['#productivity', '#efficiency', '#timemanagement']
        };

        for (const [keyword, tags] of Object.entries(hashtagMap)) {
            if (lowerContent.includes(keyword)) {
                suggestions.push(...tags);
            }
        }

        // Dedupe and return
        return [...new Set(suggestions)].slice(0, 5);
    }
};

// Make available globally
if (typeof window !== 'undefined') {
    window.LinkedInImprover = LinkedInImprover;
}
