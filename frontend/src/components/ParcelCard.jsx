const STATUS_COLOR_MAP = {
  booked: '#2563eb',            // blue
  'in-transit': '#ea580c',      // orange
  'out-for-delivery': '#9333ea', // purple
  delivered: '#16a34a',         // green
  cancelled: '#6b7280',         // grey
};

function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const badgeColor = STATUS_COLOR_MAP[status] || '#6b7280';

  return (
    <div className="parcel-card">
      <div className="parcel-card-header">
        <span className="tracking-id">{trackingId}</span>
        {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}
      </div>

      <div className="badge-row">
        <span className="status-pill" style={{ backgroundColor: badgeColor }}>
          {status}
        </span>
      </div>

      <div className="parcel-detail">
        <strong>Destination:</strong> {destinationCity}
      </div>
      <div className="parcel-detail">
        <strong>Weight:</strong> {weightKg} kg
      </div>
      <div className="parcel-detail">
        <strong>Service:</strong> {serviceType}
      </div>
      <div className="parcel-detail">
        <strong>Charge:</strong> ₹{charge}
      </div>

      {status === 'booked' && (
        <button
          type="button"
          className="btn-cancel"
          onClick={() => onCancel(trackingId)}
        >
          Cancel
        </button>
      )}
    </div>
  );
}

export default ParcelCard;
