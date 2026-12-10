import React, { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import axios from 'axios';
import Swal from 'sweetalert2';
import {
  Zap,
  Plus,
  Search,
  Download,
  MoreVertical,
  X,
  Check,
  Users,
  FileCheck,
  Calendar,
  RefreshCw,
  IndianRupee,
  Briefcase,
  Building2,
  ClipboardList,
  BarChart3,
  Settings as SettingsIcon,
  CheckCircle2,
  Package,
} from 'lucide-react';
import API_BASE_URL from '../apiConfig';

const STAGES = [
  'New Lead',
  'Registration Paid',
  'Package Created',
  'Package Paid',
  'Applied',
  'Shortlisting',
  'Documents',
  'Trial',
  'Selected',
  'Joined',
  'Completed',
];

const DOC_NAMES = [
  'Identity Proof',
  'Address Proof',
  'PAN Card',
  'Experience Certificate',
  'Previous Employer Reference',
  'Police Verification (if applicable)',
];

const SAMPLE_LEADS = [
  {
    id: 'QH-00125',
    date: '10 Dec 2026',
    customer: 'ABC Restaurant',
    mobile: '98765 43210',
    type: 'Commercial',
    city: 'Lucknow',
    staff: 3,
    category: 'Executive Chef, Commi Chef, Helper',
    package: 'Custom Package',
    value: 11985,
    gst: 2157.3,
    total: 14142.3,
    payment: 'Paid',
    status: 'Shortlisting',
    sales: 'Rohit Sharma',
    hr: 'Neha Verma',
    food: 'Both Food & Accommodation',
    address: 'Gomti Nagar, Lucknow',
    salary: '₹15,000 – ₹20,000 / month',
    profiles: 9,
    shortlisted: 4,
    docs: 1,
    trials: 1,
    joined: 0,
    replacements: 2,
    used: 0,
    validity: 6,
    notes: 'Customer prefers candidates with hotel experience.',
    candidates: [
      {
        id: 'CAN-001',
        name: 'Rahul Kumar',
        role: 'Executive Chef',
        experience: '8 years',
        skills: 'Multi-cuisine, North Indian',
        city: 'Lucknow',
        salary: '₹25,000',
        status: 'Shortlisted',
        profileUrl: '',
        fileName: '',
        sharedDate: '10 Dec 2026',
      },
      {
        id: 'CAN-002',
        name: 'Amit Verma',
        role: 'Commi Chef',
        experience: '5 years',
        skills: 'Indian, Tandoor',
        city: 'Lucknow',
        salary: '₹21,000',
        status: 'Applied',
        profileUrl: '',
        fileName: '',
        sharedDate: '10 Dec 2026',
      },
      {
        id: 'CAN-003',
        name: 'Sanjay Yadav',
        role: 'Kitchen Helper',
        experience: '3 years',
        skills: 'Kitchen preparation',
        city: 'Lucknow',
        salary: '₹14,000',
        status: 'Applied',
        profileUrl: '',
        fileName: '',
        sharedDate: '10 Dec 2026',
      },
    ],
    documentsFiles: {},
    replacementManager: '',
    replacementForwardStatus: '',
  },
  {
    id: 'QH-00124',
    date: '09 Dec 2026',
    customer: 'Ananya Sharma',
    mobile: '98111 22334',
    type: 'Domestic',
    city: 'Lucknow',
    staff: 1,
    category: 'Home Cook',
    package: 'Standard',
    value: 7999,
    gst: 1439.82,
    total: 9438.82,
    payment: 'Paid',
    status: 'Trial',
    sales: 'Priya Singh',
    hr: 'Neha Verma',
    food: 'Food Provided',
    address: 'Aliganj, Lucknow',
    salary: '₹18,000 – ₹22,000 / month',
    profiles: 4,
    shortlisted: 2,
    docs: 2,
    trials: 1,
    joined: 0,
    replacements: 2,
    used: 0,
    validity: 6,
    notes: '10-hour service required.',
    candidates: [],
    documentsFiles: {},
  },
  {
    id: 'QH-00123',
    date: '08 Dec 2026',
    customer: 'The Urban Cafe',
    mobile: '98989 12121',
    type: 'Commercial',
    city: 'Kanpur',
    staff: 2,
    category: 'Chef, Kitchen Helper',
    package: 'Basic',
    value: 5990,
    gst: 1078.2,
    total: 7068.2,
    payment: 'Pending',
    status: 'Package Created',
    sales: 'Rohit Sharma',
    hr: 'Amit Kumar',
    food: 'Accommodation Provided',
    address: 'Swaroop Nagar, Kanpur',
    salary: '₹14,000 – ₹25,000 / month',
    profiles: 0,
    shortlisted: 0,
    docs: 0,
    trials: 0,
    joined: 0,
    replacements: 1,
    used: 0,
    validity: 3,
    notes: '',
    candidates: [],
    documentsFiles: {},
  },
  {
    id: 'QH-00122',
    date: '07 Dec 2026',
    customer: 'Rahul Mehta',
    mobile: '97979 45678',
    type: 'Domestic',
    city: 'Lucknow',
    staff: 1,
    category: 'Premium Home Cook',
    package: 'Premium',
    value: 14999,
    gst: 2699.82,
    total: 17698.82,
    payment: 'Paid',
    status: 'Joined',
    sales: 'Priya Singh',
    hr: 'Amit Kumar',
    food: 'Both Food & Accommodation',
    address: 'Indira Nagar, Lucknow',
    salary: '₹25,000 / month',
    profiles: 5,
    shortlisted: 3,
    docs: 1,
    trials: 2,
    joined: 1,
    replacements: 3,
    used: 0,
    validity: 12,
    notes: 'Joined successfully.',
    candidates: [],
    documentsFiles: {},
  },
  {
    id: 'QH-00121',
    date: '06 Dec 2026',
    customer: 'Spice Route Hotel',
    mobile: '96666 55443',
    type: 'Commercial',
    city: 'Varanasi',
    staff: 4,
    category: 'Chef, Commi Chef, Waiter, Helper',
    package: 'Custom Package',
    value: 15980,
    gst: 2876.4,
    total: 18856.4,
    payment: 'Paid',
    status: 'Documents',
    sales: 'Rohit Sharma',
    hr: 'Neha Verma',
    food: 'Both Food & Accommodation',
    address: 'Sigra, Varanasi',
    salary: 'Multiple salary ranges',
    profiles: 12,
    shortlisted: 6,
    docs: 3,
    trials: 0,
    joined: 0,
    replacements: 2,
    used: 0,
    validity: 6,
    notes: '',
    candidates: [],
    documentsFiles: {},
  },
];

const money = (n) =>
  '₹' + Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 });

