import { useEffect, useState } from "react";

function App() {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

  const [students, setStudents] = useState([]);
  const [form, setForm] = useState({ firstname: "", lastname: "", age: "" });
  const [editingId, setEditingId] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  
  useEffect(() => {
    const fetchStudents = async () => {
      const res = await fetch(`${API_BASE_URL}/students`);
      const data = await res.json();
      setStudents(data);
    };
    fetchStudents();
  }, [API_BASE_URL]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (editingId) {
      const res = await fetch(`${API_BASE_URL}/students/${editingId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const updated = await res.json();

      setStudents((prev) =>
        prev.map((s) => (s.id === editingId ? updated : s))
      );
      setEditingId(null);
    } else {
      const res = await fetch(`${API_BASE_URL}/students`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const newStudent = await res.json();

      setStudents((prev) => [...prev, newStudent]);
    }

    setForm({ firstname: "", lastname: "", age: "" });
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    await fetch(`${API_BASE_URL}/students/${deleteId}`, { method: "DELETE" });
    setStudents((prev) => prev.filter((s) => s.id !== deleteId));
    setDeleteId(null);
  };

  const handleEdit = (student) => {
    setForm({
      firstname: student.firstname,
      lastname: student.lastname,
      age: student.age,
    });
    setEditingId(student.id);
  };

  const handleViewDetails = async (id) => {
    const res = await fetch(`${API_BASE_URL}/students/${id}`);
    if (res.ok) {
      const data = await res.json();
      setSelectedStudent(data);
    } else {
      setSelectedStudent(null);
    }
  };

  return (
    <div className="container">
      <h1>Étudiants</h1>

      <form onSubmit={handleSubmit} className="form">
        <input
          type="text"
          placeholder="Prénom"
          value={form.firstname}
          onChange={(e) => setForm({ ...form, firstname: e.target.value })}
          required
        />
        <input
          type="text"
          placeholder="Nom"
          value={form.lastname}
          onChange={(e) => setForm({ ...form, lastname: e.target.value })}
        />
        <input
          type="number"
          placeholder="Âge"
          value={form.age}
          onChange={(e) => setForm({ ...form, age: e.target.value })}
          required
        />
        <button type="submit">
          {editingId ? "Mettre à jour" : "Ajouter"}
        </button>
      </form>

      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Prénom</th>
            <th>Nom</th>
            <th>Âge</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {students.length === 0 ? (
            <tr>
              <td colSpan={5}>Aucun étudiant trouvé.</td>
            </tr>
          ) : (
            students.map((s) => (
              <tr key={s.id}>
                <td>{s.id}</td>
                <td
                  className="clickable"
                  onClick={() => handleViewDetails(s.id)}
                >
                  {s.firstname}
                </td>
                <td>{s.lastname}</td>
                <td>{s.age}</td>
                <td>
                  <button onClick={() => handleEdit(s)}>✏️</button>
                  <button onClick={() => setDeleteId(s.id)}>🗑️</button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {selectedStudent && (
        <div className="modal-overlay" onClick={() => setSelectedStudent(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Détails Étudiant</h2>
            <p>
              <b>ID :</b> {selectedStudent.id}
            </p>
            <p>
              <b>Prénom :</b> {selectedStudent.firstname}
            </p>
            <p>
              <b>Nom :</b> {selectedStudent.lastname}
            </p>
            <p>
              <b>Âge :</b> {selectedStudent.age}
            </p>
            <button
              className="close-btn"
              onClick={() => setSelectedStudent(null)}
            >
              Fermer
            </button>
          </div>
        </div>
      )}

      {deleteId && (
        <div className="modal-overlay" onClick={() => setDeleteId(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Confirmation</h2>
            <p>Voulez-vous vraiment supprimer cet étudiant ?</p>
            <div className="modal-actions">
              <button className="btn cancel" onClick={() => setDeleteId(null)}>
                Annuler
              </button>
              <button className="btn delete" onClick={confirmDelete}>
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
