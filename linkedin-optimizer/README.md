# LinkedIn Content Optimizer

A Chrome extension that helps you create high-engagement LinkedIn posts by analyzing your content and providing actionable improvement suggestions based on the latest 2024-2025 LinkedIn algorithm best practices.

## Features

✨ **Real-time Analysis** - Analyze your LinkedIn post drafts before publishing

📊 **Comprehensive Scoring** - Get scores for:
- Hook effectiveness (first 2-3 lines)
- Content structure & length
- Hashtag usage
- Call-to-action presence
- Engagement potential
- Formatting & readability

💡 **Smart Suggestions** - Actionable tips to improve your posts

✏️ **Improved Versions** - Get automatically reformatted content

#️⃣ **Hashtag Recommendations** - Context-aware hashtag suggestions

## Installation

1. Download or clone this repository
2. Open Chrome and go to `chrome://extensions/`
3. Enable **Developer mode** (toggle in top right)
4. Click **Load unpacked**
5. Select the `linkedin-optimizer` folder

## Usage

1. Go to [LinkedIn](https://www.linkedin.com)
2. Click "Start a post" to open the post editor
3. Write your draft content
4. Click the **Optimize** button that appears on the right side
5. Review your analysis scores and suggestions
6. Switch to "Improved Version" tab for reformatted content
7. Copy and paste the improved version back to LinkedIn

## LinkedIn Best Practices (2024-2025)

### 🎯 Hook Optimization
- First 2-3 lines are critical (before "See More")
- Use bold statements or intriguing questions
- Avoid weak openers like "I think" or "Just wanted to share"

### 📏 Optimal Length
- **Sweet spot**: 1,242 - 2,500 characters
- Posts under 1,000 characters lose engagement potential

### #️⃣ Hashtags
- Use **3-5 relevant hashtags**
- Place in post body, NOT in comments
- Mix niche + broader hashtags
- Avoid generic tags (#linkedin, #post)

### 📱 Formatting
- Short paragraphs (2-3 sentences max)
- Use line breaks liberally
- Add emojis to organize content visually
- Include bullet points for lists

### 💬 Engagement
- End with a question or CTA
- "How I..." outperforms "How To..."
- Share personal stories and insights
- Avoid external links (25-35% less reach)

### ⚠️ What to Avoid
- Engagement bait ("Comment YES if...")
- Generic AI-generated content
- External links in post body
- Wall of text without breaks

## Tech Stack

- Chrome Extension Manifest V3
- Vanilla JavaScript (no dependencies)
- CSS3 with modern design

## File Structure

```
linkedin-optimizer/
├── manifest.json        # Extension config
├── popup.html           # Extension popup
├── popup.css            # Popup styles
├── popup.js             # Popup logic
├── content.js           # LinkedIn integration
├── content.css          # Overlay styles
├── analyzer.js          # Content analysis engine
├── improver.js          # Content improvement
├── icons/               # Extension icons
└── README.md            # Documentation
```

## Contributing

Contributions are welcome! Feel free to submit issues or pull requests.

## License

MIT License
