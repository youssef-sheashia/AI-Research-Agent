import { useMemo, useState } from "react";
import "./App.css";

const WEBHOOK_URL =
  "https://youssesheashia.app.n8n.cloud/webhook/research-agent";

export default function App() {
  const [topic, setTopic] = useState("");
  const [result, setResult] = useState("");
  const [status, setStatus] = useState("idle"); // idle | loading | success | error
  const [errorMsg, setErrorMsg] = useState("");

  const canSubmit = useMemo(
    () => topic.trim().length > 0 && status !== "loading",
    [topic, status],
  );
  const canCopy = useMemo(() => result.trim().length > 0, [result]);

  async function handleResearch() {
    if (!topic.trim()) return;

    setStatus("loading");
    setErrorMsg("");
    setResult("");

    try {
      const response = await fetch(WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: topic.trim() }),
      });

      const text = await response.text();

      if (!response.ok) {
        setStatus("error");
        setErrorMsg(
          text || "Something went wrong while processing the request.",
        );
        return;
      }

      setResult(text);
      setStatus("success");
    } catch (e) {
      console.error(e);
      setStatus("error");
      setErrorMsg(
        "Couldn't connect to the n8n workflow. Check the URL/network.",
      );
    }
  }

  function handleClear() {
    setTopic("");
    setResult("");
    setErrorMsg("");
    setStatus("idle");
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(result);
    } catch (e) {
      console.error(e);
      alert("Copy failed. Please try again.");
    }
  }

  function onKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (canSubmit) handleResearch();
    }
  }

  return (
    <div className="app" dir="ltr">
      <div className="bg" />

      <header className="topbar">
        <div className="brand">
          <div className="logo">RA</div>
          <div className="brandText">
            <h1>AI Research Agent</h1>
            <p>
              Enter a topic and the agent will research and write an executive
              summary.
            </p>
          </div>
        </div>

        <div className="statusPill" data-state={status}>
          {status === "idle" && "Ready"}
          {status === "loading" && "Researching..."}
          {status === "success" && "Done"}
          {status === "error" && "Error"}
        </div>
      </header>

      <main className="shell">
        <section className="panel">
          <h2 className="panelTitle">Topic</h2>

          <label className="fieldLabel" htmlFor="topic">
            What do you want to research?
          </label>

          <textarea
            id="topic"
            className="textarea"
            placeholder="Example: Artificial Intelligence in Healthcare"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            onKeyDown={onKeyDown}
            rows={5}
          />

          <div className="actions">
            <button
              className="btn primary"
              onClick={handleResearch}
              disabled={!canSubmit}
            >
              {status === "loading" ? (
                <>
                  <span className="spinner" />
                  Researching
                </>
              ) : (
                "Start Research"
              )}
            </button>

            <button
              className="btn ghost"
              onClick={handleClear}
              disabled={status === "loading"}
            >
              Clear
            </button>
          </div>

          <div className="hint">
            Tip: Press Enter to submit, Shift + Enter for a new line.
          </div>

          {status === "error" && (
            <div className="alert">
              <div className="alertTitle">Request failed</div>
              <div className="alertBody">{errorMsg}</div>
            </div>
          )}
        </section>

        <section className="panel resultPanel">
          <div className="resultHead">
            <h2 className="panelTitle">Result</h2>

            <div className="resultActions">
              <button
                className="btn small"
                onClick={handleCopy}
                disabled={!canCopy}
              >
                Copy
              </button>
            </div>
          </div>

          <div className="resultBox">
            {status === "idle" && (
              <div className="emptyState">
                Type a topic and click “Start Research” to see the summary here.
              </div>
            )}

            {status === "loading" && (
              <div className="loadingState">
                <span className="spinner big" />
                <div>
                  <div className="loadingTitle">Gathering information...</div>
                  <div className="loadingSub">This may take a few seconds.</div>
                </div>
              </div>
            )}

            {(status === "success" || (status === "error" && result)) && (
              <pre className="pre">{result}</pre>
            )}
          </div>
        </section>
      </main>

      <footer className="footer">
        <span>Research Agent UI</span>
        <span className="dot" />
        <span>n8n Webhook</span>
      </footer>
    </div>
  );
}
