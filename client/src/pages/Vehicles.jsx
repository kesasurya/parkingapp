import { useCallback, useEffect, useState } from 'react';
import API from '../api/axiosConfig';
import './Vehicles.css';

const Vehicles = () => {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    plateNumber: '',
    vehicleType: 'car',
    color: '',
    model: '',
    isPrimary: false,
  });
  const [working, setWorking] = useState(false);

  const fetchVehicles = useCallback(async () => {
    try {
      setError('');
      setLoading(true);
      const { data } = await API.get('/vehicles');
      setVehicles(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load vehicles.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchVehicles();
  }, [fetchVehicles]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (working) return;

    try {
      setWorking(true);
      await API.post('/vehicles', form);
      setForm({ plateNumber: '', vehicleType: 'car', color: '', model: '', isPrimary: false });
      fetchVehicles();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add vehicle.');
    } finally {
      setWorking(false);
    }
  };

  const handleDelete = async (id) => {
    if (working) return;

    const confirmed = window.confirm('Remove this vehicle profile?');
    if (!confirmed) return;

    try {
      setWorking(true);
      await API.delete(`/vehicles/${id}`);
      fetchVehicles();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to remove vehicle.');
    } finally {
      setWorking(false);
    }
  };

  return (
    <div className="vehicles-page-wrapper">
      <div className="vehicles-container">
        <h1 className="vehicles-title">Vehicle Profiles</h1>
        <p className="vehicles-subtitle">Save your vehicles to speed up future checkouts and ticket checks.</p>

        <form onSubmit={handleSubmit} className="vehicle-form-card">
          <input
            className="vehicle-input"
            placeholder="Plate Number"
            value={form.plateNumber}
            onChange={(e) => setForm((prev) => ({ ...prev, plateNumber: e.target.value }))}
            required
          />
          <input
            className="vehicle-input"
            placeholder="Model"
            value={form.model}
            onChange={(e) => setForm((prev) => ({ ...prev, model: e.target.value }))}
          />
          <input
            className="vehicle-input"
            placeholder="Color"
            value={form.color}
            onChange={(e) => setForm((prev) => ({ ...prev, color: e.target.value }))}
          />
          <select
            className="vehicle-input"
            value={form.vehicleType}
            onChange={(e) => setForm((prev) => ({ ...prev, vehicleType: e.target.value }))}
          >
            <option value="car">Car</option>
            <option value="bike">Bike</option>
            <option value="suv">SUV</option>
            <option value="ev">EV</option>
            <option value="other">Other</option>
          </select>
          <label className="vehicle-checkbox">
            <input
              type="checkbox"
              checked={form.isPrimary}
              onChange={(e) => setForm((prev) => ({ ...prev, isPrimary: e.target.checked }))}
            />
            Set as primary vehicle
          </label>
          <button className="vehicle-btn" disabled={working} type="submit">
            {working ? 'Saving...' : 'Add Vehicle'}
          </button>
        </form>

        {error && <p className="vehicles-error">{error}</p>}

        {loading ? (
          <p className="vehicles-loading">Loading vehicles...</p>
        ) : vehicles.length === 0 ? (
          <p className="vehicles-empty">No vehicles added yet.</p>
        ) : (
          <div className="vehicle-list">
            {vehicles.map((vehicle) => (
              <div key={vehicle._id} className="vehicle-card">
                <div>
                  <h3>{vehicle.plateNumber}</h3>
                  <p>{vehicle.vehicleType.toUpperCase()} {vehicle.model ? `| ${vehicle.model}` : ''} {vehicle.color ? `| ${vehicle.color}` : ''}</p>
                  {vehicle.isPrimary && <span className="vehicle-primary">Primary</span>}
                </div>
                <button className="vehicle-delete" onClick={() => handleDelete(vehicle._id)} disabled={working}>
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Vehicles;
