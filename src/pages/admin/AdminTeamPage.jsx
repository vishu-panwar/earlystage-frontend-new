import { LogOut, ShieldCheck, UserCog } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchAdminTeamApi, revokeAdminTeamSessionsApi } from '../../api/adminProApi'
import { useMarketplace } from '../../hooks/useMarketplace'

export function AdminTeamPage() {
  const { showToast } = useMarketplace()
  const [team, setTeam] = useState([])
  const [busyId, setBusyId] = useState('')

  const load = useCallback(() => {
    fetchAdminTeamApi()
      .then((rows) => setTeam(rows))
      .catch(() => showToast('Could not load team accounts.', 'error'))
  }, [showToast])

  useEffect(() => {
    load()
  }, [load])

  const revoke = async (member) => {
    setBusyId(member.id)
    try {
      await revokeAdminTeamSessionsApi(member.id, 'Admin security rotation from Team & Access')
      showToast(`Revoked all active sessions for ${member.name}.`, 'success')
    } catch (err) {
      showToast(err.response?.data?.error || 'Could not revoke sessions.', 'error')
    } finally {
      setBusyId('')
    }
  }

  return (
    <div className="anim-in">
      <div className="ap-page-head">
        <div>
          <h1>Team &amp; Access</h1>
          <p>Review admin accounts with privileged MongoDB access and force-revoke active JWT sessions instantly.</p>
        </div>
        <Link to="/admin/users" className="ap-btn ap-btn-primary">
          <UserCog size={15} /> Manage roles in User Console
        </Link>
      </div>

      <section className="ap-card">
        <div className="ap-card-head">
          <h2><ShieldCheck size={17} color="#07805b" /> Privileged admin accounts ({team.length})</h2>
        </div>
        <div className="ap-table-wrap">
          <table className="ap-table">
            <thead>
              <tr>
                <th>Admin</th>
                <th>Auth</th>
                <th>Last device / location</th>
                <th>Status</th>
                <th>Session control</th>
              </tr>
            </thead>
            <tbody>
              {team.map((m) => (
                <tr key={m.id}>
                  <td>
                    <strong>{m.name}</strong>
                    <div style={{ fontSize: 12, color: 'var(--ap-muted)' }}>{m.maskedEmail}</div>
                  </td>
                  <td><span className="ap-pill blue">{m.authProvider}</span></td>
                  <td>
                    <div style={{ fontSize: 12.5 }}>{m.lastDevice}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--ap-muted)' }}>{m.lastLocation}</div>
                  </td>
                  <td><span className="ap-pill green">{m.accountStatus}</span></td>
                  <td>
                    <button
                      type="button"
                      className="ap-btn ap-btn-sm ap-btn-danger"
                      disabled={busyId === m.id}
                      onClick={() => revoke(m)}
                    >
                      <LogOut size={13} /> Revoke sessions
                    </button>
                  </td>
                </tr>
              ))}
              {!team.length && (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', padding: 26, color: 'var(--ap-muted)' }}>
                    No admin accounts found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
