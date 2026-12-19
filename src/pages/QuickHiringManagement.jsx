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
  Wallet,
} from 'lucide-react';
import API_BASE_URL from '../apiConfig';
import './QuickHiringManagement.css';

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

const badgeColor = (s) =>
  ({
    'New Lead': 'blue',
    'Registration Paid': 'green',
    'Package Created': 'orange',
    'Package Paid': 'green',
    Applied: 'blue',
    Shortlisting: 'blue',
    Shortlisted: 'green',
    Documents: 'purple',
    Trial: 'orange',
    Scheduled: 'orange',
    Selected: 'purple',
    Joined: 'green',
    Completed: 'green',
    Paid: 'green',
    Partial: 'orange',
    Pending: 'red',
    'On Hold': 'red',
    Cancelled: 'red',
    'Forwarded to Assignment': 'purple',
  }[s] || '');

const StatusBadge = ({ value }) => (
  <span className={`qh-badge ${badgeColor(value)}`}>{value || '—'}</span>
);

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

  const [selectedLeadId, setSelectedLeadId] = useState(null);
  const [detailTab, setDetailTab] = useState('Overview');
  const [leadFormModal, setLeadFormModal] = useState(null);
  const [actionModal, setActionModal] = useState(null);
  const [profileModalLeadId, setProfileModalLeadId] = useState(null);
  const [trialModalLeadId, setTrialModalLeadId] = useState(null);
  const [replacementModalLeadId, setReplacementModalLeadId] = useState(null);
  const [reminderModalLead, setReminderModalLead] = useState(null);
  const [leadManagers, setLeadManagers] = useState([]);

  const [pkgRules, setPkgRules] = useState({
    shortlisting: 499,
    trial: 999,
    doc: 999,
    replacement: 499,
    support: 999,
    gst: 18,
  });

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const v = params.get('view');
    if (v && NAV_VIEWS.some((n) => n.id === v)) {
      setActiveView(v);
    }
  }, [location.search]);

  useEffect(() => {
    try {
      localStorage.setItem('zomoQuickHiringLeads', JSON.stringify(leads));
    } catch {
      // ignore storage errors
    }
  }, [leads]);

  useEffect(() => {
    const fetchLiveQuickHiring = async () => {
      try {
        const token = localStorage.getItem('adminToken') || localStorage.getItem('token');
        const res = await axios.get(`${API_BASE_URL}/jobs?limit=500&_t=${Date.now()}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        const jobs = Array.isArray(res.data?.jobs)
          ? res.data.jobs
          : Array.isArray(res.data?.data)
          ? res.data.data
          : Array.isArray(res.data)
          ? res.data
          : [];

        const quickJobs = jobs.filter((j) => {
          const titleLower = String(j.title || '').toLowerCase();
          const overviewLower = String(j.overview || '').toLowerCase();
          const hiringLower = String(j.hiringType || '').toLowerCase();
          return (
            j.source === 'web-quick-hiring' ||
            hiringLower.includes('quick hiring') ||
            titleLower.startsWith('quick hiring:') ||
            overviewLower.includes('quick hiring') ||
            String(j.jobCode || '').startsWith('ZOMO-QH-')
          );
        });

        if (quickJobs.length > 0) {
          setLeads((prev) => {
            const existingIds = new Set(prev.map((p) => p.id));
            const mapped = quickJobs
              .filter((j) => !existingIds.has(j.jobCode || j._id))
              .map((j) => {
                let reqs =
                  Array.isArray(j.commercialStaffList) && j.commercialStaffList.length > 0
                    ? j.commercialStaffList
                    : Array.isArray(j.staffRequirements) && j.staffRequirements.length > 0
                    ? j.staffRequirements
                    : [];

                // Fallback: parse multiple staff items from title/notes ("Quick Hiring: Role1 × 2, Role2 × 1")
                if (reqs.length === 0) {
                  const rawTitleRoles = String(j.title || '').replace(/^Quick Hiring:\s*/i, '').trim();
                  if (rawTitleRoles && rawTitleRoles.includes('×')) {
                    reqs = rawTitleRoles.split(',').map((part) => {
                      const m = part.trim().match(/^(.+?)\s*×\s*(\d+)$/);
                      return {
                        category: j.jobCategory === 'home' ? 'Domestic Cook' : 'Commercial',
                        role: m ? m[1].trim() : part.trim(),
                        count: m ? Number(m[2]) : 1,
                        salary: j.salaryRange || 'Negotiable',
                        accommodation: j.foodPreference || 'Available',
                      };
                    });
                  }
                }

                const totalStaff =
                  reqs.reduce((sum, r) => sum + Number(r.count || r.noOfStaff || r.vacancies || 1), 0) ||
                  Number(j.vacancies || 1);
                const overviewStr = String(j.overview || j.notes || '');
                const trialsMatch = overviewStr.match(/Trials:\s*(\d+)/i);
                const replMatch = overviewStr.match(/Replacements:\s*(\d+)/i);
                const supportMatch = overviewStr.match(/Support:\s*(\d+)/i);
                const paymentPlanMatch = overviewStr.match(/Payment\s*Plan:\s*([^|]+)/i);
                const trialsCount = Number(trialsMatch?.[1] ?? j.selectedPlan?.trials ?? 1);
                const replacementsCount = Number(replMatch?.[1] ?? j.selectedPlan?.replacements ?? 1);
                const supportMonths = Number(supportMatch?.[1] ?? j.selectedPlan?.supportMonths ?? 1);
                const baseComputedSubtotal =
                  totalStaff * (499 + trialsCount * 999 + 999 + replacementsCount * 499 + supportMonths * 999);
                const subtotal = Number(j.pricing?.staffCharges || baseComputedSubtotal);
                const total = Number(
                  j.pricing?.totalAmount || j.pricing?.total || Math.round(subtotal * 1.18 * 100) / 100
                );
                const gst = Number(
                  j.pricing?.gst || Math.max(0, Math.round((total - total / 1.18) * 100) / 100)
                );
                const netAfterDiscount = Number(
                  j.pricing?.subtotal || Math.max(0, Number((total - gst).toFixed(2)))
                );
                const discountAmount = Math.max(0, Number((subtotal - netAfterDiscount).toFixed(2)));
                const is50PlanFromNotes = /50%\s*Advance/i.test(overviewStr);
                const advFromNotesMatch = overviewStr.match(/50%\s*Advance\s*\([^0-9]*([\d,]+(?:\.\d+)?)\)/i);
                const remFromNotesMatch = overviewStr.match(/(?:50%\s*Post-Joining|Remaining[^:]*)\s*\([^0-9]*([\d,]+(?:\.\d+)?)\)/i);
                const rawAdv = Number(
                  j.pricing?.advance || j.pricing?.advancePayable || j.pricing?.advanceAmount || j.advanceAmount || 0
                );
                let advanceAmount = rawAdv;
                let duePayAmount = Number(j.pricing?.duePay || j.pricing?.dueAmount || 0);
                if (rawAdv > 0 && rawAdv < total - 1) {
                  advanceAmount = rawAdv;
                  duePayAmount = Math.max(0, Number((total - rawAdv).toFixed(2)));
                } else if (is50PlanFromNotes) {
                  advanceAmount = advFromNotesMatch
                    ? Number(advFromNotesMatch[1].replace(/,/g, ''))
                    : Number((total * 0.5).toFixed(2));
                  duePayAmount = remFromNotesMatch
                    ? Number(remFromNotesMatch[1].replace(/,/g, ''))
                    : Math.max(0, Number((total - advanceAmount).toFixed(2)));
                } else if (advanceAmount === 0 && duePayAmount === 0) {
                  duePayAmount = 0;
                } else {
                  duePayAmount = Math.max(0, Number((total - advanceAmount).toFixed(2)));
                }
                const custName =
                  j.customer?.contactName ||
                  j.customer?.name ||
                  j.contactName ||
                  j.outletName ||
                  'Customer';
                const custPhone =
                  j.customer?.contactPhone ||
                  j.customer?.phone ||
                  j.contactPhone ||
                  j.phone ||
                  '—';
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
                  customer: custName,
                  mobile: custPhone,
                  email: j.customer?.email || j.contactEmail || j.email || '',
                  type:
                    String(j.hiringPurpose || j.category || '')
                      .toLowerCase()
                      .includes('domestic') || j.jobCategory === 'home'
                      ? 'Domestic'
                      : 'Commercial',
                  city:
                    j.city ||
                    (j.location ? String(j.location).split(',').slice(-1)[0].trim() : '') ||
                    '—',
                  staff: totalStaff,
                  category:
                    reqs.map((r) => r.role || r.category).filter(Boolean).join(', ') ||
                    j.jobPosition ||
                    String(j.title || '').replace(/^Quick Hiring:\s*/i, '') ||
                    'Cook / Staff',
                  package: 'Custom Package',
                  value: subtotal,
                  netAfterDiscount,
                  discountAmount,
                  gst,
                  total,
                  advanceAmount,
                  duePayAmount,
                  paymentPlanText: paymentPlanMatch
                    ? paymentPlanMatch[1].trim()
                    : duePayAmount > 0
                      ? '50% Advance Payment'
                      : '100% Full Payment',
                  payment: String(j.paymentStatus || '').toLowerCase() === 'paid' ? 'Paid' : 'Pending',
                  status: 'New Lead',
                  sales: j.leadManager || 'Unassigned',
                  hr: 'Unassigned',
                  food: reqs[0]?.facilities || reqs[0]?.accommodation || j.foodPreference || 'Not specified',
                  address: j.address || j.venueAddress || j.location || '',
                  salary: reqs[0]?.salary || reqs[0]?.salaryRange || j.salaryRange || 'Negotiable',
                  requirements:
                    reqs.length > 0
                      ? reqs.map((r) => ({
                          serviceCategory: r.serviceCategory || r.category || (j.jobCategory === 'home' ? 'Domestic Cook' : 'Commercial'),
                          staffPosition: r.role || r.jobPosition || r.cookPreference || 'Staff',
                          staffCount: r.count || r.noOfStaff || r.vacancies || 1,
                          salary: r.salary || r.salaryRange || j.salaryRange || 'Negotiable',
                          gender: r.genderPref || 'Not specified',
                          facility: r.facilities || r.accommodation || j.foodPreference || 'Not specified',
                        }))
                      : [
                          {
                            serviceCategory: j.jobCategory === 'home' ? 'Domestic Cook' : 'Commercial',
                            staffPosition: j.jobPosition || 'Cook',
                            staffCount: totalStaff,
                            salary: j.salaryRange || 'Negotiable',
                            gender: 'Not specified',
                            facility: j.foodPreference || 'Not specified',
                          },
                        ],
                  profiles: 0,
                  shortlisted: 0,
                  docs: 0,
                  trials: trialsCount,
                  joined: 0,
                  replacements: replacementsCount,
                  used: 0,
                  validity: supportMonths,
                  notes: j.notes || overviewStr || '',
                  candidates: [],
                  documentsFiles: {},
                };
              });
            return mapped.length ? [...mapped, ...prev] : prev;
          });
        }
      } catch {
        // ignore if offline
      }
    };
    const fetchManagers = async () => {
      try {
        const token = localStorage.getItem('adminToken') || localStorage.getItem('token');
        const res = await axios.get(`${API_BASE_URL}/admin/users?limit=1000`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        const list = res.data?.users || res.data?.data || (Array.isArray(res.data) ? res.data : []);
        const names = list
          .map((u) => {
            const name = u.name || u.fullName || u.username || u.email;
            const role = u.role?.name || u.roleName || (typeof u.role === 'string' ? u.role : '');
            return name ? (role ? `${name} (${role})` : name) : '';
          })
          .filter(Boolean);
        setLeadManagers([...new Set(names)]);
      } catch {
        // ignore if offline
      }
    };
    fetchLiveQuickHiring();
    fetchManagers();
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
    Swal.fire({
      icon: 'success',
      title: 'Exported',
      text: 'CSV downloaded.',
      timer: 1500,
      showConfirmButton: false,
    });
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
      if (lead.backendId) {
        try {
          const token = localStorage.getItem('adminToken') || localStorage.getItem('token');
          await axios.delete(`${API_BASE_URL}/jobs/${lead.backendId}`, {
            headers: token ? { Authorization: `Bearer ${token}` } : {},
          });
        } catch (err) {
          Swal.fire({
            icon: 'error',
            title: 'Delete failed',
            text: err?.response?.data?.message || err.message || 'Could not delete lead from server.',
          });
          return;
        }
      }
      setLeads((prev) => prev.filter((x) => x.id !== lead.id));
      if (selectedLeadId === lead.id) setSelectedLeadId(null);
      Swal.fire({
        icon: 'success',
        title: 'Deleted',
        text: `${lead.id} permanently deleted.`,
        timer: 1400,
        showConfirmButton: false,
      });
    }
  };

  const renderLeadTable = (rows) => {
    if (!rows.length) {
      return (
        <div style={{ padding: '40px 20px', textAlign: 'center', color: '#8793a9', fontSize: 13 }}>
          No matching quick hiring records found.
        </div>
      );
    }
    return (
      <div className="qh-table-wrap">
        <table className="qh-table">
          <thead>
            <tr>
              <th>Lead / Date</th>
              <th>Client</th>
              <th>Service</th>
              <th>City &amp; Address</th>
              <th>Staff</th>
              <th>Package Value</th>
              <th>Payment</th>
              <th>Hiring Status</th>
              <th>Assigned Team</th>
              <th style={{ textAlign: 'right' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((l) => (
              <tr key={l.id}>
                <td>
                  <strong>{l.id}</strong>
                  <span className="qh-sub">{l.date}</span>
                </td>
                <td>
                  <strong>{l.customer}</strong>
                  <span className="qh-sub">{l.mobile}</span>
                </td>
                <td>{l.type}</td>
                <td>
                  <strong>{l.city || '—'}</strong>
                  <span
                    className="qh-sub"
                    style={{ maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis' }}
                    title={l.address || ''}
                  >
                    {l.address || '—'}
                  </span>
                </td>
                <td>
                  <strong>{l.staff} Staff</strong>
                  <span className="qh-sub">{l.category}</span>
                </td>
                <td className="qh-money">{money(l.total)}</td>
                <td>
                  <StatusBadge value={l.payment} />
                </td>
                <td>
                  <StatusBadge value={l.status} />
                </td>
                <td>
                  <strong>{l.sales}</strong>
                  <span className="qh-sub">HR: {l.hr}</span>
                </td>
                <td style={{ textAlign: 'right' }}>
                  <div className="qh-menu-wrap">
                    <button
                      type="button"
                      className="qh-menu-btn"
                      onClick={() => setOpenMenuId(openMenuId === l.id ? null : l.id)}
                    >
                      <MoreVertical size={15} />
                    </button>
                    {openMenuId === l.id && (
                      <div className="qh-menu-list">
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenuId(null);
                            setSelectedLeadId(l.id);
                            setDetailTab('Overview');
                          }}
                        >
                          🔍 View Lead Details
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenuId(null);
                            setLeadFormModal({ mode: 'edit', lead: l });
                          }}
                        >
                          ✏️ Edit Lead
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenuId(null);
                            setActionModal({ type: 'assign', leadId: l.id });
                          }}
                        >
                          👤 Assign Leads Manager
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenuId(null);
                            setActionModal({ type: 'status', leadId: l.id });
                          }}
                        >
                          ⇄ Change Hiring Status
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenuId(null);
                            setReminderModalLead(l);
                          }}
                        >
                          ✉️ Send Payment Reminder
                        </button>
                        <button
                          type="button"
                          className="danger"
                          onClick={() => {
                            setOpenMenuId(null);
                            handleDeleteLead(l);
                          }}
                        >
                          🗑 Delete
                        </button>
                      </div>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div className="qh-page">
      {/* Header */}
      <div className="qh-head">
        <div>
          <span className="qh-eyebrow">Zomocook · Quick Hiring</span>
          <h1>{NAV_VIEWS.find((v) => v.id === activeView)?.label || 'Quick Hiring Management'}</h1>
          <p>
            Manage Urgent / Quick Hiring leads, custom packages, candidate profiles, documents, trials
            &amp; replacements.
          </p>
        </div>
        <div className="qh-head-actions">
          <button type="button" className="qh-btn" onClick={handleExportCSV}>
            <Download size={14} /> Export CSV
          </button>
          <button
            type="button"
            className="qh-btn primary"
            onClick={() => setLeadFormModal({ mode: 'create' })}
          >
            <Plus size={15} /> Create New Lead
          </button>
        </div>
      </div>

      {/* Sub-Navigation Pills */}
      <div className="qh-nav-pills">
        {NAV_VIEWS.map((nav) => {
          const Icon = nav.icon;
          const active = activeView === nav.id;
          return (
            <button
              key={nav.id}
              type="button"
              onClick={() => setActiveView(nav.id)}
              className={`qh-nav-pill ${active ? 'active' : ''}`}
            >
              <Icon size={14} />
              <span>{nav.label}</span>
              {nav.id === 'leads' && <span className="qh-nav-count">{leads.length}</span>}
            </button>
          );
        })}
      </div>

      {/* OVERVIEW / DASHBOARD */}
      {activeView === 'overview' && (
        <>
          <div className="qh-kpi-grid">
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
              <div key={k.label} className="qh-card qh-kpi">
                <div className="qh-kpi-top">
                  <span className="qh-kpi-label">{k.label}</span>
                  <span className="qh-badge blue">Live</span>
                </div>
                <div className="qh-kpi-val">{k.val}</div>
                <div className="qh-kpi-foot">Across all quick hiring bookings</div>
              </div>
            ))}
          </div>

          <div className="qh-section-grid">
            <div className="qh-card">
              <div className="qh-card-head">
                <div>
                  <h3>Hiring Pipeline</h3>
                  <p>Lead distribution by current stage</p>
                </div>
                <button
                  type="button"
                  className="qh-btn small"
                  onClick={() => setActiveView('leads')}
                >
                  View Leads →
                </button>
              </div>
              <div className="qh-card-body">
                <div className="qh-bar-list">
                  {STAGES.map((s) => {
                    const count = leads.filter((l) => l.status === s).length;
                    const pct = leads.length
                      ? Math.max((count / leads.length) * 100, count ? 8 : 0)
                      : 0;
                    return (
                      <div key={s} className="qh-bar-row">
                        <span>{s}</span>
                        <div className="qh-bar-track">
                          <div className="qh-bar-fill" style={{ width: `${pct}%` }} />
                        </div>
                        <strong>{count}</strong>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="qh-card">
              <div className="qh-card-head">
                <div>
                  <h3>Pending Actions</h3>
                  <p>Items requiring team attention</p>
                </div>
                <span className="qh-badge orange">Action needed</span>
              </div>
              <div className="qh-card-body">
                <div className="qh-task-list">
                  <div className="qh-task">
                    <span>Payment follow-ups</span>
                    <strong>{leads.filter((l) => l.payment !== 'Paid').length}</strong>
                  </div>
                  <div className="qh-task">
                    <span>Document verification pending</span>
                    <strong>{leads.filter((l) => l.status === 'Documents').length}</strong>
                  </div>
                  <div className="qh-task">
                    <span>Shortlisting in progress</span>
                    <strong>{leads.filter((l) => l.status === 'Shortlisting').length}</strong>
                  </div>
                  <div className="qh-task">
                    <span>Replacement requests</span>
                    <strong>{leads.filter((l) => l.replacementRequest).length}</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="qh-card">
            <div className="qh-card-head">
              <div>
                <h3>Recent Quick Hiring Leads</h3>
                <p>Latest customer bookings and their current status</p>
              </div>
              <button
                type="button"
                className="qh-btn small"
                onClick={() => setActiveView('leads')}
              >
                View all
              </button>
            </div>
            {renderLeadTable(leads.slice(0, 5))}
          </div>
        </>
      )}

      {/* ALL LEADS / CLIENTS / COMPLETED */}
      {(activeView === 'leads' || activeView === 'clients' || activeView === 'completed') && (
        <div className="qh-card">
          {activeView === 'leads' && (
            <div className="qh-filters">
              <div className="qh-search">
                <Search />
                <input
                  className="qh-input"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search lead ID, client, mobile or city..."
                />
              </div>
              <select
                className="qh-select"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
              >
                <option value="">All Services</option>
                <option value="Domestic">Domestic</option>
                <option value="Commercial">Commercial</option>
              </select>
              <select
                className="qh-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="">All Statuses</option>
                {STAGES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <select
                className="qh-select"
                value={paymentFilter}
                onChange={(e) => setPaymentFilter(e.target.value)}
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

      {/* STAFF REQUIREMENTS */}
      {activeView === 'requirements' && (
        <div className="qh-card">
          <div className="qh-table-wrap">
            <table className="qh-table">
              <thead>
                <tr>
                  <th>Lead ID</th>
                  <th>Client</th>
                  <th>Requirement</th>
                  <th>Staff Count</th>
                  <th>Salary Range</th>
                  <th>Food / Stay</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {leads.flatMap((l) =>
                  l.category.split(',').map((c, idx) => (
                    <tr key={`${l.id}-${idx}`}>
                      <td>
                        <strong>{l.id}</strong>
                      </td>
                      <td>{l.customer}</td>
                      <td>
                        <strong>{c.trim()}</strong>
                      </td>
                      <td>1 Staff</td>
                      <td>{l.salary}</td>
                      <td>{l.food}</td>
                      <td>
                        <StatusBadge value={l.status} />
                      </td>
                      <td>
                        <button
                          type="button"
                          className="qh-btn small"
                          onClick={() => {
                            setSelectedLeadId(l.id);
                            setDetailTab('Requirements');
                          }}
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

      {/* PACKAGE MANAGEMENT */}
      {activeView === 'packages' && (
        <div className="qh-section-grid">
          <div className="qh-card">
            <div className="qh-card-head">
              <h3>Per-Staff Package Pricing Rules</h3>
            </div>
            <div className="qh-card-body">
              <div className="qh-form-grid">
                {[
                  ['Multiple Profile Shortlisting (₹)', 'shortlisting'],
                  ['Interview & Trial Coordination (₹)', 'trial'],
                  ['Document Verification (₹)', 'doc'],
                  ['Replacement Support (₹)', 'replacement'],
                  ['Zomocook Support Duration (₹)', 'support'],
                  ['GST (%)', 'gst'],
                ].map(([lbl, key]) => (
                  <div key={key} className="qh-field">
                    <label>{lbl}</label>
                    <input
                      type="number"
                      value={pkgRules[key]}
                      onChange={(e) =>
                        setPkgRules((prev) => ({ ...prev, [key]: Number(e.target.value) }))
                      }
                    />
                  </div>
                ))}
              </div>
              <button
                type="button"
                className="qh-btn primary"
                style={{ marginTop: 16 }}
                onClick={() =>
                  Swal.fire({
                    icon: 'success',
                    title: 'Pricing Rules Saved',
                    timer: 1400,
                    showConfirmButton: false,
                  })
                }
              >
                Save Pricing Rules
              </button>
            </div>
          </div>

          <div className="qh-card">
            <div className="qh-card-head">
              <h3>Assigned Customer Packages</h3>
            </div>
            {renderLeadTable(leads)}
          </div>
        </div>
      )}

      {/* OTHER WORKFLOW QUEUES */}
      {['applied', 'shortlisting', 'documents', 'trials', 'hired', 'replacements', 'payments'].includes(
        activeView
      ) && (
        <div className="qh-card">
          <div className="qh-card-head">
            <div>
              <h3>{NAV_VIEWS.find((n) => n.id === activeView)?.label}</h3>
              <p>Click ⋮ → View Lead Details to manage candidates, documents, trials &amp; sync</p>
            </div>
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

      {/* REPORTS */}
      {activeView === 'reports' && (
        <div className="qh-kpi-grid">
          <div className="qh-card qh-kpi">
            <span className="qh-kpi-label">Total Package Value</span>
            <div className="qh-kpi-val">
              {money(leads.reduce((a, l) => a + Number(l.total || 0), 0))}
            </div>
          </div>
          <div className="qh-card qh-kpi">
            <span className="qh-kpi-label">Total Bookings</span>
            <div className="qh-kpi-val">{leads.length}</div>
          </div>
          <div className="qh-card qh-kpi">
            <span className="qh-kpi-label">Staff Joined</span>
            <div className="qh-kpi-val">
              {leads.reduce((a, l) => a + Number(l.joined || 0), 0)}
            </div>
          </div>
          <div className="qh-card qh-kpi">
            <span className="qh-kpi-label">Avg Staff / Lead</span>
            <div className="qh-kpi-val">
              {(leads.reduce((a, l) => a + Number(l.staff || 0), 0) / Math.max(1, leads.length)).toFixed(1)}
            </div>
          </div>
        </div>
      )}

      {/* SETTINGS */}
      {activeView === 'settings' && (
        <div className="qh-card" style={{ maxWidth: 680 }}>
          <div className="qh-card-head">
            <h3>Workflow Stages Enabled</h3>
          </div>
          <div className="qh-card-body" style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {STAGES.map((s, i) => (
              <span key={s} className="qh-badge blue">
                {i + 1}. {s}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* LEAD DETAIL MODAL */}
      {selectedLead && (
        <div
          className="qh-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedLeadId(null);
          }}
        >
          <div className="qh-modal wide">
            <div className="qh-modal-head">
              <h3>
                {selectedLead.id} · {selectedLead.customer}
              </h3>
              <button
                type="button"
                className="qh-modal-close"
                onClick={() => setSelectedLeadId(null)}
              >
                <X size={16} />
              </button>
            </div>

            <div className="qh-modal-body">
              <div className="qh-stepper">
                {STAGES.map((s, i) => {
                  const curIdx = STAGES.indexOf(selectedLead.status);
                  const cls = i < curIdx ? 'done' : i === curIdx ? 'current' : '';
                  return (
                    <div key={s} className={`qh-step ${cls}`}>
                      <div className="qh-step-circle">{i < curIdx ? '✓' : i + 1}</div>
                      <span>{s}</span>
                    </div>
                  );
                })}
              </div>

              <div className="qh-tabs">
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
                    className={`qh-tab ${detailTab === tab ? 'active' : ''}`}
                  >
                    {tab}
                    {tab === 'Applied' ? ` (${(selectedLead.candidates || []).length})` : ''}
                  </button>
                ))}
              </div>

              {detailTab === 'Overview' && (
                <div className="qh-info-grid">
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
                    <div key={k} className="qh-info-box">
                      <label>{k}</label>
                      <strong>{v || '—'}</strong>
                    </div>
                  ))}
                </div>
              )}

              {detailTab === 'Requirements' && (
                <div className="qh-table-wrap">
                  <table className="qh-table">
                    <thead>
                      <tr>
                        <th>Sr. No.</th>
                        <th>Service Category</th>
                        <th>No. of Staff</th>
                        <th>Staff Position</th>
                        <th>Salary</th>
                        <th>Available Facility</th>
                      </tr>
                    </thead>
                    <tbody>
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
                          <td>{i + 1}</td>
                          <td>
                            <strong>{r.serviceCategory}</strong>
                          </td>
                          <td>{r.staffCount}</td>
                          <td>
                            <strong>{r.staffPosition}</strong>
                          </td>
                          <td>{r.salary}</td>
                          <td>{r.facility}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {detailTab === 'Package' && (() => {
                const trialsQty = Math.max(1, Number(selectedLead.trials ?? 1));
                const replQty = Math.max(1, Number(selectedLead.replacements ?? 1));
                const supportQty = Math.max(1, Number(selectedLead.validity ?? 1));
                const staffCount = Math.max(1, Number(selectedLead.staff || 1));
                const lineItems = [
                  ['Multiple Profile Shortlisting', 499, 1, '1 Time'],
                  ['Interview & Trials Coordination', 999, trialsQty, `${trialsQty} Time`],
                  ['Document Verification', 999, 1, '1 Time'],
                  ['Replacement Support', 499, replQty, `${replQty} Time`],
                  ['Zomocook Support Duration', 999, supportQty, `${supportQty} Month`],
                ];
                const rawSubtotal = Number(
                  selectedLead.value ||
                    lineItems.reduce((acc, [, unit, qty]) => acc + unit * staffCount * qty, 0)
                );
                const finalTotal = Number(
                  selectedLead.total || Math.round(rawSubtotal * 1.18 * 100) / 100
                );
                const gstAmt = Number(
                  selectedLead.gst || Math.max(0, Number((finalTotal - finalTotal / 1.18).toFixed(2)))
                );
                const netSubTotal = Number(
                  selectedLead.netAfterDiscount ?? Math.max(0, Number((finalTotal - gstAmt).toFixed(2)))
                );
                const discountAmt = Number(
                  selectedLead.discountAmount ?? Math.max(0, Number((rawSubtotal - netSubTotal).toFixed(2)))
                );
                const discountPct =
                  rawSubtotal > 0 && discountAmt > 0 ? Math.round((discountAmt / rawSubtotal) * 100) : 0;
                const advAmt = Number(selectedLead.advanceAmount || 0);
                const remAmt = Number(
                  selectedLead.duePayAmount ?? Math.max(0, Number((finalTotal - advAmt).toFixed(2)))
                );
                const isSplitPayment = remAmt > 0 && advAmt > 0;

                return (
                  <div>
                    {lineItems.map(([lbl, unit, qty, badge]) => (
                      <div key={lbl} className="qh-task">
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                          {lbl} × {staffCount} Staff ×
                          <span className="qh-pkg-pill">{badge}</span>
                        </span>
                        <strong>{money(Number(unit) * staffCount * qty)}</strong>
                      </div>
                    ))}

                    <div className="qh-pkg-breakdown">
                      <div className="qh-pkg-row">
                        <span>Service Charge (Before GST)</span>
                        <strong>{money(rawSubtotal)}</strong>
                      </div>
                      {discountAmt > 0 && (
                        <div className="qh-pkg-row discount">
                          <span>Discount ({discountPct}%)</span>
                          <strong>− {money(discountAmt)}</strong>
                        </div>
                      )}
                      <div className="qh-pkg-row">
                        <span>Sub Total (After Discount)</span>
                        <strong>{money(netSubTotal)}</strong>
                      </div>
                      <div className="qh-pkg-row">
                        <span>GST (18%)</span>
                        <strong>+ {money(gstAmt)}</strong>
                      </div>
                      <div className="qh-pkg-total" style={{ marginTop: 8, borderRadius: '0 0 10px 10px' }}>
                        <span>Final Service Charge (Including GST)</span>
                        <strong>{money(finalTotal)}</strong>
                      </div>
                    </div>

                    <div className="qh-pkg-terms">
                      <div className="qh-pkg-terms-title">
                        <Wallet size={17} />
                        <span>Payment Terms</span>
                      </div>
                      <div className="qh-pkg-terms-items">
                        {isSplitPayment ? (
                          <>
                            <span className="qh-pkg-term-item">
                              <CheckCircle2 size={15} color="#16a34a" />
                              50% Advance Payment: <strong>{money(advAmt)}</strong>
                            </span>
                            <span className="qh-pkg-term-item">
                              <CheckCircle2 size={15} color="#16a34a" />
                              Remaining Payment After Joining: <strong>{money(remAmt)}</strong>
                            </span>
                          </>
                        ) : (
                          <>
                            <span className="qh-pkg-term-item">
                              <CheckCircle2 size={15} color="#16a34a" />
                              100% Full Payment: <strong>{money(advAmt || finalTotal)}</strong>
                            </span>
                            <span className="qh-pkg-term-item">
                              <CheckCircle2 size={15} color="#16a34a" />
                              Remaining Payment After Joining: <strong>₹0</strong>
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <div style={{ marginTop: 14 }}>
                      <button
                        type="button"
                        className="qh-btn success"
                        onClick={() =>
                          updateLead(selectedLead.id, () => ({
                            status: 'Package Paid',
                            payment: 'Paid',
                          }))
                        }
                      >
                        Mark Package Paid
                      </button>
                    </div>
                  </div>
                );
              })()}

              {detailTab === 'Applied' && (
                <div>
                  {(selectedLead.candidates || []).map((c, idx) => (
                    <div key={c.id} className="qh-cand-card">
                      <div>
                        <strong style={{ display: 'block', marginBottom: 3 }}>
                          {c.name} · {c.role}
                        </strong>
                        <span style={{ fontSize: 12, color: '#7b89a7' }}>
                          {c.experience} · {c.skills} · Expected {c.salary}
                        </span>
                      </div>
                      {c.status === 'Shortlisted' ? (
                        <StatusBadge value="Shortlisted" />
                      ) : (
                        <button
                          type="button"
                          className="qh-btn primary small"
                          onClick={() =>
                            updateLead(selectedLead.id, (l) => ({
                              candidates: (l.candidates || []).map((cand, i) =>
                                i === idx ? { ...cand, status: 'Shortlisted' } : cand
                              ),
                              shortlisted: Number(l.shortlisted || 0) + 1,
                              status: 'Shortlisting',
                            }))
                          }
                        >
                          Shortlist Candidate
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    type="button"
                    className="qh-btn primary"
                    onClick={() => setProfileModalLeadId(selectedLead.id)}
                  >
                    ＋ Add / Share Candidate Profile
                  </button>
                </div>
              )}

              {detailTab === 'Shortlisting' && (
                <div>
                  <div className="qh-info-grid" style={{ marginBottom: 14 }}>
                    <div className="qh-info-box">
                      <label>Profiles Shared</label>
                      <strong>{selectedLead.profiles}</strong>
                    </div>
                    <div className="qh-info-box">
                      <label>Shortlisted</label>
                      <strong>{selectedLead.shortlisted}</strong>
                    </div>
                    <div className="qh-info-box">
                      <label>Pending</label>
                      <strong>
                        {Math.max(0, selectedLead.profiles - selectedLead.shortlisted)}
                      </strong>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="qh-btn primary"
                    onClick={() => setProfileModalLeadId(selectedLead.id)}
                  >
                    ＋ Share Candidate Profile
                  </button>
                </div>
              )}

              {detailTab === 'Documents' && (
                <div>
                  {DOC_NAMES.map((doc) => {
                    const key = doc.replace(/[^a-z0-9]/gi, '_');
                    const saved = selectedLead.documentsFiles?.[key] || {};
                    return (
                      <div key={key} className="qh-doc-row">
                        <strong>{doc}</strong>
                        <select
                          className="qh-select"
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
                        >
                          {['Pending', 'Uploaded', 'Under Review', 'Verified', 'Rejected'].map(
                            (st) => (
                              <option key={st}>{st}</option>
                            )
                          )}
                        </select>
                        <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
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
                <div>
                  <p style={{ fontSize: 13 }}>
                    Trial Count: <strong>{selectedLead.trials}</strong> · Date:{' '}
                    <strong>{selectedLead.trialDate || 'Not scheduled'}</strong>
                  </p>
                  <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                    <button
                      type="button"
                      className="qh-btn primary"
                      onClick={() => setTrialModalLeadId(selectedLead.id)}
                    >
                      ＋ Schedule Interview / Trial
                    </button>
                    <button
                      type="button"
                      className="qh-btn success"
                      onClick={() => updateLead(selectedLead.id, () => ({ status: 'Selected' }))}
                    >
                      Mark Candidate Selected
                    </button>
                  </div>
                </div>
              )}

              {detailTab === 'Hired' && (
                <div>
                  <p style={{ fontSize: 13 }}>
                    Staff Joined:{' '}
                    <strong>
                      {selectedLead.joined} / {selectedLead.staff}
                    </strong>{' '}
                    · Joining Date: <strong>{selectedLead.joiningDate || 'Pending'}</strong>
                  </p>
                  <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                    <button
                      type="button"
                      className="qh-btn success"
                      onClick={() =>
                        updateLead(selectedLead.id, (l) => ({
                          joined: l.staff,
                          status: 'Joined',
                        }))
                      }
                    >
                      Mark All Joined
                    </button>
                    <button
                      type="button"
                      className="qh-btn primary"
                      onClick={() => updateLead(selectedLead.id, () => ({ status: 'Completed' }))}
                    >
                      Complete Hiring
                    </button>
                  </div>
                </div>
              )}

              {detailTab === 'Replacement' && (
                <div>
                  <p style={{ fontSize: 13 }}>
                    Remaining Replacements:{' '}
                    <strong>{Math.max(0, selectedLead.replacements - selectedLead.used)}</strong> of{' '}
                    <strong>{selectedLead.replacements}</strong> · Status:{' '}
                    <strong>{selectedLead.replacementRequest || 'No Request'}</strong>
                  </p>
                  <button
                    type="button"
                    className="qh-btn primary"
                    style={{ marginTop: 10 }}
                    onClick={() => setReplacementModalLeadId(selectedLead.id)}
                  >
                    ＋ Create &amp; Forward Replacement Request
                  </button>
                </div>
              )}

              {detailTab === 'Activity' && (
                <div className="qh-task-list">
                  <div className="qh-task">
                    <span>Lead Created</span>
                    <strong>{selectedLead.date}</strong>
                  </div>
                  <div className="qh-task">
                    <span>Payment Status</span>
                    <strong>{selectedLead.payment}</strong>
                  </div>
                  <div className="qh-task">
                    <span>Current Stage</span>
                    <strong>{selectedLead.status}</strong>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* CREATE / EDIT LEAD MODAL */}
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

      {actionModal && (
        <SimpleActionModal
          type={actionModal.type}
          lead={leads.find((l) => l.id === actionModal.leadId)}
          managerOptions={leadManagers}
          onClose={() => setActionModal(null)}
          onSave={async (val) => {
            if (actionModal.type === 'assign') {
              const targetLead = leads.find((l) => l.id === actionModal.leadId);
              updateLead(actionModal.leadId, () => ({ sales: val }));
              if (targetLead?.backendId) {
                try {
                  const token = localStorage.getItem('adminToken') || localStorage.getItem('token');
                  await axios.put(
                    `${API_BASE_URL}/jobs/${targetLead.backendId}`,
                    { leadManager: val },
                    { headers: token ? { Authorization: `Bearer ${token}` } : {} }
                  );
                } catch (err) {
                  console.error('Failed to assign lead manager:', err);
                }
              }
            } else {
              updateLead(actionModal.leadId, () => ({ status: val }));
            }
            setActionModal(null);
          }}
        />
      )}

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

      {trialModalLeadId && (
        <ScheduleTrialModal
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

      {replacementModalLeadId && (
        <ReplacementModal
          managerOptions={leadManagers}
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

      {reminderModalLead && (
        <PaymentReminderModal
          lead={reminderModalLead}
          onClose={() => setReminderModalLead(null)}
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
    <div className="qh-backdrop">
      <div className="qh-modal">
        <div className="qh-modal-head">
          <h3>{initial ? `Edit ${initial.id}` : 'Create Quick Hiring Lead'}</h3>
          <button type="button" className="qh-modal-close" onClick={onClose}>
            <X size={16} />
          </button>
        </div>
        <div className="qh-modal-body">
          <div className="qh-form-grid">
            <div className="qh-field">
              <label>Customer / Restaurant *</label>
              <input value={customer} onChange={(e) => setCustomer(e.target.value)} />
            </div>
            <div className="qh-field">
              <label>Mobile *</label>
              <input value={mobile} onChange={(e) => setMobile(e.target.value)} />
            </div>
            <div className="qh-field">
              <label>Service Type</label>
              <select value={type} onChange={(e) => setType(e.target.value)}>
                <option>Domestic</option>
                <option>Commercial</option>
              </select>
            </div>
            <div className="qh-field">
              <label>City</label>
              <input value={city} onChange={(e) => setCity(e.target.value)} />
            </div>
            <div className="qh-field">
              <label>Staff Count</label>
              <input
                type="number"
                min="1"
                value={staff}
                onChange={(e) => setStaff(Number(e.target.value))}
              />
            </div>
            <div className="qh-field">
              <label>Positions</label>
              <input value={category} onChange={(e) => setCategory(e.target.value)} />
            </div>
            <div className="qh-field">
              <label>Salary Range</label>
              <input value={salary} onChange={(e) => setSalary(e.target.value)} />
            </div>
            <div className="qh-field">
              <label>Food / Stay</label>
              <input value={food} onChange={(e) => setFood(e.target.value)} />
            </div>
            <div className="qh-field full">
              <label>Address</label>
              <input value={address} onChange={(e) => setAddress(e.target.value)} />
            </div>
            <div className="qh-field">
              <label>Assigned Sales</label>
              <input value={sales} onChange={(e) => setSales(e.target.value)} />
            </div>
            <div className="qh-field">
              <label>Assigned HR</label>
              <input value={hr} onChange={(e) => setHr(e.target.value)} />
            </div>
          </div>
        </div>
        <div className="qh-modal-foot">
          <button type="button" className="qh-btn" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="qh-btn primary"
            onClick={() => {
              if (!customer.trim() || !mobile.trim()) return;
              onSave({
                customer,
                mobile,
                type,
                city,
                staff,
                category,
                salary,
                food,
                address,
                sales,
                hr,
              });
            }}
          >
            Save Lead
          </button>
        </div>
      </div>
    </div>
  );
}

function SimpleActionModal({ type, lead, managerOptions = [], onClose, onSave }) {
  const options =
    type === 'assign'
      ? (managerOptions.length > 0 ? managerOptions : ['Unassigned'])
      : [...STAGES, 'On Hold', 'Cancelled'];
  const [val, setVal] = useState(
    type === 'assign' ? (lead?.sales && options.includes(lead.sales) ? lead.sales : options[0]) : lead?.status || options[0]
  );
  return (
    <div className="qh-backdrop">
      <div className="qh-modal" style={{ maxWidth: 420 }}>
        <div className="qh-modal-head">
          <h3>{type === 'assign' ? 'Assign Leads Manager' : 'Change Hiring Status'}</h3>
          <button type="button" className="qh-modal-close" onClick={onClose}>
            <X size={16} />
          </button>
        </div>
        <div className="qh-modal-body">
          <div className="qh-field">
            <select value={val} onChange={(e) => setVal(e.target.value)}>
              {options.map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="qh-modal-foot">
          <button type="button" className="qh-btn" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="qh-btn primary" onClick={() => onSave(val)}>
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
    <div className="qh-backdrop">
      <div className="qh-modal" style={{ maxWidth: 460 }}>
        <div className="qh-modal-head">
          <h3>Share Candidate Profile</h3>
          <button type="button" className="qh-modal-close" onClick={onClose}>
            <X size={16} />
          </button>
        </div>
        <div className="qh-modal-body" style={{ display: 'grid', gap: 10 }}>
          <div className="qh-field">
            <label>Candidate Full Name *</label>
            <input value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="qh-field">
            <label>Role</label>
            <input value={role} onChange={(e) => setRole(e.target.value)} />
          </div>
          <div className="qh-field">
            <label>Experience (e.g. 5 years)</label>
            <input value={experience} onChange={(e) => setExperience(e.target.value)} />
          </div>
          <div className="qh-field">
            <label>Skills</label>
            <input value={skills} onChange={(e) => setSkills(e.target.value)} />
          </div>
          <div className="qh-field">
            <label>Expected Salary</label>
            <input value={salary} onChange={(e) => setSalary(e.target.value)} />
          </div>
        </div>
        <div className="qh-modal-foot">
          <button type="button" className="qh-btn" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="qh-btn primary"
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
    <div className="qh-backdrop">
      <div className="qh-modal" style={{ maxWidth: 400 }}>
        <div className="qh-modal-head">
          <h3>Schedule Interview / Trial</h3>
          <button type="button" className="qh-modal-close" onClick={onClose}>
            <X size={16} />
          </button>
        </div>
        <div className="qh-modal-body" style={{ display: 'grid', gap: 10 }}>
          <div className="qh-field">
            <label>Date</label>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div className="qh-field">
            <label>Time</label>
            <input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
          </div>
        </div>
        <div className="qh-modal-foot">
          <button type="button" className="qh-btn" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="qh-btn primary"
            onClick={() => onSave(`${date} ${time}`)}
          >
            Save Schedule
          </button>
        </div>
      </div>
    </div>
  );
}

function ReplacementModal({ managerOptions = [], onClose, onSave }) {
  const opts = managerOptions.length > 0 ? managerOptions : ['Unassigned'];
  const [manager, setManager] = useState(opts[0]);
  return (
    <div className="qh-backdrop">
      <div className="qh-modal" style={{ maxWidth: 400 }}>
        <div className="qh-modal-head">
          <h3>Forward Replacement Request</h3>
          <button type="button" className="qh-modal-close" onClick={onClose}>
            <X size={16} />
          </button>
        </div>
        <div className="qh-modal-body">
          <div className="qh-field">
            <label>Select Leads Manager</label>
            <select value={manager} onChange={(e) => setManager(e.target.value)}>
              {opts.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="qh-modal-foot">
          <button type="button" className="qh-btn" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="qh-btn primary" onClick={() => onSave(manager)}>
            Forward Request
          </button>
        </div>
      </div>
    </div>
  );
}

function buildReminderTemplate({ customerName, totalAmount, advanceAmount, remainingAmount, paymentLink }) {
  return `🎉 Congratulations, ${customerName || 'Customer'}!

You have successfully selected your chef through Zomocook!
Kindly complete your remaining 50% payment to activate your account and service package.

💰 Payment Summary
- Total Amount: ${totalAmount}
- Advance Paid: ${advanceAmount}
- Remaining Amount: ${remainingAmount}

💳 Pay Now:
${paymentLink}

✅ Account Activation
✅ Service Package Activation
✅ Package Benefits & Replacement Support

Thank you for trusting Zomocook! ❤️

Team Zomocook
Your Trusted Hiring Partner`;
}

function PaymentReminderModal({ lead, onClose }) {
  const totalVal = Number(lead?.total || 0);
  const advVal = Number(lead?.advanceAmount || (lead?.payment === 'Paid' ? Math.round(totalVal * 0.5) : 0));
  const remVal = Number(
    lead?.duePayAmount ?? Math.max(0, Number((totalVal - advVal).toFixed(2)))
  );

  const [customerName, setCustomerName] = useState(lead?.customer || 'Customer');
  const [phone, setPhone] = useState(String(lead?.mobile || '').replace(/\D/g, '').slice(-10));
  const [email, setEmail] = useState(lead?.email || '');
  const [totalAmount, setTotalAmount] = useState(money(totalVal));
  const [advanceAmount, setAdvanceAmount] = useState(money(advVal));
  const [remainingAmount, setRemainingAmount] = useState(money(remVal));
  const [paymentLink, setPaymentLink] = useState('https://payments.cashfree.com/forms/zomopackage');
  const [message, setMessage] = useState(() =>
    buildReminderTemplate({
      customerName: lead?.customer || 'Customer',
      totalAmount: money(totalVal),
      advanceAmount: money(advVal),
      remainingAmount: money(remVal),
      paymentLink: 'https://payments.cashfree.com/forms/zomopackage',
    })
  );
  const [sendWhatsApp, setSendWhatsApp] = useState(true);
  const [sendEmail, setSendEmail] = useState(Boolean(lead?.email));
  const [sendPush, setSendPush] = useState(true);
  const [sending, setSending] = useState(false);

  const refreshTemplate = (overrides = {}) => {
    setMessage(
      buildReminderTemplate({
        customerName: overrides.customerName ?? customerName,
        totalAmount: overrides.totalAmount ?? totalAmount,
        advanceAmount: overrides.advanceAmount ?? advanceAmount,
        remainingAmount: overrides.remainingAmount ?? remainingAmount,
        paymentLink: overrides.paymentLink ?? paymentLink,
      })
    );
  };

  const handleSend = async () => {
    if (!phone && !email) {
      Swal.fire({ icon: 'warning', title: 'Missing Contact', text: 'Please enter mobile number or email.' });
      return;
    }
    setSending(true);
    try {
      const token = localStorage.getItem('adminToken') || localStorage.getItem('token');
      const targetId = lead?.backendId || lead?.id;
      const res = await axios.post(
        `${API_BASE_URL}/jobs/${targetId}/send-payment-reminder`,
        {
          customerName,
          phone,
          email,
          totalAmount,
          advanceAmount,
          remainingAmount,
          paymentLink,
          message,
          sendWhatsApp,
          sendEmail,
          sendPush,
        },
        { headers: token ? { Authorization: `Bearer ${token}` } : {} }
      );
      const r = res.data?.results || {};
      const summaryLines = [
        r.whatsapp?.attempted ? `WhatsApp: ${r.whatsapp.success ? 'Sent ✓' : r.whatsapp.detail || 'Not delivered (use Open WhatsApp Web)'}` : null,
        r.email?.attempted ? `Email: ${r.email.success ? 'Sent ✓' : r.email.detail}` : null,
        r.push?.attempted ? `App Notification: ${r.push.success ? 'Sent ✓' : r.push.detail}` : null,
      ].filter(Boolean);

      Swal.fire({
        icon: 'success',
        title: 'Notification Processed',
        html: summaryLines.length
          ? `<div style="text-align:left;font-size:13px;line-height:1.6">${summaryLines.join('<br/>')}</div>`
          : 'Reminder sent successfully.',
      });
      onClose();
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Send Failed',
        text: err?.response?.data?.message || err.message || 'Could not send notification.',
      });
    } finally {
      setSending(false);
    }
  };

  const waWebUrl = `https://wa.me/91${phone.replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent(message)}`;

  return (
    <div className="qh-backdrop" onClick={onClose}>
      <div className="qh-modal" style={{ maxWidth: 680, maxHeight: '90vh', overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
        <div className="qh-modal-head">
          <h3>✉️ Send Payment Reminder · {lead?.id}</h3>
          <button type="button" className="qh-modal-close" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div className="qh-modal-body" style={{ display: 'grid', gap: 12 }}>
          <div style={{ borderRadius: 12, overflow: 'hidden', border: '1px solid #e2e8f0' }}>
            <img
              src="/images/chef-selected-banner.jpg"
              alt="Congratulations - You Have Successfully Selected Your Chef"
              style={{ width: '100%', maxHeight: 170, objectFit: 'cover', display: 'block' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div className="qh-field">
              <label>Customer Name</label>
              <input
                value={customerName}
                onChange={(e) => {
                  setCustomerName(e.target.value);
                  refreshTemplate({ customerName: e.target.value });
                }}
              />
            </div>
            <div className="qh-field">
              <label>Mobile Number</label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                placeholder="10-digit mobile"
              />
            </div>
            <div className="qh-field">
              <label>Customer Email (Optional)</label>
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="customer@email.com"
              />
            </div>
            <div className="qh-field">
              <label>Total Amount</label>
              <input
                value={totalAmount}
                onChange={(e) => {
                  setTotalAmount(e.target.value);
                  refreshTemplate({ totalAmount: e.target.value });
                }}
              />
            </div>
            <div className="qh-field">
              <label>Advance Paid</label>
              <input
                value={advanceAmount}
                onChange={(e) => {
                  setAdvanceAmount(e.target.value);
                  refreshTemplate({ advanceAmount: e.target.value });
                }}
              />
            </div>
            <div className="qh-field">
              <label>Remaining Amount</label>
              <input
                value={remainingAmount}
                onChange={(e) => {
                  setRemainingAmount(e.target.value);
                  refreshTemplate({ remainingAmount: e.target.value });
                }}
              />
            </div>
            <div className="qh-field" style={{ gridColumn: '1 / -1' }}>
              <label>Payment Link</label>
              <input
                value={paymentLink}
                onChange={(e) => {
                  setPaymentLink(e.target.value);
                  refreshTemplate({ paymentLink: e.target.value });
                }}
                placeholder="https://..."
              />
            </div>
          </div>

          <div className="qh-field">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label>Message Preview (Editable)</label>
              <button
                type="button"
                className="qh-btn"
                style={{ padding: '4px 10px', fontSize: 11 }}
                onClick={() => refreshTemplate()}
              >
                Reset Template
              </button>
            </div>
            <textarea
              rows={11}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              style={{
                width: '100%',
                border: '1px solid #dfe5ef',
                borderRadius: 8,
                padding: 10,
                fontSize: 12.5,
                lineHeight: 1.5,
                fontFamily: 'inherit',
              }}
            />
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, fontSize: 12.5, fontWeight: 600 }}>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
              <input type="checkbox" checked={sendWhatsApp} onChange={(e) => setSendWhatsApp(e.target.checked)} />
              Send via WhatsApp (Omixo)
            </label>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
              <input type="checkbox" checked={sendEmail} onChange={(e) => setSendEmail(e.target.checked)} />
              Send via Email (with Banner)
            </label>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
              <input type="checkbox" checked={sendPush} onChange={(e) => setSendPush(e.target.checked)} />
              App Notification
            </label>
          </div>
        </div>

        <div className="qh-modal-foot" style={{ flexWrap: 'wrap', gap: 8 }}>
          <button
            type="button"
            className="qh-btn"
            onClick={() => {
              navigator.clipboard?.writeText(message);
              Swal.fire({ icon: 'success', title: 'Copied!', timer: 1000, showConfirmButton: false });
            }}
          >
            Copy Message
          </button>
          {phone.length === 10 && (
            <a
              href={waWebUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="qh-btn"
              style={{ textDecoration: 'none', background: '#ecfdf5', color: '#047857', borderColor: '#a7f3d0' }}
            >
              Open WhatsApp Web ↗
            </a>
          )}
          <button type="button" className="qh-btn" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="qh-btn primary" disabled={sending} onClick={handleSend}>
            {sending ? 'Sending...' : 'Send Notification'}
          </button>
        </div>
      </div>
    </div>
  );
}
