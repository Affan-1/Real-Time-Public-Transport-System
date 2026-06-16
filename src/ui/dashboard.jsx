import React, { useState, useEffect } from "react";
import {
  Bus,
  Radio,
  Wifi,
  Database,
  Cpu,
  ShieldCheck,
  BellRing,
  Activity,
  AlertTriangle,
  CheckCircle,
  RefreshCw,
  Send,
  Camera,
} from "lucide-react";


export default function TransitDashboard() {
  // Live State Telemetry Simulation
  const [loading, setLoading] = useState(false);
  const [apiGatewayUrl, setApiGatewayUrl] = useState(
    "https://gaewi1ck40.execute-api.us-east-1.amazonaws.com/prod"
  );
  const [statusMessage, setStatusMessage] = useState({
    type: "success",
    text: "System streaming pipeline active.",
  });

  // Real-time metrics
  const [metrics, setMetrics] = useState({
    activeFleet: 4,
    gatewayHealth: 99.98,
    cloudWatchAlarms: 0,
    snsSubscribers: 1,
  });

  // Log feed representing real-time AWS interaction
  const [awsLogs, setAwsLogs] = useState([
    {
      id: 1,
      time: "19:07:00",
      service: "CloudFront",
      msg: "Edge cache hit on static UI assets.",
    },
    {
      id: 2,
      time: "19:07:05",
      service: "API Gateway",
      msg: "GET /transport-status/bus-data 200 OK",
    },
    {
      id: 3,
      time: "19:07:05",
      service: "DynamoDB",
      msg: "Scanned telemetry coordinates partition key.",
    },
  ]);

  // Form states for live demo requests
  const [incident, setIncident] = useState("Mechanical Breakdown");
  const [vehicleId, setVehicleId] = useState("BUS-402");
  const [driverId, setDriverId] = useState("DRV-99");
  const [driverName, setDriverName] = useState("Affan Ahmed");

  const addLog = (service, msg) => {
    const time = new Date().toLocaleTimeString();
    setAwsLogs((prev) => [
      { id: Date.now(), time, service, msg },
      ...prev.slice(0, 7),
    ]);
  };

  // Feature 1: Trigger Live SNS Incident Report via POST
  const handleReportIncident = async (e) => {
    e.preventDefault();
    setLoading(true);
    addLog("UI Dashboard", `Initiating POST request for ${incident}...`);

    try {
      //  Is tarah se line ko clean kar dein:
      const response = await fetch(`${apiGatewayUrl}/transport-status/bus-data`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "REPORT_INCIDENT",
          vehicleId: vehicleId,
          incidentType: incident,
          timestamp: new Date().toISOString(),
        }),
      },
      );

      if (response.ok) {
        setStatusMessage({
          type: "success",
          text: `🚨 SNS Alert Dispatched for ${vehicleId}!`,
        });
        addLog(
          "API Gateway",
          "POST /bus-data/images successfully routed to Lambda.",
        );
        addLog("Lambda", "Processing Incident Payload.");
        addLog(
          "SNS",
          `Published Critical Notification to topic TransitSystem_Alerts.`,
        );
      } else {
        throw new Error("CORS or Gateway routing fault.");
      }
    } catch (err) {
      setStatusMessage({
        type: "error",
        text: "Pipeline delivery failed. Triggering CloudWatch Alarm simulation.",
      });
      setMetrics((prev) => ({
        ...prev,
        cloudWatchAlarms: prev.cloudWatchAlarms + 1,
      }));
      addLog(
        "CloudWatch",
        "Alarm threshold breached: getVehicleLocation_Crash_Guard status = IN_ALARM",
      );
    } finally {
      setLoading(false);
    }
  };

  // Feature 2: Driver Authentication Verification POST
  const handleVerifyDriver = async (e) => {
    e.preventDefault();
    setLoading(true);
    addLog("UI Dashboard", `Sending Check-in payload for ${driverName}...`);

    try {
      // Is tarah line update karein:
      const response = await fetch(`${apiGatewayUrl}/transport-status/bus-data`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "VERIFY_DRIVER",
          driverId: driverId,
          driverName: driverName,
        }),
      },
      );

      if (response.ok) {
        setStatusMessage({
          type: "success",
          text: `🔒 Driver ${driverName} Authenticated!`,
        });
        addLog("DynamoDB", `Query completed for Primary Key ID: ${driverId}`);
        addLog("SNS", `Shift Log notification dispatched successfully.`);
      } else {
        throw new Error("Invalid endpoint routing.");
      }
    } catch (err) {
      setStatusMessage({
        type: "error",
        text: "Authentication processing node offline.",
      });
      addLog(
        "CloudWatch",
        "Lambda execution error recorded in log group streams.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans p-4 md:p-6 selection:bg-cyan-500 selection:text-slate-950">
      {/* HEADER BAR */}
      <header className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center border-b border-slate-800 pb-5 mb-6 gap-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-cyan-500/10 rounded-xl text-cyan-400 border border-cyan-500/20">
              <Bus className="w-8 h-8 animate-pulse" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-400 to-indigo-400">
                Logixel Telemetry Hub
              </h1>
              <p className="text-xs md:text-sm text-slate-400 font-medium">
                Real-Time Public Transport Tracking Serverless Architecture
              </p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-emerald-400 text-xs font-semibold self-end md:self-auto">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
          Secured via AWS CloudFront
        </div>
      </header>

      <main className="max-w-7xl mx-auto space-y-6">
        {/* TOP LEVEL METRICS GRID */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl relative overflow-hidden group hover:border-slate-700 transition">
            <div className="absolute top-0 right-0 p-4 text-cyan-500/10 group-hover:text-cyan-500/20 transition">
              <Radio className="w-16 h-16" />
            </div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Active Fleet (IoT Core)
            </p>
            <p className="text-3xl font-bold mt-2 text-slate-100">
              {metrics.activeFleet}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Live SQS streaming nodes linked
            </p>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl relative overflow-hidden group hover:border-slate-700 transition">
            <div className="absolute top-0 right-0 p-4 text-emerald-500/10 group-hover:text-emerald-500/20 transition">
              <Activity className="w-16 h-16" />
            </div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Gateway Health
            </p>
            <p className="text-3xl font-bold mt-2 text-emerald-400">
              {metrics.gatewayHealth}%
            </p>
            <p className="text-xs text-slate-500 mt-1">
              REST API Gateway Endpoints online
            </p>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl relative overflow-hidden group hover:border-slate-700 transition">
            <div className="absolute top-0 right-0 p-4 text-amber-500/10 group-hover:text-amber-500/20 transition">
              <AlertTriangle className="w-16 h-16" />
            </div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              CloudWatch Alarms
            </p>
            <p className="text-3xl font-bold mt-2 text-amber-400">
              {metrics.cloudWatchAlarms}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Active failure threshold loops
            </p>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl relative overflow-hidden group hover:border-slate-700 transition">
            <div className="absolute top-0 right-0 p-4 text-indigo-500/10 group-hover:text-indigo-500/20 transition">
              <BellRing className="w-16 h-16" />
            </div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              SNS Notification Link
            </p>
            <p className="text-3xl font-bold mt-2 text-indigo-400">
              {metrics.snsSubscribers} Active
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Email / SMS subscribers confirmed
            </p>
          </div>
        </section>

        {/* GATEWAY ENDPOINT CONTROLLER CONFIGURATION */}
        <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 md:p-5">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="flex items-center gap-3 w-full md:w-auto">
              <Wifi className="text-cyan-400 w-5 h-5 flex-shrink-0" />
              <span className="text-sm font-semibold whitespace-nowrap">
                Target Endpoint:
              </span>
              <input
                type="text"
                value={apiGatewayUrl}
                onChange={(e) => setApiGatewayUrl(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 text-xs font-mono px-3 py-2 rounded-xl focus:outline-none focus:border-cyan-500 text-cyan-400"
              />
            </div>
            {statusMessage && (
              <div
                className={`text-xs px-4 py-2 rounded-xl font-medium w-full md:w-auto text-center border ${statusMessage.type === "success"
                  ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                  : "bg-rose-500/10 text-rose-400 border-rose-500/20"
                  }`}
              >
                {statusMessage.text}
              </div>
            )}
          </div>
        </section>

        {/* CORE SERVICES DEMO PLATFORM */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* SERVICE ACTION 1: SNS ALERT DISPATCHER */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <BellRing className="text-indigo-400 w-5 h-5" />
                <h3 className="font-bold text-slate-100">
                  1. SNS Incident Dispatcher
                </h3>
              </div>
              <p className="text-xs text-slate-400 mb-4 leading-relaxed">
                Tests your **API Gateway POST routing**, **Lambda controller**,
                and **SNS broadcast channel**. Triggering sends a real-time
                email notification.
              </p>

              <form onSubmit={handleReportIncident} className="space-y-3">
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-slate-500 font-bold mb-1">
                    Vehicle Node
                  </label>
                  <input
                    type="text"
                    value={vehicleId}
                    onChange={(e) => setVehicleId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-xs px-3 py-2 rounded-xl focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-slate-500 font-bold mb-1">
                    Select Incident Severity
                  </label>
                  <select
                    value={incident}
                    onChange={(e) => setIncident(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-xs px-3 py-2 rounded-xl focus:outline-none focus:border-indigo-500 text-slate-300"
                  >
                    <option value="Mechanical Breakdown">
                      🚨 Critical: Mechanical Breakdown
                    </option>
                    <option value="Route Enclosure / Traffic">
                      ⚠️ Warning: Route Obstruction
                    </option>
                    <option value="Medical Emergency">
                      ⚡ Emergency: Medical Dispatch Needed
                    </option>
                  </select>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-2 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white font-semibold text-xs py-2.5 rounded-xl transition flex items-center justify-center gap-2 shadow-lg shadow-indigo-950/50 disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  {loading ? "Executing on AWS..." : "Fire SNS Notification"}
                </button>
              </form>
            </div>
            <div className="mt-4 pt-4 border-t border-slate-800/60 flex items-center justify-between text-[11px] text-slate-500">
              <span>Stack: Gateway ➔ Lambda ➔ SNS</span>
              <span className="text-indigo-400 font-medium">Live Endpoint</span>
            </div>
          </div>

          {/* SERVICE ACTION 2: DYNAMODB IDENTITY SYNC */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Database className="text-cyan-400 w-5 h-5" />
                <h3 className="font-bold text-slate-100">
                  2. DynamoDB Identity Registry
                </h3>
              </div>
              <p className="text-xs text-slate-400 mb-4 leading-relaxed">
                Simulates real-time identity management checks. Verifies
                personnel credentials directly against indexed key fields in
                your database storage array.
              </p>

              <form onSubmit={handleVerifyDriver} className="space-y-3">
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-slate-500 font-bold mb-1">
                    Driver Identification ID
                  </label>
                  <input
                    type="text"
                    value={driverId}
                    onChange={(e) => setDriverId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-xs px-3 py-2 rounded-xl focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-slate-500 font-bold mb-1">
                    Driver Name Profile
                  </label>
                  <input
                    type="text"
                    value={driverName}
                    onChange={(e) => setDriverName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-xs px-3 py-2 rounded-xl focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-2 bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 hover:to-teal-500 text-white font-semibold text-xs py-2.5 rounded-xl transition flex items-center justify-center gap-2 shadow-lg shadow-cyan-950/50 disabled:opacity-50"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {loading
                    ? "Validating Keys..."
                    : "Verify & Log Driver Identity"}
                </button>
              </form>
            </div>
            <div className="mt-4 pt-4 border-t border-slate-800/60 flex items-center justify-between text-[11px] text-slate-500">
              <span>Stack: Gateway ➔ DynamoDB</span>
              <span className="text-cyan-400 font-medium">Indexed Scan</span>
            </div>
          </div>

          {/* CLOUDWATCH LOG STREAM FEED */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between h-full">
            <div className="w-full">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Cpu className="text-purple-400 w-5 h-5" />
                  <h3 className="font-bold text-slate-100">
                    3. Live CloudWatch Log Stream
                  </h3>
                </div>
                <button
                  onClick={() =>
                    addLog("Diagnostics", "Manual diagnostics flush triggered.")
                  }
                  className="p-1 hover:bg-slate-800 rounded-lg transition text-slate-400 hover:text-slate-200"
                  title="Flush Streams"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="bg-slate-950 rounded-xl p-3 border border-slate-800/80 font-mono text-[11px] h-60 overflow-y-auto space-y-2.5 scrollbar-thin scrollbar-thumb-slate-800">
                {awsLogs.map((log) => (
                  <div
                    key={log.id}
                    className="border-b border-slate-900/60 pb-1.5 last:border-0"
                  >
                    <div className="flex justify-between text-[10px] mb-0.5">
                      <span className="text-slate-500">{log.time}</span>
                      <span
                        className={`px-1 rounded uppercase text-[9px] font-bold ${log.service === "CloudWatch" ||
                          log.service === "Diagnostics"
                          ? "bg-amber-500/10 text-amber-400"
                          : log.service === "SNS"
                            ? "bg-indigo-500/10 text-indigo-400"
                            : "bg-cyan-500/10 text-cyan-400"
                          }`}
                      >
                        {log.service}
                      </span>
                    </div>
                    <p className="text-slate-300 break-words">{log.msg}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-800/60 text-[11px] text-slate-500 flex justify-between items-center">
              <span>Log Group: /aws/lambda/getVehicleLocation</span>
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
