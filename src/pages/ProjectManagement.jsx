import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Swal from 'sweetalert2';
import {
  FolderKanban,
  Clock,
  TrendingUp,
  CheckCircle2,
  Plus,
  Search,
  RotateCcw,
  Download,
  MoreVertical,
  Eye,
  Edit3,
  RefreshCw,
  UserCheck,
  Trash2,
  X,
  Phone,
  Upload,
} from 'lucide-react';
import API_BASE_URL from '../apiConfig';

const REQUIREMENT_OPTIONS = [
  'Kitchen Planning',
  'Staffing',
  'Staff Training',
  'Menu Designing',
];

const CUISINE_OPTIONS = [
  'Multi-cuisine',
  'Indian',
  'Chinese',
  'South Indian',
  'North Indian',
  'Awadhi',
  'Mughlai',
  'Continental',
  'Italian',
  'Bakery',
  'Fast Food / QSR',
  'Café',
  'Other',
];

const PROPERTY_TYPES = [
  'Restaurant',
  'Hotel',
  'Café',
  'Food Court',
  'Canteen',
  'Cloud Kitchen',
  'Catering',
];

const CAPACITY_OPTIONS = [
  '1–5 Tables',
  '6–15 Tables',
  '16–30 Tables',
  '31–50 Covers',
  '51–100 Covers',
  '101–150 Covers',
  '151–200 Covers',
  '100+ Covers',
  'Delivery Kitchen',
];