const STATUS_BADGE_MAP = {
  'New Lead': 'bg-blue-50 text-blue-700 border-blue-200',
  'Registration Paid': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Package Created': 'bg-amber-50 text-amber-700 border-amber-200',
  'Package Paid': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Applied: 'bg-sky-50 text-sky-700 border-sky-200',
  Shortlisting: 'bg-blue-50 text-blue-700 border-blue-200',
  Shortlisted: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Documents: 'bg-purple-50 text-purple-700 border-purple-200',
  Trial: 'bg-amber-50 text-amber-700 border-amber-200',
  Scheduled: 'bg-amber-50 text-amber-700 border-amber-200',
  Selected: 'bg-purple-50 text-purple-700 border-purple-200',
  Joined: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Partial: 'bg-amber-50 text-amber-700 border-amber-200',
  Pending: 'bg-rose-50 text-rose-700 border-rose-200',
  'On Hold': 'bg-rose-50 text-rose-700 border-rose-200',
  Cancelled: 'bg-rose-50 text-rose-700 border-rose-200',
  'Forwarded to Assignment': 'bg-indigo-50 text-indigo-700 border-indigo-200',
};

const StatusBadge = ({ value }) => {
  const cls = STATUS_BADGE_MAP[value] || 'bg-slate-100 text-slate-600 border-slate-200';
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${cls}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {value || '—'}
    </span>
  );
};

const NAV_VIEWS = [
  { id: 'overview', label: 'Dashboard', icon: BarChart3 },
  { id: 'leads', label: 'All Quick Hiring Leads', icon: Zap },
  { id: 'clients', label: 'Client Management', icon: Building2 },
  { id: 'requirements', label: 'Staff Requirements', icon: ClipboardList },
  { id: 'packages', label: 'Package Management', icon: Package },
  { id: 'applied', label: 'Applied Candidates', icon: Users },
  { id: 'shortlisting', label: 'Profile Shortlisting', icon: CheckCircle2 },
  { id: 'documents', label: 'Document Verification', icon: FileCheck },
  { id: 'trials', label: 'Interview & Trial', icon: Calendar },
  { id: 'hired', label: 'Selected / Hired', icon: Briefcase },
  { id: 'replacements', label: 'Replacement / Assign', icon: RefreshCw },
  { id: 'completed', label: 'Completed Hiring', icon: Check },
  { id: 'payments', label: 'Payments & Invoices', icon: IndianRupee },
  { id: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: SettingsIcon },
];

