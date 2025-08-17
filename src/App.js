import React, { useState, useEffect, useCallback } from 'react';

// Constante para la URL de tu API de Python.
// Asegúrate de que tu backend de Flask esté corriendo en este puerto.
const API_URL = 'http://127.0.0.1:5001/api/actividades';

// Estilos CSS en un objeto para mantener todo en un solo archivo.
const styles = {
  body: {
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    backgroundColor: '#f0f2f5',
    color: '#1c1e21',
    margin: 0,
    padding: '20px',
  },
  container: {
    maxWidth: '900px',
    margin: 'auto',
    backgroundColor: '#fff',
    padding: '30px',
    borderRadius: '12px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
  },
  h1: { color: '#0056b3', borderBottom: '2px solid #0056b3', paddingBottom: '10px' },
  h2: { color: '#333', marginTop: '30px' },
  form: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '30px' },
  formGroup: { display: 'flex', flexDirection: 'column' },
  label: { fontWeight: 'bold', marginBottom: '5px' },
  input: { padding: '10px', borderRadius: '6px', border: '1px solid #ddd', fontSize: '16px' },
  button: { 
    backgroundColor: '#007bff', color: 'white', padding: '12px 15px', border: 'none', 
    borderRadius: '6px', cursor: 'pointer', fontSize: '16px', gridColumn: '1 / -1',
    transition: 'background-color 0.2s'
  },
  buttonDelete: { 
    backgroundColor: '#dc3545', color: 'white', fontSize: '12px', padding: '6px 12px', 
    border: 'none', borderRadius: '6px', cursor: 'pointer',
    transition: 'background-color 0.2s'
  },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { backgroundColor: '#f8f9fa', textAlign: 'left', padding: '12px', borderBottom: '2px solid #dee2e6' },
  td: { textAlign: 'left', padding: '12px', borderBottom: '1px solid #ddd' },
  loading: { textAlign: 'center', fontSize: '18px', padding: '50px' },
  error: { textAlign: 'center', fontSize: '18px', padding: '50px', color: 'red' },
};

