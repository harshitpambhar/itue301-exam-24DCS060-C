function AgentPanel() {
  return (
    <div className="container">
      <div className="card">
        <h1 className="page-title">Agent Operations Panel</h1>
        <p style={{ color: '#475569', marginBottom: '1rem' }}>
          Welcome, Delivery Agent. This lazy-loaded panel is reserved for updating parcel
          delivery statuses (booked &rarr; in-transit &rarr; out-for-delivery &rarr; delivered)
          and toggling hub operational availability.
        </p>
        <div className="estimate-box">
          Status Update Workspace (Placeholder for agent dispatch actions)
        </div>
      </div>
    </div>
  );
}

export default AgentPanel;
