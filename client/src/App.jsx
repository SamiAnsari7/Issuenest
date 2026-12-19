import { useEffect, useState } from "react";
import {
  createIssue,
  deleteIssue,
  getIssues,
  updateIssue
} from "./api.js";

const EMPTY_FORM = {
  title: "",
  description: "",
  status: "Open",
  priority: "Medium"
};

function formatDate(value) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(new Date(value));
}

function statusClass(status) {
  return status.toLowerCase().replaceAll(" ", "-");
}

export default function App() {
  const [issues, setIssues] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let ignore = false;

    const timer = setTimeout(async () => {
      setLoading(true);
      setError("");

      try {
        const result = await getIssues({
          q: search,
          status: statusFilter,
          priority: priorityFilter
        });

        if (!ignore) setIssues(result);
      } catch (requestError) {
        if (!ignore) setError(requestError.message);
      } finally {
        if (!ignore) setLoading(false);
      }
    }, 250);

    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [search, statusFilter, priorityFilter, refreshKey]);

  function updateForm(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function startEditing(issue) {
    setEditingId(issue._id);
    setForm({
      title: issue.title,
      description: issue.description,
      status: issue.status,
      priority: issue.priority
    });
    setNotice("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setNotice("");

    const cleanedTitle = form.title.trim();

    if (cleanedTitle.length < 3) {
      setError("Enter a title with at least 3 characters.");
      return;
    }

    setSaving(true);

    try {
      const issueData = { ...form, title: cleanedTitle };

      if (editingId) {
        await updateIssue(editingId, issueData);
        setNotice("Issue updated.");
      } else {
        await createIssue(issueData);
        setNotice("Issue created.");
      }

      resetForm();
      setRefreshKey((key) => key + 1);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(issue) {
    const confirmed = window.confirm(`Delete "${issue.title}"?`);
    if (!confirmed) return;

    setError("");
    setNotice("");

    try {
      await deleteIssue(issue._id);
      setNotice("Issue deleted.");
      setRefreshKey((key) => key + 1);

      if (editingId === issue._id) resetForm();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  const openCount = issues.filter((issue) => issue.status !== "Done").length;
  const doneCount = issues.filter((issue) => issue.status === "Done").length;
  const highPriorityCount = issues.filter(
    (issue) => issue.priority === "High"
  ).length;

  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="IssueNest home">
          <span className="brand-mark">I</span>
          <span>IssueNest</span>
        </a>
        <span className="topbar-label">A calmer way to track the work</span>
      </header>

      <section className="hero">
        <div>
          <p className="eyebrow">TEAM WORKSPACE</p>
          <h1>Keep every issue moving.</h1>
          <p className="hero-copy">
            Capture bugs, set priorities, and see what needs attention next.
          </p>
        </div>
        <div className="hero-tag">
          <span className="hero-dot" />
          Your project, in focus
        </div>
      </section>

      <section className="stats" aria-label="Issue summary">
        <article className="stat-card">
          <span className="stat-label">Showing</span>
          <strong>{issues.length}</strong>
          <span className="stat-detail">matching issues</span>
        </article>
        <article className="stat-card">
          <span className="stat-label">In progress</span>
          <strong>{openCount}</strong>
          <span className="stat-detail">still needs attention</span>
        </article>
        <article className="stat-card">
          <span className="stat-label">Completed</span>
          <strong>{doneCount}</strong>
          <span className="stat-detail">marked as done</span>
        </article>
        <article className="stat-card stat-card-highlight">
          <span className="stat-label">High priority</span>
          <strong>{highPriorityCount}</strong>
          <span className="stat-detail">worth a closer look</span>
        </article>
      </section>

      {(error || notice) && (
        <div
          className={`message ${error ? "message-error" : "message-success"}`}
          role={error ? "alert" : "status"}
        >
          {error || notice}
        </div>
      )}

      <section className="workspace">
        <aside className="form-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">{editingId ? "UPDATE ISSUE" : "NEW ENTRY"}</p>
              <h2>{editingId ? "Edit issue" : "Create an issue"}</h2>
            </div>
            <span className="panel-icon">{editingId ? "↗" : "+"}</span>
          </div>

          <form onSubmit={handleSubmit}>
            <label htmlFor="title">Issue title</label>
            <input
              id="title"
              name="title"
              value={form.title}
              onChange={updateForm}
              maxLength="120"
              placeholder="e.g. Sign-in button does not respond"
              required
            />

            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              value={form.description}
              onChange={updateForm}
              maxLength="1000"
              rows="4"
              placeholder="Add useful details, steps, or context..."
            />

            <div className="form-row">
              <div>
                <label htmlFor="priority">Priority</label>
                <select
                  id="priority"
                  name="priority"
                  value={form.priority}
                  onChange={updateForm}
                >
                  <option>Low</option>
                  <option>Medium</option>
                  <option>High</option>
                </select>
              </div>
              <div>
                <label htmlFor="status">Status</label>
                <select
                  id="status"
                  name="status"
                  value={form.status}
                  onChange={updateForm}
                >
                  <option>Open</option>
                  <option>In Progress</option>
                  <option>Done</option>
                </select>
              </div>
            </div>

            <button className="primary-button" type="submit" disabled={saving}>
              {saving
                ? "Saving..."
                : editingId
                  ? "Save changes"
                  : "Add issue"}
            </button>

            {editingId && (
              <button
                className="secondary-button"
                type="button"
                onClick={resetForm}
              >
                Cancel editing
              </button>
            )}
          </form>

          <p className="form-note">
            Keep titles short and clear. You can update the details at any time.
          </p>
        </aside>

        <section className="list-panel" aria-labelledby="issues-heading">
          <div className="list-heading">
            <div>
              <p className="eyebrow">OVERVIEW</p>
              <h2 id="issues-heading">Issues</h2>
            </div>
            <span className="result-count">{issues.length} results</span>
          </div>

          <div className="filters">
            <label className="search-box">
              <span aria-hidden="true">⌕</span>
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search issues"
                aria-label="Search issues"
              />
            </label>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              aria-label="Filter by status"
            >
              <option value="">All statuses</option>
              <option>Open</option>
              <option>In Progress</option>
              <option>Done</option>
            </select>

            <select
              value={priorityFilter}
              onChange={(event) => setPriorityFilter(event.target.value)}
              aria-label="Filter by priority"
            >
              <option value="">All priorities</option>
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>
          </div>

          {loading ? (
            <div className="empty-state">
              <span className="loader" />
              Loading issues...
            </div>
          ) : issues.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">◇</span>
              <h3>No issues found</h3>
              <p>Try a different filter or add your first issue.</p>
            </div>
          ) : (
            <div className="issue-list">
              {issues.map((issue) => (
                <article className="issue-card" key={issue._id}>
                  <div className="issue-main">
                    <div className="issue-meta">
                      <span className={`status-pill ${statusClass(issue.status)}`}>
                        <span className="pill-dot" />
                        {issue.status}
                      </span>
                      <span className={`priority-text ${issue.priority.toLowerCase()}`}>
                        {issue.priority} priority
                      </span>
                    </div>
                    <h3>{issue.title}</h3>
                    <p className="issue-description">
                      {issue.description || "No description provided."}
                    </p>
                    <span className="issue-date">
                      Created {formatDate(issue.createdAt)}
                    </span>
                  </div>
                  <div className="issue-actions">
                    <button
                      type="button"
                      onClick={() => startEditing(issue)}
                      aria-label={`Edit ${issue.title}`}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="delete-action"
                      onClick={() => handleDelete(issue)}
                      aria-label={`Delete ${issue.title}`}
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </section>

      <footer className="footer">
        <span>IssueNest</span>
        <span>Built for focused, practical teamwork.</span>
      </footer>
    </main>
  );
}