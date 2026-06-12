// Frontend controller for the PoE2 Arbitrage Dashboard

let currentOpportunities = [];
let dashboardStats = {};
let currentSort = 'score'; // default sort

// Fetch updates from APIs
async function fetchAllData() {
  try {
    const oppsRes = await fetch('/api/opportunities');
    currentOpportunities = await oppsRes.json();
    
    const statsRes = await fetch('/api/market-status');
    dashboardStats = await statsRes.json();
    
    updateDashboard();
  } catch (error) {
    console.error('Error fetching market data:', error);
  }
}

function formatDivine(val) {
  if (val === undefined || val === null) return '0.0000';
  return Number(val).toFixed(4);
}

function updateDashboard() {
  document.getElementById('opp-count').textContent = dashboardStats.opportunityCount || 0;
  document.getElementById('max-profit').innerHTML = `${formatDivine(dashboardStats.maxProfit)} <span class="div-unit">div</span>`;
  
  const rawChaosRate = dashboardStats.rates ? dashboardStats.rates['chaos'] : 0.0067;
  const rawExaltedRate = dashboardStats.rates ? dashboardStats.rates['exalted'] : 0.08;
  
  const chaosPerDiv = rawChaosRate > 0 ? Math.round(1 / rawChaosRate) : 150;
  const exaltedPerDiv = rawExaltedRate > 0 ? (1 / rawExaltedRate).toFixed(1) : '12.5';
  
  document.getElementById('chaos-rate').innerHTML = `1:${chaosPerDiv} <span class="div-unit">c</span>`;
  document.getElementById('exalted-rate').innerHTML = `1:${exaltedPerDiv} <span class="div-unit">ex</span>`;

  renderTable();
}

function renderTable() {
  const tableBody = document.getElementById('opportunities-body');
  
  if (currentOpportunities.length === 0) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="7" class="empty-state">
          <i data-lucide="info" style="width:2rem;height:2rem;margin-bottom:0.5rem;color:var(--text-muted);"></i>
          <p>No actionable execution opportunities detected (Profit &ge; 5 Div, ROI &ge; 5% required).</p>
        </td>
      </tr>
    `;
    lucide.createIcons();
    return;
  }

  // Sort opportunities
  const sorted = [...currentOpportunities].sort((a, b) => {
    if (currentSort === 'score') {
      return b.final_score - a.final_score;
    } else if (currentSort === 'profit') {
      return b.net_profit_divine - a.net_profit_divine;
    } else if (currentSort === 'roi') {
      return b.roi - a.roi;
    } else if (currentSort === 'volume') {
      return b.executable_volume - a.executable_volume;
    }
    return 0;
  });

  tableBody.innerHTML = sorted.map(opp => {
    // Format cycle path with nice arrows
    const pathHtml = opp.cycle_path.split(' -> ').map((node, index, arr) => {
      let nodeClass = 'node-currency';
      if (!['divine', 'chaos', 'exalted'].includes(node)) {
        nodeClass = 'node-commodity';
      }
      const isLast = index === arr.length - 1;
      return `<span class="${nodeClass}">${node}</span>${isLast ? '' : ' <span class="arrow">&rarr;</span> '}`;
    }).join('');

    const impactPct = (opp.market_impact * 100).toFixed(1);
    const goldFormatted = Number(opp.required_gold).toLocaleString();
    const riskFactor = (Math.exp(-opp.execution_risk) * 100).toFixed(0);

    return `
      <tr class="flash-row">
        <td class="cell-commodity">
          <div class="path-container">${pathHtml}</div>
          <div style="font-size: 0.75rem; color: var(--text-muted); margin-top: 0.25rem;">
            Cap: ${opp.starting_capital.toFixed(0)} div &rarr; End: ${opp.ending_capital.toFixed(2)} div
          </div>
        </td>
        <td class="cell-profit">
          <strong>+${formatDivine(opp.net_profit_divine)}</strong> <span class="div-unit">div</span>
        </td>
        <td class="cell-roi">
          <span class="cell-spread">+${opp.roi.toFixed(1)}%</span>
        </td>
        <td class="cell-gold">
          <span style="color: var(--accent-gold);">${goldFormatted}</span> <span class="div-unit" style="color: var(--accent-gold); opacity: 0.8;">gold</span>
        </td>
        <td class="cell-volume">
          <div>${opp.executable_volume} units</div>
          <div style="font-size: 0.72rem; color: var(--text-muted); margin-top: 0.125rem;">Impact: ${impactPct}%</div>
        </td>
        <td>
          <div style="font-size: 0.85rem; color: var(--text-muted);">Stability: ${opp.book_stability.toFixed(2)}</div>
          <div style="font-size: 0.72rem; color: var(--text-muted); margin-top: 0.125rem;">Risk Factor: ${riskFactor}%</div>
        </td>
        <td class="cell-score" style="color: var(--accent-violet); font-weight: bold; font-size: 1.1rem;">
          ${opp.final_score.toFixed(3)}
        </td>
      </tr>
    `;
  }).join('');

  lucide.createIcons();
}

// Bind Events
document.addEventListener('DOMContentLoaded', () => {
  fetchAllData();
  lucide.createIcons();

  const triggerBtn = document.getElementById('manual-trigger-btn');
  triggerBtn.addEventListener('click', async () => {
    triggerBtn.disabled = true;
    const icon = triggerBtn.querySelector('i');
    icon.classList.add('spin-animation');
    
    document.getElementById('scan-status-text').textContent = 'Simulating GGG order books...';
    
    try {
      const res = await fetch('/api/collector/trigger', { method: 'POST' });
      const status = await res.json();
      if (status.success) {
        currentOpportunities = status.data;
        const statsRes = await fetch('/api/market-status');
        dashboardStats = await statsRes.json();
        updateDashboard();
        
        document.getElementById('scan-status-text').textContent = 'Scan Completed Successfully!';
        setTimeout(() => {
          document.getElementById('scan-status-text').textContent = 'Scanner Active (Auto-updating)';
        }, 3000);
      }
    } catch (error) {
      console.error('Manual trigger failed:', error);
      document.getElementById('scan-status-text').textContent = 'Scan failed, retry.';
    } finally {
      triggerBtn.disabled = false;
      icon.classList.remove('spin-animation');
    }
  });

  const sortSelect = document.getElementById('sort-select');
  sortSelect.addEventListener('change', (e) => {
    currentSort = e.target.value;
    renderTable();
  });

  setInterval(() => {
    fetchAllData();
  }, 8000);
});