const DEFAULT_MANAGERS = [
  'Amit Sharma',
  'Neha Verma',
  'Rahul Singh',
  'Priya Nair',
  'Unassigned',
];

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(`${dateStr}T00:00:00`);
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function getInitials(name) {
  return (name || 'Unassigned')
    .split(' ')
    .filter(Boolean)
    .map((x) => x[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export default function ProjectManagement() {
  const location = useLocation();
  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Filters
  const [filterSearch, setFilterSearch] = useState('');
  const [tableSearch, setTableSearch] = useState('');
  const [filterState, setFilterState] = useState('');
  const [filterCity, setFilterCity] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterMonth, setFilterMonth] = useState('');
  const [filterYear, setFilterYear] = useState('');
  const [filterManager, setFilterManager] = useState('');
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  // Action menu & modals
  const [openMenuId, setOpenMenuId] = useState(null);
  const [modalMode, setModalMode] = useState(null); // 'add' | 'edit' | 'view' | 'status' | 'manager'
  const [selectedProject, setSelectedProject] = useState(null);

  // Form state for add/edit
  const [form, setForm] = useState({
    name: '',
    type: 'Restaurant',
    contactNo: '',
    state: '',
    city: '',
    opening: '',
    status: 'Upcoming',
    capacity: '31–50 Covers',
    req: [],
    cuisine: [],
    bannerPhoto: '',
    description: '',
  });
  const [newStatus, setNewStatus] = useState('Upcoming');
  const [newManager, setNewManager] = useState('Unassigned');

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/projects`);
      if (res.data?.success) {
        const list = Array.isArray(res.data.projects) ? res.data.projects : [];
        setProjects(list);
        try {
          localStorage.setItem('zomoAdminProjects', JSON.stringify(list));
        } catch {
          // ignore
        }
      }
    } catch (err) {
      console.warn('Projects API unavailable, using local fallback:', err?.message);
      try {
        const cached = localStorage.getItem('zomoAdminProjects');
        setProjects(cached ? JSON.parse(cached) : []);
      } catch {
        setProjects([]);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  // Sync URL query params (?status=upcoming|running|closed or ?action=add)
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const st = params.get('status');
    const action = params.get('action');
    if (st && ['upcoming', 'running', 'closed'].includes(st.toLowerCase())) {
      setFilterStatus(st.charAt(0).toUpperCase() + st.slice(1).toLowerCase());
    } else if (!st) {
      setFilterStatus('');
    }
    if (action === 'add') {
      openAddModal();
      navigate('/projects', { replace: true });
    }
  }, [location.search]);

  // Close action menu on outside click
  useEffect(() => {
    const handleOutside = (e) => {
      if (!e.target.closest('[data-project-menu]')) {
        setOpenMenuId(null);
      }
    };
    document.addEventListener('click', handleOutside);
    return () => document.removeEventListener('click', handleOutside);
  }, []);

  const kpis = useMemo(() => {
    return {
      total: projects.length,
      upcoming: projects.filter((p) => p.status === 'Upcoming').length,
      running: projects.filter((p) => p.status === 'Running').length,
      closed: projects.filter((p) => p.status === 'Closed').length,
    };
  }, [projects]);

  const statesList = useMemo(
    () => Array.from(new Set(projects.map((p) => p.state).filter(Boolean))).sort(),
    [projects]
  );
  const citiesList = useMemo(
    () => Array.from(new Set(projects.map((p) => p.city).filter(Boolean))).sort(),
    [projects]
  );

  const filteredProjects = useMemo(() => {
    const queries = [filterSearch.trim(), tableSearch.trim()].filter(Boolean);
    return projects.filter((p) => {
      const haystack = [
        p.name,
        p.contactNo,
        p.city,
        p.state,
        p.type,
        ...(p.req || []),
        ...(p.cuisine || []),
      ]
        .join(' ')
        .toLowerCase();
      const phoneDigits = String(p.contactNo || '').replace(/\D/g, '');
      const searchOk = queries.every((q) => {
        const qText = q.toLowerCase();
        const qDigits = q.replace(/\D/g, '');
        return haystack.includes(qText) || (qDigits.length >= 3 && phoneDigits.includes(qDigits));
      });
      if (!searchOk) return false;
      if (filterState && p.state !== filterState) return false;
      if (filterCity && p.city !== filterCity) return false;
      if (filterStatus && p.status !== filterStatus) return false;
      if (filterManager && (p.manager || 'Unassigned') !== filterManager) return false;
      if (filterMonth !== '') {
        if (!p.opening) return false;
        const m = new Date(p.opening).getMonth();
        if (m !== Number(filterMonth)) return false;
      }
      if (filterYear && (!p.opening || !String(p.opening).startsWith(filterYear))) return false;
      return true;
    });
  }, [projects, filterSearch, tableSearch, filterState, filterCity, filterStatus, filterManager, filterMonth, filterYear]);

  const totalPages = Math.max(1, Math.ceil(filteredProjects.length / pageSize));
  const paginatedProjects = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredProjects.slice(start, start + pageSize);
  }, [filteredProjects, currentPage, pageSize]);

  useEffect(() => {
    setCurrentPage(1);
  }, [filterSearch, tableSearch, filterState, filterCity, filterStatus, filterManager, filterMonth, filterYear, pageSize]);

  const clearAllFilters = () => {
    setFilterSearch('');
    setTableSearch('');
    setFilterState('');
    setFilterCity('');
    setFilterStatus('');
    setFilterMonth('');
    setFilterYear('');
    setFilterManager('');
  };

  const openAddModal = () => {
    setOpenMenuId(null);
    setSelectedProject(null);
    setForm({
      name: '',
      type: 'Restaurant',
      contactNo: '',
      state: '',
      city: '',
      opening: '',
      status: 'Upcoming',
      capacity: '31–50 Covers',
      req: [],
      cuisine: [],
      bannerPhoto: '',
      description: '',
    });
    setModalMode('add');
  };

  const openEditModal = (p) => {
    setOpenMenuId(null);
    setSelectedProject(p);
    setForm({
      name: p.name || '',
      type: p.type || 'Restaurant',
      contactNo: p.contactNo || '',
      state: p.state || '',
      city: p.city || '',
      opening: p.opening || '',
      status: p.status || 'Upcoming',
      capacity: p.capacity || '31–50 Covers',
      req: Array.isArray(p.req) ? p.req : [],
      cuisine: Array.isArray(p.cuisine) ? p.cuisine : [],
      bannerPhoto: p.bannerPhoto || '',
      description: p.description || '',
    });
    setModalMode('edit');
  };

  const handleToggleArrayField = (field, value) => {
    setForm((prev) => {
      const exists = prev[field].includes(value);
      return {
        ...prev,
        [field]: exists ? prev[field].filter((x) => x !== value) : [...prev[field], value],
      };
    });
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      Swal.fire('Invalid File', 'Please select an image file.', 'warning');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      Swal.fire('File Too Large', 'Image must be 5 MB or smaller.', 'warning');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({ ...prev, bannerPhoto: String(reader.result) }));
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProject = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.contactNo.trim() || !form.state.trim() || !form.city.trim() || form.req.length === 0) {
      Swal.fire('Missing Fields', 'Please complete project name, contact, state, city and requirements.', 'warning');
      return;
    }
    setSaving(true);
    try {
      if (modalMode === 'add') {
        await axios.post(`${API_BASE_URL}/projects`, { ...form, source: 'admin' });
        Swal.fire({ icon: 'success', title: 'Project Created', timer: 1600, showConfirmButton: false });
      } else if (modalMode === 'edit' && selectedProject?._id) {
        await axios.put(`${API_BASE_URL}/projects/${selectedProject._id}`, form);
        Swal.fire({ icon: 'success', title: 'Project Updated', timer: 1600, showConfirmButton: false });
      }
      setModalMode(null);
      await fetchProjects();
    } catch (err) {
      Swal.fire('Error', err?.response?.data?.message || 'Failed to save project.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleStatusUpdate = async () => {
    if (!selectedProject?._id) return;
    setSaving(true);
    try {
      await axios.patch(`${API_BASE_URL}/projects/${selectedProject._id}/status`, { status: newStatus });
      setModalMode(null);
      await fetchProjects();
      Swal.fire({ icon: 'success', title: 'Status Updated', timer: 1400, showConfirmButton: false });
    } catch (err) {
      Swal.fire('Error', err?.response?.data?.message || 'Failed to update status.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleManagerAssign = async () => {
    if (!selectedProject?._id) return;
    setSaving(true);
    try {
      await axios.patch(`${API_BASE_URL}/projects/${selectedProject._id}/manager`, { manager: newManager });
      setModalMode(null);
      await fetchProjects();
      Swal.fire({ icon: 'success', title: 'Manager Assigned', timer: 1400, showConfirmButton: false });
    } catch (err) {
      Swal.fire('Error', err?.response?.data?.message || 'Failed to assign manager.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProject = async (p) => {
    setOpenMenuId(null);
    const res = await Swal.fire({
      title: 'Delete Project?',
      text: `Are you sure you want to delete "${p.name}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d92735',
      confirmButtonText: 'Yes, Delete',
    });
    if (!res.isConfirmed) return;
    try {
      await axios.delete(`${API_BASE_URL}/projects/${p._id}`);
      await fetchProjects();
      Swal.fire({ icon: 'success', title: 'Deleted', timer: 1400, showConfirmButton: false });
    } catch (err) {
      Swal.fire('Error', err?.response?.data?.message || 'Failed to delete project.', 'error');
    }
  };

  const handleExportCsv = () => {
    const rows = [
      ['Project Name', 'Type', 'Contact Number', 'State', 'City', 'Requirements', 'Opening Date', 'Capacity', 'Cuisine', 'Status', 'Lead Manager'],
      ...filteredProjects.map((p) => [
        p.name,
        p.type,
        p.contactNo,
        p.state,
        p.city,
        (p.req || []).join('; '),
        p.opening,
        p.capacity,
        (p.cuisine || []).join('; '),
        p.status,
        p.manager || 'Unassigned',
      ]),
    ];
    const csv = rows.map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = 'zomocook-projects.csv';
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-black tracking-[1.5px] uppercase text-[#2563eb]">
            PROJECTS &amp; BUSINESS ONBOARDING
          </p>
          <h1 className="text-2xl font-black text-[#18243b] tracking-tight mt-0.5">
            Project Dashboard
          </h1>
          <p className="text-sm text-[#72809a]">
            Manage restaurant, hotel, café and food business projects from one place.
          </p>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 bg-[#2d2d78] hover:bg-[#1f1f61] text-white font-bold text-xs px-4 py-3 rounded-xl shadow-md transition"
        >
          <Plus className="w-4 h-4" /> Add New Project
        </button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Projects', value: kpis.total, icon: FolderKanban, bg: 'bg-[#edf3ff]', color: 'text-[#2563eb]' },
          { label: 'Upcoming Projects', value: kpis.upcoming, icon: Clock, bg: 'bg-[#fff3e9]', color: 'text-[#ed8128]' },
          { label: 'Running Projects', value: kpis.running, icon: TrendingUp, bg: 'bg-[#e9fbf4]', color: 'text-[#0a9b6d]' },
          { label: 'Closed Projects', value: kpis.closed, icon: CheckCircle2, bg: 'bg-[#f1edff]', color: 'text-[#7755d8]' },
        ].map((k) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className="bg-white border border-[#e4eaf3] rounded-2xl p-4 shadow-sm flex items-center gap-3.5">
              <div className={`w-11 h-11 rounded-xl ${k.bg} ${k.color} flex items-center justify-center shrink-0`}>
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs font-bold text-[#8390a6]">{k.label}</div>
                <div className="text-2xl font-black text-[#18243b] mt-0.5">
                  {String(k.value).padStart(2, '0')}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Filters Card */}
      <div className="bg-white border border-[#e4eaf3] rounded-2xl shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-[#edf0f5] flex items-center gap-2.5 font-black text-sm text-[#18243b]">
          <span className="w-1 h-5 bg-[#2d2d78] rounded-full" />
          Filter Projects
        </div>
        <div className="p-5 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
          <div>
            <label className="block text-[11px] font-extrabold text-[#53617a] mb-1.5">Search by Name / Mobile</label>
            <input
              value={filterSearch}
              onChange={(e) => setFilterSearch(e.target.value)}
              placeholder="Project name or contact"
              className="w-full h-10 border border-[#dce5f2] bg-[#f9fbff] rounded-lg px-3 text-xs outline-none focus:border-[#6492ed]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-extrabold text-[#53617a] mb-1.5">State</label>
            <select
              value={filterState}
              onChange={(e) => setFilterState(e.target.value)}
              className="w-full h-10 border border-[#dce5f2] bg-[#f9fbff] rounded-lg px-2.5 text-xs outline-none"
            >
              <option value="">All States</option>
              {statesList.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-extrabold text-[#53617a] mb-1.5">City</label>
            <select
              value={filterCity}
              onChange={(e) => setFilterCity(e.target.value)}
              className="w-full h-10 border border-[#dce5f2] bg-[#f9fbff] rounded-lg px-2.5 text-xs outline-none"
            >
              <option value="">All Cities</option>
              {citiesList.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-extrabold text-[#53617a] mb-1.5">Project Status</label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full h-10 border border-[#dce5f2] bg-[#f9fbff] rounded-lg px-2.5 text-xs outline-none"
            >
              <option value="">All Status</option>
              <option value="Upcoming">Upcoming</option>
              <option value="Running">Running</option>
              <option value="Closed">Closed</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-extrabold text-[#53617a] mb-1.5">Opening Month</label>
            <select
              value={filterMonth}
              onChange={(e) => setFilterMonth(e.target.value)}
              className="w-full h-10 border border-[#dce5f2] bg-[#f9fbff] rounded-lg px-2.5 text-xs outline-none"
            >
              <option value="">All Months</option>
              {MONTHS.map((m, i) => <option key={m} value={i}>{m}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-extrabold text-[#53617a] mb-1.5">Lead Manager</label>
            <select
              value={filterManager}
              onChange={(e) => setFilterManager(e.target.value)}
              className="w-full h-10 border border-[#dce5f2] bg-[#f9fbff] rounded-lg px-2.5 text-xs outline-none"
            >
              <option value="">All Lead Managers</option>
              {DEFAULT_MANAGERS.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
        </div>
        <div className="px-5 py-3 border-t border-[#edf0f5] flex justify-end gap-2.5">
          <button
            type="button"
            onClick={clearAllFilters}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#e4eaf3] bg-white text-xs font-bold text-[#53627b] hover:bg-slate-50"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Clear All
          </button>
        </div>
      </div>

      {/* Table Card */}
      <div className="bg-white border border-[#e4eaf3] rounded-2xl shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-[#e4eaf3] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 font-black text-sm text-[#18243b]">
            <span className="w-1 h-5 bg-[#2d2d78] rounded-full" />
            Project Records
          </div>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#e4eaf3] bg-white text-xs font-bold text-[#53627b] hover:bg-slate-50"
          >
            <Download className="w-3.5 h-3.5" /> Export List
          </button>
        </div>

        <div className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs text-[#718099] flex items-center gap-2">
            Show
            <select
              value={pageSize}
              onChange={(e) => setPageSize(Number(e.target.value))}
              className="border border-[#e4eaf3] rounded-lg px-2 py-1.5 bg-white text-slate-700 font-semibold"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>
            entries
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={tableSearch}
              onChange={(e) => setTableSearch(e.target.value)}
              placeholder="Search project name or mobile..."
              className="w-full h-9 pl-8 pr-3 border border-[#e4eaf3] bg-[#f9fbff] rounded-lg text-xs outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto border-t border-[#eef1f5]">
          <table className="w-full min-w-[1180px] border-collapse">
            <thead>
              <tr className="bg-[#eef2f8] text-[#56657d] text-[10px] uppercase tracking-wider text-left">
                <th className="py-3.5 px-3">Sr. No.</th>
                <th className="py-3.5 px-3">Project Details</th>
                <th className="py-3.5 px-3">State / City</th>
                <th className="py-3.5 px-3">Requirements</th>
                <th className="py-3.5 px-3">Opening Date</th>
                <th className="py-3.5 px-3">Capacity</th>
                <th className="py-3.5 px-3">Cuisine</th>
                <th className="py-3.5 px-3">Status</th>
                <th className="py-3.5 px-3">Lead Manager</th>
                <th className="py-3.5 px-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={10} className="py-10 text-center text-sm text-slate-500">
                    Loading projects...
                  </td>
                </tr>
              ) : paginatedProjects.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-10 text-center text-sm text-slate-500">
                    No projects found for the selected filters.
                  </td>
                </tr>
              ) : (
                paginatedProjects.map((p, idx) => {
                  const srNo = (currentPage - 1) * pageSize + idx + 1;
                  const managerName = p.manager || 'Unassigned';
                  const statusBadge =
                    p.status === 'Running'
                      ? 'bg-[#e7fbf3] text-[#079568]'
                      : p.status === 'Closed'
                      ? 'bg-[#eff1f5] text-[#718096]'
                      : 'bg-[#fff5e8] text-[#d77a14]';
                  return (
                    <tr key={p._id} className="border-b border-[#edf1f6] hover:bg-[#fbfcff] text-xs text-[#53617a]">
                      <td className="py-3.5 px-3 font-bold">{srNo}</td>
                      <td className="py-3.5 px-3">
                        <div className="flex items-center gap-2.5 min-w-[200px]">
                          {p.bannerPhoto ? (
                            <img src={p.bannerPhoto} alt={p.name} className="w-10 h-10 rounded-lg object-cover border border-slate-200 shrink-0" />
                          ) : (
                            <div className="w-10 h-10 rounded-lg bg-[#eef4ff] text-[#315d9e] flex items-center justify-center font-bold shrink-0">
                              <FolderKanban className="w-4 h-4" />
                            </div>
                          )}
                          <div>
                            <div className="font-extrabold text-[#1e2b43] text-[13px]">{p.name}</div>
                            <div className="text-[10px] text-[#8995a9]">{p.type}</div>
                            <div className="text-[10px] font-bold text-[#71809a] flex items-center gap-1 mt-0.5">
                              <Phone className="w-2.5 h-2.5 text-[#2563eb]" />
                              {p.contactNo || 'Not added'}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-3">
                        <div className="font-bold text-[#34445e]">{p.state}</div>
                        <div className="text-[11px] text-[#8794a9]">{p.city}</div>
                      </td>
                      <td className="py-3.5 px-3">
                        <div className="flex flex-wrap gap-1 max-w-[210px]">
                          {(p.req || []).slice(0, 3).map((r) => (
                            <span key={r} className="bg-[#eef4ff] text-[#315d9e] rounded px-1.5 py-0.5 text-[10px] font-bold">
                              {r}
                            </span>
                          ))}
                          {(p.req || []).length > 3 && (
                            <span className="bg-[#eef4ff] text-[#315d9e] rounded px-1.5 py-0.5 text-[10px] font-bold">
                              +{p.req.length - 3}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap">{formatDate(p.opening)}</td>
                      <td className="py-3.5 px-3 font-bold text-[#34445e] whitespace-nowrap">{p.capacity || '—'}</td>
                      <td className="py-3.5 px-3 font-semibold text-[#4c5e78]">{(p.cuisine || []).join(', ') || '—'}</td>
                      <td className="py-3.5 px-3">
                        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-extrabold ${statusBadge}`}>
                          <span className="w-1.5 h-1.5 rounded-full bg-current" />
                          {p.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-3">
                        <div className="inline-flex items-center gap-2 font-bold text-[#36465f] whitespace-nowrap">
                          <span className="w-6 h-6 rounded-full bg-[#e9efff] text-[#3158a8] text-[9px] font-black flex items-center justify-center">
                            {getInitials(managerName)}
                          </span>
                          {managerName}
                        </div>
                      </td>
                      <td className="py-3.5 px-3 text-center">
                        <div className="relative inline-block" data-project-menu>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenMenuId(openMenuId === p._id ? null : p._id);
                            }}
                            className="w-8 h-8 rounded-lg border border-[#e2e8f2] bg-white hover:bg-[#eef4ff] text-[#40516d] inline-flex items-center justify-center"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </button>

                          {openMenuId === p._id && (
                            <div className="absolute right-0 top-9 z-40 w-48 bg-white border border-[#e5eaf2] rounded-xl shadow-xl p-1.5 text-left space-y-0.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  setSelectedProject(p);
                                  setModalMode('view');
                                }}
                                className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-bold text-[#465671] hover:bg-[#f2f6fd] hover:text-[#174ca6]"
                              >
                                <Eye className="w-3.5 h-3.5" /> View Details
                              </button>
                              <button
                                type="button"
                                onClick={() => openEditModal(p)}
                                className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-bold text-[#465671] hover:bg-[#f2f6fd] hover:text-[#174ca6]"
                              >
                                <Edit3 className="w-3.5 h-3.5" /> Edit Project
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  setSelectedProject(p);
                                  setNewStatus(p.status || 'Upcoming');
                                  setModalMode('status');
                                }}
                                className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-bold text-[#465671] hover:bg-[#f2f6fd] hover:text-[#174ca6]"
                              >
                                <RefreshCw className="w-3.5 h-3.5" /> Change Status
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  setSelectedProject(p);
                                  setNewManager(p.manager || 'Unassigned');
                                  setModalMode('manager');
                                }}
                                className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-bold text-[#465671] hover:bg-[#f2f6fd] hover:text-[#174ca6]"
                              >
                                <UserCheck className="w-3.5 h-3.5" /> Assign Lead Manager
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteProject(p)}
                                className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-bold text-[#d52b3a] hover:bg-[#fff1f2]"
                              >
                                <Trash2 className="w-3.5 h-3.5" /> Delete Project
                              </button>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#8491a6]">
          <span>
            Showing {filteredProjects.length ? `${(currentPage - 1) * pageSize + 1}–${Math.min(currentPage * pageSize, filteredProjects.length)}` : 0} of {filteredProjects.length} projects
          </span>
          <div className="flex gap-1.5">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="px-2.5 h-7 border border-[#e4eaf3] rounded-md bg-white disabled:opacity-40"
            >
              ‹
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                type="button"
                onClick={() => setCurrentPage(page)}
                className={`px-2.5 h-7 border rounded-md ${currentPage === page ? 'bg-[#2d2d78] text-white border-[#2d2d78]' : 'bg-white border-[#e4eaf3]'}`}
              >
                {page}
              </button>
            ))}
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="px-2.5 h-7 border border-[#e4eaf3] rounded-md bg-white disabled:opacity-40"
            >
              ›
            </button>
          </div>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {(modalMode === 'add' || modalMode === 'edit') && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl">
            <div className="px-5 py-4 border-b border-[#e4eaf3] flex items-center justify-between">
              <strong className="text-base text-[#18243b]">
                {modalMode === 'add' ? 'Add New Project' : 'Edit Project'}
              </strong>
              <button type="button" onClick={() => setModalMode(null)} className="w-8 h-8 rounded-lg bg-[#f1f4f9] flex items-center justify-center">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveProject} className="p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-extrabold text-[#53617a] mb-1">Project Name *</label>
                  <input
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Enter project or business name"
                    className="w-full h-10 border border-[#dce5f2] bg-[#f9fbff] rounded-lg px-3 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-extrabold text-[#53617a] mb-1">Property Type</label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                    className="w-full h-10 border border-[#dce5f2] bg-[#f9fbff] rounded-lg px-3 text-xs"
                  >
                    {PROPERTY_TYPES.map((t) => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-extrabold text-[#53617a] mb-1">Contact Number *</label>
                  <input
                    value={form.contactNo}
                    onChange={(e) => setForm({ ...form, contactNo: e.target.value })}
                    placeholder="10-digit contact number"
                    className="w-full h-10 border border-[#dce5f2] bg-[#f9fbff] rounded-lg px-3 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-extrabold text-[#53617a] mb-1">State *</label>
                  <input
                    value={form.state}
                    onChange={(e) => setForm({ ...form, state: e.target.value })}
                    placeholder="State"
                    className="w-full h-10 border border-[#dce5f2] bg-[#f9fbff] rounded-lg px-3 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-extrabold text-[#53617a] mb-1">City *</label>
                  <input
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    placeholder="City"
                    className="w-full h-10 border border-[#dce5f2] bg-[#f9fbff] rounded-lg px-3 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-extrabold text-[#53617a] mb-1">Expected Opening</label>
                  <input
                    type="date"
                    value={form.opening}
                    onChange={(e) => setForm({ ...form, opening: e.target.value })}
                    className="w-full h-10 border border-[#dce5f2] bg-[#f9fbff] rounded-lg px-3 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-extrabold text-[#53617a] mb-1">Seating Capacity</label>
                  <select
                    value={form.capacity}
                    onChange={(e) => setForm({ ...form, capacity: e.target.value })}
                    className="w-full h-10 border border-[#dce5f2] bg-[#f9fbff] rounded-lg px-3 text-xs"
                  >
                    {CAPACITY_OPTIONS.map((c) => <option key={c}>{c}</option>)}
                  </select>
                </div>
                {modalMode === 'edit' && (
                  <div>
                    <label className="block text-[11px] font-extrabold text-[#53617a] mb-1">Status</label>
                    <select
                      value={form.status}
                      onChange={(e) => setForm({ ...form, status: e.target.value })}
                      className="w-full h-10 border border-[#dce5f2] bg-[#f9fbff] rounded-lg px-3 text-xs"
                    >
                      <option>Upcoming</option>
                      <option>Running</option>
                      <option>Closed</option>
                    </select>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-[11px] font-extrabold text-[#53617a] mb-1.5">Requirements *</label>
                <div className="flex flex-wrap gap-2">
                  {REQUIREMENT_OPTIONS.map((opt) => {
                    const active = form.req.includes(opt);
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => handleToggleArrayField('req', opt)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${active ? 'bg-[#2d2d78] text-white border-[#2d2d78]' : 'bg-[#f9fbff] text-[#53617a] border-[#dce5f2]'}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-extrabold text-[#53617a] mb-1.5">Cuisine</label>
                <div className="flex flex-wrap gap-2">
                  {CUISINE_OPTIONS.map((opt) => {
                    const active = form.cuisine.includes(opt);
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => handleToggleArrayField('cuisine', opt)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${active ? 'bg-[#2563eb] text-white border-[#2563eb]' : 'bg-[#f9fbff] text-[#53617a] border-[#dce5f2]'}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-extrabold text-[#53617a] mb-1.5">Banner Photo / Opening Photo</label>
                <div className="border border-dashed border-[#b9c8dd] rounded-xl bg-[#f8faff] p-3.5 flex items-center gap-3.5">
                  <div className="w-28 h-18 rounded-lg bg-[#eef3fb] border border-[#dfe7f2] flex items-center justify-center overflow-hidden text-[11px] text-[#8997ad] shrink-0">
                    {form.bannerPhoto ? <img src={form.bannerPhoto} alt="Preview" className="w-full h-full object-cover" /> : 'Photo preview'}
                  </div>
                  <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-white border border-[#dce5f2] text-xs font-bold cursor-pointer">
                    <Upload className="w-3.5 h-3.5" /> Upload Image
                    <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                  </label>
                </div>
              </div>

              <div className="pt-3 border-t border-[#e4eaf3] flex justify-end gap-2">
                <button type="button" onClick={() => setModalMode(null)} className="px-4 py-2 rounded-lg border border-[#e4eaf3] text-xs font-bold text-[#53627b]">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="px-5 py-2 rounded-lg bg-[#2d2d78] text-white text-xs font-bold disabled:opacity-60">
                  {saving ? 'Saving...' : modalMode === 'add' ? 'Create Project' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Modal */}
      {modalMode === 'view' && selectedProject && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl">
            <div className="px-5 py-4 border-b border-[#e4eaf3] flex items-center justify-between">
              <strong className="text-base text-[#18243b]">Project Details</strong>
              <button type="button" onClick={() => setModalMode(null)} className="w-8 h-8 rounded-lg bg-[#f1f4f9] flex items-center justify-center">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-4 text-xs text-[#475569]">
              {selectedProject.bannerPhoto && (
                <img src={selectedProject.bannerPhoto} alt={selectedProject.name} className="w-full h-44 object-cover rounded-xl" />
              )}
              <div>
                <h3 className="text-lg font-black text-[#18243b]">{selectedProject.name}</h3>
                <p className="text-slate-500">{selectedProject.type} · Source: {selectedProject.source || 'website'}</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><strong>Contact:</strong><br />{selectedProject.contactNo}</div>
                <div><strong>Location:</strong><br />{selectedProject.city}, {selectedProject.state}</div>
                <div><strong>Opening Date:</strong><br />{formatDate(selectedProject.opening)}</div>
                <div><strong>Capacity:</strong><br />{selectedProject.capacity || '—'}</div>
                <div className="col-span-2"><strong>Requirements:</strong><br />{(selectedProject.req || []).join(', ') || '—'}</div>
                <div className="col-span-2"><strong>Cuisine:</strong><br />{(selectedProject.cuisine || []).join(', ') || '—'}</div>
                <div><strong>Status:</strong><br />{selectedProject.status}</div>
                <div><strong>Lead Manager:</strong><br />{selectedProject.manager || 'Unassigned'}</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Change Status Modal */}
      {modalMode === 'status' && selectedProject && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <strong className="text-base text-[#18243b]">Change Project Status</strong>
              <button type="button" onClick={() => setModalMode(null)}><X className="w-4 h-4" /></button>
            </div>
            <p className="text-xs text-slate-600">Update status for <b>{selectedProject.name}</b></p>
            <select
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value)}
              className="w-full h-10 border border-[#dce5f2] bg-[#f9fbff] rounded-lg px-3 text-xs"
            >
              <option value="Upcoming">Upcoming</option>
              <option value="Running">Running</option>
              <option value="Closed">Closed</option>
            </select>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setModalMode(null)} className="px-4 py-2 rounded-lg border text-xs font-bold">Cancel</button>
              <button type="button" disabled={saving} onClick={handleStatusUpdate} className="px-4 py-2 rounded-lg bg-[#2d2d78] text-white text-xs font-bold">
                {saving ? 'Updating...' : 'Update Status'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Assign Manager Modal */}
      {modalMode === 'manager' && selectedProject && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <strong className="text-base text-[#18243b]">Assign Lead Manager</strong>
              <button type="button" onClick={() => setModalMode(null)}><X className="w-4 h-4" /></button>
            </div>
            <p className="text-xs text-slate-600">Assign a lead manager for <b>{selectedProject.name}</b></p>
            <select
              value={newManager}
              onChange={(e) => setNewManager(e.target.value)}
              className="w-full h-10 border border-[#dce5f2] bg-[#f9fbff] rounded-lg px-3 text-xs"
            >
              {DEFAULT_MANAGERS.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setModalMode(null)} className="px-4 py-2 rounded-lg border text-xs font-bold">Cancel</button>
              <button type="button" disabled={saving} onClick={handleManagerAssign} className="px-4 py-2 rounded-lg bg-[#2d2d78] text-white text-xs font-bold">
                {saving ? 'Saving...' : 'Assign Manager'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
