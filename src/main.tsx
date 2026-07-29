import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  classifyFeedback,
  SAMPLE_FEEDBACK,
  type FeedbackInsight,
} from "./classifier";
import "./styles.css";

const STORAGE_KEY = "support-signal-demo-v1";

function route() {
  return window.location.pathname.replace(/\/+$/, "") || "/";
}

function navigate(path: string) {
  window.history.pushState({}, "", path);
  window.dispatchEvent(new PopStateEvent("popstate"));
}

function Shell({ children }: { children: React.ReactNode }) {
  const [path, setPath] = useState(route());
  useEffect(() => {
    const update = () => setPath(route());
    window.addEventListener("popstate", update);
    return () => window.removeEventListener("popstate", update);
  }, []);
  const links = [
    ["/", "Overview"],
    ["/analyze", "Analyze"],
    ["/insights", "Insights"],
    ["/methodology", "Methodology"],
  ];
  return (
    <div className="app-shell">
      <header className="masthead">
        <button className="wordmark" onClick={() => navigate("/")} aria-label="SupportSignal home">
          <span className="signal-mark" aria-hidden="true"><i /><i /><i /></span>
          SupportSignal
        </button>
        <nav aria-label="Primary navigation">
          {links.map(([href, label]) => (
            <button
              key={href}
              className={path === href ? "nav-link active" : "nav-link"}
              onClick={() => navigate(href)}
            >
              {label}
            </button>
          ))}
        </nav>
        <span className="local-badge">Browser local</span>
      </header>
      <main>{children}</main>
      <footer>
        <span>SupportSignal pilot</span>
        <span>No account. No upload. No external AI.</span>
      </footer>
    </div>
  );
}

function Home() {
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">Feedback operations for small SaaS teams</p>
          <h1>Turn a noisy inbox into evidence your team can act on.</h1>
          <p className="lede">
            Paste customer feedback. SupportSignal applies transparent rules, shows what matched,
            and produces a reviewable JSON record in your browser.
          </p>
          <div className="actions">
            <button className="primary" onClick={() => navigate("/analyze")}>Analyze sample feedback</button>
            <button className="text-action" onClick={() => navigate("/methodology")}>Read the methodology</button>
          </div>
        </div>
        <div className="evidence-stack" aria-label="Example classified feedback">
          <article>
            <blockquote>“We cannot assign different access roles, which blocks our rollout.”</blockquote>
            <div><span className="category">Reliability</span><span className="urgent">High urgency</span></div>
          </article>
          <article>
            <blockquote>“Please add a Slack integration for urgent support alerts.”</blockquote>
            <div><span className="category">Integration</span><span className="urgent">High urgency</span></div>
          </article>
          <article>
            <blockquote>“Pricing is expensive for a small support team.”</blockquote>
            <div><span className="category">Pricing</span><span>Low urgency</span></div>
          </article>
        </div>
      </section>
      <section className="proof-strip">
        <div><strong>7</strong><span>explicit categories</span></div>
        <div><strong>3</strong><span>urgency levels</span></div>
        <div><strong>0</strong><span>network requests</span></div>
        <p>Every result retains the original sentence and the rules that matched it.</p>
      </section>
    </>
  );
}

function Analyze() {
  const saved = localStorage.getItem(STORAGE_KEY);
  const [input, setInput] = useState(saved ? JSON.parse(saved).input : "");
  const preview = useMemo(() => classifyFeedback(input), [input]);
  const run = () => {
    const insights = classifyFeedback(input);
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ input, insights, analyzedAt: new Date().toISOString() }));
    navigate("/insights");
  };
  return (
    <section className="workspace">
      <div className="section-heading">
        <p className="eyebrow">Local classifier</p>
        <h1>Analyze feedback</h1>
        <p>Use one feedback item per line. Nothing leaves this browser.</p>
      </div>
      <div className="analyze-grid">
        <div className="input-panel">
          <div className="panel-head"><span>Feedback input</span><span>{input.split(/\n/).filter(Boolean).length} lines</span></div>
          <textarea
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Paste feedback, one item per line"
            aria-label="Customer feedback"
          />
          <div className="panel-actions">
            <button className="text-action" onClick={() => setInput(SAMPLE_FEEDBACK)}>Load sample</button>
            <button className="primary" onClick={run} disabled={!input.trim()}>Classify feedback</button>
          </div>
        </div>
        <aside className="preview-panel">
          <div className="panel-head"><span>Live preview</span><span>{preview.length} records</span></div>
          {preview.length ? preview.slice(0, 5).map((item) => (
            <div className="preview-row" key={item.id}>
              <span className={`urgency-dot ${item.urgency.toLowerCase()}`} />
              <div><strong>{item.category}</strong><p>{item.text}</p></div>
            </div>
          )) : <p className="empty-copy">Your first five classified records will appear here.</p>}
        </aside>
      </div>
    </section>
  );
}

