import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ParcelCard from '../components/ParcelCard';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    async function fetchMyParcels() {
      setLoading(true);
      setError('');

      try {
        const response = await fetch(`${API_URL}/api/v1/parcels/my`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.status === 401) {
          logout();
          navigate('/');
          return;
        }

        if (!response.ok) {
          throw new Error('Failed to load parcels');
        }

        const data = await response.json();
        setParcels(data.parcels || []);
      } catch (err) {
        setError('Unable to load your parcels. Please try again.');
      } finally {
        setLoading(false);
      }
    }

    fetchMyParcels();
  }, [token, logout, navigate]);

  async function handleCancel(trackingId) {
    const targetParcel = parcels.find((p) => p.trackingId === trackingId);
    if (!targetParcel) return;

    try {
      const response = await fetch(`${API_URL}/api/v1/parcels/${targetParcel._id}/cancel`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await response.json();
      if (!response.ok) {
        setError(data.message || 'Unable to cancel parcel.');
        return;
      }

      // Update only the cancelled parcel in state from the server response
      setParcels((prevParcels) =>
        prevParcels.map((p) => (p._id === data.parcel._id ? data.parcel : p))
      );
    } catch (err) {
      setError('Unable to cancel parcel. Please try again.');
    }
  }

  // Client-side filter derived at render time (no extra API call)
  const filteredParcels =
    statusFilter === 'All'
      ? parcels
      : parcels.filter((parcel) => parcel.status === statusFilter);

  return (
    <div className="container">
      <div className="toolbar">
        <h1 className="page-title" style={{ marginBottom: 0 }}>
          My Parcels
        </h1>

        <div>
          <label htmlFor="statusFilter" style={{ marginRight: '0.5rem', fontWeight: 600 }}>
            Filter by status:
          </label>
          <select
            id="statusFilter"
            className="filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All</option>
            <option value="booked">booked</option>
            <option value="in-transit">in-transit</option>
            <option value="out-for-delivery">out-for-delivery</option>
            <option value="delivered">delivered</option>
            <option value="cancelled">cancelled</option>
          </select>
        </div>
      </div>

      {loading && <p>Loading your parcels...</p>}
      {!loading && error && <div className="alert-error">{error}</div>}

      {!loading && !error && filteredParcels.length === 0 && (
        <div className="card">
          <p>No parcels found for the selected filter.</p>
        </div>
      )}

      {!loading && !error && filteredParcels.length > 0 && (
        <div className="parcel-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default MyParcelsPage;
