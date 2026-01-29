# 🛠️ Build Analyzer

**Extract patterns from Gabe's projects and generate actionable insights.**

Analyzes git repositories to identify building patterns, tech stack preferences, development velocity, and best practices. Generates a comprehensive "playbook" document with actionable insights.

## Features

- 📊 **Project Analytics:** Analyze commit history, duration, and patterns
- 🔍 **Tech Stack Detection:** Identify languages, frameworks, and tools
- ⚡ **Velocity Metrics:** Track development speed and patterns
- 🎯 **Project Categorization:** Auto-classify by type (Bot, CLI, API, etc.)
- 📚 **Playbook Generation:** Create actionable insights document
- 🔗 **Correlation Analysis:** Find related projects and themes

## Installation

```bash
cd build-analyzer
npm install
npm link  # Optional: make 'build-analyze' available globally
```

## Usage

### Basic Analysis

```bash
build-analyze
```

This will:
1. Scan all repos in `/home/Gabe/gabubu-repos/`
2. Analyze each git repository
3. Generate `playbook.md` with insights

### Custom Options

```bash
# Specify different repos path
build-analyze --path /path/to/repos

# Custom output file
build-analyze --output my-playbook.md

# Export raw JSON data
build-analyze --json
```

### Programmatic Usage

```javascript
const BuildAnalyzer = require('./analyzer');
const PlaybookGenerator = require('./playbook-generator');

const analyzer = new BuildAnalyzer('/home/Gabe/gabubu-repos');
const insights = await analyzer.analyzeAll();

const generator = new PlaybookGenerator(insights);
generator.writeToFile('playbook.md');
```

## What It Analyzes

### Project Metrics
- Total commits
- Development duration (first → last commit)
- Commit frequency
- File structure and size

### Tech Stack
- Programming languages (Node.js, Python, Rust, etc.)
- Frameworks (Express, React, Flask, etc.)
- Tools (CLI frameworks, databases, automation)

### Project Classification
- Bot, CLI Tool, API Wrapper, Scraper, etc.
- Auto-detected from name and structure

### Quality Markers
- Test coverage presence
- CI/CD setup
- Documentation (README)

### Patterns Extracted
- Most common project types
- Tech stack preferences
- Build velocity (fast vs. slow projects)
- Commit message patterns
- Development workflows

## Example Output

```
🔍 Found 33 projects to analyze...

✓ ai-agent-swarm
✓ polymarket-arbitrage-bot
✓ build-analyzer
...

✅ Analysis complete!

📊 Projects analyzed: 33
📝 Total commits: 487
⚡ Avg duration: 4.2 days

📚 Generating playbook...

✨ Playbook generated: playbook.md

🎯 Key takeaways:
   - Most common build: CLI Tool
   - Preferred language: JavaScript/Node.js
   - Build speed: 12 projects under 24h
   - Active projects: 8
```

## Playbook Contents

The generated playbook includes:

1. **Executive Summary** - High-level stats
2. **Building Patterns** - Workflow and velocity insights
3. **Tech Stack Preferences** - Language and tool frequency
4. **Project Type Distribution** - Categories and patterns
5. **Velocity Insights** - Fast vs. slow builds
6. **Best Practices** - Extracted from actual code
7. **Project Correlations** - Related projects and themes
8. **Actionable Insights** - How to build faster next time
9. **Project Timeline** - Complete project history table

## Use Cases

- **Self-reflection:** Understand your own building patterns
- **Process improvement:** Identify what makes fast builds work
- **Tech stack decisions:** See what you actually use vs. what you think you use
- **Portfolio analysis:** Quantify your development velocity
- **Onboarding:** Share your approach with collaborators

## Architecture

- `analyzer.js` - Core analysis engine (git log, file detection, pattern extraction)
- `playbook-generator.js` - Markdown report generation with insights
- `cli.js` - Command-line interface

## Requirements

- Node.js 14+
- Git repositories with commit history
- `simple-git` for git operations

## Extending

Add custom pattern detections in `analyzer.js`:

```javascript
detectProjectType(name, files, projectPath) {
  // Add your own rules
  if (name.includes('custom-pattern')) return 'Custom Type';
  // ...
}
```

Customize playbook sections in `playbook-generator.js`:

```javascript
generateCustomSection() {
  // Add new insights
}
```

## License

MIT

---

**Built by Gabe** | Part of the ship-faster toolkit