function App() {
  // --- ESTADOS ---
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Estado para el formulario
  const [formData, setFormData] = useState({
    descripcion: '',
    fecha_inicio: '',
    hora: '',
    telefono: '',
    tipo_recurrencia: 'Una vez',
    valor_recurrencia: ''
  });

  // --- EFECTOS Y MANEJO DE DATOS ---

  // Función para obtener las actividades de la API
  const fetchActivities = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(API_URL);
      if (!response.ok) {
        throw new Error('La respuesta de la red no fue exitosa.');
      }
      const data = await response.json();
      setActivities(data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // useEffect para llamar a fetchActivities cuando el componente se monta
  useEffect(() => {
    fetchActivities();
  }, [fetchActivities]);

  // --- MANEJADORES DE EVENTOS ---

  // Maneja los cambios en los inputs del formulario
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Maneja el envío del formulario para agregar una nueva actividad
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Preparar los datos para enviar
    const postData = { ...formData };
    if (postData.tipo_recurrencia === 'Una vez' || postData.tipo_recurrencia === 'Anual') {
      postData.valor_recurrencia = null;
    }

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(postData),
      });
      if (!response.ok) {
        throw new Error('Error al agregar la actividad.');
      }
      // Limpiar formulario y recargar la lista
      setFormData({
        descripcion: '', fecha_inicio: '', hora: '', telefono: '',
        tipo_recurrencia: 'Una vez', valor_recurrencia: ''
      });
      fetchActivities();
    } catch (err) {
      setError(err.message);
    }
  };

  // Maneja la eliminación de una actividad
  const handleDelete = async (id) => {
    if (window.confirm(`¿Seguro que quieres eliminar la actividad ID: ${id}?`)) {
      try {
        const response = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
        if (!response.ok) {
          throw new Error('Error al eliminar la actividad.');
        }
        fetchActivities(); // Recargar la lista
      } catch (err) {
        setError(err.message);
      }
    }
  };

  // --- RENDERIZADO ---

  if (loading) return <div style={styles.loading}>Cargando actividades...</div>;
  if (error) return <div style={styles.error}>Error: {error}</div>;

  return (
    <div style={styles.body}>
      <div style={styles.container}>
        <h1 style={styles.h1}>🤖 Gestor de Recordatorios</h1>
        
        <h2 style={styles.h2}>Agregar Nueva Actividad</h2>
        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={{ ...styles.formGroup, gridColumn: '1 / -1' }}>
            <label htmlFor="descripcion" style={styles.label}>Descripción:</label>
            <input type="text" id="descripcion" name="descripcion" value={formData.descripcion} onChange={handleInputChange} style={styles.input} required />
          </div>
          <div style={styles.formGroup}>
            <label htmlFor="fecha_inicio" style={styles.label}>Fecha Inicio:</label>
            <input type="date" id="fecha_inicio" name="fecha_inicio" value={formData.fecha_inicio} onChange={handleInputChange} style={styles.input} required />
          </div>
          <div style={styles.formGroup}>
            <label htmlFor="hora" style={styles.label}>Hora (HH:MM):</label>
            <input type="time" id="hora" name="hora" value={formData.hora} onChange={handleInputChange} style={styles.input} required />
          </div>
          <div style={styles.formGroup}>
            <label htmlFor="telefono" style={styles.label}>Teléfono:</label>
            <input type="text" id="telefono" name="telefono" value={formData.telefono} onChange={handleInputChange} style={styles.input} placeholder="+504..." required />
          </div>
          <div style={styles.formGroup}>
            <label htmlFor="tipo_recurrencia" style={styles.label}>Recurrencia:</label>
            <select id="tipo_recurrencia" name="tipo_recurrencia" value={formData.tipo_recurrencia} onChange={handleInputChange} style={styles.input}>
              <option value="Una vez">Una vez</option>
              <option value="Semanal">Semanal</option>
              <option value="Mensual">Mensual</option>
              <option value="Anual">Anual</option>
            </select>
          </div>
          {(formData.tipo_recurrencia === 'Semanal' || formData.tipo_recurrencia === 'Mensual') && (
            <div style={styles.formGroup}>
              <label htmlFor="valor_recurrencia" style={styles.label}>
                {formData.tipo_recurrencia === 'Semanal' ? 'Día de la semana:' : 'Día del mes:'}
              </label>
              <input type="text" id="valor_recurrencia" name="valor_recurrencia" value={formData.valor_recurrencia} onChange={handleInputChange} style={styles.input} placeholder={formData.tipo_recurrencia === 'Semanal' ? 'Ej: Lunes' : 'Ej: 15'} />
            </div>
          )}
          <button type="submit" style={styles.button}>Agregar Actividad</button>
        </form>

        <h2 style={styles.h2}>Actividades Programadas</h2>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>ID</th>
              <th style={styles.th}>Descripción</th>
              <th style={styles.th}>Inicio</th>
              <th style={styles.th}>Hora</th>
              <th style={styles.th}>Recurrencia</th>
              <th style={styles.th}>Acción</th>
            </tr>
          </thead>
          <tbody>
            {activities.map((act) => (
              <tr key={act.id}>
                <td style={styles.td}>{act.id}</td>
                <td style={styles.td}>{act.descripcion}</td>
                <td style={styles.td}>{act.fecha_inicio}</td>
                <td style={styles.td}>{act.hora}</td>
                <td style={styles.td}>
                  {act.tipo_recurrencia} {act.valor_recurrencia ? `(${act.valor_recurrencia})` : ''}
                </td>
                <td style={styles.td}>
                  <button onClick={() => handleDelete(act.id)} style={styles.buttonDelete}>Eliminar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default App;

