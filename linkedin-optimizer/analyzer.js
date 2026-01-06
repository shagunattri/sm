/**
 * LinkedIn Content Analyzer
 * Analyzes post content for engagement optimization
 */

const LinkedInAnalyzer = {
    // Optimal ranges based on 2024-2025 best practices
    OPTIMAL_CHAR_MIN: 1242,
    OPTIMAL_CHAR_MAX: 2500,
    OPTIMAL_HASHTAGS_MIN: 3,
    OPTIMAL_HASHTAGS_MAX: 5,
    HOOK_LINES: 3,

    /**
     * Run full analysis on post content
     */
    analyze(content) {
        const results = {
            overall: { score: 0, grade: '' },
            hook: this.analyzeHook(content),
            structure: this.analyzeStructure(content),
            hashtags: this.analyzeHashtags(content),
            cta: this.analyzeCTA(content),
            engagement: this.analyzeEngagement(content),
            formatting: this.analyzeFormatting(content)
        };

        // Calculate overall score
        const scores = [
            results.hook.score,
            results.structure.score,
            results.hashtags.score,
            results.cta.score,
            results.engagement.score,
            results.formatting.score
        ];

        results.overall.score = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
        results.overall.grade = this.getGrade(results.overall.score);

        return results;
    },

    /**
     * Analyze the hook (first 2-3 lines)
     */
    analyzeHook(content) {
        const lines = content.split('\n').filter(line => line.trim());
        const hookText = lines.slice(0, this.HOOK_LINES).join(' ');

        const result = {
            score: 50,
            issues: [],
            suggestions: []
        };

        if (!hookText) {
            result.score = 0;
            result.issues.push('No content detected');
            return result;
        }

        // Check hook length
        if (hookText.length < 50) {
            result.score -= 15;
            result.issues.push('Hook is too short');
            result.suggestions.push('Make your opening more compelling with 50+ characters');
        }

        // Check for pattern interrupt elements
        const hasQuestion = /\?/.test(hookText);
        const hasBoldStatement = /^[A-Z][^.!?]*[!]/.test(hookText);
        const hasNumber = /\d+/.test(hookText);
        const hasEmoji = /[\u{1F300}-\u{1F9FF}]/u.test(hookText);
        const hasColon = /:/.test(hookText);

        // Positive signals
        if (hasQuestion) {
            result.score += 10;
            result.suggestions.push('✓ Great use of a question to engage readers');
        }
        if (hasBoldStatement) {
            result.score += 10;
        }
        if (hasNumber) {
            result.score += 5;
            result.suggestions.push('✓ Numbers catch attention');
        }
        if (hasEmoji) {
            result.score += 5;
        }

        // Check for weak openings
        const weakOpeners = ['I think', 'I believe', 'In my opinion', 'Just wanted to', 'Hey everyone'];
        for (const opener of weakOpeners) {
            if (hookText.toLowerCase().includes(opener.toLowerCase())) {
                result.score -= 10;
                result.issues.push(`Weak opener: "${opener}"`);
                result.suggestions.push('Start with a bold statement or intriguing question instead');
                break;
            }
        }

        // Check for "How I" vs "How To" (How I performs better)
        if (/how to/i.test(hookText)) {
            result.issues.push('"How To" posts perform less well than personal stories');
            result.suggestions.push('Consider reframing as "How I..." to show personal expertise');
        }

        result.score = Math.max(0, Math.min(100, result.score));
        return result;
    },

    /**
     * Analyze content structure
     */
    analyzeStructure(content) {
        const result = {
            score: 50,
            issues: [],
            suggestions: [],
            stats: {}
        };

        const charCount = content.length;
        const lines = content.split('\n');
        const paragraphs = content.split(/\n\n+/);
        const words = content.split(/\s+/).filter(w => w.length > 0);

        result.stats = {
            characters: charCount,
            words: words.length,
            lines: lines.length,
            paragraphs: paragraphs.length
        };

        // Check character count
        if (charCount < 500) {
            result.score -= 20;
            result.issues.push('Post is too short (< 500 characters)');
            result.suggestions.push('Add more value and detail to your post');
        } else if (charCount < this.OPTIMAL_CHAR_MIN) {
            result.score -= 10;
            result.issues.push(`Post could be longer (${charCount} chars, optimal: ${this.OPTIMAL_CHAR_MIN}-${this.OPTIMAL_CHAR_MAX})`);
        } else if (charCount > this.OPTIMAL_CHAR_MAX) {
            result.score -= 5;
            result.issues.push('Post is quite long - ensure every sentence adds value');
        } else {
            result.score += 20;
            result.suggestions.push('✓ Great post length for engagement');
        }

        // Check for white space / line breaks
        const avgLinesPerParagraph = lines.length / Math.max(1, paragraphs.length);
        if (avgLinesPerParagraph > 4) {
            result.score -= 15;
            result.issues.push('Paragraphs are too long');
            result.suggestions.push('Break up text with more line breaks (2-3 sentences per paragraph)');
        } else {
            result.score += 10;
        }

        // Check for bullet points or lists
        const hasList = /^[\-\•\*\d\.]\s/m.test(content);
        if (hasList) {
            result.score += 10;
            result.suggestions.push('✓ Good use of lists for readability');
        }

        result.score = Math.max(0, Math.min(100, result.score));
        return result;
    },

    /**
     * Analyze hashtag usage
     */
    analyzeHashtags(content) {
        const result = {
            score: 50,
            issues: [],
            suggestions: [],
            hashtags: []
        };

        const hashtags = content.match(/#\w+/g) || [];
        result.hashtags = hashtags;
        const count = hashtags.length;

        if (count === 0) {
            result.score -= 25;
            result.issues.push('No hashtags found');
            result.suggestions.push(`Add ${this.OPTIMAL_HASHTAGS_MIN}-${this.OPTIMAL_HASHTAGS_MAX} relevant hashtags for discoverability`);
        } else if (count < this.OPTIMAL_HASHTAGS_MIN) {
            result.score -= 10;
            result.issues.push(`Only ${count} hashtag(s). Consider adding more`);
            result.suggestions.push(`Optimal is ${this.OPTIMAL_HASHTAGS_MIN}-${this.OPTIMAL_HASHTAGS_MAX} hashtags`);
        } else if (count > this.OPTIMAL_HASHTAGS_MAX) {
            result.score -= 15;
            result.issues.push(`Too many hashtags (${count}). This can look spammy`);
            result.suggestions.push(`Reduce to ${this.OPTIMAL_HASHTAGS_MAX} most relevant hashtags`);
        } else {
            result.score += 25;
            result.suggestions.push('✓ Good hashtag count');
        }

        // Check hashtag quality
        const genericHashtags = ['#linkedin', '#post', '#content', '#life', '#work'];
        const usedGeneric = hashtags.filter(h =>
            genericHashtags.includes(h.toLowerCase())
        );

        if (usedGeneric.length > 0) {
            result.score -= 10;
            result.issues.push('Some hashtags are too generic');
            result.suggestions.push('Use more niche, specific hashtags for better reach');
        }

        result.score = Math.max(0, Math.min(100, result.score));
        return result;
    },

    /**
     * Analyze call-to-action
     */
    analyzeCTA(content) {
        const result = {
            score: 50,
            issues: [],
            suggestions: []
        };

        const lowerContent = content.toLowerCase();
        const lastParagraph = content.split(/\n\n+/).pop() || '';

        // CTA patterns
        const ctaPatterns = [
            /what do you think/i,
            /share your/i,
            /let me know/i,
            /comment below/i,
            /thoughts\??/i,
            /agree\??/i,
            /have you ever/i,
            /what's your/i,
            /how do you/i,
            /drop a/i,
            /tell me/i
        ];

        const hasCTA = ctaPatterns.some(pattern => pattern.test(lastParagraph));
        const hasQuestion = /\?/.test(lastParagraph);

        if (hasCTA || hasQuestion) {
            result.score += 30;
            result.suggestions.push('✓ Has a call-to-action to drive engagement');
        } else {
            result.issues.push('No clear call-to-action');
            result.suggestions.push('End with a question or invitation to comment');
        }

        // Check for engagement bait (bad for algorithm)
        const engagementBait = [
            /comment (yes|no|1|🔥)/i,
            /like if you agree/i,
            /share if you/i,
            /repost this/i,
            /tag someone/i
        ];

        const hasBait = engagementBait.some(pattern => pattern.test(content));
        if (hasBait) {
            result.score -= 40;
            result.issues.push('⚠️ Engagement bait detected - LinkedIn penalizes this');
            result.suggestions.push('Remove engagement bait. Ask genuine questions instead');
        }

        result.score = Math.max(0, Math.min(100, result.score));
        return result;
    },

    /**
     * Analyze engagement potential
     */
    analyzeEngagement(content) {
        const result = {
            score: 50,
            issues: [],
            suggestions: []
        };

        // Check for personal storytelling
        const personalIndicators = [
            /\bI\b/g,
            /my /gi,
            /I've /gi,
            /I learned/gi,
            /my experience/gi
        ];

        let personalCount = 0;
        for (const pattern of personalIndicators) {
            const matches = content.match(pattern);
            if (matches) personalCount += matches.length;
        }

        if (personalCount > 3) {
            result.score += 15;
            result.suggestions.push('✓ Good personal touch - authenticity drives engagement');
        } else {
            result.issues.push('Consider adding more personal perspective');
            result.suggestions.push('Share your personal experience or insights');
        }

        // Check for value-driven content
        const valueIndicators = [
            /tip[s]?:/i,
            /lesson[s]?:/i,
            /insight[s]?:/i,
            /here's what/i,
            /here's how/i,
            /\d+\s*(things|ways|tips|lessons|steps)/i
        ];

        const hasValueFraming = valueIndicators.some(pattern => pattern.test(content));
        if (hasValueFraming) {
            result.score += 15;
            result.suggestions.push('✓ Clear value proposition detected');
        }

        // Check for external links (penalized by algorithm)
        const hasExternalLink = /https?:\/\/(?!linkedin\.com)/i.test(content);
        if (hasExternalLink) {
            result.score -= 25;
            result.issues.push('⚠️ External links reduce reach by 25-35%');
            result.suggestions.push('Move links to the first comment instead');
        }

        result.score = Math.max(0, Math.min(100, result.score));
        return result;
    },

    /**
     * Analyze formatting
     */
    analyzeFormatting(content) {
        const result = {
            score: 50,
            issues: [],
            suggestions: []
        };

        // Check for emojis
        const emojiPattern = /[\u{1F300}-\u{1F9FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]/gu;
        const emojis = content.match(emojiPattern) || [];

        if (emojis.length === 0) {
            result.issues.push('No emojis - they help organize content visually');
            result.suggestions.push('Add 2-4 relevant emojis to catch attention');
        } else if (emojis.length > 10) {
            result.score -= 10;
            result.issues.push('Too many emojis can look unprofessional');
        } else {
            result.score += 15;
            result.suggestions.push('✓ Good emoji usage');
        }

        // Check for capitalization / bold indicators
        const hasCaps = /[A-Z]{3,}/.test(content);
        if (hasCaps) {
            result.score += 5;
        }

        // Check line spacing
        const hasGoodSpacing = /\n\n/.test(content);
        if (hasGoodSpacing) {
            result.score += 15;
            result.suggestions.push('✓ Good use of white space');
        } else {
            result.issues.push('Add blank lines between paragraphs');
            result.suggestions.push('Use double line breaks for better readability');
        }

        result.score = Math.max(0, Math.min(100, result.score));
        return result;
    },

    /**
     * Get letter grade from score
     */
    getGrade(score) {
        if (score >= 90) return 'A+';
        if (score >= 80) return 'A';
        if (score >= 70) return 'B';
        if (score >= 60) return 'C';
        if (score >= 50) return 'D';
        return 'F';
    }
};

// Make available globally for content script
if (typeof window !== 'undefined') {
    window.LinkedInAnalyzer = LinkedInAnalyzer;
}
