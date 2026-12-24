import React, { useEffect, useMemo, useState } from "react";
import Login from "./Login";
import {
  laboratoryAPI,
  getEquipment,
  addEquipment,
  updateEquipment,
  deleteEquipment,
  getComplaints,
  addComplaint,
  updateComplaint,
  deleteComplaint,
  getUsers,
  addUser,
  updateUser,
  deleteUser,
} from "./services/api";

import {
  LayoutDashboard, Building2, Monitor, Users, Package,
  MessageSquare, LogOut, Plus, Trash2, Pencil, RefreshCw,
  Menu, X, AlertTriangle, CheckCircle, Clock, Search,
  ChevronRight, Wrench, ClipboardList, Activity, Send,
  Eye, Filter, Cpu, ShieldCheck, Laptop, Bell
} from "lucide-react";

import "./App.css";

const normal = (value) => String(value || "").toLowerCase().trim();

function App() {
  const [user, setUser] = useState(() => {
    try {
      const token = localStorage.getItem("token");
      const saved = localStorage.getItem("user");
      return token && saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [page, setPage] = useState("dashboard");
  const [labs, setLabs] = useState([]);
  const [equipment, setEquipment] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [users, setUsers] = useState([]);

  const [selectedLab, setSelectedLab] = useState(null);
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);

  const role = normal(user?.role);
  const isAdmin = role === "admin";
  const isIncharge = role === "lab_incharge";
  const isViewer = role === "viewer";

  const assignedLabId = user?.lab_id;

const visibleLabs = useMemo(() => {
  if (isAdmin || isViewer) return labs;

  if (isIncharge) {
    return labs.filter(
      (lab) => String(lab.id) === String(assignedLabId)
    );
  }

  return [];
}, [labs, isAdmin, isIncharge, isViewer, assignedLabId]);

  const visibleComplaints = useMemo(() => {
    if (isAdmin) return complaints;

    if (isIncharge) {
      return complaints.filter(
        (item) => String(item.lab_id) === String(assignedLabId)
      );
    }

    if (isViewer) {
      return complaints.filter((item) => {
        const reporter = normal(item.reported_by);
        return (
          reporter === normal(user?.email) ||
          reporter === normal(user?.name) ||
          String(item.reported_by) === String(user?.user_id)
        );
      });
    }

    return [];
  }, [complaints, isAdmin, isIncharge, isViewer, assignedLabId, user]);

  const activeLab = visibleLabs.find(
    (lab) => String(lab.id) === String(selectedLab)
  );

  const pendingCount = visibleComplaints.filter(
    (item) => normal(item.status) === "pending"
  ).length;

  const resolvedCount = visibleComplaints.filter(
    (item) => normal(item.status) === "resolved"
  ).length;

  const totalUnits = equipment.reduce(
    (sum, item) => sum + Number(item.quantity || 0), 0
  );

  function handleLogin(loggedUser) {
    setUser(loggedUser);
    setPage("dashboard");
  }

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setLabs([]);
    setEquipment([]);
    setComplaints([]);
    setUsers([]);
    setSelectedLab(null);
    setPage("dashboard");
    setModal(null);
  }

  function notify(message) {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 3500);
  }

  async function loadData() {
    if (!user) return;

    setLoading(true);
    setError("");

    try {
      const requests = [
        laboratoryAPI.getAll(),
        getComplaints()
      ];

      if (isAdmin) requests.push(getUsers());

      const results = await Promise.all(requests);

      const labRows = results[0]?.data?.data || [];

      const formattedLabs = labRows.map((lab) => ({
        id: lab.lab_id,
        name: lab.lab_name,
        code: lab.lab_code,
        description: lab.description || "",
        status: lab.status || "active",
      }));

      setLabs(formattedLabs);
      setComplaints(results[1]?.data?.data || []);

      if (isAdmin) {
        setUsers(results[2]?.data?.data || []);
      }

      const targetLab = isIncharge
        ? formattedLabs.find(
            (lab) => String(lab.id) === String(assignedLabId)
          )
        : null;

      if (targetLab) {
        setSelectedLab(targetLab.id);
        const result = await getEquipment(targetLab.id);
        setEquipment(result.data.data || []);
      } else if (isAdmin) {
        const allEquipment = await Promise.all(
          formattedLabs.map(async (lab) => {
            try {
              const result = await getEquipment(lab.id);
              return result.data.data || [];
            } catch {
              return [];
            }
          })
        );
        setEquipment(allEquipment.flat());
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load information. Please check your server."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user) loadData();
  }, [user]);

  async function openLab(lab) {
    setSelectedLab(lab.id);
    setLoading(true);

    try {
      const response = await getEquipment(lab.id);
      setEquipment(response.data.data || []);
      setPage("equipment");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load equipment.");
    } finally {
      setLoading(false);
    }
  }

  function navigate(next) {
    setPage(next);
    setSidebarOpen(false);
    setSearch("");
  }

  function openModal(type, item = null) {
    setError("");

    if (type === "complaint") {
      setForm({
        complaint_title: "",
        description: "",
        lab_id: isIncharge ? assignedLabId : "",
        priority: "medium",
      });
    } else if (type === "lab") {
      setForm(item ? {
        lab_name: item.name,
        description: item.description,
      } : {
        lab_name: "",
        description: "",
      });
    } else if (type === "equipment") {
      setForm(item ? {
        equipment_name: item.equipment_name,
        category: item.category || "",
        quantity: item.quantity || 1,
        working_quantity: item.working_quantity || 0,
        faulty_quantity: item.faulty_quantity || 0,
      } : {
        equipment_name: "",
        category: "",
        quantity: 1,
        working_quantity: 1,
        faulty_quantity: 0,
      });
    } else if (type === "user") {
      setForm(item ? {
        name: item.name || item.full_name || "",
        email: item.email || "",
        role: item.role || "viewer",
        password: "",
        lab_id: item.lab_id || "",
      } : {
        name: "",
        email: "",
        password: "",
        role: "viewer",
        lab_id: "",
      });
    }

    setModal({ type, item });
  }

  function closeModal() {
    setModal(null);
    setForm({});
  }

  async function submitModal(e) {
    e.preventDefault();
    if (!modal) return;

    setSaving(true);
    setError("");

    try {
      const { type, item } = modal;

      if (type === "complaint") {
        await addComplaint({
          lab_id: Number(form.lab_id),
          equipment_id: null,
          complaint_title: form.complaint_title.trim(),
          description: form.description.trim(),
          priority: form.priority,
          reported_by: user?.email || user?.name,
          status: "pending",
        });
        await loadData();
        notify("Your complaint has been submitted.");
      }

      if (type === "lab") {
        if (item) {
          await laboratoryAPI.update(item.id, {
            lab_name: form.lab_name.trim(),
            description: form.description,
          });
        } else {
          await laboratoryAPI.add({
            lab_name: form.lab_name.trim(),
            lab_code: null,
            description: form.description,
            location: "SRGEC",
          });
        }
        await loadData();
        notify(item ? "Laboratory updated." : "Laboratory created.");
      }

      if (type === "equipment") {
        const quantity = Number(form.quantity);
        const working = Number(form.working_quantity);
        const faulty = Number(form.faulty_quantity);

        if (
          quantity < 1 || working < 0 || faulty < 0 ||
          working + faulty !== quantity
        ) {
          throw new Error(
            "Working quantity + faulty quantity must equal total quantity."
          );
        }

        const payload = {
          lab_id: Number(selectedLab),
          equipment_name: form.equipment_name.trim(),
          category: form.category,
          quantity,
          working_quantity: working,
          faulty_quantity: faulty,
          status: faulty > 0 ? "faulty" : "working",
        };

        if (item) {
          await updateEquipment(item.equipment_id, payload);
        } else {
          await addEquipment(payload);
        }

        const result = await getEquipment(selectedLab);
        setEquipment(result.data.data || []);
        notify(item ? "Equipment updated." : "Equipment added.");
      }

      if (type === "user") {
        const payload = {
          name: form.name.trim(),
          email: form.email.trim(),
          role: form.role,
          lab_id: form.role === "lab_incharge" ? Number(form.lab_id) : null,
          status: 1,
        };

        if (item) {
          await updateUser(item.user_id, payload);
        } else {
          if (!form.password || form.password.length < 8) {
            throw new Error("Password must contain at least 8 characters.");
          }
          await addUser({ ...payload, password: form.password });
        }

        const result = await getUsers();
        setUsers(result.data.data || []);
        notify(item ? "User updated." : "User created.");
      }

      closeModal();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to complete this action."
      );
    } finally {
      setSaving(false);
    }
  }

  async function removeItem(type, item) {
    if (!window.confirm("Are you sure you want to delete this record?")) return;

    try {
      if (type === "lab") await laboratoryAPI.delete(item.id);

      if (type === "equipment") {
        await deleteEquipment(item.equipment_id);
        const result = await getEquipment(selectedLab);
        setEquipment(result.data.data || []);
      }

      if (type === "complaint") {
        await deleteComplaint(item.complaint_id);
        const result = await getComplaints();
        setComplaints(result.data.data || []);
      }

      if (type === "user") {
        await deleteUser(item.user_id);
        const result = await getUsers();
        setUsers(result.data.data || []);
      }

      if (type === "lab") await loadData();

      notify("Record deleted successfully.");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete record.");
    }
  }

  async function changeComplaintStatus(item, status) {
    try {
      await updateComplaint(item.complaint_id, {
        lab_id: item.lab_id,
        equipment_id: item.equipment_id,
        complaint_title: item.complaint_title,
        description: item.description,
        priority: item.priority,
        reported_by: item.reported_by,
        status,
      });

      const result = await getComplaints();
      setComplaints(result.data.data || []);
      notify("Complaint status updated.");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update complaint.");
    }
  }

  if (!user || !localStorage.getItem("token")) {
    return <Login onLogin={handleLogin} />;
  }

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    ...(isAdmin ? [
      { id: "laboratories", label: "Laboratories", icon: Building2 },
      { id: "equipment", label: "Equipment", icon: Package },
    ] : []),
    ...(isIncharge ? [
      { id: "equipment", label: "My Equipment", icon: Package },
    ] : []),
    { id: "complaints", label: isViewer ? "My Complaints" : "Complaints", icon: MessageSquare },
    ...(isAdmin ? [
      { id: "users", label: "User Management", icon: Users },
    ] : []),
  ];

  const pageTitle = {
    dashboard: "Dashboard",
    laboratories: "Laboratories",
    equipment: isIncharge ? "My Laboratory Equipment" : "Equipment Inventory",
    complaints: isViewer ? "My Complaints" : "Complaints Management",
    users: "User Management",
  }[page];

  const filteredComplaints = visibleComplaints.filter((item) => {
    const query = normal(search);
    return (
      normal(item.complaint_title).includes(query) ||
      normal(item.status).includes(query) ||
      normal(item.lab_name).includes(query) ||
      normal(item.reported_by).includes(query)
    );
  });

  const filteredLabs = visibleLabs.filter((lab) =>
    normal(lab.name).includes(normal(search))
  );

  const filteredEquipment = equipment.filter((item) =>
    normal(item.equipment_name).includes(normal(search)) ||
    normal(item.category).includes(normal(search))
  );

  return (
    <div className="app-shell">
      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark"><Monitor size={25} /></div>
          <div>
            <h2>IT LAB<span>360</span></h2>
            <small>Laboratory Management</small>
          </div>
          <button className="mobile-close" onClick={() => setSidebarOpen(false)}>
            <X />
          </button>
        </div>

        <div className="college-card">
          <div className="college-symbol">S</div>
          <div>
            <strong>SRGEC</strong>
            <p>Seshadri Rao Gudlavalleru Engineering College</p>
            <small>Department of Information Technology</small>
          </div>
        </div>

        <div className="nav-caption">WORKSPACE</div>

        <nav className="navigation">
          {navItems.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              className={`nav-item ${page === id ? "active" : ""}`}
              onClick={() => navigate(id)}
            >
              <Icon size={19} />
              <span>{label}</span>
              {id === "complaints" && pendingCount > 0 && (
                <span className="nav-count">{pendingCount}</span>
              )}
              {page === id && <ChevronRight size={16} className="nav-arrow" />}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="profile-card">
            <div className="avatar">
              {(user.name || user.email || "U").charAt(0).toUpperCase()}
            </div>
            <div className="profile-info">
              <strong>{user.name || user.email}</strong>
              <small>{role.replace("_", " ")}</small>
            </div>
            <button className="logout-btn" onClick={handleLogout} title="Logout">
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </aside>

      {sidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />
      )}

      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <button className="menu-toggle" onClick={() => setSidebarOpen(true)}>
              <Menu />
            </button>
            <div>
              <div className="breadcrumb">IT LAB360 <span>/</span> {pageTitle}</div>
              <h3>{pageTitle}</h3>
            </div>
          </div>

          <div className="topbar-right">
            <div className="system-status">
              <span className="online-dot" /> System online
            </div>
            <div className="top-user">
              <div className="avatar">{(user.name || "U").charAt(0).toUpperCase()}</div>
              <div>
                <strong>{user.name || user.email}</strong>
                <small>{role.replace("_", " ")}</small>
              </div>
            </div>
            <button className="top-logout" onClick={handleLogout} title="Logout">
              <LogOut size={19} />
            </button>
          </div>
        </header>

        <div className="page-content">
          {error && (
            <div className="alert alert-error">
              <AlertTriangle size={18} />
              <span>{error}</span>
              <button onClick={() => setError("")}><X size={17} /></button>
            </div>
          )}

          {notice && (
            <div className="alert alert-success">
              <CheckCircle size={18} />
              {notice}
              <button onClick={() => setNotice("")}><X size={17} /></button>
            </div>
          )}

          {loading && (
            <div className="loading-line">
              <RefreshCw size={17} className="spin" /> Loading information...
            </div>
          )}

          {/* DASHBOARD */}
          {page === "dashboard" && (
            <>
              <section className="welcome-banner">
                <div>
                  <span className="eyebrow">
                    {isAdmin ? "ADMINISTRATION" : isIncharge ? "LABORATORY WORKSPACE" : "STUDENT PORTAL"}
                  </span>
                  <h1>
                    {isViewer ? "Welcome!" : `Welcome back, ${user.name || "User"}`}
                  </h1>
                  <p>
                    {isAdmin
                      ? "Manage your IT department resources from one place."
                      : isIncharge
                      ? "Monitor your assigned laboratory and keep equipment running."
                      : "Report laboratory issues and track your complaint updates."}
                  </p>
                </div>
                <div className="welcome-art"><Cpu size={74} /></div>
              </section>

              {isViewer ? (
                <>
                  <div className="viewer-callout">
                    <div className="callout-icon"><MessageSquare size={25} /></div>
                    <div className="callout-copy">
                      <h2>Having a laboratory issue?</h2>
                      <p>Tell us what went wrong. Our laboratory team will review your complaint.</p>
                    </div>
                    <button className="primary-btn" onClick={() => openModal("complaint")}>
                      <Plus size={18} /> Report a complaint
                    </button>
                  </div>

                  <StatsGrid>
                    <StatCard icon={<ClipboardList />} label="My Complaints" value={visibleComplaints.length} tone="blue" />
                    <StatCard icon={<Clock />} label="Pending" value={pendingCount} tone="orange" />
                    <StatCard icon={<CheckCircle />} label="Resolved" value={resolvedCount} tone="green" />
                  </StatsGrid>

                  <section className="panel">
                    <PanelHeading title="My Recent Complaints" subtitle="Track the progress of issues you reported." />
                    <ComplaintList
                      items={filteredComplaints.slice(0, 5)}
                      viewer
                    />
                    <button className="text-link" onClick={() => navigate("complaints")}>
                      View all my complaints <ChevronRight size={16} />
                    </button>
                  </section>
                </>
              ) : (
                <>
                  <StatsGrid>
                    <StatCard icon={<Building2 />} label={isIncharge ? "Assigned Laboratory" : "Laboratories"} value={isIncharge ? visibleLabs.length : visibleLabs.length} tone="blue" />
                    <StatCard icon={<Package />} label="Equipment Units" value={totalUnits} tone="purple" />
                    <StatCard icon={<MessageSquare />} label="Total Complaints" value={visibleComplaints.length} tone="orange" />
                    <StatCard icon={<Clock />} label="Pending Complaints" value={pendingCount} tone="red" />
                  </StatsGrid>

                  {isIncharge && (
                    <section className="panel">
                      <PanelHeading title="My Assigned Laboratory" subtitle="Your laboratory workspace." />
                      {visibleLabs.map((lab) => (
                        <LabCard key={lab.id} lab={lab} onView={() => openLab(lab)} />
                      ))}
                      {!visibleLabs.length && <EmptyState text="No laboratory is assigned to your account." />}
                    </section>
                  )}

                  {isAdmin && (
                    <section className="panel">
                      <PanelHeading
                        title="Laboratory Overview"
                        subtitle="Quick access to your department laboratories."
                        action={<button className="primary-btn small" onClick={() => openModal("lab")}><Plus size={17} /> Add Laboratory</button>}
                      />
                      <div className="lab-grid">
                        {visibleLabs.slice(0, 6).map((lab) => (
                          <LabCard
                            key={lab.id}
                            lab={lab}
                            onView={() => openLab(lab)}
                            onEdit={() => openModal("lab", lab)}
                            onDelete={() => removeItem("lab", lab)}
                          />
                        ))}
                        {!visibleLabs.length && <EmptyState text="No laboratories have been added yet." />}
                      </div>
                      <button className="text-link" onClick={() => navigate("laboratories")}>
                        View all laboratories <ChevronRight size={16} />
                      </button>
                    </section>
                  )}

                  <section className="panel">
                    <PanelHeading title="Recent Complaints" subtitle="Latest reported laboratory issues." />
                    <ComplaintList items={visibleComplaints.slice(0, 5)} />
                    <button className="text-link" onClick={() => navigate("complaints")}>
                      View all complaints <ChevronRight size={16} />
                    </button>
                  </section>
                </>
              )}
            </>
          )}

          {/* LABORATORIES */}
          {page === "laboratories" && isAdmin && (
            <>
              <PageIntro title="Laboratories" description="Create and manage IT department laboratories."
                action={<button className="primary-btn" onClick={() => openModal("lab")}><Plus size={18} /> Add Laboratory</button>} />
              <SearchBox value={search} onChange={setSearch} placeholder="Search laboratories..." />
              <div className="lab-grid">
                {filteredLabs.map((lab) => (
                  <LabCard key={lab.id} lab={lab}
                    onView={() => openLab(lab)}
                    onEdit={() => openModal("lab", lab)}
                    onDelete={() => removeItem("lab", lab)} />
                ))}
                {!filteredLabs.length && <EmptyState text="No matching laboratories found." />}
              </div>
            </>
          )}

          {/* EQUIPMENT */}
          {page === "equipment" && (isAdmin || isIncharge) && (
            <>
              <PageIntro
                title={isIncharge ? "My Laboratory Equipment" : "Equipment Inventory"}
                description={isIncharge ? "Equipment records for your assigned laboratory." : "View and manage equipment across your laboratories."}
                action={isIncharge || selectedLab ? (
                  <button className="primary-btn" onClick={() => openModal("equipment")}><Plus size={18} /> Add Equipment</button>
                ) : null}
              />

              {isAdmin && (
                <div className="filter-row">
                  <select value={selectedLab || ""} onChange={async (e) => {
                    const id = e.target.value;
                    setSelectedLab(id);
                    if (id) {
                      try {
                        const result = await getEquipment(id);
                        setEquipment(result.data.data || []);
                      } catch (err) {
                        setError(err.response?.data?.message || "Unable to load equipment.");
                      }
                    } else {
                      setEquipment([]);
                    }
                  }}>
                    <option value="">Select a laboratory</option>
                    {visibleLabs.map((lab) => <option key={lab.id} value={lab.id}>{lab.name}</option>)}
                  </select>
                  <SearchBox value={search} onChange={setSearch} placeholder="Search equipment..." />
                </div>
              )}

              {isIncharge && (
                <SearchBox value={search} onChange={setSearch} placeholder="Search equipment..." />
              )}

              {(!isAdmin || selectedLab) && (
                <section className="panel">
                  <PanelHeading title={activeLab?.name || (isIncharge ? "Assigned Laboratory" : "Equipment Records")} subtitle={`${filteredEquipment.length} equipment records`} />
                  <div className="table-wrap">
                    <table>
                      <thead><tr>
                        <th>Equipment</th><th>Category</th><th>Total</th>
                        <th>Working</th><th>Faulty</th><th>Status</th>
                        {isAdmin && <th>Actions</th>}
                      </tr></thead>
                      <tbody>
                        {filteredEquipment.map((item) => (
                          <tr key={item.equipment_id}>
                            <td><strong>{item.equipment_name}</strong></td>
                            <td>{item.category || "—"}</td>
                            <td>{item.quantity}</td>
                            <td>{item.working_quantity}</td>
                            <td>{item.faulty_quantity}</td>
                            <td><StatusBadge status={item.status} /></td>
                            {isAdmin && <td><div className="table-actions">
                              <button className="icon-btn" onClick={() => openModal("equipment", item)}><Pencil size={16} /></button>
                              <button className="icon-btn danger" onClick={() => removeItem("equipment", item)}><Trash2 size={16} /></button>
                            </div></td>}
                          </tr>
                        ))}
                        {!filteredEquipment.length && <tr><td colSpan={isAdmin ? 7 : 6} className="empty-cell">No equipment records found.</td></tr>}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}

              {isAdmin && !selectedLab && <EmptyState text="Select a laboratory to view its equipment." />}
            </>
          )}

          {/* COMPLAINTS */}
          {page === "complaints" && (
            <>
              <PageIntro
                title={isViewer ? "My Complaints" : "Complaints Management"}
                description={isViewer ? "View the status of complaints you have submitted." : "Review and manage laboratory issue reports."}
                action={isViewer ? (
                  <button className="primary-btn" onClick={() => openModal("complaint")}><Plus size={18} /> Report Complaint</button>
                ) : null}
              />

              <StatsGrid>
                <StatCard icon={<ClipboardList />} label="Total" value={visibleComplaints.length} tone="blue" />
                <StatCard icon={<Clock />} label="Pending" value={pendingCount} tone="orange" />
                <StatCard icon={<Activity />} label="In Progress" value={visibleComplaints.filter(c => normal(c.status) === "in_progress").length} tone="purple" />
                <StatCard icon={<CheckCircle />} label="Resolved" value={resolvedCount} tone="green" />
              </StatsGrid>

              <SearchBox value={search} onChange={setSearch} placeholder="Search complaints..." />

              <section className="panel">
                <PanelHeading title="Complaint Records" subtitle="Complaint status and details." />
                <ComplaintList
                  items={filteredComplaints}
                  viewer={isViewer}
                  canUpdate={isAdmin || isIncharge}
                  onStatus={changeComplaintStatus}
                  onDelete={isAdmin ? (item) => removeItem("complaint", item) : null}
                />
              </section>
            </>
          )}

          {/* USERS */}
          {page === "users" && isAdmin && (
            <>
              <PageIntro title="User Management" description="Manage accounts and assign laboratory access."
                action={<button className="primary-btn" onClick={() => openModal("user")}><Plus size={18} /> Add User</button>} />
              <SearchBox value={search} onChange={setSearch} placeholder="Search users..." />
              <section className="panel">
                <PanelHeading title="System Users" subtitle={`${users.length} registered accounts`} />
                <div className="table-wrap">
                  <table>
                    <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Lab</th><th>Actions</th></tr></thead>
                    <tbody>
                      {users.filter(u => `${u.name || u.full_name} ${u.email} ${u.role}`.toLowerCase().includes(normal(search))).map((item) => (
                        <tr key={item.user_id}>
                          <td><strong>{item.name || item.full_name}</strong></td>
                          <td>{item.email}</td>
                          <td><span className="role-pill">{item.role}</span></td>
                          <td>{item.lab_name || labs.find(l => String(l.id) === String(item.lab_id))?.name || "—"}</td>
                          <td><div className="table-actions">
                            <button className="icon-btn" onClick={() => openModal("user", item)}><Pencil size={16} /></button>
                            <button className="icon-btn danger" onClick={() => removeItem("user", item)}><Trash2 size={16} /></button>
                          </div></td>
                        </tr>
                      ))}
                      {!users.length && <tr><td colSpan="5" className="empty-cell">No users found.</td></tr>}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}

          <footer className="footer">
            <strong>IT LAB360</strong> · SRGEC · Department of Information Technology
          </footer>
        </div>
      </main>

      {/* MODAL FOR FORMS */}
      {modal && (
        <div className="modal-backdrop" onMouseDown={(e) => {
          if (e.target === e.currentTarget) closeModal();
        }}>
          <form className="modal-card" onSubmit={submitModal}>
            <div className="modal-heading">
              <div>
                <span className="eyebrow">IT LAB360</span>
                <h2>
                  {modal.type === "complaint" ? "Report a Complaint" :
                   modal.type === "lab" ? (modal.item ? "Edit Laboratory" : "Add Laboratory") :
                   modal.type === "equipment" ? (modal.item ? "Edit Equipment" : "Add Equipment") :
                   (modal.item ? "Edit User" : "Create User")}
                </h2>
              </div>
              <button type="button" className="icon-btn" onClick={closeModal}><X /></button>
            </div>

            {modal.type === "complaint" && (
              <>
                <FormField label="Complaint title">
                  <input required maxLength="150" value={form.complaint_title || ""} onChange={e => setForm({ ...form, complaint_title: e.target.value })} placeholder="e.g. Computer is not starting" />
                </FormField>
                <FormField label="Laboratory">
                  <select required value={form.lab_id || ""} onChange={e => setForm({ ...form, lab_id: e.target.value })}>
                    <option value="">Select laboratory</option>
                    {visibleLabs.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
                  </select>
                </FormField>
                <FormField label="Describe the problem">
                  <textarea required rows="4" maxLength="2000" value={form.description || ""} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Explain the issue in detail..." />
                </FormField>
                <FormField label="Priority">
                  <select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}>
                    <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
                  </select>
                </FormField>
              </>
            )}

            {modal.type === "lab" && (
              <>
                <FormField label="Laboratory name">
                  <input required value={form.lab_name || ""} onChange={e => setForm({ ...form, lab_name: e.target.value })} placeholder="Enter laboratory name" />
                </FormField>
                <FormField label="Description">
                  <textarea rows="3" value={form.description || ""} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Enter a short description" />
                </FormField>
              </>
            )}

            {modal.type === "equipment" && (
              <>
                <FormField label="Equipment name">
                  <input required value={form.equipment_name || ""} onChange={e => setForm({ ...form, equipment_name: e.target.value })} placeholder="e.g. Desktop Computer" />
                </FormField>
                <FormField label="Category">
                  <input value={form.category || ""} onChange={e => setForm({ ...form, category: e.target.value })} placeholder="e.g. Computer" />
                </FormField>
                <div className="form-grid">
                  <FormField label="Total quantity">
                    <input type="number" min="1" required value={form.quantity} onChange={e => setForm({ ...form, quantity: e.target.value })} />
                  </FormField>
                  <FormField label="Working">
                    <input type="number" min="0" required value={form.working_quantity} onChange={e => setForm({ ...form, working_quantity: e.target.value })} />
                  </FormField>
                  <FormField label="Faulty">
                    <input type="number" min="0" required value={form.faulty_quantity} onChange={e => setForm({ ...form, faulty_quantity: e.target.value })} />
                  </FormField>
                </div>
              </>
            )}

            {modal.type === "user" && (
              <>
                <FormField label="Full name">
                  <input required value={form.name || ""} onChange={e => setForm({ ...form, name: e.target.value })} />
                </FormField>
                <FormField label="Email address">
                  <input type="email" required value={form.email || ""} onChange={e => setForm({ ...form, email: e.target.value })} />
                </FormField>
                {!modal.item && <FormField label="Initial password">
                  <input type="password" required minLength="8" value={form.password || ""} onChange={e => setForm({ ...form, password: e.target.value })} />
                </FormField>}
                <FormField label="Role">
                  <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
                    <option value="admin">Admin</option>
                    <option value="lab_incharge">Lab Incharge</option>
                    <option value="viewer">Viewer</option>
                  </select>
                </FormField>
                {form.role === "lab_incharge" && <FormField label="Assigned laboratory">
                  <select required value={form.lab_id || ""} onChange={e => setForm({ ...form, lab_id: e.target.value })}>
                    <option value="">Select laboratory</option>
                    {labs.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
                  </select>
                </FormField>}
              </>
            )}

            <div className="modal-actions">
              <button type="button" className="outline-btn" onClick={closeModal}>Cancel</button>
              <button type="submit" className="primary-btn" disabled={saving}>
                {saving ? "Saving..." : modal.type === "complaint" ? <><Send size={17} /> Submit Complaint</> : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

/* REUSABLE COMPONENTS */

function StatsGrid({ children }) {
  return <section className="stats-grid">{children}</section>;
}

function StatCard({ icon, label, value, tone }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${tone}`}>{icon}</div>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      <div className="stat-foot">Current records</div>
    </div>
  );
}

function PageIntro({ title, description, action }) {
  return (
    <section className="page-intro">
      <div><span className="eyebrow">IT LAB360 / WORKSPACE</span><h1>{title}</h1><p>{description}</p></div>
      {action}
    </section>
  );
}

function PanelHeading({ title, subtitle, action }) {
  return (
    <div className="panel-heading">
      <div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>
      {action}
    </div>
  );
}

function SearchBox({ value, onChange, placeholder }) {
  return (
    <div className="search-box">
      <Search size={18} />
      <input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} />
    </div>
  );
}

function LabCard({ lab, onView, onEdit, onDelete }) {
  return (
    <article className="lab-card">
      <div className="lab-card-top">
        <div className="lab-icon"><Building2 size={23} /></div>
        <StatusBadge status={lab.status} />
      </div>
      <h3>{lab.name}</h3>
      <p>{lab.description || "IT Department Laboratory"}</p>
      <div className="lab-card-footer">
        <button className="view-lab-btn" onClick={onView}>View equipment <ChevronRight size={16} /></button>
        {onEdit && <button className="icon-btn" onClick={onEdit} title="Edit"><Pencil size={16} /></button>}
        {onDelete && <button className="icon-btn danger" onClick={onDelete} title="Delete"><Trash2 size={16} /></button>}
      </div>
    </article>
  );
}

function StatusBadge({ status }) {
  const value = normal(status);
  const className = value === "resolved" || value === "active" || value === "working"
    ? "success"
    : value === "in_progress" ? "progress"
    : value === "rejected" || value === "faulty" || value === "inactive"
    ? "danger" : "pending";

  return <span className={`status-badge ${className}`}>{String(status || "pending").replace("_", " ")}</span>;
}

function ComplaintList({ items, viewer, canUpdate, onStatus, onDelete }) {
  if (!items.length) return <EmptyState text={viewer ? "You have not submitted any complaints yet." : "No complaints found."} />;

  return (
    <div className="complaint-list">
      {items.map((item) => (
        <article className="complaint-row" key={item.complaint_id}>
          <div className="complaint-icon"><MessageSquare size={19} /></div>
          <div className="complaint-main">
            <strong>{item.complaint_title}</strong>
            <p>{item.lab_name || `Laboratory #${item.lab_id}`} · {item.description}</p>
            <small>Reported by {item.reported_by || "User"}</small>
          </div>
          <div className="complaint-meta">
            <StatusBadge status={item.status} />
            <span className={`priority ${normal(item.priority)}`}>{item.priority || "medium"} priority</span>
          </div>
          {canUpdate && (
            <select className="status-select" value={item.status} onChange={e => onStatus(item, e.target.value)}>
              <option value="pending">Pending</option>
              <option value="in_progress">In progress</option>
              <option value="resolved">Resolved</option>
              <option value="rejected">Rejected</option>
            </select>
          )}
          {onDelete && <button className="icon-btn danger" onClick={() => onDelete(item)}><Trash2 size={16} /></button>}
        </article>
      ))}
    </div>
  );
}

function FormField({ label, children }) {
  return <label className="form-field"><span>{label}</span>{children}</label>;
}

function EmptyState({ text }) {
  return <div className="empty-state"><Package size={30} /><p>{text}</p></div>;
}

export default App;