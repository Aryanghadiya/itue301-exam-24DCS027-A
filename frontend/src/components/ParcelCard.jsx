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
    <div className="parcel-card">
      <div className="parcel-header">
        <span className="tracking-id">{trackingId}</span>
        <span className="badge" style={{ backgroundColor: badgeColor }}>
          {status}
        </span>
      </div>

      {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}

      <p>
        <strong>Destination:</strong> {destinationCity}
      </p>
      <p>
        <strong>Weight:</strong> {weightKg} kg
      </p>
      <p>
        <strong>Service:</strong> {serviceType}
      </p>
      <p>
        <strong>Charge:</strong> ₹{charge}
      </p>

      {status === 'booked' && (
        <button
          type="button"
          className="btn btn-danger"
          onClick={() => onCancel(trackingId)}
        >
          Cancel
        </button>
      )}
    </div>
  );
}
