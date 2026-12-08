import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function AgentPanel() {
  const [hubs, setHubs] = useState([]);
  const [parcelId, setParcelId] = useState('');
  const [nextStatus, setNextStatus] = useState('in-transit');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const { token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchHubs() {
      try {
        const res = await fetch(`${API_URL}/api/v1/hubs`);
        const data = await res.json();
        if (res.ok) {
          setHubs(data.hubs || []);
        }
      } catch (err) {
        setError('Unable to load hubs.');
      }
    }
    fetchHubs();
  }, []);

  async function handleToggleHub(hubId) {
    setError('');
    setMessage('');
    try {
      const res = await fetch(`${API_URL}/api/v1/hubs/${hubId}`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Failed to update hub.');
        return;
      }

      setHubs((prev) => prev.map((h) => (h._id === data.hub._id ? data.hub : h)));
      setMessage(data.message);
    } catch (err) {
      setError('Network error while updating hub.');
    }
  }

  async function handleAdvanceStatus(e) {
    e.preventDefault();
    setError('');
    setMessage('');

    try {
      const res = await fetch(`${API_URL}/api/v1/parcels/${parcelId.trim()}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Failed to update parcel status.');
        return;
      }

      setMessage(
        `Parcel ${data.parcel.trackingId} status updated to "${data.parcel.status}".`
      );
      setParcelId('');
    } catch (err) {
      setError('Network error while updating parcel status.');
    }
  }

  return (
    <main className="container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Agent Operations Panel</h1>
          <p className="page-subtitle">
            Manage hub availability and advance parcel delivery stages.
          </p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <div className="card">
        <h2 className="card-title">Manage Hubs</h2>
        <p className="card-description">
          Toggling a hub updates MongoDB and invalidates the cached hub list.
        </p>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Hub Name</th>
                <th>City</th>
                <th>Pincode</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {hubs.map((hub) => (
                <tr key={hub._id}>
                  <td>{hub.name}</td>
                  <td>{hub.city}</td>
                  <td>{hub.pincode}</td>
                  <td>
                    <span
                      className={`status-pill ${
                        hub.isOperational ? 'status-pill-ok' : 'status-pill-off'
                      }`}
                    >
                      {hub.isOperational ? 'Operational' : 'Non-Operational'}
                    </span>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => handleToggleHub(hub._id)}
                    >
                      Toggle Status
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <h2 className="card-title">Update Parcel Status</h2>
        <p className="card-description">
          Advance a parcel to its immediate next stage (booked → in-transit → out-for-delivery → delivered).
        </p>
        <form onSubmit={handleAdvanceStatus}>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="parcelId">Parcel MongoDB ID</label>
              <input
                id="parcelId"
                type="text"
                placeholder="Paste parcel _id"
                value={parcelId}
                onChange={(e) => setParcelId(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="nextStatus">Next Status</label>
              <select
                id="nextStatus"
                value={nextStatus}
                onChange={(e) => setNextStatus(e.target.value)}
              >
                <option value="in-transit">in-transit</option>
                <option value="out-for-delivery">out-for-delivery</option>
                <option value="delivered">delivered</option>
              </select>
            </div>
          </div>

          <button type="submit" className="btn btn-primary">
            Update Status
          </button>
        </form>
      </div>
    </main>
  );
}
