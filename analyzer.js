const fs = require('fs');
const path = require('path');
const simpleGit = require('simple-git');

class BuildAnalyzer {
  constructor(reposPath) {
    this.reposPath = reposPath;
    this.projects = [];
  }

  async analyzeAll() {
    const dirs = fs.readdirSync(this.reposPath)
      .filter(f => fs.statSync(path.join(this.reposPath, f)).isDirectory());

    console.log(`🔍 Found ${dirs.length} projects to analyze...\n`);

    for (const dir of dirs) {
      const projectPath = path.join(this.reposPath, dir);
      try {
        const analysis = await this.analyzeProject(projectPath, dir);
        if (analysis) {
          this.projects.push(analysis);
          console.log(`✓ ${dir}`);
        }
      } catch (err) {
        console.log(`✗ ${dir} (${err.message})`);
      }
    }

    return this.generateInsights();
  }

  async analyzeProject(projectPath, name) {
    const git = simpleGit(projectPath);
    
    // Check if it's a git repo
    const isRepo = await git.checkIsRepo();
    if (!isRepo) return null;

    // Get commit log
    const log = await git.log();
    if (log.total === 0) return null;

    // Get file structure
    const files = this.getFileStructure(projectPath);
    
    // Detect tech stack
    const techStack = this.detectTechStack(projectPath, files);
    
    // Calculate metrics
    const firstCommit = log.all[log.all.length - 1];
    const lastCommit = log.all[0];
    const firstDate = new Date(firstCommit.date);
    const lastDate = new Date(lastCommit.date);
    const durationDays = Math.ceil((lastDate - firstDate) / (1000 * 60 * 60 * 24));

    // Detect project type
    const projectType = this.detectProjectType(name, files, projectPath);

    // Get commit patterns
    const commitMessages = log.all.map(c => c.message.toLowerCase());
    const hasTests = commitMessages.some(m => m.includes('test'));
    const hasCI = files.some(f => f.includes('.github/workflows') || f.includes('.gitlab-ci'));
    const hasDocs = files.some(f => f.includes('README'));

    return {
      name,
      path: projectPath,
      commits: log.total,
      durationDays,
      firstCommit: firstDate.toISOString().split('T')[0],
      lastCommit: lastDate.toISOString().split('T')[0],
      techStack,
      projectType,
      files: files.length,
      hasTests,
      hasCI,
      hasDocs,
      commitMessages: log.all.map(c => c.message),
      commitDates: log.all.map(c => c.date)
    };
  }

  getFileStructure(projectPath) {
    const files = [];
    const walk = (dir, prefix = '') => {
      try {
        const items = fs.readdirSync(dir);
        for (const item of items) {
          if (item === 'node_modules' || item === '.git' || item === '__pycache__' || 
              item === 'venv' || item === '.venv' || item === 'dist' || item === 'build') {
            continue;
          }
          const fullPath = path.join(dir, item);
          const relativePath = path.join(prefix, item);
          const stat = fs.statSync(fullPath);
          if (stat.isDirectory()) {
            walk(fullPath, relativePath);
          } else {
            files.push(relativePath);
          }
        }
      } catch (err) {
        // Skip inaccessible directories
      }
    };
    walk(projectPath);
    return files;
  }

  detectTechStack(projectPath, files) {
    const stack = {
      languages: [],
      frameworks: [],
      tools: []
    };

    // Package managers & languages
    if (files.includes('package.json')) {
      stack.languages.push('JavaScript/Node.js');
      try {
        const pkg = JSON.parse(fs.readFileSync(path.join(projectPath, 'package.json'), 'utf8'));
        const deps = { ...pkg.dependencies, ...pkg.devDependencies };
        
        if (deps['express']) stack.frameworks.push('Express');
        if (deps['react']) stack.frameworks.push('React');
        if (deps['next']) stack.frameworks.push('Next.js');
        if (deps['vue']) stack.frameworks.push('Vue');
        if (deps['commander']) stack.tools.push('Commander (CLI)');
        if (deps['puppeteer'] || deps['playwright']) stack.tools.push('Browser Automation');
        if (deps['axios'] || deps['node-fetch']) stack.tools.push('HTTP Client');
      } catch (err) {}
    }
    
    if (files.includes('requirements.txt') || files.includes('pyproject.toml') || 
        files.some(f => f.endsWith('.py'))) {
      stack.languages.push('Python');
      try {
        if (files.includes('requirements.txt')) {
          const reqs = fs.readFileSync(path.join(projectPath, 'requirements.txt'), 'utf8');
          if (reqs.includes('flask')) stack.frameworks.push('Flask');
          if (reqs.includes('django')) stack.frameworks.push('Django');
          if (reqs.includes('fastapi')) stack.frameworks.push('FastAPI');
          if (reqs.includes('selenium') || reqs.includes('beautifulsoup')) stack.tools.push('Web Scraping');
        }
      } catch (err) {}
    }

    if (files.includes('Cargo.toml')) stack.languages.push('Rust');
    if (files.includes('go.mod')) stack.languages.push('Go');
    
    // Detect databases
    if (files.some(f => f.includes('prisma'))) stack.tools.push('Prisma');
    if (files.some(f => f.includes('.db') || f.includes('sqlite'))) stack.tools.push('SQLite');
    if (files.some(f => f.includes('postgres'))) stack.tools.push('PostgreSQL');

    return stack;
  }

