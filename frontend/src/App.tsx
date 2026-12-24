import { useEffect, useState } from "react";

function App() {
  const [status, setStatus] = useState("Connecting...");

  useEffect(() => {
    fetch("/api/health")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Backend unavailable");
        }
        return response.json();
      })
      .then((data) => {
        setStatus(data.status === "ok" ? "Connected" : "Unavailable");
      })
      .catch(() => {
        setStatus("Connection failed");
      });
  }, []);

  return (
    <main className="min-h-screen bg-slate-950 flex items-center justify-center">
      <div className="rounded-xl border border-slate-800 bg-slate-900 p-10 text-center">
        <h1 className="text-4xl font-bold text-white">Simple Notes</h1>

        <p className="mt-3 text-slate-400">Secure note-taking and document sharing</p>

        <p className="mt-6 text-sm text-slate-300">
          Backend status:{" "}
          <span className={status === "Connected" ? "text-green-400" : "text-yellow-400"}>{status}</span>
        </p>
      </div>
    </main>
  );
}

export default App;
