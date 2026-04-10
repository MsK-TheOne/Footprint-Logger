import React, { useState, useEffect } from 'react';

function App() {
  // Setting up state for activity logging and insights
  const [activity, setActivity] = useState({ category: 'transport', value: 0 });
  const [logs, setLogs] = useState([]);
  const [insight, setInsight] = useState({ tip: '', totals: {} });

  // Function to handle logging a new activity
  const handleLog = async () => {
    // Save to localStorage so data persists during the session
    const newLogs = [...logs, activity];
    setLogs(newLogs);
    localStorage.setItem('footprint_logs', JSON.stringify(newLogs));

    // Send the data to the Node.js backend
    try {
      await fetch('http://localhost:5000/api/logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(activity),
      });
      alert("Your activity has been logged!");
    } catch (error) {
      console.error("Error saving to backend:", error);
    }
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h1>Footprint Logger Platform</h1>

      {/* Entry form for daily activities */}
      <section style={{ marginBottom: '30px' }}>
        <h2>Log Daily Activity</h2>
        <select 
          style={{ marginRight: '10px', padding: '5px' }}
          onChange={(e) => setActivity({...activity, category: e.target.value})}
        >
          <option value="transport">Transport (Car/Bus)</option>
          <option value="food">Food (Meat/Dairy)</option>
          <option value="energy">Energy (Electricity)</option>
        </select>
        <input 
          type="number" 
          placeholder="Enter value (e.g., km)" 
          style={{ marginRight: '10px', padding: '5px' }}
          onChange={(e) => setActivity({...activity, value: Number(e.target.value)})}
        />
        <button onClick={handleLog} style={{ padding: '5px 15px' }}>Submit Log</button>
      </section>

      {/* User Dashboard */}
      <section style={{ marginBottom: '30px' }}>
        <h2>Your Dashboard</h2>
        <p><strong>Running Total:</strong> {logs.reduce((sum, item) => sum + item.value, 0)} kg CO2</p>
        
        {/* Section for personalized tips from the Insight Engine */}
        <div style={{ background: '#f0f4f8', padding: '15px', borderRadius: '8px', borderLeft: '5px solid #007bff' }}>
          <p><strong>Personalized Tip:</strong> If your transport emissions are high, try cycling or walking for shorter trips!</p>
        </div>
      </section>

      {/* Placeholder for the Chart summary */}
      <section>
        <h2>Visual Summary</h2>
        <div style={{ height: '150px', background: '#f9f9f9', border: '1px dashed #ccc', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <p style={{ color: '#666' }}>[Emission Breakdown Chart: Food | Transport | Energy]</p>
        </div>
      </section>
    </div>
  );
}

export default App;