function aggregate(insights: FeedbackInsight[], key: "category" | "urgency") {
  return Object.entries(
    insights.reduce<Record<string, number>>((counts, item) => {
      counts[item[key]] = (counts[item[key]] || 0) + 1;
      return counts;
    }, {}),
  ).sort((a, b) => b[1] - a[1]);
}

function Insights() {
  const raw = localStorage.getItem(STORAGE_KEY);
  const saved = raw ? JSON.parse(raw) as { insights: FeedbackInsight[]; analyzedAt: string } : null;
  const insights = saved?.insights ?? [];
  const categories = aggregate(insights, "category");
  const urgency = aggregate(insights, "urgency");
  const exportJson = () => {
    const blob = new Blob([JSON.stringify(saved, null, 2)], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "support-signal-insights.json";
    link.click();
    URL.revokeObjectURL(link.href);
  };
  if (!insights.length) {
    return <section className="workspace empty-page"><h1>No analysis yet</h1><p>Load the sample or paste feedback to create local insights.</p><button className="primary" onClick={() => navigate("/analyze")}>Open analyzer</button></section>;
  }
  return (
    <section className="workspace">
      <div className="section-heading split">
        <div><p className="eyebrow">Evidence ledger</p><h1>Feedback insights</h1><p>{insights.length} records classified with deterministic rules.</p></div>
        <button className="primary" onClick={exportJson}>Export JSON</button>
      </div>
      <div className="insight-grid">
        <aside className="summary-rail">
          <section><h2>Categories</h2>{categories.map(([name, count]) => <div className="bar-row" key={name}><span>{name}</span><i style={{ width: `${(count / insights.length) * 100}%` }} /><strong>{count}</strong></div>)}</section>
          <section><h2>Urgency</h2>{urgency.map(([name, count]) => <div className="count-row" key={name}><span className={`urgency-dot ${name.toLowerCase()}`} />{name}<strong>{count}</strong></div>)}</section>
        </aside>
        <div className="ledger">
          <div className="panel-head"><span>Classified evidence</span><span>Original text retained</span></div>
          {insights.map((item, index) => (
            <article key={item.id}>
              <span className="record-index">{String(index + 1).padStart(2, "0")}</span>
              <div><blockquote>{item.text}</blockquote><div className="tags"><span>{item.category}</span><span>{item.urgency}</span>{item.themes.map((theme) => <span key={theme}>{theme}</span>)}</div><small>{item.matchedRules.join(" · ")}</small></div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Methodology() {
  return (
    <section className="method">
      <div className="section-heading"><p className="eyebrow">Transparent by design</p><h1>Methodology and limits</h1><p>SupportSignal is a deterministic demonstration, not a machine-learning system.</p></div>
      <div className="method-grid">
        <article><span>01</span><h2>Input</h2><p>Each non-empty line becomes one feedback record. The original sentence remains attached to every result.</p></article>
        <article><span>02</span><h2>Classification</h2><p>Ordered English keyword rules assign one category, urgency, sentiment, and zero or more themes.</p></article>
        <article><span>03</span><h2>Storage</h2><p>Analysis is stored only in localStorage. The app has no backend, analytics, account system, or external AI calls.</p></article>
        <article><span>04</span><h2>Limits</h2><p>Rules can miss nuance, sarcasm, other languages, and domain-specific terms. Results require human review.</p></article>
      </div>
      <div className="truth-note"><strong>Ground truth</strong><p>Browser-local processing. Rule-based English classification. No integrations. No team synchronization.</p></div>
    </section>
  );
}

function App() {
  const [path, setPath] = useState(route());
  useEffect(() => {
    const update = () => setPath(route());
    window.addEventListener("popstate", update);
    return () => window.removeEventListener("popstate", update);
  }, []);
  const page = path === "/analyze" ? <Analyze /> : path === "/insights" ? <Insights /> : path === "/methodology" ? <Methodology /> : <Home />;
  return <Shell>{page}</Shell>;
}

createRoot(document.getElementById("root")!).render(<React.StrictMode><App /></React.StrictMode>);
