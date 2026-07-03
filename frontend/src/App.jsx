import React, { useState, useEffect, useRef } from 'react';

export default function App() {
  const [keyword, setKeyword] = useState('iphone');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [data, setData] = useState(null);
  const [behavioralData, setBehavioralData] = useState(null);
  const [cognitiveInsights, setCognitiveInsights] = useState([]);
  const [systemLogs, setSystemLogs] = useState([]);
  const [overrideStatus, setOverrideStatus] = useState('');

  const logTerminalRef = useRef(null);
  const socketRef = useRef(null);

  // Auto-scroll logic for terminal logs
  useEffect(() => {
    if (logTerminalRef.current) {
      logTerminalRef.current.scrollTop = logTerminalRef.current.scrollHeight;
    }
  }, [systemLogs]);

  const executeSearchStream = async (searchQuery) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('http://localhost:8000/api/aggregate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ keyword: searchQuery })
      });
      if (!response.ok) throw new Error(`Execution matrix drop code: ${response.status}`);
      const result = await response.json();
      setData(result);
    } catch (err) {
      setError(err.message);
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  const fetchBehavioralAnalytics = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/behavioral-analytics');
      if (response.ok) {
        const result = await response.json();
        setBehavioralData(result);
      }
    } catch (err) {
      console.error("Analytics pull breakdown:", err);
    }
  };

  const fetchCognitiveInsights = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/autonomous-insights');
      if (response.ok) {
        const result = await response.json();
        setCognitiveInsights(result.insights || []);
      }
    } catch (err) {
      console.error("Insights pipeline fault:", err);
    }
  };

  // --- NATIVE WEBSOCKET PIPELINE SYNC HUB ---
  useEffect(() => {
    executeSearchStream(keyword);
    fetchBehavioralAnalytics();
    fetchCognitiveInsights();

    // Create immediate socket channel connection link
    const ws = new WebSocket('ws://localhost:8000/ws/telemetry');
    socketRef.current = ws;

    ws.onmessage = (event) => {
      const serverEvent = JSON.parse(event.data);
      
      if (serverEvent.type === 'LOG_HISTORY') {
        setSystemLogs(serverEvent.logs || []);
      } else if (serverEvent.type === 'TELEMETRY_UPDATE') {
        fetchBehavioralAnalytics();
        fetchCognitiveInsights();
        if (serverEvent.latest_log) {
          setSystemLogs((prev) => [...prev.slice(-59), serverEvent.latest_log]);
        }
      }
    };

    ws.onclose = () => {
      console.warn("WebSocket interface dropped. Reconnecting...");
    };

    // Low-frequency safety backup system loop
    const fallbackSync = setInterval(() => {
      fetchBehavioralAnalytics();
      fetchCognitiveInsights();
    }, 5000);

    return () => {
      clearInterval(fallbackSync);
      if (ws) ws.close();
    };
  }, []);

  const handleActionTrigger = (e) => {
    e.preventDefault();
    if (keyword.trim() === '') return;
    executeSearchStream(keyword);
    fetchBehavioralAnalytics();
    fetchCognitiveInsights();
  };

  const triggerControlAction = async (endpoint, successMsg) => {
    setOverrideStatus(`SENDING COMMAND TO ${endpoint.toUpperCase()}...`);
    try {
      const response = await fetch(`http://localhost:8000/api/control/${endpoint}`, { method: 'POST' });
      if (response.ok) {
        setOverrideStatus(`SUCCESS: Execution completed.`);
      } else {
        setOverrideStatus('ERROR: Command rejected by orchestrator.');
      }
    } catch (err) {
      setOverrideStatus(`FATAL: Connection dropped: ${err.message}`);
    }
    setTimeout(() => setOverrideStatus(''), 3000);
  };

  return (
    <div style={{
      backgroundColor: '#050806',
      color: '#d0e0d5',
      minHeight: '100vh',
      fontFamily: 'monospace',
      padding: '2rem',
      boxSizing: 'border-box'
    }}>
      <header style={{ 
        borderBottom: '2px solid #143d27', 
        paddingBottom: '1rem', 
        marginBottom: '2rem', 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center' 
      }}>
        <div>
          <h1 style={{ color: '#00e5ff', margin: 0, letterSpacing: '2px', textShadow: '0 0 10px rgba(0,229,255,0.3)' }}>
            NEXUS-X // AUTONOMOUS MATRIX PLATFORM
          </h1>
          <p style={{ color: '#688875', margin: '5px 0 0 0', fontSize: '12px' }}>
            Reactive Cognitive Ledger &amp; Live Process Infrastructure Viewport
          </p>
        </div>
        <div style={{
          backgroundColor: '#0d1a12',
          border: '1px solid #00ff66',
          color: '#00ff66',
          padding: '6px 12px',
          borderRadius: '4px',
          fontSize: '11px',
          fontWeight: 'bold',
          letterSpacing: '1px'
        }}>
          ● WEBSOCKET MESH LINK: ACTIVE
        </div>
      </header>

      <section style={{ 
        backgroundColor: '#0c120f', 
        padding: '1.5rem', 
        borderRadius: '8px', 
        marginBottom: '2rem', 
        border: '1px solid #1e3a29',
        position: 'relative'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <label style={{ color: '#00ff66', fontWeight: 'bold', fontSize: '13px' }}>
            🎛️ EXECUTIVE MASTERMIND AUTOMATION CONTROLS
          </label>
          {overrideStatus && (
            <span style={{ color: '#00e5ff', fontSize: '11px' }}>{overrideStatus}</span>
          )}
        </div>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
          <button 
            onClick={() => triggerControlAction('force-resync', 'All nodes populated.')}
            style={{ padding: '0.75rem', backgroundColor: '#092014', border: '1px solid #145a32', color: '#a2c2af', cursor: 'pointer', fontFamily: 'monospace', fontWeight: 'bold' }}
          >
            [FORCE SIMULATION RE-SYNC]
          </button>
          <button 
            onClick={() => triggerControlAction('inject-variance', 'Market volatility injected.')}
            style={{ padding: '0.75rem', backgroundColor: '#1a180a', border: '1px solid #7d6608', color: '#f4d03f', cursor: 'pointer', fontFamily: 'monospace', fontWeight: 'bold' }}
          >
            [INJECT MARKET VARIANCE]
          </button>
          <button 
            onClick={() => triggerControlAction('margin-bump', 'Dynamic pricing shift committed.')}
            style={{ padding: '0.75rem', backgroundColor: '#1c0d0d', border: '1px solid #7b241c', color: '#ec7063', cursor: 'pointer', fontFamily: 'monospace', fontWeight: 'bold' }}
          >
            [DEPLOY MANUAL DYNAMIC MARGIN]
          </button>
        </div>
      </section>

      <section style={{ backgroundColor: '#090f0c', padding: '1.5rem', borderRadius: '8px', marginBottom: '2rem', border: '1px solid #112217' }}>
        <label style={{ display: 'block', color: '#7ba28b', marginBottom: '0.5rem', fontWeight: 'bold', fontSize: '12px' }}>
          📐 DATA QUERY CORRELATION MODULE
        </label>
        <form onSubmit={handleActionTrigger} style={{ display: 'flex', gap: '1rem' }}>
          <input 
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            style={{
              flex: 1,
              backgroundColor: '#040705',
              border: '1px solid #173021',
              borderRadius: '4px',
              padding: '0.75rem',
              color: '#00ff66',
              fontSize: '15px',
              fontFamily: 'monospace'
            }}
            placeholder="Query keyword target vectors..."
          />
          <button 
            type="submit"
            disabled={loading}
            style={{
              padding: '0.75rem 2rem',
              backgroundColor: '#12331f',
              color: '#fff',
              border: '1px solid #00ff66',
              borderRadius: '4px',
              fontWeight: 'bold',
              cursor: 'pointer'
            }}
          >
            {loading ? 'COMPUTING RESOLUTIONS...' : 'RUN AGENTIC SEARCH MATRIX'}
          </button>
        </form>
      </section>

      {error && (
        <div style={{ padding: '1rem', backgroundColor: '#2d1212', border: '1px solid #cc3333', borderRadius: '4px', color: '#ffb3b3', marginBottom: '2rem' }}>
          🔴 Matrix Exception Flagged: {error}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '2rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {data && (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
                <div style={{ backgroundColor: '#08100c', padding: '1rem', borderRadius: '6px', borderLeft: '4px solid #00e5ff', border: '1px solid #112217' }}>
                  <span style={{ color: '#567562', fontSize: '11px' }}>MATCHED ENTITIES</span>
                  <h2 style={{ margin: '5px 0 0 0', color: '#00e5ff', fontSize: '20px' }}>{data.metrics?.total_items_analyzed || 0} Models</h2>
                </div>
                <div style={{ backgroundColor: '#08100c', padding: '1rem', borderRadius: '6px', borderLeft: '4px solid #00ff66', border: '1px solid #112217' }}>
                  <span style={{ color: '#567562', fontSize: '11px' }}>AVERAGE VALUE TIER</span>
                  <h2 style={{ margin: '5px 0 0 0', color: '#00ff66', fontSize: '20px' }}>{data.summary_kpis?.average_price}</h2>
                </div>
                <div style={{ backgroundColor: '#08100c', padding: '1rem', borderRadius: '6px', borderLeft: '4px solid #ffb300', border: '1px solid #112217' }}>
                  <span style={{ color: '#567562', fontSize: '11px' }}>SEGMENT SCORE MEAN</span>
                  <h2 style={{ margin: '5px 0 0 0', color: '#ffb300', fontSize: '20px' }}>{data.summary_kpis?.average_rating}</h2>
                </div>
              </div>

              <div style={{ backgroundColor: '#08100c', padding: '1.2rem', borderRadius: '8px', border: '1px solid #122419' }}>
                <h3 style={{ margin: '0 0 0.75rem 0', color: '#7ba28b', fontSize: '14px' }}>Real-Time Search Performance Diagnostics</h3>
                <p style={{ margin: '4px 0', fontSize: '13px' }}>⚡ Core Analytics Compute Latency: <span style={{ color: '#00e5ff', fontWeight: 'bold' }}>{data.metrics?.engine_latency_ms}ms</span></p>
                <p style={{ margin: '4px 0', fontSize: '13px' }}>📦 Active Inventory Rows Intercepted: {data.metrics?.total_items_analyzed}</p>
              </div>

              <div style={{ backgroundColor: '#08100c', padding: '1.2rem', borderRadius: '8px', border: '1px solid #122419' }}>
                <h3 style={{ margin: '0 0 1rem 0', color: '#7ba28b', fontSize: '14px' }}>Vector Boundary Extreme Limits</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div style={{ padding: '0.8rem', backgroundColor: '#040605', borderRadius: '4px', border: '1px solid #231212', overflow: 'hidden' }}>
                    <span style={{ color: '#ff5252', fontSize: '10px', fontWeight: 'bold' }}>VALUATION ENTRY BOUND</span>
                    <div style={{ marginTop: '4px', fontSize: '12px', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden', maxWidth: '90%' }}>
                      {data.resolutions?.cheapest_value?.title}
                    </div>
                    <div style={{ color: '#ff5252', fontWeight: 'bold', marginTop: '2px' }}>
                      ₹{data.resolutions?.cheapest_value?.price?.toLocaleString()}
                    </div>
                  </div>
                  <div style={{ padding: '0.8rem', backgroundColor: '#040605', borderRadius: '4px', border: '1px solid #23112b', overflow: 'hidden' }}>
                    <span style={{ color: '#e040fb', fontSize: '10px', fontWeight: 'bold' }}>PREMIUM ELITE INDEX BOUND</span>
                    <div style={{ marginTop: '4px', fontSize: '12px', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden', maxWidth: '90%' }}>
                      {data.resolutions?.premium_elite?.title}
                    </div>
                    <div style={{ color: '#e040fb', fontWeight: 'bold', marginTop: '2px' }}>
                      ₹{data.resolutions?.premium_elite?.price?.toLocaleString()}
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          <div style={{ backgroundColor: '#08100c', padding: '1.2rem', borderRadius: '8px', border: '1px solid #122419' }}>
            <h3 style={{ margin: '0 0 0.8rem 0', color: '#00e5ff', fontSize: '14px' }}>💡 Pillar 1 Autonomous Cognitive Insights Loop</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {cognitiveInsights.length > 0 ? (
                cognitiveInsights.map((insight, idx) => (
                  <div key={idx} style={{ padding: '0.6rem', backgroundColor: '#040705', borderLeft: '3px solid #00e5ff', fontSize: '12px', color: '#b0cfc0' }}>
                    ◽ {insight}
                  </div>
                ))
              ) : (
                <span style={{ color: '#4c6655', fontSize: '12px' }}>Awaiting background matrix engine calibration stream...</span>
              )}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {data && (
            <div style={{ 
              backgroundColor: '#08100c', 
              padding: '1.5rem', 
              borderRadius: '8px', 
              border: '1px solid #ffb300', 
              display: 'flex', 
              flexDirection: 'column', 
              justifyContent: 'space-between',
              height: '310px',
              overflow: 'hidden'
            }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', gap: '10px' }}>
                  <h3 style={{ margin: 0, color: '#ffb300', fontSize: '13px', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden', maxWidth: '70%' }}>
                    🏆 RECOMMENDED DECISION
                  </h3>
                  <span style={{ fontSize: '9px', backgroundColor: '#b35c00', color: '#fff', padding: '2px 6px', borderRadius: '4px', fontWeight: 'bold', whiteSpace: 'nowrap' }}>
                    MAX EFFICIENCY
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '1rem', backgroundColor: '#040604', padding: '1rem', borderRadius: '6px', border: '1px solid #1f2e24', overflow: 'hidden' }}>
                  <img src={data.resolutions?.mastermind_recommended?.image} alt="Target Node Asset" style={{ width: '65px', height: '65px', objectFit: 'cover', borderRadius: '4px', border: '1px solid #1c3325' }} />
                  <div style={{ overflow: 'hidden', width: '100%' }}>
                    <h4 style={{ margin: '0 0 3px 0', fontSize: '13px', color: '#fff', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                      {data.resolutions?.mastermind_recommended?.title}
                    </h4>
                    <span style={{ fontSize: '11px', color: '#688875', display: 'block' }}>Router Node: {data.resolutions?.mastermind_recommended?.platform}</span>
                    <h3 style={{ margin: '5px 0 0 0', color: '#00ff66', fontSize: '18px' }}>{data.resolutions?.mastermind_recommended?.price}</h3>
                  </div>
                </div>
              </div>
              <div style={{ borderTop: '1px dashed #1c3325', paddingTop: '0.75rem', marginTop: '0.5rem', height: '110px', overflowY: 'auto' }}>
                <span style={{ fontSize: '11px', color: '#00e5ff', fontWeight: 'bold' }}>◼️ DECISION JUSTIFICATION CORE MATRIX:</span>
                <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: '#a2bfae', lineHeight: '1.4' }}>
                  {data.resolutions?.mastermind_recommended?.justification}
                </p>
              </div>
            </div>
          )}

          <div style={{ 
            backgroundColor: '#040705', 
            borderRadius: '8px', 
            border: '1px solid #143d27', 
            display: 'flex', 
            flexDirection: 'column',
            height: '270px',
            overflow: 'hidden'
          }}>
            <div style={{ backgroundColor: '#08100c', padding: '8px 12px', borderBottom: '1px solid #143d27', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: '#00ff66', fontSize: '11px', fontWeight: 'bold' }}>📟 AUTONOMOUS PROCESS STREAM ENGINE LOGS</span>
              <div style={{ display: 'flex', gap: '4px' }}><span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#ff5252' }}></span><span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#ffb300' }}></span><span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#00ff66' }}></span></div>
            </div>
            <div 
              ref={logTerminalRef}
              style={{ padding: '1rem', flex: 1, overflowY: 'auto', fontSize: '11px', lineHeight: '1.5', color: '#7ba28b' }}
            >
              {systemLogs.map((logLine, idx) => {
                let textLineColor = '#a2c2af';
                if (logLine.includes('[Control Override]')) textLineColor = '#00e5ff';
                if (logLine.includes('[Agent Execution]')) textLineColor = '#ffb300';
                if (logLine.includes('live_scraper') || logLine.includes('Scraped')) textLineColor = '#d4b3ff';
                if (logLine.includes('Exception') || logLine.includes('ERROR')) textLineColor = '#ff5252';
                return (
                  <div key={idx} style={{ marginBottom: '4px', wordBreak: 'break-all', color: textLineColor }}>
                    {logLine}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {behavioralData && (
        <section style={{ marginTop: '2.5rem', padding: '1.5rem', backgroundColor: '#08100c', borderRadius: '8px', border: '1px solid #143d27' }}>
          <h3 style={{ color: '#00ff66', marginTop: 0, marginBottom: '1.2rem', fontSize: '14px' }}>📊 LIVE SYSTEM GRAPH DYNAMICS &amp; DEMAND VECTOR DISTRIBUTIONS</h3>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '2rem' }}>
            <div>
              <h4 style={{ margin: '0 0 0.8rem 0', color: '#7ba28b', fontSize: '12px' }}>BEHAVIORAL CONVERSION FUNNEL VELOCITY RATIOS</h4>
              {Object.entries(behavioralData.funnel_actions || {}).map(([actionName, countCount]) => {
                const maxVal = behavioralData.total_sessions || 1;
                const ratioPercent = ((countCount / maxVal) * 100).toFixed(1);
                let barColor = '#ffb300';
                if (actionName.includes('ORDER')) barColor = '#00ff66';
                if (actionName.includes('CART')) barColor = '#ff5252';

                return (
                  <div key={actionName} style={{ marginBottom: '0.8rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', marginBottom: '3px' }}>
                      <span style={{ color: '#a2c2af' }}>{actionName}</span>
                      <span style={{ fontWeight: 'bold' }}>{countCount} Sessions ({ratioPercent}%)</span>
                    </div>
                    <div style={{ width: '100%', backgroundColor: '#040604', height: '8px', borderRadius: '2px', border: '1px solid #112217', overflow: 'hidden' }}>
                      <div style={{ width: `${ratioPercent}%`, backgroundColor: barColor, height: '100%' }} />
                    </div>
                  </div>
                );
              })}
            </div>

            <div style={{ backgroundColor: '#040705', padding: '1rem', borderRadius: '6px', border: '1px solid #143d27' }}>
              <span style={{ color: '#ff5252', fontSize: '11px', fontWeight: 'bold' }}>⚠️ CRITICAL CONSUMER DROPOUT COEFFICIENT TRACKER</span>
              <div style={{ marginTop: '0.75rem', fontSize: '12px', color: '#a2c2af' }}>
                Top inventory matrices registering conversion friction drop thresholds:
              </div>
              <div style={{ marginTop: '0.5rem', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {Object.entries(behavioralData.market_friction_brands || {}).map(([brandName, occurrenceCount]) => (
                  <div key={brandName} style={{ display: 'flex', justifyContent: 'space-between', backgroundColor: '#08100c', padding: '6px 10px', borderRadius: '4px', borderLeft: '3px solid #ff5252' }}>
                    <span style={{ color: '#fff', fontWeight: 'bold' }}>{brandName}</span>
                    <span style={{ color: '#ff5252' }}>{occurrenceCount} Anomalies</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '1.5rem', borderTop: '1px solid #112217', paddingTop: '1rem' }}>
            <div>◽ Active Tracking Compute Nodes: <span style={{ color: '#fff' }}>{behavioralData.total_sessions} Concurrent Threads</span></div>
            <div style={{ textAlign: 'right' }}>◽ Total Optimization Actions Flagged: <span style={{ color: '#00ff66' }}>{behavioralData.autonomous_interventions} Interventions</span></div>
          </div>
        </section>
      )}
    </div>
  );
}