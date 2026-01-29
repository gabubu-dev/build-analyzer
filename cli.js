#!/usr/bin/env node

const { Command } = require('commander');
const path = require('path');
const BuildAnalyzer = require('./analyzer');
const PlaybookGenerator = require('./playbook-generator');

const program = new Command();

program
  .name('build-analyze')
  .description('Analyze Gabe\'s project patterns and generate a playbook')
  .version('1.0.0')
  .option('-p, --path <path>', 'Path to repos directory', '/home/Gabe/gabubu-repos')
  .option('-o, --output <file>', 'Output file for playbook', 'playbook.md')
  .option('--json', 'Output raw JSON insights')
  .action(async (options) => {
    try {
      console.log('🚀 Build Analyzer - Extracting Gabe\'s patterns...\n');
      console.log(`📂 Scanning: ${options.path}\n`);

      const analyzer = new BuildAnalyzer(options.path);
      const insights = await analyzer.analyzeAll();

      console.log(`\n✅ Analysis complete!\n`);
      console.log(`📊 Projects analyzed: ${insights.summary.totalProjects}`);
      console.log(`📝 Total commits: ${insights.summary.totalCommits}`);
      console.log(`⚡ Avg duration: ${insights.summary.avgDuration} days\n`);

      if (options.json) {
        const jsonPath = options.output.replace('.md', '.json');
        const fs = require('fs');
        fs.writeFileSync(jsonPath, JSON.stringify(insights, null, 2));
        console.log(`📄 JSON insights saved to: ${jsonPath}\n`);
      }

      console.log('📚 Generating playbook...');
      const generator = new PlaybookGenerator(insights);
      const outputPath = generator.writeToFile(options.output);

      console.log(`\n✨ Playbook generated: ${outputPath}`);
      console.log('\n🎯 Key takeaways:');
      console.log(`   - Most common build: ${insights.projectTypes[0].type}`);
      console.log(`   - Preferred language: ${insights.techStack.languages[0].name}`);
      console.log(`   - Build speed: ${insights.summary.quickProjects} projects under 24h`);
      console.log(`   - Active projects: ${insights.summary.activeProjects}\n`);

    } catch (error) {
      console.error('❌ Error:', error.message);
      process.exit(1);
    }
  });

program.parse();
