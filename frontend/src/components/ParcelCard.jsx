const STATUS_COLORS = {
  booked: 'blue',
  'in-transit': 'orange',
  'out-for-delivery': 'purple',
  delivered: 'green',
  cancelled: 'grey',
};

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const badgeColor = STATUS_COLORS[status] || 'grey';

  return (
    <article className="parcel-card">
      <div className="parcel-header">
        <div>
          <div className="tracking-id">{trackingId}</div>
        </div>
        <div className="parcel-tags">
          {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}
          <span className="badge">
            <span className="badge-dot" style={{ backgroundColor: badgeColor }} />
            {status}
          </span>
        </div>
      </div>

      <div className="parcel-meta">
        <div className="meta-item">
          <span className="meta-label">Destination</span>
          <span className="meta-value">{destinationCity}</span>
        </div>
        <div className="meta-item">
          <span className="meta-label">Weight</span>
          <span className="meta-value">{weightKg} kg</span>
        </div>
        <div className="meta-item">
          <span className="meta-label">Service</span>
          <span className="meta-value">{serviceType}</span>
        </div>
        <div className="meta-item">
          <span className="meta-label">Charge</span>
          <span className="meta-value">₹{charge}</span>
        </div>
      </div>

      {status === 'booked' && (
        <div className="parcel-footer">
          <button
            type="button"
            className="btn btn-danger-outline btn-sm"
            onClick={() => onCancel(trackingId)}
          >
            Cancel
          </button>
        </div>
      )}
    </article>
  );
}
