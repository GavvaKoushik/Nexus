import { useEffect, useState } from 'react'
import './RiskDashboard.css'

type Org = { organizationId: number; name: string }
type Risk = { id: number; title: string; likelihood: string; impact: string; mitigationPlan: string | null }
type Incident = { id: number; title: string; severity: string; affectedSystem: string | null }

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const token = localStorage.getItem('nexus_token')
  const response = await fetch(`/api${path}`, { ...init, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) } })
  if (!response.ok) throw new Error(`Request failed (${response.status})`)
  return response.json() as Promise<T>
}

export default function RiskDashboard() {
  const [orgs, setOrgs] = useState<Org[]>([]); const [orgId, setOrgId] = useState<number | null>(null)
  const [risks, setRisks] = useState<Risk[]>([]); const [incidents, setIncidents] = useState<Incident[]>([]); const [error, setError] = useState('')
  const load = async (id: number) => { try { const [r, i] = await Promise.all([request<Risk[]>(`/organizations/${id}/risks`), request<Incident[]>(`/organizations/${id}/incidents`)]); setRisks(r); setIncidents(i); setError('') } catch { setError('Could not load security records. Sign in and select an organization first.') } }
  useEffect(() => { if (!localStorage.getItem('nexus_token')) return; request<Org[]>('/organizations/my').then(data => { setOrgs(data); if (data[0]) setOrgId(data[0].organizationId) }).catch(() => setError('Sign in to use the security workflow.')) }, [])
  useEffect(() => { if (orgId) load(orgId) }, [orgId])
  const logRisk = async () => { if (!orgId) return; const title = prompt('Risk title'); if (!title) return; const likelihood = prompt('Likelihood: LOW, MEDIUM, or HIGH', 'MEDIUM'); const impact = prompt('Impact: LOW, MEDIUM, or HIGH', 'MEDIUM'); if (!likelihood || !impact) return; const mitigationPlan = prompt('Mitigation plan (optional)') || ''; try { await request(`/organizations/${orgId}/risks`, { method: 'POST', body: JSON.stringify({ title, likelihood: likelihood.toUpperCase(), impact: impact.toUpperCase(), mitigationPlan }) }); load(orgId) } catch { setError('Risk could not be saved. Use LOW, MEDIUM, or HIGH.') } }
  const logIncident = async () => { if (!orgId) return; const title = prompt('Incident title'); if (!title) return; const severity = prompt('Severity: LOW, MEDIUM, HIGH, or CRITICAL', 'MEDIUM'); if (!severity) return; const affectedSystem = prompt('Affected system (optional)') || ''; try { await request(`/organizations/${orgId}/incidents`, { method: 'POST', body: JSON.stringify({ title, severity: severity.toUpperCase(), affectedSystem }) }); load(orgId) } catch { setError('Incident could not be saved. Use LOW, MEDIUM, HIGH, or CRITICAL.') } }
  return <section className="security-dashboard"><div className="security-heading"><div><span>INTERVIEW DEMO MODULE</span><h2>Risk & incident tracker</h2><p>Simple operational records with ownership-ready mitigation context.</p></div><div className="security-actions"><select value={orgId ?? ''} onChange={e => setOrgId(Number(e.target.value))}><option value="">Select organization</option>{orgs.map(org => <option key={org.organizationId} value={org.organizationId}>{org.name}</option>)}</select><button onClick={logRisk} disabled={!orgId}>+ Log risk</button><button onClick={logIncident} disabled={!orgId}>+ Log incident</button></div></div>{error && <p className="security-error">{error}</p>}<div className="security-grid"><div><h3>Open risks <b>{risks.length}</b></h3>{risks.length ? risks.map(risk => <article key={risk.id}><em className={risk.impact.toLowerCase()}>{risk.impact} impact</em><h4>{risk.title}</h4><p>Likelihood: {risk.likelihood}</p>{risk.mitigationPlan && <p>Mitigation: {risk.mitigationPlan}</p>}</article>) : <p className="empty-record">No risks logged.</p>}</div><div><h3>Open incidents <b>{incidents.length}</b></h3>{incidents.length ? incidents.map(incident => <article key={incident.id}><em className={incident.severity.toLowerCase()}>{incident.severity}</em><h4>{incident.title}</h4><p>{incident.affectedSystem || 'Affected system not specified'}</p></article>) : <p className="empty-record">No incidents logged.</p>}</div></div></section>
}