  detectProjectType(name, files, projectPath) {
    const nameLower = name.toLowerCase();
    
    // Explicit type detection
    if (nameLower.includes('bot')) return 'Bot';
    if (nameLower.includes('api') || nameLower.includes('wrapper')) return 'API Wrapper';
    if (nameLower.includes('cli') || nameLower.includes('tool')) return 'CLI Tool';
    if (nameLower.includes('scraper') || nameLower.includes('crawler')) return 'Scraper';
    if (nameLower.includes('dashboard') || nameLower.includes('ui')) return 'Dashboard/UI';
    if (nameLower.includes('agent') || nameLower.includes('swarm')) return 'AI Agent';
    if (nameLower.includes('generator')) return 'Generator';
    if (nameLower.includes('analyzer') || nameLower.includes('analytics')) return 'Analytics Tool';
    if (nameLower.includes('tracker')) return 'Tracker';
    if (nameLower.includes('scheduler')) return 'Scheduler';
    if (nameLower.includes('framework')) return 'Framework';
    if (nameLower.includes('database')) return 'Database/Data';

    // Structure-based detection
    if (files.some(f => f.includes('cli.js') || f.includes('cli.py'))) return 'CLI Tool';
    if (files.some(f => f.includes('bot.') || f.includes('discord') || f.includes('telegram'))) return 'Bot';
    if (files.some(f => f.includes('scrape') || f.includes('crawl'))) return 'Scraper';
    if (files.some(f => f.includes('app.') && (f.includes('jsx') || f.includes('tsx')))) return 'Web App';
    
    return 'Utility';
  }

  generateInsights() {
    // Sort by date
    this.projects.sort((a, b) => new Date(a.firstCommit) - new Date(b.firstCommit));

    // Calculate statistics
    const totalProjects = this.projects.length;
    const totalCommits = this.projects.reduce((sum, p) => sum + p.commits, 0);
    const avgCommits = (totalCommits / totalProjects).toFixed(1);
    const avgDuration = (this.projects.reduce((sum, p) => sum + p.durationDays, 0) / totalProjects).toFixed(1);

    // Group by type
    const typeCount = {};
    this.projects.forEach(p => {
      typeCount[p.projectType] = (typeCount[p.projectType] || 0) + 1;
    });

    // Tech stack frequency
    const langCount = {};
    const frameworkCount = {};
    const toolCount = {};
    
    this.projects.forEach(p => {
      p.techStack.languages.forEach(l => langCount[l] = (langCount[l] || 0) + 1);
      p.techStack.frameworks.forEach(f => frameworkCount[f] = (frameworkCount[f] || 0) + 1);
      p.techStack.tools.forEach(t => toolCount[t] = (toolCount[t] || 0) + 1);
    });

    // Success markers
    const withTests = this.projects.filter(p => p.hasTests).length;
    const withCI = this.projects.filter(p => p.hasCI).length;
    const withDocs = this.projects.filter(p => p.hasDocs).length;

    // Quick projects (< 1 day)
    const quickProjects = this.projects.filter(p => p.durationDays <= 1);
    
    // Active projects (recent commits)
    const threeMonthsAgo = new Date();
    threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
    const activeProjects = this.projects.filter(p => new Date(p.lastCommit) > threeMonthsAgo);

    return {
      summary: {
        totalProjects,
        totalCommits,
        avgCommits: parseFloat(avgCommits),
        avgDuration: parseFloat(avgDuration),
        quickProjects: quickProjects.length,
        activeProjects: activeProjects.length
      },
      projectTypes: Object.entries(typeCount)
        .sort((a, b) => b[1] - a[1])
        .map(([type, count]) => ({ type, count })),
      techStack: {
        languages: Object.entries(langCount)
          .sort((a, b) => b[1] - a[1])
          .map(([name, count]) => ({ name, count })),
        frameworks: Object.entries(frameworkCount)
          .sort((a, b) => b[1] - a[1])
          .map(([name, count]) => ({ name, count })),
        tools: Object.entries(toolCount)
          .sort((a, b) => b[1] - a[1])
          .map(([name, count]) => ({ name, count }))
      },
      quality: {
        withTests: `${withTests}/${totalProjects}`,
        withCI: `${withCI}/${totalProjects}`,
        withDocs: `${withDocs}/${totalProjects}`
      },
      projects: this.projects
    };
  }
}

module.exports = BuildAnalyzer;
