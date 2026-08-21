import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { execFile } from 'child_process';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Helper function to execute Python Engine
function runPythonEngine(action: string, payload: any): Promise<any> {
  return new Promise((resolve) => {
    const payloadStr = JSON.stringify(payload);
    execFile('python3', ['-m', 'python_engine.api_bridge', action, payloadStr], { cwd: process.cwd() }, (error, stdout, stderr) => {
      if (error) {
        console.warn(`Python Engine execution error for action ${action}:`, stderr || error.message);
        resolve({
          success: false,
          error: stderr || error.message,
        });
        return;
      }
      try {
        const parsed = JSON.parse(stdout.trim());
        resolve(parsed);
      } catch (err) {
        console.warn(`Failed to parse Python Engine output:`, stdout);
        resolve({
          success: false,
          rawOutput: stdout,
        });
      }
    });
  });
}

// ==================== API ROUTES (POWERED BY PYTHON ENGINE) ====================

// Healthcheck
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    mode: 'python-3.10-autonomous',
    engine: 'AlgoScape Python Commerce Engine',
    hasApiKey: false,
    timestamp: new Date().toISOString(),
  });
});

// 1. Intent Extraction (Python Engine)
app.post('/api/intent', async (req, res) => {
  const { query } = req.body;
  if (!query) {
    return res.status(400).json({ error: 'Query string required' });
  }

  const result = await runPythonEngine('intent', { query });
  return res.json(result);
});

// 2. Explain Recommendation (Python Engine)
app.post('/api/explain', async (req, res) => {
  const { product, intent, contributions, score } = req.body;
  const result = await runPythonEngine('explain', { product, intent, contributions, score });
  return res.json(result);
});

// 3. Compare Alternative (Python Engine)
app.post('/api/compare', async (req, res) => {
  const { productA, productB, intent, scoreA, scoreB, deltas } = req.body;
  const result = await runPythonEngine('compare', { productA, productB, intent, scoreA, scoreB, deltas });
  return res.json(result);
});

// 4. Growth & Strategy AI Insights (Python Engine)
app.post('/api/insights', async (req, res) => {
  const { strategy, metrics, topWinner } = req.body;
  const result = await runPythonEngine('insights', { strategy, metrics, topWinner });
  return res.json(result);
});

// 5. Growth Simulation (Python Engine)
app.post('/api/simulate', async (req, res) => {
  const { strategyName, weights } = req.body;
  const result = await runPythonEngine('simulate', { strategyName, weights });
  return res.json(result);
});

// ==================== VITE MIDDLEWARE / PRODUCTION STATIC SERVING ====================

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AlgoScape Python-backed server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
