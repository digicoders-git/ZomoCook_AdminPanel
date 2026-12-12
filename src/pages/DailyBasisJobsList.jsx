import { useState, useEffect, useRef } from 'react';
import {
  Box, HStack, Text, VStack, Button, Badge, useToast, useDisclosure,
  Flex, FormLabel, Select, Table, Thead, Tbody, Tr, Th, Td,
  Menu, MenuButton, MenuList, MenuItem, Modal, ModalOverlay,
  ModalContent, ModalHeader, ModalFooter, ModalBody, ModalCloseButton,
  SimpleGrid, FormControl, Icon, IconButton, AlertDialog, AlertDialogOverlay,
  AlertDialogContent, AlertDialogHeader, AlertDialogBody, AlertDialogFooter,
  Input, Spinner, Tooltip
} from '@chakra-ui/react';
import {
  Plus, Filter, Edit3, RotateCcw, Search, Eye, ChevronDown, Trash2, Calendar,
  Clock, UserPlus, MoreVertical, CheckCircle2, UserCheck, ShieldCheck, Send
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  PageHeader, PageFooter, BRAND, ACCENT, TableCard, TableControls
} from '../components/ui';
import PageContentLoader from '../components/PageContentLoader';
import axios from 'axios';
import API_BASE_URL from '../apiConfig';

const darkThStyle = {
  color: 'white',
  bg: '#0f2343',
  fontSize: 'xs',
  fontWeight: '800',
  py: '4',
  px: '4',
  border: '1px solid #1a365d',
  textAlign: 'center',
  textTransform: 'none',
  letterSpacing: '0.5px'
};

const customTdStyle = {
  py: '4',
  px: '4',
  border: '1px solid #edf2f7',
  fontSize: 'xs',
  fontWeight: '600',
  color: '#2d3748',
  textAlign: 'center',
  verticalAlign: 'middle'
};

