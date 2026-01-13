import React, { useState, useEffect } from "react";
import api from "./api/axios";

function App() {
  const [users, setUsers] = useState([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    api
      .get("/users")
      .then((res) => setUsers(res.data))
      .catch(() => setErrors("Error fetching users"))
      .finally(() => setLoading(false));
  }, []);

  const openAddModal = () => {
    setIsEditing(false);
    setName("");
    setEmail("");
    setErrors("");
    setModalOpen(true);
  };

  const openEditModal = (user) => {
    setIsEditing(true);
    setEditingId(user.id);
    setName(user.name);
    setEmail(user.email);
    setErrors("");
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setName("");
    setEmail("");
    setEditingId(null);
    setErrors("");
  };

  const addUser = async () => {
    if (!name || !email) return setErrors("Name and Email required");
    try {
      const res = await api.post("/users", { name, email });
      setUsers([...users, res.data]);
      closeModal();
    } catch (err) {
      setErrors(`Error adding user: ${err.message}`);
    }
  };

  const updateUser = async (id) => {
    if (!name || !email) return setErrors("Name and Email required");
    try {
      const res = await api.put(`/users/${id}`, { name, email });
      setUsers(users.map((u) => (u.id === id ? res.data : u)));
      closeModal();
    } catch (err) {
      setErrors(`Error updating user: ${err.message}`);
    }
  };

  const deleteUser = async (id) => {
    if (window.confirm("Are you sure you want to delete this user?")) {
      try {
        await api.delete(`/users/${id}`);
        setUsers(users.filter((u) => u.id !== id));
      } catch (err) {
        setErrors(`Error deleting user: ${err.message}`);
      }
    }
  };

  return (
    <div className="min-h-screen">
      <div className="max-w-5xl mx-auto p-6 py-12">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-slate-800 mb-2">
              Team Tracker
            </h1>
            <p className="text-slate-600">
              Manage your team members efficiently
            </p>
          </div>
          <button
            className=" px-6 py-3 rounded-md font-medium bg-slate-100 hover:bg-slate-200 transition-all duration-200 flex items-center gap-2"
            onClick={openAddModal}
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v16m8-8H4"
              />
            </svg>
            Add User
          </button>
        </div>

        {loading ? (
          <div className="flex flex-col justify-center items-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div><br />
            <p className="tracking-wider text-sm">Loading...</p>
          </div>
        ) : (
          <>
            {users.length === 0 ? (
              <div className="bg-white rounded-xl shadow-sm p-12 text-center">
                <h3 className="text-xl font-semibold text-slate-600 mb-2">
                  No users yet
                </h3>
                <p className="text-slate-500">
                  Get started by adding your first team member
                </p>
              </div>
            ) : (
              <div className="bg-white rounded-md shadow-sm overflow-hidden">
                <table className="min-w-full divide-y divide-slate-200">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                        Name
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                        Email
                      </th>
                      <th className="px-6 py-4 text-right text-xs font-semibold text-slate-600 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-slate-200">
                    {users.map((user) => (
                      <tr
                        key={user.id}
                        className="hover:bg-slate-50 transition-colors duration-150"
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="shrink-0 h-10 w-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-semibold">
                              {user.name.charAt(0).toUpperCase()}
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-slate-900">
                                {user.name}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-slate-600">
                            {user.email}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <button
                            className="text-blue-600 hover:text-blue-800 font-medium mr-4 transition-colors duration-150"
                            onClick={() => openEditModal(user)}
                          >
                            Edit
                          </button>
                          <button
                            className="text-red-600 hover:text-red-800 font-medium transition-colors duration-150"
                            onClick={() => deleteUser(user.id)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {users.length > 0 && (
              <div className="mt-4 text-sm text-slate-600 text-center">
                Showing {users.length} {users.length === 1 ? "user" : "users"}
              </div>
            )}
          </>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex justify-center items-center z-50 p-4">
          <div className="bg-white rounded-md shadow-2xl w-full max-w-md transform transition-all">
            <div className="p-6">
              <h2 className="text-2xl font-bold text-slate-800 mb-5">
                {isEditing ? "Edit User" : "Add New User"}
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Name
                  </label>
                  <input
                    className="w-full px-4 py-3 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all duration-200"
                    type="text"
                    placeholder="Enter name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Email
                  </label>
                  <input
                    className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all duration-200"
                    type="email"
                    placeholder="Enter email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              {errors && (
                <div className="bg-red-50  border-red-500 text-red-700 p-2 my-4 rounded-r-lg">
                  <div className="flex items-center">
                    {errors}
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-3 mt-8">
                <button
                  className="px-6 py-2.5 text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md font-medium transition-colors duration-200"
                  onClick={closeModal}
                >
                  Cancel
                </button>
                <button
                  className="px-6 py-2.5 bg-blue-500 text-white rounded-md font-medium shadow-lg hover:shadow-xl transition-all duration-200"
                  onClick={isEditing ? () => updateUser(editingId) : addUser}
                >
                  {isEditing ? "Update" : "Add User"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