export default function QuickHiringManagement() {
  const location = useLocation();
  const [leads, setLeads] = useState(() => {
    try {
      const saved = localStorage.getItem('zomoQuickHiringLeads');
      return saved ? JSON.parse(saved) : SAMPLE_LEADS;
    } catch {
      return SAMPLE_LEADS;
    }
  });

  const [activeView, setActiveView] = useState('leads');
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('');
  const [openMenuId, setOpenMenuId] = useState(null);

  // Modals
  const [selectedLeadId, setSelectedLeadId] = useState(null);
  const [detailTab, setDetailTab] = useState('Overview');
  const [leadFormModal, setLeadFormModal] = useState(null); // null | { mode: 'create' | 'edit', lead?: obj }
  const [actionModal, setActionModal] = useState(null); // null | { type: 'assign' | 'status', leadId: string }
  const [profileModalLeadId, setProfileModalLeadId] = useState(null);
  const [trialModalLeadId, setTrialModalLeadId] = useState(null);
  const [replacementModalLeadId, setReplacementModalLeadId] = useState(null);

  // Package Rules State
  const [pkgRules, setPkgRules] = useState({
    shortlisting: 499,
    trial: 999,
    doc: 999,
    replacement: 499,
    support: 999,
    gst: 18,
  });

  // Sync URL query ?view=...
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const v = params.get('view');
    if (v && NAV_VIEWS.some((n) => n.id === v)) {
      setActiveView(v);
    }
  }, [location.search]);

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('zomoQuickHiringLeads', JSON.stringify(leads));
    } catch {
      // ignore storage quota errors
    }
  }, [leads]);

  // Fetch live Quick Hiring jobs from backend and merge
  useEffect(() => {
    const fetchLiveQuickHiring = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get(`${API_BASE_URL}/jobs?_t=${Date.now()}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        const jobs = Array.isArray(res.data?.jobs)
          ? res.data.jobs
          : Array.isArray(res.data)
          ? res.data
          : [];

        const quickJobs = jobs.filter(
          (j) =>
            j.source === 'web-quick-hiring' ||
            String(j.hiringType || '').toLowerCase().includes('quick hiring') ||
            String(j.jobCode || '').startsWith('ZOMO-QH-')
        );

        if (quickJobs.length > 0) {
          setLeads((prev) => {
            const existingIds = new Set(prev.map((p) => p.id));
            const mapped = quickJobs
              .filter((j) => !existingIds.has(j.jobCode || j._id))
              .map((j) => {
                const reqs = Array.isArray(j.staffRequirements) ? j.staffRequirements : [];
                const totalStaff =
                  reqs.reduce((sum, r) => sum + Number(r.count || 1), 0) || Number(j.vacancies || 1);
                const subtotal = Number(j.pricing?.staffCharges || totalStaff * 3995);
                const gst = Number(j.pricing?.gst || subtotal * 0.18);
                const total = Number(j.pricing?.totalAmount || j.pricing?.total || subtotal + gst);
                return {
                  id: j.jobCode || j._id,
                  backendId: j._id,
                  date: j.createdAt
                    ? new Date(j.createdAt).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })
                    : 'Today',
                  customer: j.contactName || j.outletName || 'Customer',
                  mobile: j.contactPhone || j.phone || '—',
                  type:
                    String(j.hiringPurpose || j.category || '').toLowerCase().includes('domestic') ||
                    j.jobCategory === 'home'
                      ? 'Domestic'
                      : 'Commercial',
                  city: j.city || 'Lucknow',
                  staff: totalStaff,
                  category:
                    reqs.map((r) => r.role || r.category).filter(Boolean).join(', ') ||
                    j.jobPosition ||
                    'Cook / Staff',
                  package: 'Custom Package',
                  value: subtotal,
                  gst,
                  total,
                  payment: j.paymentStatus === 'PAID' ? 'Paid' : 'Pending',
                  status: 'New Lead',
                  sales: 'Unassigned',
                  hr: 'Unassigned',
                  food: reqs[0]?.accommodation || 'Not specified',
                  address: j.location || j.address || '',
                  salary: reqs[0]?.salary || j.salaryRange || 'Negotiable',
                  requirements: reqs.map((r) => ({
                    serviceCategory: r.category || j.jobCategory || 'Staff',
                    staffPosition: r.role || 'Staff',
                    staffCount: r.count || 1,
                    salary: r.salary || 'Negotiable',
                    gender: r.genderPref || 'Not specified',
                    facility: r.accommodation || 'Not specified',
                  })),
                  profiles: 0,
                  shortlisted: 0,
                  docs: 0,
                  trials: 0,
                  joined: 0,
                  replacements: Number(j.selectedPlan?.replacements || 1),
                  used: 0,
                  validity: Number(j.selectedPlan?.supportMonths || 1),
                  notes: j.notes || '',
                  candidates: [],
                  documentsFiles: {},
                };
              });
            return mapped.length ? [...mapped, ...prev] : prev;
          });
        }
      } catch {
        // Backend optional in offline demo mode
      }
    };
    fetchLiveQuickHiring();
  }, []);

  const selectedLead = useMemo(
    () => leads.find((l) => l.id === selectedLeadId) || null,
    [leads, selectedLeadId]
  );

  const filteredLeads = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leads.filter((l) => {
      const matchQ =
        !q || [l.id, l.customer, l.mobile, l.city, l.category].join(' ').toLowerCase().includes(q);
      const matchType = !typeFilter || l.type === typeFilter;
      const matchStatus = !statusFilter || l.status === statusFilter;
      const matchPay = !paymentFilter || l.payment === paymentFilter;
      return matchQ && matchType && matchStatus && matchPay;
    });
  }, [leads, search, typeFilter, statusFilter, paymentFilter]);

  const updateLead = (id, updater) => {
    setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, ...updater(l) } : l)));
  };

  const handleExportCSV = () => {
    const headers = [
      'Lead ID',
      'Date',
      'Customer',
      'Mobile',
      'Type',
      'City',
      'Staff',
      'Category',
      'Package',
      'Package Value',
      'GST',
      'Final Amount',
      'Payment',
      'Status',
      'Salesperson',
      'HR',
    ];
    const rows = leads.map((l) => [
      l.id,
      l.date,
      l.customer,
      l.mobile,
      l.type,
      l.city,
      l.staff,
      l.category,
      l.package,
      l.value,
      l.gst,
      l.total,
      l.payment,
      l.status,
      l.sales,
      l.hr,
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((v) => '"' + String(v ?? '').replace(/"/g, '""') + '"').join(','))
      .join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = 'zomocook-quick-hiring-leads.csv';
    a.click();
    URL.revokeObjectURL(a.href);
    Swal.fire({ icon: 'success', title: 'Exported', text: 'CSV downloaded.', timer: 1500, showConfirmButton: false });
  };

  const handleDeleteLead = async (lead) => {
    const res = await Swal.fire({
      icon: 'warning',
      title: `Delete ${lead.id}?`,
      text: `Are you sure you want to delete ${lead.customer}?`,
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      confirmButtonText: 'Yes, Delete',
    });
    if (res.isConfirmed) {
      setLeads((prev) => prev.filter((x) => x.id !== lead.id));
      if (selectedLeadId === lead.id) setSelectedLeadId(null);
    }
  };

  const renderLeadTable = (rows) => {
    if (!rows.length) {
      return (
        <div className="p-10 text-center text-slate-400 text-sm font-medium">
          No matching quick hiring records found.
        </div>
      );
    }
    return (
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse whitespace-nowrap">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-[10.5px] uppercase tracking-wider text-slate-500 font-extrabold">
              <th className="py-3 px-4">Lead / Date</th>
              <th className="py-3 px-4">Client</th>
              <th className="py-3 px-4">Service</th>
              <th className="py-3 px-4">City</th>
              <th className="py-3 px-4">Staff</th>
              <th className="py-3 px-4">Package Value</th>
              <th className="py-3 px-4">Payment</th>
              <th className="py-3 px-4">Hiring Status</th>
              <th className="py-3 px-4">Assigned Team</th>
              <th className="py-3 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-[12.5px] text-slate-600">
            {rows.map((l) => (
              <tr key={l.id} className="hover:bg-slate-50/70 transition-colors">
                <td className="py-3 px-4">
                  <strong className="text-slate-900 block">{l.id}</strong>
                  <span className="text-[11px] text-slate-400">{l.date}</span>
                </td>
                <td className="py-3 px-4">
                  <strong className="text-slate-900 block">{l.customer}</strong>
                  <span className="text-[11px] text-slate-400">{l.mobile}</span>
                </td>
                <td className="py-3 px-4 font-medium">{l.type}</td>
                <td className="py-3 px-4">{l.city}</td>
                <td className="py-3 px-4">
                  <strong className="text-slate-900 block">{l.staff} Staff</strong>
                  <span className="text-[11px] text-slate-400 max-w-[180px] truncate block">
                    {l.category}
                  </span>
                </td>
                <td className="py-3 px-4 font-extrabold text-slate-900">{money(l.total)}</td>
                <td className="py-3 px-4">
                  <StatusBadge value={l.payment} />
                </td>
                <td className="py-3 px-4">
                  <StatusBadge value={l.status} />
                </td>
                <td className="py-3 px-4">
                  <span className="font-semibold text-slate-800 block">{l.sales}</span>
                  <span className="text-[11px] text-slate-400">HR: {l.hr}</span>
                </td>
                <td className="py-3 px-4 text-right relative">
                  <button
                    type="button"
                    onClick={() => setOpenMenuId(openMenuId === l.id ? null : l.id)}
                    className="w-8 h-8 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 inline-flex items-center justify-center text-slate-600 cursor-pointer"
                  >
                    <MoreVertical className="w-4 h-4" />
                  </button>
                  {openMenuId === l.id && (
                    <div className="absolute right-4 top-12 z-30 w-52 bg-white border border-slate-200 rounded-xl shadow-xl p-1.5 text-left">
                      <button
                        type="button"
                        onClick={() => {
                          setOpenMenuId(null);
                          setSelectedLeadId(l.id);
                          setDetailTab('Overview');
                        }}
                        className="w-full text-left px-3 py-2 rounded-lg hover:bg-blue-50 text-xs font-semibold text-slate-700"
                      >
                        🔍 View Lead Details
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setOpenMenuId(null);
                          setLeadFormModal({ mode: 'edit', lead: l });
                        }}
                        className="w-full text-left px-3 py-2 rounded-lg hover:bg-blue-50 text-xs font-semibold text-slate-700"
                      >
                        ✏️ Edit Lead
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setOpenMenuId(null);
                          setActionModal({ type: 'assign', leadId: l.id });
                        }}
                        className="w-full text-left px-3 py-2 rounded-lg hover:bg-blue-50 text-xs font-semibold text-slate-700"
                      >
                        👤 Assign Leads Manager
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setOpenMenuId(null);
                          setActionModal({ type: 'status', leadId: l.id });
                        }}
                        className="w-full text-left px-3 py-2 rounded-lg hover:bg-blue-50 text-xs font-semibold text-slate-700"
                      >
                        ⇄ Change Hiring Status
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setOpenMenuId(null);
                          handleDeleteLead(l);
                        }}
                        className="w-full text-left px-3 py-2 rounded-lg hover:bg-rose-50 text-xs font-semibold text-rose-600"
                      >
                        🗑 Delete
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div className="p-4 sm:p-6 space-y-5 bg-[#f5f7fb] min-h-screen">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-blue-600">
            Zomocook · Quick Hiring
          </span>
          <h1 className="text-2xl font-extrabold text-[#14284b] mt-0.5">
            {NAV_VIEWS.find((v) => v.id === activeView)?.label || 'Quick Hiring Management'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Manage Urgent / Quick Hiring leads, custom packages, candidate profiles, documents, trials &amp; replacements.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExportCSV}
            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
          <button
            type="button"
            onClick={() => setLeadFormModal({ mode: 'create' })}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Create New Lead
          </button>
        </div>
      </div>

      {/* Sub-navigation Bar (mirrors HTML sidebar) */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5">
        {NAV_VIEWS.map((nav) => {
          const Icon = nav.icon;
          const active = activeView === nav.id;
          return (
            <button
              key={nav.id}
              type="button"
              onClick={() => setActiveView(nav.id)}
              className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap inline-flex items-center gap-1.5 transition cursor-pointer ${
                active
                  ? 'bg-[#302e79] text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {nav.label}
              {nav.id === 'leads' && (
                <span className="ml-1 px-1.5 py-0.5 rounded-full bg-white/20 text-[10px]">
                  {leads.length}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ================= VIEW: OVERVIEW / DASHBOARD ================= */}
      {activeView === 'overview' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total Quick Hiring Leads', val: leads.length },
              {
                label: 'Active Hiring Leads',
                val: leads.filter((l) => !['Completed', 'Cancelled'].includes(l.status)).length,
              },
              {
                label: 'Payment Pending',
                val: leads.filter((l) => l.payment !== 'Paid').length,
              },
              {
                label: 'Total Staff Required',
                val: leads.reduce((a, l) => a + Number(l.staff || 0), 0),
              },
            ].map((k) => (
              <div
                key={k.label}
                className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs"
              >
                <span className="text-[11px] font-bold text-slate-500">{k.label}</span>
                <div className="text-2xl font-extrabold text-[#14284b] mt-2">{k.val}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
              <h3 className="font-extrabold text-sm text-[#14284b] mb-4">Hiring Pipeline</h3>
              <div className="space-y-2.5">
                {STAGES.map((s) => {
                  const count = leads.filter((l) => l.status === s).length;
                  const pct = leads.length ? Math.max((count / leads.length) * 100, count ? 8 : 0) : 0;
                  return (
                    <div key={s} className="grid grid-cols-[130px_1fr_32px] items-center gap-3 text-xs">
                      <span className="font-semibold text-slate-600">{s}</span>
                      <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-blue-600 to-teal-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <strong className="text-right text-slate-800">{count}</strong>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
              <h3 className="font-extrabold text-sm text-[#14284b] mb-4">Pending Actions</h3>
              <div className="space-y-3 text-xs">
                <div className="flex justify-between py-2 border-b border-slate-100">
                  <span className="text-slate-600">Payment follow-ups</span>
                  <strong>{leads.filter((l) => l.payment !== 'Paid').length}</strong>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-100">
                  <span className="text-slate-600">Document verification</span>
                  <strong>{leads.filter((l) => l.status === 'Documents').length}</strong>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-100">
                  <span className="text-slate-600">Shortlisting in progress</span>
                  <strong>{leads.filter((l) => l.status === 'Shortlisting').length}</strong>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-slate-600">Replacement requests</span>
                  <strong>{leads.filter((l) => l.replacementRequest).length}</strong>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-extrabold text-sm text-[#14284b]">Recent Quick Hiring Leads</h3>
              <button
                type="button"
                onClick={() => setActiveView('leads')}
                className="text-xs font-bold text-blue-600 hover:underline cursor-pointer"
              >
                View all →
              </button>
            </div>
            {renderLeadTable(leads.slice(0, 5))}
          </div>
        </div>
      )}

      {/* ================= VIEW: ALL LEADS / CLIENTS / COMPLETED ================= */}
      {(activeView === 'leads' || activeView === 'clients' || activeView === 'completed') && (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
          {activeView === 'leads' && (
            <div className="p-4 border-b border-slate-100 flex flex-wrap items-center gap-2.5">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search lead ID, client, mobile or city..."
                  className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-xs font-medium"
                />
              </div>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700"
              >
                <option value="">All Services</option>
                <option value="Domestic">Domestic</option>
                <option value="Commercial">Commercial</option>
              </select>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700"
              >
                <option value="">All Statuses</option>
                {STAGES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <select
                value={paymentFilter}
                onChange={(e) => setPaymentFilter(e.target.value)}
                className="border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700"
              >
                <option value="">All Payments</option>
                <option value="Paid">Paid</option>
                <option value="Partial">Partial</option>
                <option value="Pending">Pending</option>
              </select>
            </div>
          )}
          {renderLeadTable(
            activeView === 'completed'
              ? leads.filter((l) => l.status === 'Completed')
              : filteredLeads
          )}
        </div>
      )}

      {/* ================= VIEW: STAFF REQUIREMENTS ================= */}
      {activeView === 'requirements' && (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse whitespace-nowrap">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[10.5px] uppercase text-slate-500 font-extrabold">
                  <th className="py-3 px-4">Lead ID</th>
                  <th className="py-3 px-4">Client</th>
                  <th className="py-3 px-4">Requirement</th>
                  <th className="py-3 px-4">Staff Count</th>
                  <th className="py-3 px-4">Salary Range</th>
                  <th className="py-3 px-4">Food / Stay</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {leads.flatMap((l) =>
                  l.category.split(',').map((c, idx) => (
                    <tr key={`${l.id}-${idx}`}>
                      <td className="py-3 px-4 font-bold">{l.id}</td>
                      <td className="py-3 px-4">{l.customer}</td>
                      <td className="py-3 px-4 font-bold text-slate-900">{c.trim()}</td>
                      <td className="py-3 px-4">1 Staff</td>
                      <td className="py-3 px-4">{l.salary}</td>
                      <td className="py-3 px-4">{l.food}</td>
                      <td className="py-3 px-4">
                        <StatusBadge value={l.status} />
                      </td>
                      <td className="py-3 px-4">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedLeadId(l.id);
                            setDetailTab('Requirements');
                          }}
                          className="px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-bold hover:bg-slate-50 cursor-pointer"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= VIEW: PACKAGE MANAGEMENT ================= */}
      {activeView === 'packages' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
            <h3 className="font-extrabold text-sm text-[#14284b]">Per-Staff Package Pricing Rules</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {[
                ['Multiple Profile Shortlisting (₹)', 'shortlisting'],
                ['Interview & Trial Coordination (₹)', 'trial'],
                ['Document Verification (₹)', 'doc'],
                ['Replacement Support (₹)', 'replacement'],
                ['Zomocook Support Duration (₹)', 'support'],
                ['GST (%)', 'gst'],
              ].map(([lbl, key]) => (
                <div key={key}>
                  <label className="block font-bold text-slate-600 mb-1">{lbl}</label>
                  <input
                    type="number"
                    value={pkgRules[key]}
                    onChange={(e) =>
                      setPkgRules((prev) => ({ ...prev, [key]: Number(e.target.value) }))
                    }
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 font-bold"
                  />
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() =>
                Swal.fire({
                  icon: 'success',
                  title: 'Pricing Rules Saved',
                  timer: 1400,
                  showConfirmButton: false,
                })
              }
              className="px-4 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold cursor-pointer"
            >
              Save Pricing Rules
            </button>
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
            <div className="px-5 py-4 border-b border-slate-100">
              <h3 className="font-extrabold text-sm text-[#14284b]">Assigned Customer Packages</h3>
            </div>
            {renderLeadTable(leads)}
          </div>
        </div>
      )}

      {/* ================= VIEW: APPLIED / SHORTLISTING / DOCS / TRIALS / HIRED / REPLACEMENTS / PAYMENTS / REPORTS / SETTINGS ================= */}
      {['applied', 'shortlisting', 'documents', 'trials', 'hired', 'replacements', 'payments'].includes(
        activeView
      ) && (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-extrabold text-sm text-[#14284b]">
              {NAV_VIEWS.find((n) => n.id === activeView)?.label}
            </h3>
            <span className="text-xs text-slate-500 font-semibold">
              Click any row&apos;s View / Manage button to update details &amp; sync with Customer Dashboard
            </span>
          </div>
          {renderLeadTable(
            activeView === 'payments'
              ? leads
              : activeView === 'trials'
              ? leads.filter((l) => l.trials > 0 || l.status === 'Trial')
              : activeView === 'hired'
              ? leads.filter((l) => l.joined > 0 || ['Selected', 'Joined'].includes(l.status))
              : activeView === 'replacements'
              ? leads.filter((l) => l.replacements > 0 || l.replacementRequest)
              : leads
          )}
        </div>
      )}

      {activeView === 'reports' && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-5">
            <span className="text-xs text-slate-500 font-bold">Total Package Value</span>
            <div className="text-2xl font-extrabold text-[#14284b] mt-2">
              {money(leads.reduce((a, l) => a + Number(l.total || 0), 0))}
            </div>
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl p-5">
            <span className="text-xs text-slate-500 font-bold">Total Bookings</span>
            <div className="text-2xl font-extrabold text-[#14284b] mt-2">{leads.length}</div>
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl p-5">
            <span className="text-xs text-slate-500 font-bold">Staff Joined</span>
            <div className="text-2xl font-extrabold text-[#14284b] mt-2">
              {leads.reduce((a, l) => a + Number(l.joined || 0), 0)}
            </div>
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl p-5">
            <span className="text-xs text-slate-500 font-bold">Avg Staff / Lead</span>
            <div className="text-2xl font-extrabold text-[#14284b] mt-2">
              {(leads.reduce((a, l) => a + Number(l.staff || 0), 0) / Math.max(1, leads.length)).toFixed(1)}
            </div>
          </div>
        </div>
      )}

      {activeView === 'settings' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-2xl space-y-4">
          <h3 className="font-extrabold text-base text-[#14284b]">Workflow Stages Enabled</h3>
          <div className="flex flex-wrap gap-2">
            {STAGES.map((s, i) => (
              <span
                key={s}
                className="px-3 py-1.5 rounded-full bg-blue-50 text-blue-700 text-xs font-bold border border-blue-200"
              >
                {i + 1}. {s}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* ================= LEAD DETAIL MODAL (11-STAGE STEPPER + 10 TABS) ================= */}
      {selectedLead && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedLeadId(null);
          }}
        >
          <div className="bg-white rounded-2xl w-full max-w-5xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="font-extrabold text-base text-[#14284b]">
                  {selectedLead.id} · {selectedLead.customer}
                </h3>
                <p className="text-xs text-slate-500">
                  {selectedLead.type} · {selectedLead.city} · {selectedLead.staff} Staff
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLeadId(null)}
                className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {/* 11-Stage Progress Stepper */}
              <div className="flex items-start overflow-x-auto pb-2 gap-1">
                {STAGES.map((s, i) => {
                  const curIdx = STAGES.indexOf(selectedLead.status);
                  const done = i < curIdx;
                  const current = i === curIdx;
                  return (
                    <div key={s} className="flex-1 min-w-[82px] text-center">
                      <div
                        className={`w-7 h-7 rounded-full mx-auto flex items-center justify-center text-[11px] font-extrabold ${
                          done
                            ? 'bg-emerald-100 text-emerald-700'
                            : current
                            ? 'bg-blue-600 text-white ring-4 ring-blue-100'
                            : 'bg-slate-100 text-slate-400'
                        }`}
                      >
                        {done ? '✓' : i + 1}
                      </div>
                      <span
                        className={`block text-[10px] font-bold mt-1 ${
                          current ? 'text-blue-600' : 'text-slate-500'
                        }`}
                      >
                        {s}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Detail Tabs */}
              <div className="flex gap-1.5 overflow-x-auto bg-slate-100 p-1.5 rounded-xl">
                {[
                  'Overview',
                  'Requirements',
                  'Package',
                  'Applied',
                  'Shortlisting',
                  'Documents',
                  'Trial',
                  'Hired',
                  'Replacement',
                  'Activity',
                ].map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setDetailTab(tab)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer ${
                      detailTab === tab
                        ? 'bg-white text-blue-600 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab}
                    {tab === 'Applied' && (
                      <span className="ml-1 px-1.5 py-0.5 rounded-full bg-blue-600 text-white text-[10px]">
                        {(selectedLead.candidates || []).length}
                      </span>
                    )}
                  </button>
                ))}
              </div>

              {/* Tab Content */}
              {detailTab === 'Overview' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                  {[
                    ['Customer', selectedLead.customer],
                    ['Mobile', selectedLead.mobile],
                    ['Service Type', selectedLead.type],
                    ['City', selectedLead.city],
                    ['Address', selectedLead.address],
                    ['Booking Date', selectedLead.date],
                    ['Assigned Sales', selectedLead.sales],
                    ['Assigned HR', selectedLead.hr],
                    ['Lead Status', selectedLead.status],
                  ].map(([k, v]) => (
                    <div key={k} className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <span className="text-[10px] text-slate-400 font-bold uppercase block">
                        {k}
                      </span>
                      <strong className="text-slate-900 mt-0.5 block">{v || '—'}</strong>
                    </div>
                  ))}
                </div>
              )}

              {detailTab === 'Requirements' && (
                <div className="overflow-x-auto border border-slate-200 rounded-xl">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#14294b] text-white">
                      <tr>
                        <th className="p-3">Sr. No.</th>
                        <th className="p-3">Service Category</th>
                        <th className="p-3">No. of Staff</th>
                        <th className="p-3">Staff Position</th>
                        <th className="p-3">Salary</th>
                        <th className="p-3">Available Facility</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {(selectedLead.requirements?.length
                        ? selectedLead.requirements
                        : selectedLead.category.split(',').map((role) => ({
                            serviceCategory: selectedLead.type,
                            staffCount: 1,
                            staffPosition: role.trim(),
                            salary: selectedLead.salary,
                            facility: selectedLead.food,
                          }))
                      ).map((r, i) => (
                        <tr key={i}>
                          <td className="p-3">{i + 1}</td>
                          <td className="p-3 font-bold">{r.serviceCategory}</td>
                          <td className="p-3">{r.staffCount}</td>
                          <td className="p-3 font-bold">{r.staffPosition}</td>
                          <td className="p-3">{r.salary}</td>
                          <td className="p-3">{r.facility}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {detailTab === 'Package' && (
                <div className="space-y-3 text-xs">
                  {[
                    ['Multiple Profile Shortlisting', 499],
                    ['Interview & Trials Coordination', 999],
                    ['Document Verification', 999],
                    ['Replacement Support', 499],
                    ['Zomocook Support Duration', 999],
                  ].map(([lbl, unit]) => (
                    <div
                      key={lbl}
                      className="flex justify-between py-2 border-b border-slate-100"
                    >
                      <span>
                        {lbl} × {selectedLead.staff} Staff
                      </span>
                      <strong>{money(Number(unit) * selectedLead.staff)}</strong>
                    </div>
                  ))}
                  <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex justify-between items-center">
                    <strong className="text-emerald-900">
                      Final Service Charge (Including GST)
                    </strong>
                    <strong className="text-lg text-emerald-700">{money(selectedLead.total)}</strong>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        updateLead(selectedLead.id, () => ({
                          status: 'Package Paid',
                          payment: 'Paid',
                        }))
                      }
                      className="px-3 py-2 rounded-lg bg-emerald-600 text-white font-bold cursor-pointer"
                    >
                      Mark Package Paid
                    </button>
                  </div>
                </div>
              )}

              {detailTab === 'Applied' && (
                <div className="space-y-3">
                  {(selectedLead.candidates || []).map((c, idx) => (
                    <div
                      key={c.id}
                      className="p-3.5 rounded-xl border border-slate-200 flex items-center justify-between gap-3"
                    >
                      <div className="text-xs">
                        <strong className="text-slate-900 text-sm">
                          {c.name} · {c.role}
                        </strong>
                        <p className="text-slate-500 mt-0.5">
                          {c.experience} · {c.skills} · Expected {c.salary}
                        </p>
                      </div>
                      {c.status === 'Shortlisted' ? (
                        <StatusBadge value="Shortlisted" />
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            updateLead(selectedLead.id, (l) => ({
                              candidates: (l.candidates || []).map((cand, i) =>
                                i === idx ? { ...cand, status: 'Shortlisted' } : cand
                              ),
                              shortlisted: Number(l.shortlisted || 0) + 1,
                              status: 'Shortlisting',
                            }))
                          }
                          className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold cursor-pointer"
                        >
                          Shortlist Candidate
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => setProfileModalLeadId(selectedLead.id)}
                    className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold cursor-pointer"
                  >
                    ＋ Add / Share Candidate Profile
                  </button>
                </div>
              )}

              {detailTab === 'Shortlisting' && (
                <div className="space-y-3 text-xs">
                  <div className="grid grid-cols-3 gap-3">
                    <div className="p-3 rounded-xl bg-slate-50">
                      <span className="text-slate-400 block">Profiles Shared</span>
                      <strong className="text-base">{selectedLead.profiles}</strong>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50">
                      <span className="text-slate-400 block">Shortlisted</span>
                      <strong className="text-base">{selectedLead.shortlisted}</strong>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50">
                      <span className="text-slate-400 block">Pending</span>
                      <strong className="text-base">
                        {Math.max(0, selectedLead.profiles - selectedLead.shortlisted)}
                      </strong>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setProfileModalLeadId(selectedLead.id)}
                    className="px-4 py-2 rounded-xl bg-blue-600 text-white font-bold cursor-pointer"
                  >
                    ＋ Share Candidate Profile
                  </button>
                </div>
              )}

              {detailTab === 'Documents' && (
                <div className="space-y-3 text-xs">
                  <p className="text-slate-500">
                    Upload candidate documents and toggle Customer Dashboard visibility.
                  </p>
                  {DOC_NAMES.map((doc) => {
                    const key = doc.replace(/[^a-z0-9]/gi, '_');
                    const saved = selectedLead.documentsFiles?.[key] || {};
                    return (
                      <div
                        key={key}
                        className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center py-2.5 border-b border-slate-100"
                      >
                        <strong className="text-slate-800">{doc}</strong>
                        <select
                          value={saved.status || 'Pending'}
                          onChange={(e) =>
                            updateLead(selectedLead.id, (l) => ({
                              status: 'Documents',
                              documentsFiles: {
                                ...(l.documentsFiles || {}),
                                [key]: { ...saved, status: e.target.value },
                              },
                            }))
                          }
                          className="border border-slate-200 rounded-lg px-2.5 py-1.5 font-semibold"
                        >
                          {['Pending', 'Uploaded', 'Under Review', 'Verified', 'Rejected'].map(
                            (st) => (
                              <option key={st}>{st}</option>
                            )
                          )}
                        </select>
                        <label className="flex items-center gap-2 text-slate-600">
                          <input
                            type="checkbox"
                            checked={saved.customerVisible !== false}
                            onChange={(e) =>
                              updateLead(selectedLead.id, (l) => ({
                                documentsFiles: {
                                  ...(l.documentsFiles || {}),
                                  [key]: { ...saved, customerVisible: e.target.checked },
                                },
                              }))
                            }
                          />
                          Show in Customer Dashboard
                        </label>
                      </div>
                    );
                  })}
                </div>
              )}

              {detailTab === 'Trial' && (
                <div className="space-y-3 text-xs">
                  <p>
                    Trial Count: <strong>{selectedLead.trials}</strong> · Date:{' '}
                    <strong>{selectedLead.trialDate || 'Not scheduled'}</strong>
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setTrialModalLeadId(selectedLead.id)}
                      className="px-4 py-2 rounded-xl bg-blue-600 text-white font-bold cursor-pointer"
                    >
                      ＋ Schedule Interview / Trial
                    </button>
                    <button
                      type="button"
                      onClick={() => updateLead(selectedLead.id, () => ({ status: 'Selected' }))}
                      className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold cursor-pointer"
                    >
                      Mark Candidate Selected
                    </button>
                  </div>
                </div>
              )}

              {detailTab === 'Hired' && (
                <div className="space-y-3 text-xs">
                  <p>
                    Staff Joined: <strong>{selectedLead.joined} / {selectedLead.staff}</strong> ·
                    Joining Date: <strong>{selectedLead.joiningDate || 'Pending'}</strong>
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        updateLead(selectedLead.id, (l) => ({
                          joined: l.staff,
                          status: 'Joined',
                        }))
                      }
                      className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold cursor-pointer"
                    >
                      Mark All Joined
                    </button>
                    <button
                      type="button"
                      onClick={() => updateLead(selectedLead.id, () => ({ status: 'Completed' }))}
                      className="px-4 py-2 rounded-xl bg-blue-600 text-white font-bold cursor-pointer"
                    >
                      Complete Hiring
                    </button>
                  </div>
                </div>
              )}

              {detailTab === 'Replacement' && (
                <div className="space-y-3 text-xs">
                  <p>
                    Remaining Replacements:{' '}
                    <strong>{Math.max(0, selectedLead.replacements - selectedLead.used)}</strong> of{' '}
                    <strong>{selectedLead.replacements}</strong> · Status:{' '}
                    <strong>{selectedLead.replacementRequest || 'No Request'}</strong>
                  </p>
                  <button
                    type="button"
                    onClick={() => setReplacementModalLeadId(selectedLead.id)}
                    className="px-4 py-2 rounded-xl bg-blue-600 text-white font-bold cursor-pointer"
                  >
                    ＋ Create &amp; Forward Replacement Request
                  </button>
                </div>
              )}

              {detailTab === 'Activity' && (
                <div className="space-y-2 text-xs text-slate-600">
                  <div className="p-3 rounded-xl bg-slate-50">
                    <strong>Lead Created</strong> · {selectedLead.date}
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50">
                    <strong>Payment Status</strong> · {selectedLead.payment}
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50">
                    <strong>Current Stage</strong> · {selectedLead.status}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================= CREATE / EDIT LEAD MODAL ================= */}
      {leadFormModal && (
        <LeadFormModal
          initial={leadFormModal.lead}
          onClose={() => setLeadFormModal(null)}
          onSave={(form) => {
            if (leadFormModal.mode === 'edit' && leadFormModal.lead) {
              updateLead(leadFormModal.lead.id, () => form);
            } else {
              const id =
                'QH-' +
                String(
                  Math.max(125, ...leads.map((l) => Number(String(l.id).split('-')[1]) || 0)) + 1
                ).padStart(5, '0');
              const value = Number(form.staff || 1) * 3995;
              const gst = Number((value * 0.18).toFixed(2));
              setLeads((prev) => [
                {
                  ...form,
                  id,
                  date: new Date().toLocaleDateString('en-IN', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  }),
                  package: 'Custom Package',
                  value,
                  gst,
                  total: value + gst,
                  payment: 'Pending',
                  status: 'New Lead',
                  profiles: 0,
                  shortlisted: 0,
                  docs: 0,
                  trials: 0,
                  joined: 0,
                  replacements: 1,
                  used: 0,
                  validity: 3,
                  candidates: [],
                  documentsFiles: {},
                },
                ...prev,
              ]);
            }
            setLeadFormModal(null);
          }}
        />
      )}

      {/* ================= ASSIGN / STATUS MODAL ================= */}
      {actionModal && (
        <SimpleActionModal
          type={actionModal.type}
          lead={leads.find((l) => l.id === actionModal.leadId)}
          onClose={() => setActionModal(null)}
          onSave={(val) => {
            if (actionModal.type === 'assign') {
              updateLead(actionModal.leadId, () => ({ sales: val }));
            } else {
              updateLead(actionModal.leadId, () => ({ status: val }));
            }
            setActionModal(null);
          }}
        />
      )}

      {/* ================= SHARE PROFILE MODAL ================= */}
      {profileModalLeadId && (
        <ShareProfileModal
          lead={leads.find((l) => l.id === profileModalLeadId)}
          onClose={() => setProfileModalLeadId(null)}
          onSave={(cand) => {
            updateLead(profileModalLeadId, (l) => ({
              candidates: [...(l.candidates || []), cand],
              profiles: Number(l.profiles || 0) + 1,
              status: 'Shortlisting',
            }));
            setProfileModalLeadId(null);
          }}
        />
      )}

      {/* ================= SCHEDULE TRIAL MODAL ================= */}
      {trialModalLeadId && (
        <ScheduleTrialModal
          lead={leads.find((l) => l.id === trialModalLeadId)}
          onClose={() => setTrialModalLeadId(null)}
          onSave={(dateStr) => {
            updateLead(trialModalLeadId, (l) => ({
              trials: Number(l.trials || 0) + 1,
              trialDate: dateStr,
              status: 'Trial',
            }));
            setTrialModalLeadId(null);
          }}
        />
      )}

      {/* ================= REPLACEMENT REQUEST MODAL ================= */}
      {replacementModalLeadId && (
        <ReplacementModal
          lead={leads.find((l) => l.id === replacementModalLeadId)}
          onClose={() => setReplacementModalLeadId(null)}
          onSave={(manager) => {
            updateLead(replacementModalLeadId, () => ({
              replacementRequest: 'Forwarded to Assignment',
              replacementManager: manager,
              replacementForwardStatus: 'Pending Manager Action',
            }));
            setReplacementModalLeadId(null);
          }}
        />
      )}
    </div>
  );
}

function LeadFormModal({ initial, onClose, onSave }) {
  const [customer, setCustomer] = useState(initial?.customer || '');
  const [mobile, setMobile] = useState(initial?.mobile || '');
  const [type, setType] = useState(initial?.type || 'Domestic');
  const [city, setCity] = useState(initial?.city || 'Lucknow');
  const [staff, setStaff] = useState(initial?.staff || 1);
  const [category, setCategory] = useState(initial?.category || 'Home Cook');
  const [salary, setSalary] = useState(initial?.salary || '');
  const [food, setFood] = useState(initial?.food || 'Both Food & Accommodation');
  const [address, setAddress] = useState(initial?.address || '');
  const [sales, setSales] = useState(initial?.sales || 'Rohit Sharma');
  const [hr, setHr] = useState(initial?.hr || 'Neha Verma');

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl p-6 space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center">
          <h3 className="font-extrabold text-base text-[#14284b]">
            {initial ? `Edit ${initial.id}` : 'Create Quick Hiring Lead'}
          </h3>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg bg-slate-100">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div>
            <label className="font-bold text-slate-600 block mb-1">Customer / Restaurant *</label>
            <input value={customer} onChange={(e) => setCustomer(e.target.value)} className="w-full border rounded-xl px-3 py-2" />
          </div>
          <div>
            <label className="font-bold text-slate-600 block mb-1">Mobile *</label>
            <input value={mobile} onChange={(e) => setMobile(e.target.value)} className="w-full border rounded-xl px-3 py-2" />
          </div>
          <div>
            <label className="font-bold text-slate-600 block mb-1">Service Type</label>
            <select value={type} onChange={(e) => setType(e.target.value)} className="w-full border rounded-xl px-3 py-2">
              <option>Domestic</option>
              <option>Commercial</option>
            </select>
          </div>
          <div>
            <label className="font-bold text-slate-600 block mb-1">City</label>
            <input value={city} onChange={(e) => setCity(e.target.value)} className="w-full border rounded-xl px-3 py-2" />
          </div>
          <div>
            <label className="font-bold text-slate-600 block mb-1">Staff Count</label>
            <input type="number" min="1" value={staff} onChange={(e) => setStaff(Number(e.target.value))} className="w-full border rounded-xl px-3 py-2" />
          </div>
          <div>
            <label className="font-bold text-slate-600 block mb-1">Positions</label>
            <input value={category} onChange={(e) => setCategory(e.target.value)} className="w-full border rounded-xl px-3 py-2" />
          </div>
          <div>
            <label className="font-bold text-slate-600 block mb-1">Salary Range</label>
            <input value={salary} onChange={(e) => setSalary(e.target.value)} className="w-full border rounded-xl px-3 py-2" />
          </div>
          <div>
            <label className="font-bold text-slate-600 block mb-1">Food / Stay</label>
            <input value={food} onChange={(e) => setFood(e.target.value)} className="w-full border rounded-xl px-3 py-2" />
          </div>
          <div className="sm:col-span-2">
            <label className="font-bold text-slate-600 block mb-1">Address</label>
            <input value={address} onChange={(e) => setAddress(e.target.value)} className="w-full border rounded-xl px-3 py-2" />
          </div>
          <div>
            <label className="font-bold text-slate-600 block mb-1">Assigned Sales</label>
            <input value={sales} onChange={(e) => setSales(e.target.value)} className="w-full border rounded-xl px-3 py-2" />
          </div>
          <div>
            <label className="font-bold text-slate-600 block mb-1">Assigned HR</label>
            <input value={hr} onChange={(e) => setHr(e.target.value)} className="w-full border rounded-xl px-3 py-2" />
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border text-xs font-bold">
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              if (!customer.trim() || !mobile.trim()) return;
              onSave({ customer, mobile, type, city, staff, category, salary, food, address, sales, hr });
            }}
            className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold cursor-pointer"
          >
            Save Lead
          </button>
        </div>
      </div>
    </div>
  );
}

function SimpleActionModal({ type, lead, onClose, onSave }) {
  const options =
    type === 'assign'
      ? ['Rohit Sharma', 'Priya Singh', 'Amit Kumar', 'Neha Verma']
      : [...STAGES, 'On Hold', 'Cancelled'];
  const [val, setVal] = useState(
    type === 'assign' ? lead?.sales || options[0] : lead?.status || options[0]
  );
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md p-5 space-y-4">
        <h3 className="font-extrabold text-base">
          {type === 'assign' ? 'Assign Leads Manager' : 'Change Hiring Status'}
        </h3>
        <select value={val} onChange={(e) => setVal(e.target.value)} className="w-full border rounded-xl px-3 py-2.5 text-sm font-semibold">
          {options.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border text-xs font-bold">
            Cancel
          </button>
          <button type="button" onClick={() => onSave(val)} className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold cursor-pointer">
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

function ShareProfileModal({ lead, onClose, onSave }) {
  const [name, setName] = useState('');
  const [role, setRole] = useState(lead?.category?.split(',')[0]?.trim() || 'Cook');
  const [experience, setExperience] = useState('');
  const [skills, setSkills] = useState('');
  const [salary, setSalary] = useState('');

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md p-5 space-y-3 text-xs">
        <h3 className="font-extrabold text-base">Share Candidate Profile</h3>
        <input placeholder="Candidate Full Name *" value={name} onChange={(e) => setName(e.target.value)} className="w-full border rounded-xl px-3 py-2" />
        <input placeholder="Role" value={role} onChange={(e) => setRole(e.target.value)} className="w-full border rounded-xl px-3 py-2" />
        <input placeholder="Experience (e.g. 5 years)" value={experience} onChange={(e) => setExperience(e.target.value)} className="w-full border rounded-xl px-3 py-2" />
        <input placeholder="Skills (e.g. North Indian, Tandoor)" value={skills} onChange={(e) => setSkills(e.target.value)} className="w-full border rounded-xl px-3 py-2" />
        <input placeholder="Expected Salary (e.g. ₹22,000)" value={salary} onChange={(e) => setSalary(e.target.value)} className="w-full border rounded-xl px-3 py-2" />
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border font-bold">Cancel</button>
          <button
            type="button"
            onClick={() => {
              if (!name.trim()) return;
              onSave({
                id: 'CAN-' + Date.now(),
                name,
                role,
                experience,
                skills,
                city: lead?.city || '',
                salary,
                status: 'Applied',
                sharedDate: new Date().toLocaleDateString('en-IN'),
              });
            }}
            className="px-4 py-2 rounded-xl bg-blue-600 text-white font-bold cursor-pointer"
          >
            Save &amp; Share
          </button>
        </div>
      </div>
    </div>
  );
}

function ScheduleTrialModal({ onClose, onSave }) {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [time, setTime] = useState('11:00');
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-sm p-5 space-y-3 text-xs">
        <h3 className="font-extrabold text-base">Schedule Interview / Trial</h3>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full border rounded-xl px-3 py-2" />
        <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className="w-full border rounded-xl px-3 py-2" />
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border font-bold">Cancel</button>
          <button type="button" onClick={() => onSave(`${date} ${time}`)} className="px-4 py-2 rounded-xl bg-blue-600 text-white font-bold cursor-pointer">
            Save Schedule
          </button>
        </div>
      </div>
    </div>
  );
}

function ReplacementModal({ onClose, onSave }) {
  const [manager, setManager] = useState('Rohit Sharma');
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-sm p-5 space-y-3 text-xs">
        <h3 className="font-extrabold text-base">Forward Replacement Request</h3>
        <select value={manager} onChange={(e) => setManager(e.target.value)} className="w-full border rounded-xl px-3 py-2 font-semibold">
          {['Rohit Sharma', 'Priya Singh', 'Amit Kumar', 'Neha Verma'].map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border font-bold">Cancel</button>
          <button type="button" onClick={() => onSave(manager)} className="px-4 py-2 rounded-xl bg-blue-600 text-white font-bold cursor-pointer">
            Forward Request
          </button>
        </div>
      </div>
    </div>
  );
}
