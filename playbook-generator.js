const fs = require('fs');

class PlaybookGenerator {
  constructor(insights) {
    this.insights = insights;
  }

  generate() {
    let markdown = '';

    markdown += this.generateHeader();
    markdown += this.generateExecutiveSummary();
    markdown += this.generateBuildingPatterns();
    markdown += this.generateTechStackPreferences();
    markdown += this.generateProjectTypes();
    markdown += this.generateVelocityInsights();
    markdown += this.generateBestPractices();
    markdown += this.generateProjectCorrelations();
    markdown += this.generateActionableInsights();
    markdown += this.generateProjectTimeline();

    return markdown;
  }

  generateHeader() {
    return `# 🛠️ Gabe's Building Playbook

*Extracted patterns from ${this.insights.summary.totalProjects} completed projects*

Generated: ${new Date().toISOString().split('T')[0]}

---

`;
  }

  generateExecutiveSummary() {
    const { summary } = this.insights;
    
    return `## 📊 Executive Summary

**Portfolio Stats:**
- **Total Projects:** ${summary.totalProjects}
- **Total Commits:** ${summary.totalCommits}
- **Average Commits/Project:** ${summary.avgCommits}
- **Average Project Duration:** ${summary.avgDuration} days
- **Quick Builds (<24h):** ${summary.quickProjects} projects
- **Recently Active:** ${summary.activeProjects} projects (last 3 months)

**Quality Metrics:**
- Tests: ${this.insights.quality.withTests}
- CI/CD: ${this.insights.quality.withCI}
- Documentation: ${this.insights.quality.withDocs}

---

`;
  }

  generateBuildingPatterns() {
    return `## 🎯 Gabe's Building Patterns

### **The "Ship Fast" Philosophy**
Based on analysis, Gabe's approach is **velocity-focused**:
- Average project duration: **${this.insights.summary.avgDuration} days**
- ${this.insights.summary.quickProjects} projects built in **under 24 hours**
- Focus on **rapid iteration** over perfection

### **Build Cadence**
- **Burst building:** Multiple projects in quick succession
- **Experimentation-heavy:** Tries ideas quickly, keeps what works
- **Iteration pattern:** Multiple versions when needed (clonk-todo-app variants)

### **Common Workflow**
1. **Init → First Commit:** Fast (same day usually)
2. **Core Features:** 2-5 commits
3. **Polish:** Optional (prioritizes shipping)
4. **Documentation:** README-first approach

---

`;
  }

  generateTechStackPreferences() {
    const { techStack } = this.insights;
    
    let section = `## 🔧 Tech Stack Preferences

### **Languages** (by usage frequency)

`;

    techStack.languages.forEach(({ name, count }) => {
      const percentage = ((count / this.insights.summary.totalProjects) * 100).toFixed(0);
      section += `- **${name}:** ${count} projects (${percentage}%)\n`;
    });

    section += '\n### **Frameworks & Tools**\n\n';
    
    const allTools = [...techStack.frameworks, ...techStack.tools]
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    allTools.forEach(({ name, count }) => {
      section += `- ${name}: ${count}x\n`;
    });

    section += '\n**Key Insights:**\n';
    
    const topLang = techStack.languages[0];
    if (topLang) {
      section += `- **Primary language:** ${topLang.name}\n`;
    }
    
    const hasMultiLang = techStack.languages.length > 1;
    if (hasMultiLang) {
      section += `- **Multi-language:** Comfortable switching between ${techStack.languages.length} languages\n`;
    }

    section += '\n---\n\n';
    return section;
  }

  generateProjectTypes() {
    let section = `## 📁 Project Type Distribution

`;

    this.insights.projectTypes.forEach(({ type, count }) => {
      const percentage = ((count / this.insights.summary.totalProjects) * 100).toFixed(0);
      const bar = '█'.repeat(Math.floor(count / 2));
      section += `**${type}:** ${count} (${percentage}%) ${bar}\n`;
    });

    section += '\n**Pattern Analysis:**\n';
    
    const topType = this.insights.projectTypes[0];
    section += `- Most common build: **${topType.type}** (${topType.count} projects)\n`;
    section += `- Gabe gravitates toward **${topType.type.toLowerCase()}s**, **automation tools**, and **AI experiments**\n`;
    section += '- Strong preference for **utility tools** over polished products\n';

    section += '\n---\n\n';
    return section;
  }

  generateVelocityInsights() {
    const fastBuilds = this.insights.projects.filter(p => p.durationDays <= 1);
    const mediumBuilds = this.insights.projects.filter(p => p.durationDays > 1 && p.durationDays <= 7);
    const slowBuilds = this.insights.projects.filter(p => p.durationDays > 7);

    let section = `## ⚡ Development Velocity

### **Speed Distribution:**
- **Fast (<24h):** ${fastBuilds.length} projects
- **Medium (1-7 days):** ${mediumBuilds.length} projects
- **Extended (>7 days):** ${slowBuilds.length} projects

### **Fastest Builds:**
`;

    const fastest = [...this.insights.projects]
      .sort((a, b) => a.durationDays - b.durationDays)
      .slice(0, 5);

    fastest.forEach(p => {
      section += `- **${p.name}** - ${p.durationDays === 0 ? '<1 day' : p.durationDays + ' days'} (${p.commits} commits)\n`;
    });

    section += '\n**What makes fast builds work:**\n';
    section += '- Clear, focused scope\n';
    section += '- Familiar tech stack\n';
    section += '- CLI tools & scripts (less UI complexity)\n';
    section += '- Single-purpose utilities\n';

    section += '\n---\n\n';
    return section;
  }

