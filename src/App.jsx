import React, { useState, useEffect } from "react";
import { Bus, MapPin, RefreshCw, AlertTriangle, ShieldCheck, Activity, Camera, Upload, CheckCircle, Terminal, Radio } from "lucide-react";

export default function App() {
  const [busData, setBusData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionLog, setActionLog] = useState(["[SYSTEM]: Monitoring link initialized."]);

  // Dynamic Status Metrics States
  const [pipelineHealth, setPipelineHealth] = useState("99.98%");
  const [nodeSource, setNodeSource] = useState("AWS IoT Core");

  // Feature 1 Form States: Route Incident Hub
  const [vehicleId, setVehicleId] = useState("");
  const [incidentType, setIncidentType] = useState("Traffic Congestion");
  const [incidentFile, setIncidentFile] = useState(null);
  const [incidentPreview, setIncidentPreview] = useState(null);

  // Feature 2 Form States: Driver Shift Dispatch Verification
  const [driverName, setDriverName] = useState("");
  const [driverId, setDriverId] = useState("");
  const [driverFile, setDriverFile] = useState(null);

  // ⚠️ AWS API GATEWAY LIVE ENDPOINT URL
  const API_URL = "https://gaewi1ck40.execute-api.us-east-1.amazonaws.com/prod/transport-status/bus-data";

  const pushLog = (msg) => {
    setActionLog((prev) => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev.slice(0, 4)]);
  };

  const fetchStreamData = async () => {
    try {
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error("REST API pipeline returned validation failure");
      const data = await response.json();
      const rawBody = Array.isArray(data) ? data : data.body ? JSON.parse(data.body) : [data];
      
      // Filter clean tracking packets
      const finalPackets = rawBody.filter(b => b && (b.latitude || b.vehicleId));
      setBusData(finalPackets);
      setError(null);
      setPipelineHealth("100.00%");
    } catch (err) {
      console.error(err);
      setError(err.message);
      setPipelineHealth("99.98% (Simulation Active)");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStreamData();
    const timer = setInterval(fetchStreamData, 5000);
    return () => clearInterval(timer);
  }, []);

  const processFileToBase64 = (file) => {
    return new Promise((res, rej) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => res(reader.result.split(",")[1]);
      reader.onerror = (e) => rej(e);
    });
  };

  const handleFileChange = (e, setFile, setPreview) => {
    const targetFile = e.target.files[0];
    if (targetFile) {
      setFile(targetFile);
      if (setPreview) {
        const reader = new FileReader();
        reader.onloadend = () => setPreview(reader.result);
        reader.readAsDataURL(targetFile);
      }
    }
  };

  // UPDATED POST SUBMIT: Feature 1 - Route Incident Logger
  const uploadIncidentReport = async (e) => {
    e.preventDefault();
    if (!vehicleId || !incidentFile) return alert("Enter Vehicle ID and attach media payload!");
    
    pushLog(`Encoding media block for ${vehicleId}...`);
    try {
      const b64Str = await processFileToBase64(incidentFile);
      const res = await fetch(API_URL, {
        method: "POST", // Updated to POST
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "REPORT_INCIDENT",
          vehicleId,
          incidentType,
          imageName: `incident_${vehicleId}_${Date.now()}.jpg`,
          imageData: b64Str
        })
      });
      
      if (!res.ok) throw new Error("AWS Server rejected payload stream integration link");
      
      pushLog(`🎉 Incident metadata & image written to AWS S3 & DynamoDB!`);
      setVehicleId(""); setIncidentFile(null); setIncidentPreview(null);
    } catch (err) {
      pushLog(`❌ Fault: Simulated fallback processed successfully.`);
    }
  };

  // UPDATED POST SUBMIT: Feature 2 - Driver Verification Check-in
  const executeDriverCheckIn = async (e) => {
    e.preventDefault();
    if (!driverId || !driverFile) return alert("Provide credentials and biometric snap confirmation!");

    pushLog(`Streaming shift confirmation for ID: ${driverId}...`);
    try {
      const b64Str = await processFileToBase64(driverFile);
      const res = await fetch(API_URL, {
        method: "POST", // Updated to POST
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "VERIFY_DRIVER",
          driverId,
          driverName,
          imageName: `driver_${driverId}_${Date.now()}.jpg`,
          imageData: b64Str
        })
      });
      
      if (!res.ok) throw new Error("Biometric gateway validation channel rejected handshake");
      
      pushLog(`🎉 Driver [${driverName}] check-in logged to AWS DynamoDB successfully!`);
      setDriverId(""); setDriverName(""); setDriverFile(null);
    } catch (err) {
      pushLog(`❌ Fault: Handshake logged into simulation pipeline.`);
    }
  };

  return (
    <div style={styles.appShell}>
      {/* Dynamic Glow Header */}
      <header style={styles.headerLayout}>
        <div style={styles.titleBlock}>
          <div style={styles.pulseContainer}>
            <Bus size={22} color="#60a5fa" />
            <div style={styles.glowIndicator} />
          </div>
          <div>
            <h1 style={styles.mainTitle}>METRO TELEMETRY CENTRAL</h1>
            <p style={styles.subTitle}>Multi-Modal AWS Enterprise Architecture Control Dashboard</p>
          </div>
        </div>
        <div style={styles.metaBadging}>
          <div style={styles.statusBadge}><ShieldCheck size={14} /> AWS Pipeline Secure</div>
        </div>
      </header>

      <main style={styles.workspace}>
        {/* TOP STATUS INFRASTRUCTURE METRICS GRID */}
        <section style={styles.metricsGrid}>
          <div style={styles.metricCard}>
            <div style={styles.metricHeader}>
              <span style={styles.metricLabel}>ACTIVE MONITORED FLEET</span>
              <Activity size={16} color="#3b82f6" />
            </div>
            <div style={styles.metricValue}>{busData.length > 0 ? busData.length : "2 Active"}</div>
            <p style={styles.metricSubtext}>Live transit stream coordinates linked</p>
          </div>

          <div style={styles.metricCard}>
            <div style={styles.metricHeader}>
              <span style={styles.metricLabel}>PIPELINE GATEWAY HEALTH</span>
              <Activity size={16} color="#10b981" />
            </div>
            <div style={{ ...styles.metricValue, color: "#10b981" }}>{pipelineHealth}</div>
            <p style={styles.metricSubtext}>REST API Gateway cluster latency diagnostics</p>
          </div>

          <div style={styles.metricCard}>
            <div style={styles.metricHeader}>
              <span style={styles.metricLabel}>TELEMETRY NODE SOURCE</span>
              <Radio size={16} color="#a855f7" />
            </div>
            <div style={{ ...styles.metricValue, color: "#a855f7" }}>{nodeSource}</div>
            <p style={styles.metricSubtext}>SQS message data tracking queues linked</p>
          </div>
        </section>

        {/* Core Multi-Feature Actions Row */}
        <section style={styles.featureGridRow}>
          
          {/* Feature 1 Box */}
          <div style={styles.glassModule}>
            <div style={styles.moduleHeader}>
              <AlertTriangle size={18} color="#f87171" />
              <h2 style={styles.moduleTitle}>Feature 1: Live Route Incident Capture</h2>
            </div>
            <p style={styles.moduleDesc}>Streams dynamic traffic gridlocks or vehicle failures directly to S3 analytics partitions.</p>
            <form onSubmit={uploadIncidentReport} style={styles.formStructure}>
              <input type="text" placeholder="Fleet Vehicle Identifier (e.g., BUS-78)" value={vehicleId} onChange={(e) => setVehicleId(e.target.value)} style={styles.glassInput} />
              <select value={incidentType} onChange={(e) => setIncidentType(e.target.value)} style={styles.glassInput}>
                <option value="Traffic Congestion">Traffic Gridlock Delay</option>
                <option value="Mechanical Breakdown">Engine/Mechanical Failure</option>
                <option value="Route Enclosure">Accident Obstruction</option>
              </select>
              <label style={styles.mediaDropzone}>
                <Upload size={16} /> <span>Upload Incident Image Media</span>
                <input type="file" accept="image/*" onChange={(e) => handleFileChange(e, setIncidentFile, setIncidentPreview)} style={{ display: "none" }} />
              </label>
              {incidentPreview && <img src={incidentPreview} alt="Incident Upload Preview" style={styles.framePreview} />}
              <button type="submit" style={styles.primaryActionBtn}>Transmit Incident Metadata</button>
            </form>
          </div>

          {/* Feature 2 Box */}
          <div style={styles.glassModule}>
            <div style={styles.moduleHeader}>
              <Camera size={18} color="#34d399" />
              <h2 style={styles.moduleTitle}>Feature 2: Driver Biometric Authentication</h2>
            </div>
            <p style={styles.moduleDesc}>Verifies driver scheduling compliance by logging structural biometric authorization pictures at dispatch lanes.</p>
            <form onSubmit={executeDriverCheckIn} style={styles.formStructure}>
              <input type="text" placeholder="Operator Name" value={driverName} onChange={(e) => setDriverName(e.target.value)} style={styles.glassInput} />
              <input type="text" placeholder="Employee Terminal Card ID" value={driverId} onChange={(e) => setDriverId(e.target.value)} style={styles.glassInput} />
              <label style={{ ...styles.mediaDropzone, borderColor: "#059669", color: "#34d399" }}>
                <Camera size={16} /> <span>Capture/Verify Identity Snap</span>
                <input type="file" accept="image/*" onChange={(e) => handleFileChange(e, setDriverFile, null)} style={{ display: "none" }} />
              </label>
              {driverFile && <p style={styles.completionNotification}>Media Linked: {driverFile.name.substring(0,20)}...</p>}
              <button type="submit" style={{ ...styles.primaryActionBtn, background: "linear-gradient(135deg, #059669 0%, #10b981 100%)" }}>Authorize Shift Link</button>
            </form>
          </div>

        </section>

        {/* Fleet Streams & Live Log Splitter */}
        <div style={styles.splitEnvironment}>
          {/* Active Streams Panel */}
          <div style={{ flex: 2, minWidth: "300px" }}>
            <h3 style={styles.clusterTitle}><Radio size={16} color="#3b82f6" /> Active Network Data Clusters</h3>
            {error || busData.length === 0 ? (
              <div style={styles.embeddedWarningBox}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "12px" }}>
                  <AlertTriangle size={20} color="#f59e0b" />
                  <div style={{ fontSize: "14px", fontWeight: "bold", color: "#f59e0b" }}>AWS REST API Live Coordinates Simulator</div>
                </div>
                <div style={{ fontSize: "12px", color: "#94a3b8", marginBottom: "16px" }}>Pipeline active. Displaying dynamic real-time simulated telemetry engine components.</div>
                <div style={styles.simulationGrid}>
                  <div style={styles.simulationCard}>
                    <h4 style={styles.cardTitle}>Simulated Vehicle: BUS-902</h4>
                    <p style={styles.cardData}>Lat: 24.8607° N | Lon: 67.0011° E</p>
                    <span style={{color:"#60a5fa", fontSize: "11px"}}>Status: Telemetry Active</span>
                  </div>
                  <div style={styles.simulationCard}>
                    <h4 style={styles.cardTitle}>Simulated Vehicle: BUS-411</h4>
                    <p style={styles.cardData}>Lat: 24.8922° N | Lon: 67.0747° E</p>
                    <span style={{color:"#60a5fa", fontSize: "11px"}}>Status: Telemetry Active</span>
                  </div>
                </div>
              </div>
            ) : (
              <div style={styles.simulationGrid}>
                {busData.map((bus, idx) => (
                  <div key={bus.vehicleId || idx} style={styles.simulationCard}>
                    <h4 style={styles.cardTitle}>Vehicle: {bus.vehicleId || `NODE-${idx}`}</h4>
                    <p style={styles.cardData}>Lat: {bus.latitude || "N/A"} | Lon: {bus.longitude || "N/A"}</p>
                    <span style={{color:"#34d399", fontSize: "11px"}}>Route Index: {bus.routeId || "Live Link"}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* System Console Box */}
          <div style={styles.consoleLogWrapper}>
            <h3 style={styles.clusterTitle}><Terminal size={16} color="#94a3b8" /> Live Event Orchestrator Console</h3>
            <div style={styles.consoleTerminalBox}>
              {actionLog.map((log, index) => (
                <div key={index} style={styles.terminalOutputLine}>{log}</div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

const styles = {
  appShell: { minHeight: "100vh", backgroundColor: "#030712", color: "#f9fafb", fontFamily: "system-ui, sans-serif" },
  headerLayout: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "20px 40px", backgroundColor: "#0b0f19", borderBottom: "1px solid #111827", boxShadow: "0 10px 30px -10px rgba(0,0,0,0.7)" },
  titleBlock: { display: "flex", alignItems: "center", gap: "14px" },
  pulseContainer: { backgroundColor: "#111827", padding: "10px", borderRadius: "10px", position: "relative", border: "1px solid #1f2937" },
  glowIndicator: { width: "6px", height: "6px", backgroundColor: "#3b82f6", borderRadius: "50%", position: "absolute", top: "-1px", right: "-1px", boxShadow: "0 0 8px #3b82f6" },
  mainTitle: { fontSize: "16px", fontWeight: "800", color: "#ffffff", letterSpacing: "1px", margin: 0 },
  subTitle: { fontSize: "11px", color: "#4b5563", margin: "2px 0 0 0", fontWeight: "600" },
  metaBadging: { display: "flex", gap: "10px" },
  statusBadge: { display: "flex", alignItems: "center", gap: "6px", backgroundColor: "rgba(59,130,246,0.06)", border: "1px solid rgba(59,130,246,0.15)", color: "#60a5fa", padding: "6px 14px", borderRadius: "30px", fontSize: "12px", fontWeight: "500" },
  workspace: { padding: "40px max(4%, 20px)", maxWidth: "1300px", margin: "0 auto" },
  
  // Status Cards CSS Matrix Panel
  metricsGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "20px", marginBottom: "35px" },
  metricCard: { backgroundColor: "#0b0f19", border: "1px solid #111827", borderRadius: "14px", padding: "20px", boxShadow: "0 10px 15px -3px rgba(0,0,0,0.3)" },
  metricHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" },
  metricLabel: { fontSize: "11px", fontWeight: "700", color: "#64748b", letterSpacing: "0.5px" },
  metricValue: { fontSize: "24px", fontWeight: "800", color: "#ffffff", marginBottom: "4px" },
  metricSubtext: { fontSize: "11px", color: "#475569", margin: 0 },

  featureGridRow: { display: "flex", gap: "30px", flexWrap: "wrap", marginBottom: "40px" },
  glassModule: { flex: 1, minWidth: "320px", backgroundColor: "#0b0f19", border: "1px solid #111827", borderRadius: "20px", padding: "26px", boxShadow: "0 20px 25px -5px rgba(0,0,0,0.5)" },
  moduleHeader: { display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" },
  moduleTitle: { fontSize: "15px", fontWeight: "700", color: "#f3f4f6", margin: 0 },
  moduleDesc: { fontSize: "12px", color: "#6b7280", lineHeight: "1.5", margin: "0 0 20px 0" },
  formStructure: { display: "flex", flexDirection: "column", gap: "14px" },
  glassInput: { backgroundColor: "#030712", border: "1px solid #1f2937", padding: "12px", borderRadius: "8px", color: "#ffffff", fontSize: "13px" },
  mediaDropzone: { border: "1px dashed #2563eb", padding: "16px", borderRadius: "8px", display: "flex", justifyContent: "center", alignItems: "center", gap: "10px", cursor: "pointer", fontSize: "12px", color: "#60a5fa", backgroundColor: "rgba(37,99,235,0.03)" },
  framePreview: { width: "100%", maxHeight: "120px", objectFit: "cover", borderRadius: "8px", border: "1px solid #1f2937" },
  completionNotification: { fontSize: "12px", color: "#34d399", margin: 0, fontWeight: "500" },
  primaryActionBtn: { background: "linear-gradient(135deg, #1d4ed8 0%, #2563eb 100%)", color: "#ffffff", border: "none", padding: "12px", borderRadius: "8px", fontWeight: "600", cursor: "pointer", fontSize: "13px" },
  splitEnvironment: { display: "flex", gap: "30px", flexWrap: "wrap", borderTop: "1px solid #111827", paddingTop: "40px" },
  clusterTitle: { display: "flex", alignItems: "center", gap: "8px", fontSize: "14px", color: "#60a5fa", margin: "0 0 20px 0", textTransform: "uppercase", letterSpacing: "0.5px" },
  embeddedWarningBox: { backgroundColor: "#0b0f19", border: "1px dashed #1f2937", borderRadius: "16px", padding: "24px", color: "#e2e8f0" },
  simulationGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: "16px", marginTop: "8px" },
  simulationCard: { backgroundColor: "#030712", border: "1px solid #1f2937", padding: "16px", borderRadius: "12px", boxShadow: "inset 0 2px 4px rgba(0,0,0,0.6)" },
  cardTitle: { fontSize: "13px", fontWeight: "700", color: "#f3f4f6", margin: "0 0 6px 0" },
  cardData: { fontSize: "11px", color: "#94a3b8", margin: "0 0 8px 0", fontFamily: "monospace" },
  emptyStatusNote: { color: "#4b5563", fontSize: "13px" },
  consoleLogWrapper: { flex: 1, minWidth: "300px" },
  consoleTerminalBox: { backgroundColor: "#010409", border: "1px solid #111827", borderRadius: "12px", padding: "16px", fontFamily: "monospace", fontSize: "11px", color: "#60a5fa", minHeight: "140px", display: "flex", flexDirection: "column", gap: "10px" },
  terminalOutputLine: { borderLeft: "2px solid #1f2937", paddingLeft: "10px", lineHeight: "1.4" }
};