const formatSingleDate = (d) => {
  if (!d) return '';
  const dt = new Date(d);
  if (isNaN(dt.getTime())) return String(d).trim();
  return dt.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

const formatShortDate = (d) => {
  if (!d) return '';
  const dt = new Date(d);
  if (isNaN(dt.getTime())) return String(d).trim();
  return dt.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
};

const getEventDatesInfo = (job) => {
  if (!job) return null;

  let partyReq = job.partyRequirement;
  if (typeof partyReq === 'string' && partyReq.trim().startsWith('{')) {
    try { partyReq = JSON.parse(partyReq); } catch (e) {}
  }

  let eventDays = job.eventDays;
  if (typeof eventDays === 'string' && eventDays.trim().startsWith('[')) {
    try { eventDays = JSON.parse(eventDays); } catch (e) {}
  }

  let staffReqs = job.staffRequirements;
  if (typeof staffReqs === 'string' && staffReqs.trim().startsWith('[')) {
    try { staffReqs = JSON.parse(staffReqs); } catch (e) {}
  }

  const rawDates = [];
  const addDate = (val) => {
    if (!val) return;
    if (typeof val === 'object') {
      const d = val.date || val.startDate || val.eventDate;
      if (d && typeof d === 'string' && d.trim()) rawDates.push(d.trim());
      else if (d instanceof Date) rawDates.push(d.toISOString().split('T')[0]);
    } else if (typeof val === 'string' && val.trim()) {
      rawDates.push(val.trim());
    }
  };

  if (partyReq) {
    if (Array.isArray(partyReq.dates)) partyReq.dates.forEach(addDate);
    if (Array.isArray(partyReq.eventDates)) partyReq.eventDates.forEach(addDate);
    if (partyReq.date) addDate(partyReq.date);
    if (partyReq.startDate) addDate(partyReq.startDate);
  }
  if (Array.isArray(eventDays)) eventDays.forEach(addDate);

  const uniqueDates = Array.from(new Set(rawDates)).sort((a, b) => new Date(a) - new Date(b));

  if (uniqueDates.length > 0) {
    if (uniqueDates.length === 1) {
      return {
        display: formatSingleDate(uniqueDates[0]),
        fullRange: formatSingleDate(uniqueDates[0]),
        count: 1
      };
    } else {
      const first = uniqueDates[0];
      const last = uniqueDates[uniqueDates.length - 1];
      const d1 = new Date(first);
      const d2 = new Date(last);
      const sameYear = !isNaN(d1.getTime()) && !isNaN(d2.getTime()) && d1.getFullYear() === d2.getFullYear();
      const firstStr = sameYear ? formatShortDate(first) : formatSingleDate(first);
      const lastStr = formatSingleDate(last);
      return {
        display: `${firstStr} – ${lastStr}`,
        fullRange: `${formatSingleDate(first)} to ${formatSingleDate(last)} (${uniqueDates.length} Days)`,
        count: uniqueDates.length
      };
    }
  }

  let staffStart = '';
  let staffEnd = '';
  let staffMaxDays = 0;
  if (Array.isArray(staffReqs) && staffReqs.length > 0) {
    staffReqs.forEach(s => {
      if (s.startDate && (!staffStart || new Date(s.startDate) < new Date(staffStart))) staffStart = s.startDate;
      if (s.endDate && (!staffEnd || new Date(s.endDate) > new Date(staffEnd))) staffEnd = s.endDate;
      if (s.days && s.days > staffMaxDays) staffMaxDays = s.days;
    });
  }

  const sDate = job.startDate || staffStart || (job.dateOfEvent ? (job.dateOfEvent instanceof Date ? job.dateOfEvent.toISOString().split('T')[0] : String(job.dateOfEvent).split('T')[0]) : null);
  const eDate = job.endDate || staffEnd;

  if (sDate && eDate && sDate !== eDate) {
    const d1 = new Date(sDate);
    const d2 = new Date(eDate);
    const sameYear = !isNaN(d1.getTime()) && !isNaN(d2.getTime()) && d1.getFullYear() === d2.getFullYear();
    const firstStr = sameYear ? formatShortDate(sDate) : formatSingleDate(sDate);
    const lastStr = formatSingleDate(eDate);
    return {
      display: `${firstStr} – ${lastStr}`,
      fullRange: `${formatSingleDate(sDate)} to ${formatSingleDate(eDate)}`,
      count: staffMaxDays || null
    };
  }

  if (sDate) {
    return {
      display: formatSingleDate(sDate),
      fullRange: formatSingleDate(sDate),
      count: staffMaxDays || 1
    };
  }

  if (job.dateOfEvent) {
    return {
      display: formatSingleDate(job.dateOfEvent),
      fullRange: formatSingleDate(job.dateOfEvent),
      count: 1
    };
  }

  return null;
};

const toLocalDateStr = (d) => {
  if (!d) return null;
  if (typeof d === 'string') {
    const trimmed = d.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
    if (/^\d{4}-\d{2}-\d{2}/.test(trimmed) && !trimmed.includes('T')) return trimmed.substring(0, 10);
  }
  const dt = new Date(d);
  if (isNaN(dt.getTime())) return null;
  const year = dt.getFullYear();
  const month = String(dt.getMonth() + 1).padStart(2, '0');
  const day = String(dt.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const getPresetDateRange = (preset) => {
  const now = new Date();
  const formatYMD = (dt) => {
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const d = String(dt.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  const todayStr = formatYMD(now);

  if (preset === 'today') {
    return { start: todayStr, end: todayStr };
  }
  if (preset === 'yesterday') {
    const yest = new Date(now);
    yest.setDate(now.getDate() - 1);
    const yestStr = formatYMD(yest);
    return { start: yestStr, end: yestStr };
  }
  if (preset === 'this_week') {
    const day = now.getDay();
    const diffToMon = day === 0 ? -6 : 1 - day;
    const mon = new Date(now);
    mon.setDate(now.getDate() + diffToMon);
    const sun = new Date(mon);
    sun.setDate(mon.getDate() + 6);
    return { start: formatYMD(mon), end: formatYMD(sun) };
  }
  if (preset === 'this_month') {
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    return { start: formatYMD(firstDay), end: formatYMD(lastDay) };
  }
  return null;
};

const jobMatchesDateFilter = (job, datePreset, customStartDate, customEndDate) => {
  if (!datePreset || datePreset === 'all') return true;

  let filterRange = null;
  if (datePreset === 'custom') {
    if (!customStartDate && !customEndDate) return true;
    filterRange = {
      start: customStartDate || '1970-01-01',
      end: customEndDate || '2099-12-31'
    };
  } else {
    filterRange = getPresetDateRange(datePreset);
  }

  if (!filterRange) return true;
  const { start, end } = filterRange;

  // 1. Check createdAt (Booking date)
  const createdDate = toLocalDateStr(job.createdAt);
  if (createdDate && createdDate >= start && createdDate <= end) {
    return true;
  }

  // 2. Check event dates
  let partyReq = job.partyRequirement;
  if (typeof partyReq === 'string' && partyReq.trim().startsWith('{')) {
    try { partyReq = JSON.parse(partyReq); } catch (e) {}
  }
  let eventDays = job.eventDays;
  if (typeof eventDays === 'string' && eventDays.trim().startsWith('[')) {
    try { eventDays = JSON.parse(eventDays); } catch (e) {}
  }
  let staffReqs = job.staffRequirements;
  if (typeof staffReqs === 'string' && staffReqs.trim().startsWith('[')) {
    try { staffReqs = JSON.parse(staffReqs); } catch (e) {}
  }

  const rawDates = [];
  const addDate = (val) => {
    if (!val) return;
    if (typeof val === 'object') {
      const d = val.date || val.startDate || val.eventDate;
      if (d) rawDates.push(d);
    } else {
      rawDates.push(val);
    }
  };

  if (partyReq) {
    if (Array.isArray(partyReq.dates)) partyReq.dates.forEach(addDate);
    if (Array.isArray(partyReq.eventDates)) partyReq.eventDates.forEach(addDate);
    if (partyReq.date) addDate(partyReq.date);
    if (partyReq.startDate) addDate(partyReq.startDate);
  }
  if (Array.isArray(eventDays)) eventDays.forEach(addDate);

  for (const rd of rawDates) {
    const dStr = toLocalDateStr(rd);
    if (dStr && dStr >= start && dStr <= end) {
      return true;
    }
  }

  if (job.dateOfEvent) {
    const dStr = toLocalDateStr(job.dateOfEvent);
    if (dStr && dStr >= start && dStr <= end) return true;
  }

  // Overlap check for job.startDate / job.endDate
  const sDate = toLocalDateStr(job.startDate);
  const eDate = toLocalDateStr(job.endDate) || sDate;
  if (sDate && eDate && sDate <= end && eDate >= start) {
    return true;
  }

  // Overlap check for staffRequirements
  if (Array.isArray(staffReqs)) {
    for (const s of staffReqs) {
      const staffStart = toLocalDateStr(s.startDate);
      const staffEnd = toLocalDateStr(s.endDate) || staffStart;
      if (staffStart && staffEnd && staffStart <= end && staffEnd >= start) {
        return true;
      }
    }
  }

  return false;
};

const DailyBasisJobsList = () => {
  const navigate = useNavigate();
  const toast = useToast();
  
  const [jobs, setJobs] = useState([]);
  const [leadManagers, setLeadManagers] = useState([]);
  const [masterCities, setMasterCities] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // View Details Modal State
  const [selectedJobView, setSelectedJobView] = useState(null);
  const { isOpen: isViewOpen, onOpen: onViewOpen, onClose: onViewClose } = useDisclosure();

  // Change Status Modal State
  const [selectedJobForStatus, setSelectedJobForStatus] = useState(null);
  const [newStatusValue, setNewStatusValue] = useState('New');
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const { isOpen: isStatusOpen, onOpen: onStatusOpen, onClose: onStatusClose } = useDisclosure();

  // Assign Lead Manager Modal State
  const [selectedJobForAssign, setSelectedJobForAssign] = useState(null);
  const [selectedLeadManager, setSelectedLeadManager] = useState('');
  const [isAssigning, setIsAssigning] = useState(false);
  const { isOpen: isAssignOpen, onOpen: onAssignOpen, onClose: onAssignClose } = useDisclosure();

  // Delete Dialog State
  const [jobToDelete, setJobToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const { isOpen: isDeleteOpen, onOpen: onDeleteOpen, onClose: onDeleteClose } = useDisclosure();
  const cancelDeleteRef = useRef();

  // Assign Staff Modal State (OTP Flow)
  const [selectedJobForStaff, setSelectedJobForStaff] = useState(null);
  const [candidateList, setCandidateList] = useState([]);
  const [selectedCandidateId, setSelectedCandidateId] = useState('');
  const [staffRole, setStaffRole] = useState('Cook');
  const [candidateSearch, setCandidateSearch] = useState('');
  const [isLoadingCandidates, setIsLoadingCandidates] = useState(false);
  const [isAssigningStaff, setIsAssigningStaff] = useState(false);
  const { isOpen: isStaffOpen, onOpen: onStaffOpen, onClose: onStaffClose } = useDisclosure();

  const token = localStorage.getItem('adminToken');
  const adminData = JSON.parse(localStorage.getItem('adminData') || '{}');
  const roleName = (adminData?.role?.name || '').toLowerCase();
  const isSuperAdmin =
    adminData?.email?.toLowerCase() === 'zomocookadmin@gmail.com' ||
    roleName === 'super admin' ||
    (adminData?.type === 'admin' && !adminData?.role);
  const isLeadManager = !isSuperAdmin && (adminData?.type === 'user' || (adminData?.type === 'admin' && !!adminData?.role && roleName !== 'super admin'));

  // Search & Filters
  const [search, setSearch] = useState('');
  const [entries, setEntries] = useState('10');
  const [currentPage, setCurrentPage] = useState(1);
  const [datePreset, setDatePreset] = useState('all'); // 'all', 'today', 'yesterday', 'this_week', 'this_month', 'custom'
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const [showCustomDate, setShowCustomDate] = useState(false);
  const [filters, setFilters] = useState({
    city: '',
    status: '',
    leadManager: ''
  });

  const handleSelectDatePreset = (preset) => {
    if (preset === 'custom') {
      setDatePreset('custom');
      setShowCustomDate(true);
    } else if (datePreset === preset) {
      setDatePreset('all');
      setShowCustomDate(false);
    } else {
      setDatePreset(preset);
      setShowCustomDate(false);
    }
    setCurrentPage(1);
  };

  const fetchJobs = async () => {
    setIsLoading(true);
    try {
      const response = await axios.get(`${API_BASE_URL}/jobs?_t=${Date.now()}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.data.success) {
        let allJobs = response.data.jobs || [];
        let dailyJobs = allJobs.filter(j => {
          const isParty = 
            j.jobCategory === 'party' || 
            j.bookingType === 'party' || 
            !!j.partyRequirement ||
            (j.title || '').toLowerCase().includes('party') ||
            (j.overview || '').toLowerCase().includes('party');
          if (isParty) return false;
          if (j.bookingType === 'regular' || j.jobCategory === 'home' || j.jobCategory === 'hotel') return false;

          return (
            j.jobCategory === 'daily' || 
            j.bookingType === 'daily' || 
            (j.staffRequirements && j.staffRequirements.length > 0)
          );
        });
        dailyJobs.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setJobs(dailyJobs);
      }
    } catch (error) {
      console.error('Error fetching daily jobs:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchLeadManagers = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/admin/users?limit=1000`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.data.success) {
        setLeadManagers(response.data.users || []);
      }
    } catch (error) {
      console.error('Error fetching lead managers:', error);
    }
  };

  const fetchMasterCities = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/masters/cities?limit=1000`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.data.success && response.data.masters) {
        setMasterCities(response.data.masters);
      }
    } catch (error) {
      console.error('Error fetching master cities:', error);
    }
  };

  useEffect(() => {
    fetchJobs();
    fetchLeadManagers();
    fetchMasterCities();
  }, []);

  const getCustomerName = (job) => {
    if (!job) return 'N/A';
    if (job.customer && typeof job.customer === 'object' && job.customer.name) return job.customer.name;
    if (job.createdBy && typeof job.createdBy === 'object' && job.createdBy.name) return job.createdBy.name;
    return 'N/A';
  };

  const getCustomerPhone = (job) => {
    if (!job) return 'N/A';
    if (job.customer && typeof job.customer === 'object') return job.customer.phone || job.customer.contactPhone || 'N/A';
    if (job.createdBy && typeof job.createdBy === 'object') return job.createdBy.phone || 'N/A';
    return 'N/A';
  };

  // Mark as Paid / Toggle Payment
  const handleTogglePaymentStatus = async (job) => {
    try {
      const newStatus = job.paymentStatus === 'paid' ? 'pending' : 'paid';
      const response = await axios.put(`${API_BASE_URL}/jobs/${job._id}`, {
        paymentStatus: newStatus
      }, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.data.success) {
        toast({
          title: 'Payment Status Updated',
          description: `Booking ${job.jobCode || ''} marked as ${newStatus.toUpperCase()}.`,
          status: 'success',
          duration: 3000,
          position: 'top-right'
        });
        fetchJobs();
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to update payment status.',
        status: 'error',
        duration: 3000,
        position: 'top-right'
      });
    }
  };

  // Change Status API Submit
  const handleStatusSubmit = async () => {
    if (!selectedJobForStatus) return;
    setIsUpdatingStatus(true);
    try {
      const response = await axios.patch(`${API_BASE_URL}/jobs/${selectedJobForStatus._id}/status-string`, {
        status: newStatusValue
      }, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.data.success) {
        toast({
          title: 'Status Updated',
          description: `Status changed to ${newStatusValue} successfully.`,
          status: 'success',
          duration: 3000,
          position: 'top-right'
        });
        onStatusClose();
        fetchJobs();
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to update status.',
        status: 'error',
        duration: 3000,
        position: 'top-right'
      });
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  // Assign Lead Manager API Submit
  const handleAssignLeadManagerSubmit = async () => {
    if (!selectedJobForAssign) return;
    setIsAssigning(true);
    try {
      const response = await axios.put(`${API_BASE_URL}/jobs/${selectedJobForAssign._id}`, {
        leadManager: selectedLeadManager,
        ...(selectedLeadManager && { status: 'Assigned' })
      }, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.data.success) {
        toast({
          title: 'Lead Manager Assigned',
          description: `Assigned to ${selectedLeadManager || 'Unassigned'} successfully.`,
          status: 'success',
          duration: 3000,
          position: 'top-right'
        });
        onAssignClose();
        fetchJobs();
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to assign Lead Manager.',
        status: 'error',
        duration: 3000,
        position: 'top-right'
      });
    } finally {
      setIsAssigning(false);
    }
  };

  // Resend Notification via Backend API
  const [resendingJobId, setResendingJobId] = useState(null);
  const handleResendNotification = async (job) => {
    if (!job?._id) return;
    setResendingJobId(job._id);
    try {
      const response = await axios.post(`${API_BASE_URL}/jobs/${job._id}/resend-notification`, {}, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.data.success) {
        toast({
          title: 'Notification Sent',
          description: response.data.message || 'Push notification resent successfully to all cooks.',
          status: 'success',
          duration: 3500,
          position: 'top-right',
          isClosable: true
        });
      } else {
        toast({
          title: 'Notification Alert',
          description: response.data.message || 'Failed to resend notification.',
          status: 'warning',
          duration: 3500,
          position: 'top-right',
          isClosable: true
        });
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to resend notification.',
        status: 'error',
        duration: 3500,
        position: 'top-right',
        isClosable: true
      });
    } finally {
      setResendingJobId(null);
    }
  };

  // Delete Job API Submit
  const handleDeleteJobSubmit = async () => {
    if (!jobToDelete) return;
    setIsDeleting(true);
    try {
      const response = await axios.delete(`${API_BASE_URL}/jobs/${jobToDelete._id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.data.success) {
        toast({
          title: 'Booking Deleted',
          description: 'Daily Basis Staff booking record deleted successfully.',
          status: 'success',
          duration: 3000,
          position: 'top-right'
        });
        onDeleteClose();
        fetchJobs();
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to delete record.',
        status: 'error',
        duration: 3000,
        position: 'top-right'
      });
    } finally {
      setIsDeleting(false);
    }
  };

  // Open Assign Staff Modal
  const openAssignStaffModal = async (job) => {
    setSelectedJobForStaff(job);
    const assignedRoles = (job.assignedStaff || []).map(s => (s.role || '').toLowerCase());
    const unassignedReq = (job.staffRequirements || []).find(r => {
      const rRole = (r.role || '').toLowerCase();
      return !assignedRoles.some(ar => ar.includes(rRole) || rRole.includes(ar) || (rRole.includes('chef') && ar.includes('cook')));
    });
    const reqRole = unassignedReq?.role || job.staffRequirements?.[0]?.role || 'Cook';
    setStaffRole(reqRole);
    setSelectedCandidateId('');
    setCandidateSearch('');
    onStaffOpen();
    setIsLoadingCandidates(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/candidates?limit=200`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setCandidateList(res.data.candidates || []);
      }
    } catch (e) {
      console.error('Error fetching candidates:', e);
    } finally {
      setIsLoadingCandidates(false);
    }
  };

  // Submit Assign Staff with OTP
  const handleAssignStaffSubmit = async () => {
    if (!selectedCandidateId || !selectedJobForStaff) {
      toast({ title: 'Please select a cook / candidate', status: 'warning', duration: 3000, position: 'top-right' });
      return;
    }
    const cand = candidateList.find(c => c._id === selectedCandidateId);
    if (!cand) return;

    setIsAssigningStaff(true);
    try {
      const expStr = cand.jobPreference?.experience
        ? `${cand.jobPreference.experience.value || ''} ${cand.jobPreference.experience.unit || 'years'}`
        : '';
      const res = await axios.post(`${API_BASE_URL}/jobs/${selectedJobForStaff._id}/assign-staff`, {
        candidateId: cand._id,
        name: cand.name || 'Cook',
        role: staffRole,
        phone: cand.phone || '',
        experience: expStr
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.data.success) {
        toast({
          title: '🎉 Staff Assigned Successfully!',
          description: `${cand.name} assigned as ${staffRole}. Start OTP: ${res.data.startOtp}, End OTP: ${res.data.endOtp}`,
          status: 'success',
          duration: 6000,
          isClosable: true,
          position: 'top-right'
        });
        onStaffClose();
        fetchJobs();
      }
    } catch (err) {
      toast({
        title: 'Assignment Failed',
        description: err.response?.data?.message || err.message,
        status: 'error',
        duration: 5000,
        isClosable: true,
        position: 'top-right'
      });
    } finally {
      setIsAssigningStaff(false);
    }
  };

  const filteredJobs = jobs.filter(job => {
    if (isLeadManager) {
      const cleanStr = (s) => String(s || '').toLowerCase().replace(/[\s_-]/g, '');
      const lm = cleanStr(job.leadManager);
      const meName = cleanStr(adminData.name);
      const meId = cleanStr(adminData._id);
      const meEmail = cleanStr(adminData.email);
      if (lm !== meName && lm !== meId && lm !== meEmail) return false;
    }

    const eventDatesInfo = getEventDatesInfo(job);
    const matchesSearch =
      (job.title || '').toLowerCase().includes(search.toLowerCase()) ||
      (job.city || '').toLowerCase().includes(search.toLowerCase()) ||
      (job.jobCode || '').toLowerCase().includes(search.toLowerCase()) ||
      (eventDatesInfo?.display || '').toLowerCase().includes(search.toLowerCase()) ||
      getCustomerName(job).toLowerCase().includes(search.toLowerCase());

    const matchesCity = !filters.city || (job.city || '').toLowerCase() === filters.city.toLowerCase();
    const matchesStatus = !filters.status || (job.status || '').toLowerCase() === filters.status.toLowerCase();
    const matchesLeadManager = !filters.leadManager || job.leadManager === filters.leadManager;
    const matchesDate = jobMatchesDateFilter(job, datePreset, customStartDate, customEndDate);

    return matchesSearch && matchesCity && matchesStatus && matchesLeadManager && matchesDate;
  });

  const totalPages = Math.ceil(filteredJobs.length / parseInt(entries));
  const startIndex = (currentPage - 1) * parseInt(entries);
  const paginatedJobs = filteredJobs.slice(startIndex, startIndex + parseInt(entries));

  const formatDate = (d) => {
    if (!d) return 'N/A';
    const date = new Date(d);
    return isNaN(date.getTime()) ? 'N/A' : date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  return (
    <Box pb="10">
      <Flex align="center" justify="space-between" mb="6" wrap="wrap" gap="4">
        <VStack align="start" spacing="1">
          <HStack spacing="2">
            <Icon as={Clock} color="#1d4ed8" boxSize={6} />
            <Text fontSize="2xl" fontWeight="800" color="#0B1A30">Daily Basis Staff Hiring Bookings</Text>
          </HStack>
          <Text fontSize="sm" color="#64748b">Manage all daily staff hiring orders and requirements</Text>
        </VStack>
      </Flex>

      {/* Date Filter Bar */}
      <Box
        bg="white"
        p="3"
        px="5"
        borderRadius="xl"
        border="1px solid #e8edf5"
        boxShadow="0 2px 10px rgba(0,74,173,0.03)"
        mb="5"
      >
        <Flex align="center" justify="space-between" wrap="wrap" gap="3">
          <HStack spacing="3" wrap="wrap" align="center">
            <HStack spacing="2" mr="2">
              <Icon as={Calendar} color="#0B1A30" boxSize={4} />
              <Text fontSize="sm" fontWeight="800" color="#0B1A30">Date:</Text>
            </HStack>

            <Button
              size="sm"
              h="36px"
              px="4"
              borderRadius="lg"
              fontSize="xs"
              fontWeight="600"
              transition="all 0.2s"
              bg={datePreset === 'all' ? '#0f62fe' : 'white'}
              color={datePreset === 'all' ? 'white' : '#475569'}
              border={datePreset === 'all' ? 'none' : '1px solid #e2e8f0'}
              _hover={{ bg: datePreset === 'all' ? '#0d56db' : '#f8fafc', borderColor: '#cbd5e1' }}
              onClick={() => handleSelectDatePreset('all')}
            >
              All
            </Button>

            <Button
              size="sm"
              h="36px"
              px="4"
              borderRadius="lg"
              fontSize="xs"
              fontWeight="600"
              transition="all 0.2s"
              bg={datePreset === 'today' ? '#0f62fe' : 'white'}
              color={datePreset === 'today' ? 'white' : '#475569'}
              border={datePreset === 'today' ? 'none' : '1px solid #e2e8f0'}
              _hover={{ bg: datePreset === 'today' ? '#0d56db' : '#f8fafc', borderColor: '#cbd5e1' }}
              onClick={() => handleSelectDatePreset('today')}
            >
              Today
            </Button>

            <Button
              size="sm"
              h="36px"
              px="4"
              borderRadius="lg"
              fontSize="xs"
              fontWeight="600"
              transition="all 0.2s"
              bg={datePreset === 'yesterday' ? '#0f62fe' : 'white'}
              color={datePreset === 'yesterday' ? 'white' : '#475569'}
              border={datePreset === 'yesterday' ? 'none' : '1px solid #e2e8f0'}
              _hover={{ bg: datePreset === 'yesterday' ? '#0d56db' : '#f8fafc', borderColor: '#cbd5e1' }}
              onClick={() => handleSelectDatePreset('yesterday')}
            >
              Yesterday
            </Button>

            <Button
              size="sm"
              h="36px"
              px="4"
              borderRadius="lg"
              fontSize="xs"
              fontWeight="600"
              transition="all 0.2s"
              bg={datePreset === 'this_week' ? '#0f62fe' : 'white'}
              color={datePreset === 'this_week' ? 'white' : '#475569'}
              border={datePreset === 'this_week' ? 'none' : '1px solid #e2e8f0'}
              _hover={{ bg: datePreset === 'this_week' ? '#0d56db' : '#f8fafc', borderColor: '#cbd5e1' }}
              onClick={() => handleSelectDatePreset('this_week')}
            >
              This Week
            </Button>

            <Button
              size="sm"
              h="36px"
              px="4"
              borderRadius="lg"
              fontSize="xs"
              fontWeight="600"
              transition="all 0.2s"
              bg={datePreset === 'this_month' ? '#0f62fe' : 'white'}
              color={datePreset === 'this_month' ? 'white' : '#475569'}
              border={datePreset === 'this_month' ? 'none' : '1px solid #e2e8f0'}
              _hover={{ bg: datePreset === 'this_month' ? '#0d56db' : '#f8fafc', borderColor: '#cbd5e1' }}
              onClick={() => handleSelectDatePreset('this_month')}
            >
              This Month
            </Button>

            <Button
              size="sm"
              h="36px"
              px="4"
              borderRadius="lg"
              fontSize="xs"
              fontWeight="600"
              leftIcon={<Icon as={Calendar} boxSize={3.5} />}
              transition="all 0.2s"
              bg={datePreset === 'custom' ? '#0f62fe' : 'white'}
              color={datePreset === 'custom' ? 'white' : '#475569'}
              border={datePreset === 'custom' ? 'none' : '1px solid #e2e8f0'}
              _hover={{ bg: datePreset === 'custom' ? '#0d56db' : '#f8fafc', borderColor: '#cbd5e1' }}
              onClick={() => handleSelectDatePreset('custom')}
            >
              Custom Date Range
            </Button>
          </HStack>

          {/* Custom Date Pickers - shown when Custom Date Range is active */}
          {(showCustomDate || datePreset === 'custom') && (
            <HStack spacing="2" align="center" bg="#f8faff" p="1.5" px="3" borderRadius="lg" border="1.5px solid #dde6f5" wrap="wrap">
              <Text fontSize="xs" fontWeight="700" color="#475569">From:</Text>
              <Input
                type="date"
                size="sm"
                h="32px"
                w="145px"
                bg="white"
                borderRadius="md"
                border="1px solid #cbd5e1"
                fontSize="xs"
                value={customStartDate}
                onChange={(e) => {
                  setCustomStartDate(e.target.value);
                  setDatePreset('custom');
                  setCurrentPage(1);
                }}
              />
              <Text fontSize="xs" fontWeight="700" color="#475569">To:</Text>
              <Input
                type="date"
                size="sm"
                h="32px"
                w="145px"
                bg="white"
                borderRadius="md"
                border="1px solid #cbd5e1"
                fontSize="xs"
                value={customEndDate}
                onChange={(e) => {
                  setCustomEndDate(e.target.value);
                  setDatePreset('custom');
                  setCurrentPage(1);
                }}
              />
              {(customStartDate || customEndDate) && (
                <IconButton
                  size="xs"
                  variant="ghost"
                  color="#dc2626"
                  icon={<RotateCcw size={13} />}
                  title="Clear custom dates"
                  onClick={() => {
                    setCustomStartDate('');
                    setCustomEndDate('');
                    setDatePreset('all');
                    setShowCustomDate(false);
                    setCurrentPage(1);
                  }}
                />
              )}
            </HStack>
          )}
        </Flex>
      </Box>

      {/* Filter Options */}
      <Box bg="white" p="5" borderRadius="xl" border="1px solid #e8edf5" mb="6" boxShadow="0 2px 12px rgba(0,74,173,0.03)">
        <SimpleGrid columns={{ base: 1, sm: 2, md: 4 }} spacing="4">
          <FormControl>
            <FormLabel fontSize="xs" fontWeight="700" color="#475569">Status</FormLabel>
            <Select size="sm" h="38px" borderRadius="lg" bg="#f8faff" border="1.5px solid #dde6f5" value={filters.status} onChange={(e) => setFilters({...filters, status: e.target.value})}>
              <option value="">All Status</option>
              <option value="New">New</option>
              <option value="Assigned">Assigned</option>
              <option value="Active">Active</option>
              <option value="Hold">Hold</option>
              <option value="Closed">Closed</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </Select>
          </FormControl>
          <FormControl>
            <FormLabel fontSize="xs" fontWeight="700" color="#475569">City</FormLabel>
            <Select size="sm" h="38px" borderRadius="lg" bg="#f8faff" border="1.5px solid #dde6f5" value={filters.city} onChange={(e) => setFilters({...filters, city: e.target.value})}>
              <option value="">All Cities</option>
              {masterCities.length > 0 ? (
                masterCities.map(city => (
                  <option key={city._id || city.name} value={city.name}>{city.name}</option>
                ))
              ) : (
                Array.from(new Set(jobs.map(j => j.city))).filter(Boolean).map(city => (
                  <option key={city} value={city}>{city}</option>
                ))
              )}
            </Select>
          </FormControl>
          <FormControl>
            <FormLabel fontSize="xs" fontWeight="700" color="#475569">Lead Manager</FormLabel>
            <Select size="sm" h="38px" borderRadius="lg" bg="#f8faff" border="1.5px solid #dde6f5" value={filters.leadManager} onChange={(e) => setFilters({...filters, leadManager: e.target.value})}>
              <option value="">All Managers</option>
              {leadManagers.map(lm => (
                <option key={lm._id} value={lm.name}>{lm.name}</option>
              ))}
            </Select>
          </FormControl>
          <Flex align="flex-end" gap="2">
            <Button size="sm" h="38px" flex="1" variant="outline" onClick={() => {
              setFilters({ city: '', status: '', leadManager: '' });
              setSearch('');
              setDatePreset('all');
              setCustomStartDate('');
              setCustomEndDate('');
              setShowCustomDate(false);
              setCurrentPage(1);
            }}>
              Reset
            </Button>
          </Flex>
        </SimpleGrid>
      </Box>

      {/* Table Section */}
      <TableCard>
        <Flex px="5" py="4" borderBottom="1px solid #f1f5f9" align="center" justify="space-between" flexWrap="wrap" gap="4">
          <HStack><Box w="3px" h="18px" bg={BRAND} borderRadius="full" mr="2" /><Text fontSize="sm" fontWeight="700" color="#1e293b">Daily Staff Bookings ({filteredJobs.length})</Text></HStack>
          <TableControls search={search} onSearch={setSearch} entries={entries} onEntriesChange={setEntries} searchPlaceholder="Search by job code, customer name, city..." />
        </Flex>

        <Box overflowX="auto">
          {isLoading ? (
            <PageContentLoader />
          ) : (
            <Table variant="simple" size="sm">
              <Thead>
                <Tr>
                  <Th {...darkThStyle}>Sr.No.</Th>
                  <Th {...darkThStyle}>Booking Code & Date</Th>
                  <Th {...darkThStyle}>Customer Details</Th>
                  <Th {...darkThStyle}>Staff Requirements</Th>
                  <Th {...darkThStyle}>Location / Venue</Th>
                  <Th {...darkThStyle}>Pricing / Advance</Th>
                  <Th {...darkThStyle}>Lead Manager</Th>
                  <Th {...darkThStyle}>Assigned Staff</Th>
                  <Th {...darkThStyle}>Status</Th>
                  <Th {...darkThStyle}>Actions</Th>
                </Tr>
              </Thead>
              <Tbody>
                {paginatedJobs.map((job, idx) => {
                  const isPaid = job.paymentStatus === 'paid';
                  const currentStatus = (job.status || 'New').toUpperCase();

                  let statusBg = '#e0f2fe';
                  let statusColor = '#0369a1';
                  if (currentStatus === 'ACTIVE' || currentStatus === 'COMPLETED') {
                    statusBg = '#dcfce7';
                    statusColor = '#15803d';
                  } else if (currentStatus === 'HOLD') {
                    statusBg = '#e0f2fe';
                    statusColor = '#0284c7';
                  } else if (currentStatus === 'CANCELLED') {
                    statusBg = '#fee2e2';
                    statusColor = '#b91c1c';
                  } else if (currentStatus === 'ASSIGNED') {
                    statusBg = '#fef3c7';
                    statusColor = '#b45309';
                  }

                  return (
                    <Tr key={job._id} _hover={{ bg: '#fbfcfd' }}>
                      <Td {...customTdStyle}>{startIndex + idx + 1}</Td>
                      <Td {...customTdStyle}>
                        <VStack align="center" spacing="0.5">
                          <Badge bg="#eff6ff" color="#1d4ed8" px="2" py="0.5" borderRadius="md" fontSize="11px" fontWeight="700">
                            {job.jobCode || 'N/A'}
                          </Badge>
                          <Text fontSize="10px" color="#64748b">{formatDate(job.createdAt)}</Text>
                        </VStack>
                      </Td>
                      <Td {...customTdStyle}>
                        <VStack align="center" spacing="0.5">
                          <Text fontWeight="700" color="#1e293b">{getCustomerName(job)}</Text>
                          <Text fontSize="11px" color="#64748b">{getCustomerPhone(job)}</Text>
                        </VStack>
                      </Td>
                      <Td {...customTdStyle}>
                        <VStack align="center" spacing="1">
                          {job.staffRequirements && job.staffRequirements.length > 0 ? (
                            job.staffRequirements.map((s, i) => (
                              <Badge key={i} bg="#f0fdf4" color="#166534" px="2" py="0.5" fontSize="10px">
                                {s.role || 'Staff'} x {s.count || 1} ({s.days || 1} Days)
                              </Badge>
                            ))
                          ) : (
                            <Text fontSize="11px">{job.title || 'Daily Staff'}</Text>
                          )}
                          {(() => {
                            const eventInfo = getEventDatesInfo(job);
                            if (eventInfo) {
                              return (
                                <Tooltip label={`Event Date(s): ${eventInfo.fullRange}`} hasArrow placement="top">
                                  <HStack spacing="1" bg="#eff6ff" border="1px solid #bfdbfe" px="2" py="0.5" borderRadius="md" maxW="165px" justify="center" cursor="default" boxShadow="2xs">
                                    <Icon as={Calendar} boxSize="11px" color="#1d4ed8" />
                                    <Text fontSize="10px" fontWeight="700" color="#1e40af" whiteSpace="nowrap">
                                      {eventInfo.display}
                                    </Text>
                                  </HStack>
                                </Tooltip>
                              );
                            }
                            return null;
                          })()}
                        </VStack>
                      </Td>
                      <Td {...customTdStyle}>
                        <VStack align="center" spacing="0.5">
                          <Text fontWeight="600">{job.city}, {job.state}</Text>
                          <Text fontSize="10px" color="#64748b">{job.outletName || job.basicFacility || job.address || 'N/A'}</Text>
                        </VStack>
                      </Td>
                      <Td {...customTdStyle}>
                        <VStack align="center" spacing="0.5">
                          <Text fontWeight="700" color="#059669">₹{job.advanceAmount || job.jobPostFee || 0}</Text>
                          <Badge bg={isPaid ? '#dcfce7' : '#fef3c7'} color={isPaid ? '#15803d' : '#b45309'} fontSize="9px">
                            {isPaid ? 'PAID' : 'PENDING'}
                          </Badge>
                        </VStack>
                      </Td>
                      <Td {...customTdStyle}>
                        <Badge px="2" py="1" borderRadius="full" fontSize="10px" bg={job.leadManager ? '#eff6ff' : '#f8fafc'} color={job.leadManager ? '#1d4ed8' : '#94a3b8'}>
                          {job.leadManager || 'UNASSIGNED'}
                        </Badge>
                      </Td>
                      <Td {...customTdStyle}>
                        {job.assignedStaff && job.assignedStaff.length > 0 ? (
                          <VStack align="center" spacing="1.5">
                            {job.assignedStaff.map((staff, sIdx) => (
                              <Box key={sIdx} textAlign="center">
                                <Badge bg="#dcfce7" color="#15803d" px="2" py="0.5" borderRadius="md" fontSize="10px" fontWeight="700">
                                  {staff.name} {staff.role ? `(${staff.role})` : ''}
                                </Badge>
                                <HStack spacing="1" fontSize="10px" justify="center">
                                  <Text fontWeight="600" color="#64748b">OTP:</Text>
                                  <Text fontWeight="800" color="#0369a1">{staff.startOtp || 'N/A'}</Text>
                                </HStack>
                              </Box>
                            ))}
                          </VStack>
                        ) : (
                          <Button
                            size="xs"
                            colorScheme="blue"
                            variant="subtle"
                            bg="#eff6ff"
                            color="#1d4ed8"
                            border="1px solid #bfdbfe"
                            borderRadius="md"
                            leftIcon={<UserPlus size={11} />}
                            onClick={() => openAssignStaffModal(job)}
                          >
                            Assign Staff
                          </Button>
                        )}
                      </Td>
                      <Td {...customTdStyle}>
                        <Badge px="2.5" py="1" borderRadius="md" bg={statusBg} color={statusColor} fontSize="11px" fontWeight="700">
                          {job.status || 'NEW'}
                        </Badge>
                      </Td>

                      {/* 3-Dots Action Menu Dropdown */}
                      <Td {...customTdStyle}>
                        <Menu isLazy placement="bottom-end">
                          <MenuButton
                            as={IconButton}
                            icon={<MoreVertical size={16} />}
                            variant="ghost"
                            size="sm"
                            color="#0f62fe"
                            bg="#f0f6ff"
                            _hover={{ bg: '#dbeafe', color: '#1d4ed8' }}
                            _active={{ bg: '#bfdbfe' }}
                            borderRadius="lg"
                            aria-label="Actions"
                          />
                          <MenuList
                            borderRadius="xl"
                            border="1px solid #e2e8f0"
                            boxShadow="0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)"
                            p="1.5"
                            minW="190px"
                            zIndex="10"
                          >
                            {/* 1. View Order */}
                            <MenuItem
                              icon={<Eye size={15} color="#0f62fe" />}
                              fontSize="xs"
                              fontWeight="600"
                              color="#1e293b"
                              borderRadius="md"
                              py="2"
                              _hover={{ bg: '#eff6ff', color: '#0f62fe' }}
                              onClick={() => navigate(`/jobs/view/${job._id}`)}
                            >
                              View Order
                            </MenuItem>

                            {/* Resend Notification to Cooks */}
                            <MenuItem
                              icon={<Send size={15} color="#059669" />}
                              fontSize="xs"
                              fontWeight="600"
                              color="#1e293b"
                              borderRadius="md"
                              py="2"
                              _hover={{ bg: '#ecfdf5', color: '#059669' }}
                              onClick={() => handleResendNotification(job)}
                              isDisabled={resendingJobId === job._id}
                            >
                              {resendingJobId === job._id ? 'Sending...' : 'Resend Notification'}
                            </MenuItem>

                            {/* 2. Assign Staff (OTP Flow) */}
                            <MenuItem
                              icon={<UserCheck size={15} color="#16a34a" />}
                              fontSize="xs"
                              fontWeight="600"
                              color="#1e293b"
                              borderRadius="md"
                              py="2"
                              _hover={{ bg: '#f0fdf4', color: '#16a34a' }}
                              onClick={() => openAssignStaffModal(job)}
                            >
                              Assign Cook / Staff (OTP)
                            </MenuItem>

                            {/* 2. Mark as Paid */}
                            <MenuItem
                              icon={<CheckCircle2 size={15} color="#16a34a" />}
                              fontSize="xs"
                              fontWeight="600"
                              color="#1e293b"
                              borderRadius="md"
                              py="2"
                              _hover={{ bg: '#f0fdf4', color: '#16a34a' }}
                              onClick={() => handleTogglePaymentStatus(job)}
                            >
                              {isPaid ? 'Mark as Pending' : 'Mark as Paid'}
                            </MenuItem>

                            {/* 3. Change Status */}
                            <MenuItem
                              icon={<RotateCcw size={15} color="#ea580c" />}
                              fontSize="xs"
                              fontWeight="600"
                              color="#1e293b"
                              borderRadius="md"
                              py="2"
                              _hover={{ bg: '#fff7ed', color: '#ea580c' }}
                              onClick={() => {
                                setSelectedJobForStatus(job);
                                setNewStatusValue(job.status || 'New');
                                onStatusOpen();
                              }}
                            >
                              Change Status
                            </MenuItem>

                            {/* 4. Assign to Leads Manager */}
                            {!isLeadManager && (
                              <MenuItem
                                icon={<UserPlus size={15} color="#2563eb" />}
                                fontSize="xs"
                                fontWeight="600"
                                color="#1e293b"
                                borderRadius="md"
                                py="2"
                                _hover={{ bg: '#eff6ff', color: '#2563eb' }}
                                onClick={() => {
                                  setSelectedJobForAssign(job);
                                  setSelectedLeadManager(job.leadManager || '');
                                  onAssignOpen();
                                }}
                              >
                                Assign to Leads Manager
                              </MenuItem>
                            )}

                            {/* 5. Edit Order */}
                            <MenuItem
                              icon={<Edit3 size={15} color="#7c3aed" />}
                              fontSize="xs"
                              fontWeight="600"
                              color="#1e293b"
                              borderRadius="md"
                              py="2"
                              _hover={{ bg: '#f5f3ff', color: '#7c3aed' }}
                              onClick={() => navigate(`/jobs/edit/${job._id}`)}
                            >
                              Edit Order
                            </MenuItem>

                            {/* 6. Delete */}
                            <MenuItem
                              icon={<Trash2 size={15} color="#dc2626" />}
                              fontSize="xs"
                              fontWeight="600"
                              color="#dc2626"
                              borderRadius="md"
                              py="2"
                              _hover={{ bg: '#fef2f2', color: '#dc2626' }}
                              onClick={() => {
                                setJobToDelete(job);
                                onDeleteOpen();
                              }}
                            >
                              Delete
                            </MenuItem>
                          </MenuList>
                        </Menu>
                      </Td>
                    </Tr>
                  );
                })}
                {paginatedJobs.length === 0 && (
                  <Tr><Td colSpan={10} textAlign="center" py="8" color="#94a3b8">No Daily Basis Staff records found.</Td></Tr>
                )}
              </Tbody>
            </Table>
          )}
        </Box>
      </TableCard>

      {/* ── 1. Details Modal ── */}
      <Modal isOpen={isViewOpen} onClose={onViewClose} size="2xl" isCentered scrollBehavior="inside">
        <ModalOverlay backdropFilter="blur(4px)" />
        <ModalContent borderRadius="xl" maxH="85vh">
          <ModalHeader fontSize="md" fontWeight="bold">⏱️ Daily Basis Staff Booking Details</ModalHeader>
          <ModalCloseButton />
          <ModalBody py="4">
            {selectedJobView && (
              <VStack align="stretch" spacing="4" fontSize="xs">
                <HStack justify="space-between" bg="#eff6ff" p="3" borderRadius="lg" border="1px solid #dbeafe">
                  <Text fontWeight="bold" fontSize="sm" color="#1d4ed8">Job Code: {selectedJobView.jobCode || 'N/A'}</Text>
                  <Badge bg={selectedJobView.status === 'Active' ? '#dcfce7' : '#fef3c7'} color={selectedJobView.status === 'Active' ? '#15803d' : '#b45309'} px="2.5" py="1" borderRadius="md" fontSize="11px">
                    Status: {selectedJobView.status || 'New'}
                  </Badge>
                </HStack>
                <Box bg="#f8fafc" p="3.5" borderRadius="lg" border="1px solid #e2e8f0">
                  <Text fontWeight="800" color="#1e293b" mb="2" fontSize="xs">CUSTOMER & LOCATION DETAILS</Text>
                  <SimpleGrid columns={2} spacing="2">
                    <Text><Box as="span" fontWeight="700" color="#475569">Customer Name:</Box> {getCustomerName(selectedJobView)}</Text>
                    <Text><Box as="span" fontWeight="700" color="#475569">Phone Number:</Box> {getCustomerPhone(selectedJobView)}</Text>
                    <Text><Box as="span" fontWeight="700" color="#475569">Hiring Purpose / Outlet:</Box> {selectedJobView.outletName || selectedJobView.hiringPurpose || 'N/A'}</Text>
                    <Text><Box as="span" fontWeight="700" color="#475569">City & State:</Box> {selectedJobView.city}, {selectedJobView.state}</Text>
                    <Text gridColumn="span 2"><Box as="span" fontWeight="700" color="#475569">Address / Venue:</Box> {selectedJobView.address || 'N/A'}</Text>
                    <Text><Box as="span" fontWeight="700" color="#475569">Lead Manager:</Box> {selectedJobView.leadManager || 'Unassigned'}</Text>
                  </SimpleGrid>
                </Box>
                <Box bg="#f0fdf4" p="3.5" borderRadius="lg" border="1px solid #bbf7d0">
                  <Text fontWeight="800" color="#166534" mb="2" fontSize="xs">STAFF REQUIREMENTS & TIMINGS</Text>
                  {selectedJobView.staffRequirements && selectedJobView.staffRequirements.length > 0 ? (
                    selectedJobView.staffRequirements.map((s, idx) => (
                      <Box key={idx} bg="white" p="2.5" borderRadius="md" mb="2" border="1px solid #dcfce7">
                        <Flex justify="space-between" mb="1">
                          <Text fontWeight="700" color="#166534">{s.role || s.category || 'Staff'} x {s.count || 1}</Text>
                          <Text fontWeight="700" color="#059669">Rate: ₹{Math.round(Number(s.perDayRate || s.ratePerDay || 0) * 0.75)}/Day</Text>
                        </Flex>
                        <Text>Days: {s.days || 1} | Gender: {s.genderPref || 'Any'}</Text>
                        <Text>Start Date: {s.startDate || 'N/A'} | Timings: {s.startTime && s.endTime ? `${s.startTime} – ${s.endTime}` : (s.timing || 'N/A')}</Text>
                      </Box>
                    ))
                  ) : (
                    <Text color="#475569">{selectedJobView.overview || selectedJobView.title}</Text>
                  )}
                </Box>
                <Box bg="#f8fafc" p="3.5" borderRadius="lg" border="1px solid #e2e8f0">
                  <Text fontWeight="800" color="#1e293b" mb="2" fontSize="xs">PRICING & ADVANCE PAYMENT</Text>
                  <SimpleGrid columns={2} spacing="2">
                    <Text><Box as="span" fontWeight="700" color="#475569">25% Advance Amount:</Box> <Box as="span" color="#059669" fontWeight="700">₹{selectedJobView.advanceAmount || selectedJobView.jobPostFee || 0}</Box></Text>
                    <Text><Box as="span" fontWeight="700" color="#475569">Payment Status:</Box> {selectedJobView.paymentStatus ? selectedJobView.paymentStatus.toUpperCase() : 'FREE'}</Text>
                    {selectedJobView.appliedCoupon && (
                      <Text><Box as="span" fontWeight="700" color="#475569">Applied Offer/Coupon:</Box> <Badge colorScheme="green">{selectedJobView.appliedCoupon}</Badge></Text>
                    )}
                    {(selectedJobView.pricing?.discount > 0 || selectedJobView.discountAmount > 0) && (
                      <Text><Box as="span" fontWeight="700" color="#475569">Coupon Discount:</Box> <Box as="span" color="green.600" fontWeight="700">-₹{selectedJobView.pricing?.discount || selectedJobView.discountAmount}</Box></Text>
                    )}
                  </SimpleGrid>
                </Box>

                <Box bg="#f0fdf4" p="3.5" borderRadius="lg" border="1px solid #bbf7d0">
                  <HStack justify="space-between" mb="2">
                    <HStack spacing="1.5">
                      <Icon as={ShieldCheck} color="#16a34a" />
                      <Text fontWeight="800" color="#16a34a" fontSize="xs">ASSIGNED STAFF & OTP TRACKING</Text>
                    </HStack>
                    {(!selectedJobView.assignedStaff || selectedJobView.assignedStaff.length === 0) && (
                      <Button
                        size="xs"
                        colorScheme="blue"
                        leftIcon={<UserPlus size={11} />}
                        onClick={() => {
                          onViewClose();
                          openAssignStaffModal(selectedJobView);
                        }}
                      >
                        + Assign Staff
                      </Button>
                    )}
                  </HStack>
                  {selectedJobView.assignedStaff && selectedJobView.assignedStaff.length > 0 ? (
                    selectedJobView.assignedStaff.map((staff, sIdx) => (
                      <Box key={sIdx} bg="white" p="2.5" borderRadius="md" border="1px solid #dcfce7" mb="1.5">
                        <SimpleGrid columns={2} spacing="2">
                          <Text><Box as="span" fontWeight="700" color="#475569">Staff Name:</Box> <b>{staff.name || 'N/A'}</b></Text>
                          <Text><Box as="span" fontWeight="700" color="#475569">Role:</Box> {staff.role || 'Staff'}</Text>
                          <Text><Box as="span" fontWeight="700" color="#475569">Phone:</Box> {staff.phone || 'N/A'}</Text>
                          <Text><Box as="span" fontWeight="700" color="#475569">Status:</Box> <Badge colorScheme="green">{staff.status || 'Assigned'}</Badge></Text>
                          <Box bg="#eff6ff" p="1.5" borderRadius="md" border="1px solid #bfdbfe">
                            <Text fontSize="10px" color="#1e40af" fontWeight="700">Start OTP (Cook enters):</Text>
                            <Text fontSize="sm" fontWeight="800" color="#1d4ed8">{staff.startOtp || 'N/A'}</Text>
                          </Box>
                          <Box bg="#f0fdf4" p="1.5" borderRadius="md" border="1px solid #bbf7d0">
                            <Text fontSize="10px" color="#166534" fontWeight="700">End OTP (Customer shares):</Text>
                            <Text fontSize="sm" fontWeight="800" color="#15803d">{staff.endOtp || 'N/A'}</Text>
                          </Box>
                        </SimpleGrid>
                      </Box>
                    ))
                  ) : (
                    <Text color="#64748b" fontSize="xs">No staff has been assigned yet. Click "+ Assign Staff" to assign a verified staff/cook and generate OTPs.</Text>
                  )}
                </Box>
              </VStack>
            )}
          </ModalBody>
          <ModalFooter gap="3">
            <Button size="sm" colorScheme="blue" onClick={() => { onViewClose(); navigate(`/jobs/view/${selectedJobView._id}`); }}>
              Open Full Details Page
            </Button>
            <Button size="sm" variant="ghost" onClick={onViewClose}>Close</Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* ── 2. Change Status Modal ── */}
      <Modal isOpen={isStatusOpen} onClose={onStatusClose} size="md" isCentered>
        <ModalOverlay backdropFilter="blur(4px)" />
        <ModalContent borderRadius="xl">
          <ModalHeader fontSize="md" fontWeight="bold">
            <HStack spacing="2">
              <Icon as={RotateCcw} color="#ea580c" />
              <Text>Change Order Status</Text>
            </HStack>
          </ModalHeader>
          <ModalCloseButton />
          <ModalBody py="4">
            {selectedJobForStatus && (
              <VStack spacing="4" align="stretch">
                <Box bg="#f8fafc" p="3" borderRadius="lg" border="1px solid #e2e8f0">
                  <Text fontSize="xs" color="#64748b">Booking Code: <b>{selectedJobForStatus.jobCode || 'N/A'}</b></Text>
                  <Text fontSize="xs" color="#64748b">Customer: <b>{getCustomerName(selectedJobForStatus)}</b></Text>
                  <Text fontSize="xs" color="#64748b">Current Status: <Badge colorScheme="blue">{selectedJobForStatus.status || 'New'}</Badge></Text>
                </Box>
                <FormControl>
                  <FormLabel fontSize="xs" fontWeight="700" color="#475569">Select New Status</FormLabel>
                  <Select
                    value={newStatusValue}
                    onChange={(e) => setNewStatusValue(e.target.value)}
                    borderRadius="lg"
                    bg="#f8faff"
                    border="1.5px solid #dde6f5"
                  >
                    <option value="New">New</option>
                    <option value="Assigned">Assigned</option>
                    <option value="Active">Active</option>
                    <option value="Hold">Hold</option>
                    <option value="Completed">Completed</option>
                    <option value="Closed">Closed</option>
                    <option value="Cancelled">Cancelled</option>
                  </Select>
                </FormControl>
              </VStack>
            )}
          </ModalBody>
          <ModalFooter gap="2">
            <Button variant="ghost" size="sm" onClick={onStatusClose}>Cancel</Button>
            <Button colorScheme="orange" size="sm" isLoading={isUpdatingStatus} onClick={handleStatusSubmit}>
              Update Status
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* ── 3. Assign to Leads Manager Modal ── */}
      <Modal isOpen={isAssignOpen} onClose={onAssignClose} size="md" isCentered>
        <ModalOverlay backdropFilter="blur(4px)" />
        <ModalContent borderRadius="xl">
          <ModalHeader fontSize="md" fontWeight="bold">
            <HStack spacing="2">
              <Icon as={UserPlus} color="#2563eb" />
              <Text>Assign to Leads Manager</Text>
            </HStack>
          </ModalHeader>
          <ModalCloseButton />
          <ModalBody py="4">
            {selectedJobForAssign && (
              <VStack spacing="4" align="stretch">
                <Box bg="#eff6ff" p="3" borderRadius="lg" border="1px solid #dbeafe">
                  <Text fontSize="xs" color="#1e293b">Booking Code: <b>{selectedJobForAssign.jobCode || 'N/A'}</b></Text>
                  <Text fontSize="xs" color="#1e293b">Customer: <b>{getCustomerName(selectedJobForAssign)}</b></Text>
                  <Text fontSize="xs" color="#1e293b">Current Manager: <b>{selectedJobForAssign.leadManager || 'Unassigned'}</b></Text>
                </Box>
                <FormControl isRequired>
                  <FormLabel fontSize="xs" fontWeight="700" color="#475569">Choose Leads Manager</FormLabel>
                  <Select
                    placeholder="-- Select Lead Manager --"
                    value={selectedLeadManager}
                    onChange={(e) => setSelectedLeadManager(e.target.value)}
                    borderRadius="lg"
                    bg="#f8faff"
                    border="1.5px solid #dde6f5"
                  >
                    {leadManagers.map(lm => (
                      <option key={lm._id} value={lm.name}>{lm.name} ({lm.email || 'Manager'})</option>
                    ))}
                  </Select>
                </FormControl>
              </VStack>
            )}
          </ModalBody>
          <ModalFooter gap="2">
            <Button variant="ghost" size="sm" onClick={onAssignClose}>Cancel</Button>
            <Button colorScheme="blue" size="sm" isLoading={isAssigning} onClick={handleAssignLeadManagerSubmit}>
              Assign Manager
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* ── 4. Delete Confirmation Dialog ── */}
      <AlertDialog
        isOpen={isDeleteOpen}
        leastDestructiveRef={cancelDeleteRef}
        onClose={onDeleteClose}
        isCentered
      >
        <AlertDialogOverlay backdropFilter="blur(4px)">
          <AlertDialogContent borderRadius="xl">
            <AlertDialogHeader fontSize="md" fontWeight="bold">
              Delete Daily Basis Booking?
            </AlertDialogHeader>
            <AlertDialogBody fontSize="sm" color="#64748b">
              Are you sure you want to delete booking <b>{jobToDelete?.jobCode || ''}</b> ({getCustomerName(jobToDelete)})? This action cannot be undone.
            </AlertDialogBody>
            <AlertDialogFooter gap="2">
              <Button ref={cancelDeleteRef} size="sm" onClick={onDeleteClose}>
                Cancel
              </Button>
              <Button colorScheme="red" size="sm" isLoading={isDeleting} onClick={handleDeleteJobSubmit}>
                Delete
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialogOverlay>
      </AlertDialog>

      {/* ── 5. Assign Staff Modal (OTP Flow) ── */}
      <Modal isOpen={isStaffOpen} onClose={onStaffClose} size="lg">
        <ModalOverlay bg="blackAlpha.400" backdropFilter="blur(4px)" />
        <ModalContent borderRadius="2xl">
          <ModalHeader borderBottom="1px solid #f1f5f9" pb="3">
            <HStack spacing="2">
              <Icon as={UserPlus} color="#0073FF" />
              <Box>
                <Text fontSize="md" fontWeight="800" color="#1e293b">Assign Staff to Daily Booking</Text>
                <Text fontSize="xs" color="#64748b">Generates Start OTP for Cook & End OTP for Customer</Text>
              </Box>
            </HStack>
          </ModalHeader>
          <ModalCloseButton />
          <ModalBody py="4">
            {selectedJobForStaff && (
              <VStack spacing="4" align="stretch">
                <Box bg="#eff6ff" p="3" borderRadius="lg" border="1px solid #bfdbfe">
                  <Text fontSize="xs" color="#1d4ed8">Booking: <b>{selectedJobForStaff.jobCode || 'N/A'}</b> ({getCustomerName(selectedJobForStaff)})</Text>
                  <Text fontSize="xs" color="#64748b">City: <b>{selectedJobForStaff.city || 'N/A'}</b> • Requirements: <b>{selectedJobForStaff.staffRequirements?.map(s => `${s.role} x${s.count}`).join(', ') || 'Staff'}</b></Text>
                </Box>

                <FormControl>
                  <FormLabel fontSize="xs" fontWeight="700">Role / Designation</FormLabel>
                  <Select
                    size="sm"
                    borderRadius="lg"
                    value={staffRole}
                    onChange={(e) => setStaffRole(e.target.value)}
                  >
                    {selectedJobForStaff.staffRequirements && selectedJobForStaff.staffRequirements.length > 0 ? (
                      selectedJobForStaff.staffRequirements.map((r, i) => (
                        <option key={i} value={r.role || 'Cook'}>{r.role || 'Cook'} (Job Requirement)</option>
                      ))
                    ) : null}
                    <option value="Cook">Cook</option>
                    <option value="Chef">Chef</option>
                    <option value="Assistant Cook">Assistant Cook</option>
                    <option value="Helper">Helper</option>
                    <option value="Waiter">Waiter</option>
                    <option value="Cleaner">Cleaner</option>
                    <option value="All-Rounder">All-Rounder</option>
                  </Select>
                </FormControl>

                <FormControl>
                  <FormLabel fontSize="xs" fontWeight="700">Search & Select Cook / Candidate</FormLabel>
                  <Input
                    size="sm"
                    borderRadius="lg"
                    placeholder="Filter by name, phone, or city..."
                    value={candidateSearch}
                    onChange={(e) => setCandidateSearch(e.target.value)}
                    mb="2"
                  />
                  {isLoadingCandidates ? (
                    <Flex justify="center" py="4"><Spinner size="sm" color="#0073FF" /></Flex>
                  ) : (
                    <Box maxH="220px" overflowY="auto" border="1px solid #e2e8f0" borderRadius="lg" p="1">
                      {candidateList
                        .filter(c => {
                          if (!candidateSearch) return true;
                          const s = candidateSearch.toLowerCase();
                          return (c.name || '').toLowerCase().includes(s) ||
                                 (c.phone || '').includes(s) ||
                                 (c.city || '').toLowerCase().includes(s);
                        })
                        .map(c => {
                          const isSelected = selectedCandidateId === c._id;
                          return (
                            <Box
                              key={c._id}
                              p="2.5"
                              borderRadius="md"
                              cursor="pointer"
                              bg={isSelected ? '#eff6ff' : 'transparent'}
                              border={isSelected ? '1px solid #3b82f6' : '1px solid transparent'}
                              _hover={{ bg: isSelected ? '#eff6ff' : '#f8fafc' }}
                              onClick={() => setSelectedCandidateId(c._id)}
                              mb="1"
                            >
                              <Flex justify="space-between" align="center">
                                <Box>
                                  <Text fontSize="xs" fontWeight="700" color="#1e293b">{c.name || 'Unknown'}</Text>
                                  <Text fontSize="10px" color="#64748b">📞 {c.phone || 'N/A'} • 📍 {c.city || 'N/A'}</Text>
                                </Box>
                                {isSelected && <Badge colorScheme="blue" fontSize="10px">Selected</Badge>}
                              </Flex>
                            </Box>
                          );
                        })}
                      {candidateList.length === 0 && (
                        <Text textAlign="center" py="4" fontSize="xs" color="#94a3b8">No candidates found.</Text>
                      )}
                    </Box>
                  )}
                </FormControl>
              </VStack>
            )}
          </ModalBody>
          <ModalFooter borderTop="1px solid #f1f5f9" pt="3">
            <Button size="sm" variant="ghost" mr="3" onClick={onStaffClose}>Cancel</Button>
            <Button
              size="sm"
              colorScheme="blue"
              isLoading={isAssigningStaff}
              loadingText="Assigning..."
              onClick={handleAssignStaffSubmit}
              isDisabled={!selectedCandidateId}
            >
              Assign Staff & Generate OTPs
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      <PageFooter />
    </Box>
  );
};

export default DailyBasisJobsList;
