import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { exec } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;
const SNAPSHOTS_DIR = path.join(__dirname, 'snapshots');

// Ensure snapshots directory exists
if (!fs.existsSync(SNAPSHOTS_DIR)) {
  fs.mkdirSync(SNAPSHOTS_DIR);
}

// Middleware
app.use(express.json());
app.use(express.static('public'));

// Generate markdown content from snapshot data
function generateMarkdown(data) {
  const { context, vitals, observations, links } = data;
  
  let markdown = `# Personal Snapshot\n\n`;
  
  // Context section
  markdown += `## Context\n\n`;
  markdown += `**Date:** ${context.date}\n\n`;
  markdown += `**Age:** ${context.age}\n\n`;
  if (context.location) {
    markdown += `**Location:** ${context.location}\n\n`;
  }
  markdown += `**Relationship Status:** ${context.relationshipStatus}\n\n`;
  markdown += `**Work/Role:** ${context.work}`;
  if (context.workDuration) {
    markdown += ` (${context.workDuration})`;
  }
  markdown += `\n\n`;
  markdown += `**Living Situation:** ${context.livingSituation}\n\n`;
  
  // Vitals section
  markdown += `## Vitals\n\n`;
  markdown += `| Metric | Score (1-10) |\n`;
  markdown += `|--------|-------------|\n`;
  markdown += `| Energy | ${vitals.energy} |\n`;
  markdown += `| Stress | ${vitals.stress} |\n`;
  markdown += `| Optimism | ${vitals.optimism} |\n`;
  markdown += `| Loneliness | ${vitals.loneliness} |\n`;
  markdown += `| Discipline | ${vitals.discipline} |\n`;
  markdown += `| Satisfaction with Life | ${vitals.satisfaction} |\n\n`;
  
  // Observations section
  markdown += `## Observations\n\n`;
  markdown += `### What has been occupying most of my attention recently?\n\n`;
  markdown += `${observations.attention}\n\n`;
  markdown += `### What feels unfinished or in motion in my life right now?\n\n`;
  markdown += `${observations.unfinished}\n\n`;
  markdown += `### How have I demonstrated growth since my last entry?\n\n`;
  markdown += `${observations.growth}\n\n`;
  markdown += `### What have I been putting off, intentionally or not?\n\n`;
  markdown += `${observations.puttingOff}\n\n`;
  markdown += `### If someone only read this snapshot, what would they misunderstand about me right now?\n\n`;
  markdown += `${observations.misunderstand}\n\n`;
  
  // Links section (optional)
  if (links && links.length > 0) {
    markdown += `## Links\n\n`;
    links.forEach(link => {
      if (link.trim()) {
        markdown += `- ${link.trim()}\n`;
      }
    });
    markdown += `\n`;
  }
  
  return markdown;
}

// API endpoint to create a new snapshot
app.post('/api/snapshots', (req, res) => {
  try {
    const snapshotData = req.body;
    
    // Generate timestamp for filename
    const now = new Date();
    const timestamp = now.toISOString().replace(/:/g, '-').split('.')[0];
    const filename = `snapshot-${timestamp}.md`;
    const filepath = path.join(SNAPSHOTS_DIR, filename);
    
    // Check if file already exists (prevent overwriting)
    if (fs.existsSync(filepath)) {
      return res.status(409).json({ error: 'Snapshot already exists for this timestamp' });
    }
    
    // Generate markdown content
    const markdown = generateMarkdown(snapshotData);
    
    // Write to file
    fs.writeFileSync(filepath, markdown, 'utf8');
    
    res.json({ 
      success: true, 
      filename,
      timestamp: now.toISOString()
    });
  } catch (error) {
    console.error('Error creating snapshot:', error);
    res.status(500).json({ error: 'Failed to create snapshot' });
  }
});

// API endpoint to list all snapshots
app.get('/api/snapshots', (req, res) => {
  try {
    const files = fs.readdirSync(SNAPSHOTS_DIR)
      .filter(file => file.endsWith('.md'))
      .map(filename => {
        const filepath = path.join(SNAPSHOTS_DIR, filename);
        const stats = fs.statSync(filepath);
        
        // Extract timestamp from filename
        const timestampMatch = filename.match(/snapshot-(.+)\.md/);
        let timestamp = stats.birthtime;

        if (timestampMatch) {
          // Convert filename timestamp (2025-12-25T02-46-02) to ISO format
          // Keep date portion with dashes, replace time portion dashes with colons
          const parts = timestampMatch[1].split('T');
          const isoString = parts.length === 2
            ? `${parts[0]}T${parts[1].replace(/-/g, ':')}`
            : timestampMatch[1];
          timestamp = new Date(isoString);
        }
        
        return {
          filename,
          created: timestamp.toISOString(),
          size: stats.size
        };
      })
      .sort((a, b) => new Date(b.created) - new Date(a.created)); // Newest first
    
    res.json(files);
  } catch (error) {
    console.error('Error listing snapshots:', error);
    res.status(500).json({ error: 'Failed to list snapshots' });
  }
});

// API endpoint to read a specific snapshot
app.get('/api/snapshots/:filename', (req, res) => {
  try {
    const filename = req.params.filename;
    const filepath = path.join(SNAPSHOTS_DIR, filename);
    
    if (!fs.existsSync(filepath)) {
      return res.status(404).json({ error: 'Snapshot not found' });
    }
    
    const content = fs.readFileSync(filepath, 'utf8');
    res.type('text/plain').send(content);
  } catch (error) {
    console.error('Error reading snapshot:', error);
    res.status(500).json({ error: 'Failed to read snapshot' });
  }
});

// Start server and open browser
app.listen(PORT, () => {
  console.log(`Personal Snapshot Generator running at http://localhost:${PORT}`);
  console.log(`Snapshots stored in: ${SNAPSHOTS_DIR}`);
  console.log('\nPress Ctrl+C to stop the server\n');
  
  // Open browser automatically
  const url = `http://localhost:${PORT}`;
  const command = process.platform === 'win32' ? `start ${url}` : 
                  process.platform === 'darwin' ? `open ${url}` : 
                  `xdg-open ${url}`;
  
  exec(command);
});
