import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function BookParcelPage() {
  const [hubs, setHubs] = useState([]);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('1');
  const [serviceType, setServiceType] = useState('standard');

  const [bookedTrackingId, setBookedTrackingId] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    async function loadHubs() {
      try {
        const res = await fetch(`${API_URL}/api/v1/hubs`);
        const data = await res.json();
        if (res.ok && Array.isArray(data.hubs)) {
          setHubs(data.hubs);
          const firstOperational = data.hubs.find((h) => h.isOperational);
          if (firstOperational) {
            setOriginHubId(firstOperational._id);
          }
        }
      } catch (err) {
        setError('Unable to load origin hubs.');
      }
    }
    loadHubs();
  }, []);

  // Calculate estimated charge directly during render (no separate state)
  const numericWeight = parseFloat(weightKg) || 0;
  const baseCharge = 50 + 20 * numericWeight;
  const estimatedCharge = Math.round(
    serviceType === 'express' ? baseCharge * 1.5 : baseCharge
  );

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setBookedTrackingId('');
    setSubmitting(true);

    try {
      const res = await fetch(`${API_URL}/api/v1/parcels`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          originHubId,
          destinationCity,
          weightKg: Number(weightKg),
          serviceType,
        }),
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Failed to book parcel.');
        return;
      }

      setBookedTrackingId(data.parcel.trackingId);
      setDestinationCity('');
      setWeightKg('1');
      setServiceType('standard');
    } catch (err) {
      setError('Network error while booking parcel.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="container container-medium">
      <div className="page-header">
        <div>
          <h1 className="page-title">Book a Parcel</h1>
          <p className="page-subtitle">
            Select an operational origin hub and calculate shipping charges live.
          </p>
        </div>
      </div>

      <div className="card">
        {error && <div className="alert alert-error">{error}</div>}
        {bookedTrackingId && (
          <div className="alert alert-success">
            Parcel booked successfully. Tracking ID: <strong>{bookedTrackingId}</strong>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="originHub">Origin Hub</label>
            <select
              id="originHub"
              value={originHubId}
              onChange={(e) => setOriginHubId(e.target.value)}
              required
            >
              <option value="">Select an origin hub</option>
              {hubs.map((hub) => (
                <option key={hub._id} value={hub._id} disabled={!hub.isOperational}>
                  {hub.name} ({hub.city}) {!hub.isOperational ? '— Non-Operational' : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="destinationCity">Destination City</label>
            <input
              id="destinationCity"
              type="text"
              placeholder="e.g., Mumbai"
              value={destinationCity}
              onChange={(e) => setDestinationCity(e.target.value)}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="weightKg">Weight (kg)</label>
              <input
                id="weightKg"
                type="number"
                step="0.1"
                min="0.1"
                max="30"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="serviceType">Service Type</label>
              <select
                id="serviceType"
                value={serviceType}
                onChange={(e) => setServiceType(e.target.value)}
              >
                <option value="standard">Standard</option>
                <option value="express">Express (1.5x)</option>
              </select>
            </div>
          </div>

          <div className="estimate-box">
            <span className="estimate-label">Estimated Charge</span>
            <span className="estimate-value">₹{estimatedCharge}</span>
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
            {submitting ? 'Booking parcel...' : 'Book Parcel'}
          </button>
        </form>
      </div>
    </main>
  );
}
