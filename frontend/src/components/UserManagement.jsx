import React, { useEffect, useState } from "react";
import { usersAPI } from "../services/usersAPI";
import "./UserManagement.css";

const emptyForm = {
  name: "",
  email: "",
  password: "",
  role: "viewer",
  lab_id: "",
  phone: "",
  status: 1
};

function UserManagement() {
  const [users, setUsers] = useState([]);
  const [laboratories, setLaboratories] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  const loadUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await usersAPI.getAll();
      setUsers(data || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load users.");
    } finally {
      setLoading(false);
    }
  };

  const loadLaboratories = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/laboratories");
      const result = await response.json();

      if (result.success) {
        setLaboratories(result.data || []);
      }
    } catch (err) {
      console.error("Unable to load laboratories:", err);
    }
  };

  useEffect(() => {
    loadUsers();
    loadLaboratories();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const openAddForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
    setError("");
  };

  const openEditForm = (user) => {
    setEditingId(user.user_id);

    setForm({
      name: user.name || "",
      email: user.email || "",
      password: "",
      role: user.role || "viewer",
      lab_id: user.lab_id || "",
      phone: user.phone || "",
      status: Number(user.status) ? 1 : 0
    });

    setShowForm(true);
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");

      const payload = {
        name: form.name.trim(),
        email: form.email.trim(),
        role: form.role,
        lab_id: form.lab_id || null,
        phone: form.phone.trim(),
        status: Number(form.status)
      };

      if (editingId) {
        await usersAPI.update(editingId, payload);
      } else {
        await usersAPI.create({
          ...payload,
          password: form.password
        });
      }

      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm);

      await loadUsers();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save user."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (user) => {
    if (!window.confirm(`Delete user "${user.name}"?`)) {
      return;
    }

    try {
      setError("");
      await usersAPI.delete(user.user_id);
      await loadUsers();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete user."
      );
    }
  };

  const filteredUsers = users.filter((user) => {
    const query = search.toLowerCase();

    return (
      (user.name || "").toLowerCase().includes(query) ||
      (user.email || "").toLowerCase().includes(query) ||
      (user.role || "").toLowerCase().includes(query) ||
      (user.lab_name || "").toLowerCase().includes(query)
    );
  });

  return (
    <div className="users-page">
      <div className="users-heading">
        <div>
          <h2>User Management</h2>
          <p>Manage IT LAB360 system users and their roles.</p>
        </div>

        <button className="user-add-button" onClick={openAddForm}>
          + Add User
        </button>
      </div>

      <div className="users-summary">
        <div className="user-summary-card">
          <span>Total Users</span>
          <strong>{users.length}</strong>
        </div>

        <div className="user-summary-card">
          <span>Active Users</span>
          <strong>
            {users.filter((user) => Number(user.status) === 1).length}
          </strong>
        </div>

        <div className="user-summary-card">
          <span>Administrators</span>
          <strong>
            {users.filter((user) => user.role === "admin").length}
          </strong>
        </div>
      </div>

      {error && <div className="users-error">{error}</div>}

      <div className="users-toolbar">
        <input
          type="search"
          placeholder="Search by name, email, role or laboratory..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>

      {showForm && (
        <div className="user-form-card">
          <h3>{editingId ? "Edit User" : "Add New User"}</h3>

          <form onSubmit={handleSubmit}>
            <div className="user-form-grid">
              <label>
                Full Name
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  placeholder="Enter full name"
                />
              </label>

              <label>
                Email
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                  placeholder="Enter email address"
                />
              </label>

              {!editingId && (
                <label>
                  Password
                  <input
                    type="password"
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    minLength={8}
                    required
                    placeholder="Minimum 8 characters"
                  />
                </label>
              )}

              <label>
                Role
                <select
                  name="role"
                  value={form.role}
                  onChange={handleChange}
                  required
                >
                  <option value="admin">Admin</option>
                  <option value="lab_incharge">Lab Incharge</option>
                  <option value="viewer">Viewer</option>
                </select>
              </label>

              <label>
                Laboratory
                <select
                  name="lab_id"
                  value={form.lab_id}
                  onChange={handleChange}
                >
                  <option value="">No laboratory assigned</option>

                  {laboratories.map((lab) => (
                    <option key={lab.lab_id} value={lab.lab_id}>
                      {lab.lab_name}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Phone
                <input
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="Enter phone number"
                />
              </label>

              {editingId && (
                <label>
                  Account Status
                  <select
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                  >
                    <option value={1}>Active</option>
                    <option value={0}>Inactive</option>
                  </select>
                </label>
              )}
            </div>

            <div className="user-form-actions">
              <button
                type="button"
                className="user-cancel-button"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="user-save-button"
                disabled={saving}
              >
                {saving ? "Saving..." : editingId ? "Update User" : "Create User"}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="users-table-card">
        <div className="users-table-heading">
          <h3>System Users</h3>
          <button onClick={loadUsers}>Refresh</button>
        </div>

        {loading ? (
          <p className="users-message">Loading users...</p>
        ) : filteredUsers.length === 0 ? (
          <p className="users-message">No users found.</p>
        ) : (
          <div className="users-table-wrapper">
            <table className="users-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Laboratory</th>
                  <th>Phone</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.user_id}>
                    <td>{user.user_id}</td>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>
                      <span className={`user-role ${user.role}`}>
                        {user.role.replace("_", " ")}
                      </span>
                    </td>
                    <td>{user.lab_name || "Not assigned"}</td>
                    <td>{user.phone || "—"}</td>
                    <td>
                      <span
                        className={
                          Number(user.status)
                            ? "user-status active"
                            : "user-status inactive"
                        }
                      >
                        {Number(user.status) ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td>
                      <div className="user-actions">
                        <button
                          className="user-edit-button"
                          onClick={() => openEditForm(user)}
                        >
                          Edit
                        </button>

                        <button
                          className="user-delete-button"
                          onClick={() => handleDelete(user)}
                          disabled={user.role === "admin"}
                          title={
                            user.role === "admin"
                              ? "Administrator cannot be deleted"
                              : "Delete user"
                          }
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default UserManagement;