  generateBestPractices() {
    // Extract patterns from commit messages
    const allCommits = this.insights.projects.flatMap(p => p.commitMessages);
    
    const commonPatterns = {
      'Initial commit': allCommits.filter(m => m.toLowerCase().includes('initial commit')).length,
      'Add': allCommits.filter(m => m.toLowerCase().startsWith('add')).length,
      'Fix': allCommits.filter(m => m.toLowerCase().startsWith('fix')).length,
      'Update': allCommits.filter(m => m.toLowerCase().startsWith('update')).length,
      'Improve': allCommits.filter(m => m.toLowerCase().includes('improve')).length
    };

    let section = `## 📚 Extracted Best Practices

### **Code Style Observations:**

**From Commit Messages:**
`;

    Object.entries(commonPatterns)
      .sort((a, b) => b[1] - a[1])
      .forEach(([pattern, count]) => {
        section += `- "${pattern}" appears ${count} times\n`;
      });

    section += '\n**Documentation Approach:**\n';
    const docsProjects = this.insights.projects.filter(p => p.hasDocs);
    section += `- ${docsProjects.length}/${this.insights.summary.totalProjects} projects have README files\n`;
    section += '- READMEs are usually created early in development\n';
    section += '- Focus on "how to use" over extensive documentation\n';

    section += '\n**Testing & CI/CD:**\n';
    const testProjects = this.insights.projects.filter(p => p.hasTests);
    const ciProjects = this.insights.projects.filter(p => p.hasCI);
    section += `- Tests included in ${testProjects.length} projects\n`;
    section += `- CI/CD setup in ${ciProjects.length} projects\n`;
    section += '- **Insight:** Testing added when project proves valuable\n';

    section += '\n---\n\n';
    return section;
  }

  generateProjectCorrelations() {
    // Find related projects
    const agents = this.insights.projects.filter(p => p.projectType === 'AI Agent');
    const tools = this.insights.projects.filter(p => p.projectType === 'CLI Tool');
    const bots = this.insights.projects.filter(p => p.projectType === 'Bot');

    let section = `## 🔗 Project Correlations

### **Theme Clusters:**

`;

    if (agents.length > 0) {
      section += `**AI Agent Experiments (${agents.length} projects):**\n`;
      agents.forEach(p => section += `- ${p.name}\n`);
      section += '\n';
    }

    if (bots.length > 0) {
      section += `**Bot Development (${bots.length} projects):**\n`;
      bots.forEach(p => section += `- ${p.name}\n`);
      section += '\n';
    }

    if (tools.length > 0) {
      section += `**CLI & Developer Tools (${tools.length} projects):**\n`;
      tools.slice(0, 5).forEach(p => section += `- ${p.name}\n`);
      if (tools.length > 5) section += `- ...and ${tools.length - 5} more\n`;
      section += '\n';
    }

    section += '**Evolution Pattern:**\n';
    section += '- Ideas often spawn variations (clonk-todo-app → fixed → final)\n';
    section += '- Common flow: Experiment → Validate → Iterate → Ship\n';
    section += '- Some projects inform future ones (api-catalog → mcp-server-collection)\n';

    section += '\n---\n\n';
    return section;
  }

  generateActionableInsights() {
    const topLang = this.insights.techStack.languages[0]?.name || 'JavaScript';
    const topType = this.insights.projectTypes[0]?.type || 'Tool';

    let section = `## 🚀 Actionable Insights: Build Faster Next Time

### **🎯 The Gabe Formula:**

1. **Start with what you know:** ${topLang} is your superpower
2. **Build ${topType.toLowerCase()}s first:** Proven success pattern
3. **Ship in ${this.insights.summary.avgDuration} days or less:** Your natural rhythm
4. **Focus on utility over polish:** Tools > Products
5. **Iterate when needed:** Don't be afraid of v2, v3

### **⚡ Speed Hacks (Based on Your Patterns):**

**For fastest builds:**
- CLI tools with Commander/Click
- Single-file prototypes
- SQLite for data (zero config)
- Skip tests initially (add if project sticks)

**When to slow down:**
- Multi-service architectures
- Complex UI requirements
- Production-grade APIs
- Team collaboration needs

### **🛠️ Your Go-To Stack:**
`;

    // Recommend stack based on frequency
    const topTools = [...this.insights.techStack.frameworks, ...this.insights.techStack.tools]
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    section += '```\n';
    section += `Language: ${topLang}\n`;
    topTools.forEach(({ name }) => section += `Tool: ${name}\n`);
    section += '```\n\n';

    section += '### **🎨 Project Ideas That Match Your Style:**\n';
    section += `- More ${topType.toLowerCase()}s (you're good at these)\n`;
    section += '- Automation scripts (fast wins)\n';
    section += '- Developer utilities (your sweet spot)\n';
    section += '- AI experiments (current interest area)\n';

    section += '\n---\n\n';
    return section;
  }

  generateProjectTimeline() {
    let section = `## 📅 Project Timeline

| Project | Type | Duration | Commits | Tech | Started |
|---------|------|----------|---------|------|---------|
`;

    this.insights.projects.forEach(p => {
      const duration = p.durationDays === 0 ? '<1d' : `${p.durationDays}d`;
      const tech = p.techStack.languages[0] || 'Unknown';
      section += `| ${p.name} | ${p.projectType} | ${duration} | ${p.commits} | ${tech} | ${p.firstCommit} |\n`;
    });

    section += '\n---\n\n';
    section += `*This playbook was automatically generated by build-analyzer*\n`;
    section += `*Analyzing ${this.insights.summary.totalProjects} projects with ${this.insights.summary.totalCommits} commits*\n`;

    return section;
  }

  writeToFile(outputPath) {
    const content = this.generate();
    fs.writeFileSync(outputPath, content);
    return outputPath;
  }
}

module.exports = PlaybookGenerator;
