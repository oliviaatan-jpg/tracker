import { useEffect, useState } from 'react'
import { supabase } from './supabaseClient'

const STATUSES = ["Pending", "Brief", "Scripting", "Generating / Editing", "Review", "Delivered"]
const CLIENTS = ["CNPF", "Corporate Solutions", "Transfer Solutions", "SME"]

function slateId(index) {
  return "SC" + String(index + 1).padStart(2, "0")
}

function isDueSoon(dateStr) {
  if (!dateStr) return false
  const due = new Date(dateStr)
  const diff = (due - new Date()) / (1000 * 60 * 60 * 24)
  return diff >= 0 && diff <= 7
}

function formatDue(dateStr) {
  if (!dateStr) return "No due date"
  const d = new Date(dateStr)
  return "DUE " + d.toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit" })
}

export default function App() {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalProject, setModalProject] = useState(undefined) // undefined = closed, null = new, object = edit

  async function fetchProjects() {
    const { data, error } = await supabase
      .from('video_projects')
      .select('*')
      .order('created_at', { ascending: true })
    if (!error) setProjects(data || [])
    setLoading(false)
  }

  useEffect(() => {
    fetchProjects()
    const channel = supabase
      .channel('video_projects_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'video_projects' }, () => {
        fetchProjects()
      })
      .subscribe()
    return () => supabase.removeChannel(channel)
  }, [])

  async function saveProject(data, existing) {
    if (existing) {
      await supabase.from('video_projects').update(data).eq('id', existing.id)
    } else {
      await supabase.from('video_projects').insert(data)
    }
    setModalProject(undefined)
    fetchProjects()
  }

  async function deleteProject(id) {
    await supabase.from('video_projects').delete().eq('id', id)
    setModalProject(undefined)
    fetchProjects()
  }

  if (loading) {
    return <div className="app"><p style={{ color: 'var(--text-muted)', fontFamily: 'IBM Plex Mono, monospace' }}>Loading board…</p></div>
  }

  return (
    <div className="app">
      <div className="topbar">
        <div className="brand-mark">
          <svg width="34" height="34" viewBox="0 0 40 40" fill="none">
            <rect x="4" y="14" width="32" height="22" rx="2" fill="#242019" stroke="#4a4235" />
            <path d="M4 14 L10 6 L16 14 Z" fill="#b8562f" opacity="0.85" />
            <path d="M14 14 L20 6 L26 14 Z" fill="#f2ede4" opacity="0.15" />
            <path d="M24 14 L30 6 L36 14 Z" fill="#b8562f" opacity="0.85" />
            <line x1="10" y1="22" x2="30" y2="22" stroke="#4a4235" strokeWidth="1" />
          </svg>
          <div className="brand-text">
            <h1>Production board</h1>
            <p>{projects.length} projects · {projects.filter(p => p.status !== "Delivered").length} in progress · public board</p>
          </div>
        </div>
        <button className="new-btn" onClick={() => setModalProject(null)}>+ New project</button>
      </div>

      <div className="board">
        {STATUSES.map(status => {
          const items = projects.filter(p => p.status === status)
          return (
            <section className="column" key={status}>
              <div className="column-header">
                <span className="column-title">{status}</span>
                <span className="column-count">{items.length}</span>
              </div>
              <div className="column-cards">
                {items.length === 0 && <div className="empty-col">Nothing here</div>}
                {items.map(p => {
                  const idx = projects.findIndex(x => x.id === p.id)
                  return (
                    <article className="card" key={p.id} onClick={() => setModalProject(p)}>
                      <div className="card-top">
                        <span className="slate-id">{slateId(idx)}</span>
                        <span className="card-actions">
                          <button onClick={(e) => { e.stopPropagation(); if (confirm("Delete this project?")) deleteProject(p.id) }}>✕</button>
                        </span>
                      </div>
                      <h3 className="card-title">{p.title}</h3>
                      <div className="card-tags">
                        <span className="tag client">{p.client || "—"}</span>
                        <span className="tag type">{p.type || "—"}</span>
                      </div>
                      <div className={`card-due ${isDueSoon(p.due) ? "soon" : ""}`}>{formatDue(p.due)}</div>
                    </article>
                  )
                })}
              </div>
            </section>
          )
        })}
      </div>

      {modalProject !== undefined && (
        <ProjectModal
          existing={modalProject}
          onClose={() => setModalProject(undefined)}
          onSave={(data) => saveProject(data, modalProject)}
          onDelete={modalProject ? () => deleteProject(modalProject.id) : null}
        />
      )}
    </div>
  )
}

function ProjectModal({ existing, onClose, onSave, onDelete }) {
  const [title, setTitle] = useState(existing?.title || '')
  const [client, setClient] = useState(existing?.client || CLIENTS[0])
  const [type, setType] = useState(existing?.type || '')
  const [status, setStatus] = useState(existing?.status || STATUSES[0])
  const [due, setDue] = useState(existing?.due || '')
  const [notes, setNotes] = useState(existing?.notes || '')

  function handleSave() {
    if (!title.trim()) return
    onSave({ title: title.trim(), client, type: type.trim(), status, due: due || null, notes: notes.trim() })
  }

  return (
    <div className="overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className="modal">
        <h2>{existing ? "Edit project" : "New project"}</h2>
        <div className="field">
          <label>Title</label>
          <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Project name" />
        </div>
        <div className="field-row">
          <div className="field">
            <label>Client</label>
            <select value={client} onChange={e => setClient(e.target.value)}>
              {CLIENTS.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="field">
            <label>Type</label>
            <input value={type} onChange={e => setType(e.target.value)} placeholder="e.g. Brand film" />
          </div>
        </div>
        <div className="field-row">
          <div className="field">
            <label>Status</label>
            <select value={status} onChange={e => setStatus(e.target.value)}>
              {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="field">
            <label>Due date</label>
            <input type="date" value={due || ''} onChange={e => setDue(e.target.value)} />
          </div>
        </div>
        <div className="field">
          <label>Notes</label>
          <textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Optional notes" />
        </div>
        <div className="modal-actions">
          <div>{existing && <button className="delete-link" onClick={onDelete}>Delete project</button>}</div>
          <div className="modal-btns">
            <button className="btn-secondary" onClick={onClose}>Cancel</button>
            <button className="btn-primary" onClick={handleSave}>{existing ? "Save" : "Add"}</button>
          </div>
        </div>
      </div>
    </div>
  )
}
