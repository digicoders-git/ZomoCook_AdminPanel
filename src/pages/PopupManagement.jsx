import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  Box,
  Button,
  Flex,
  Grid,
  Heading,
  Input,
  Select,
  Text,
  Textarea,
  useToast,
} from '@chakra-ui/react';
import { Eye, Plus, Edit2, Pause, Play, Copy, Trash2, X } from 'lucide-react';
import { API_BASE_URL } from '../utils/apiConfig';

const EMPTY_FORM = {
  name: '',
  type: '',
  channels: ['Website'],
  audience: 'Everyone',
  priority: 'Normal',
  heading: '',
  subheading: '',
  message: '',
  banner: '',
  theme: 'navy',
  couponCode: '',
  discountType: 'Percentage',
  discountValue: '',
  minBooking: '',
  maxDiscount: '',
  usageLimit: '',
  offerTerms: '',
  videoUrl: '',
  videoDisplay: '16:9',
  videoAutoplay: 'muted',
  videoPoster: '',
  ctaText: 'Explore Now',
  ctaUrl: '',
  secondaryText: '',
  secondaryUrl: '',
  trigger: 'On page / screen load',
  frequency: 'Once per session',
  startDate: '',
  endDate: '',
  pageTarget: '',
  cityTarget: '',
};

const isSupportedVideoUrl = (raw) => {
  try {
    const u = new URL(raw);
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return false;
    return (
      /(^|\.)youtube\.com$|(^|\.)youtu\.be$|(^|\.)vimeo\.com$/.test(u.hostname) ||
      /\.mp4($|[?#])/i.test(u.pathname + u.search)
    );
  } catch {
    return false;
  }
};

const getVideoEmbedInfo = (raw, autoplay) => {
  try {
    const u = new URL(raw);
    const auto = autoplay === 'muted' ? '1' : '0';
    if (/(^|\.)youtu\.be$/.test(u.hostname) || /(^|\.)youtube\.com$/.test(u.hostname)) {
      let id = '';
      if (u.hostname.includes('youtu.be')) id = u.pathname.split('/').filter(Boolean)[0] || '';
      else if (u.pathname.includes('/embed/')) id = u.pathname.split('/embed/')[1].split('/')[0] || '';
      else id = u.searchParams.get('v') || '';
      if (!id) return null;
      return {
        kind: 'iframe',
        src: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=${auto}&mute=${auto}&rel=0`,
      };
    }
    if (u.hostname.endsWith('vimeo.com')) {
      const id = u.pathname.split('/').filter(Boolean).pop();
      if (!/^\d+$/.test(id || '')) return null;
      return {
        kind: 'iframe',
        src: `https://player.vimeo.com/video/${id}?autoplay=${auto}&muted=${auto}`,
      };
    }
    return { kind: 'video', src: raw };
  } catch {
    return null;
  }
};

const formatDateShort = (val) => {
  if (!val) return 'Not set';
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return 'Not set';
  return d.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
};

const toDatetimeLocal = (val) => {
  if (!val) return '';
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export default function PopupManagement() {
  const location = useLocation();
  const navigate = useNavigate();
  const toast = useToast();

  const isManageRoute = location.pathname.includes('/popups/manage');
  const [view, setView] = useState(isManageRoute ? 'manage' : 'create');
  const [popups, setPopups] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const [searchPopup, setSearchPopup] = useState('');
  const [filterChannel, setFilterChannel] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  const [previewData, setPreviewData] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);

  useEffect(() => {
    setView(location.pathname.includes('/popups/manage') ? 'manage' : 'create');
  }, [location.pathname]);

  const fetchPopups = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/popups?_t=${Date.now()}`);
      if (res.data?.success && Array.isArray(res.data.popups)) {
        setPopups(res.data.popups);
      }
    } catch (err) {
      console.error('Failed to load popups:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPopups();
  }, []);

  const stats = useMemo(() => {
    return {
      total: popups.length,
      active: popups.filter((p) => p.status === 'Active').length,
      scheduled: popups.filter((p) => p.status === 'Scheduled').length,
      draft: popups.filter((p) => p.status === 'Draft').length,
      paused: popups.filter((p) => p.status === 'Paused').length,
    };
  }, [popups]);

  const filteredPopups = useMemo(() => {
    const q = searchPopup.trim().toLowerCase();
    return popups.filter((p) => {
      const matchesSearch =
        !q ||
        String(p.name || '').toLowerCase().includes(q) ||
        String(p.heading || '').toLowerCase().includes(q);
      const matchesChannel =
        !filterChannel ||
        (Array.isArray(p.channels) &&
          (p.channels.includes(filterChannel) || p.channels.includes('All Channels')));
      const matchesStatus = !filterStatus || p.status === filterStatus;
      return matchesSearch && matchesChannel && matchesStatus;
    });
  }, [popups, searchPopup, filterChannel, filterStatus]);

  const allThreeSelected = ['Website', 'Customer App', 'Partner App'].every((c) =>
    form.channels.includes(c)
  );

  const toggleChannel = (channel) => {
    if (channel === 'All Channels') {
      if (allThreeSelected) {
        setForm((prev) => ({ ...prev, channels: [] }));
      } else {
        setForm((prev) => ({ ...prev, channels: ['Website', 'Customer App', 'Partner App'] }));
      }
      return;
    }
    setForm((prev) => {
      const exists = prev.channels.includes(channel);
      const next = exists
        ? prev.channels.filter((c) => c !== channel)
        : [...prev.channels, channel];
      return { ...prev, channels: next };
    });
  };

  const handleBannerUpload = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 2 * 1024 * 1024) {
      toast({ title: 'Banner image must be 2 MB or less.', status: 'warning', duration: 3000 });
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      setForm((prev) => ({ ...prev, banner: String(ev.target?.result || '') }));
    };
    reader.readAsDataURL(f);
  };

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
  };

  const validateForm = () => {
    if (!form.name.trim() || !form.type || form.channels.length === 0 || !form.heading.trim() || !form.message.trim()) {
      toast({
        title: 'Missing required fields',
        description: 'Please complete all required fields and select at least one channel.',
        status: 'warning',
        duration: 3000,
      });
      return false;
    }
    if (form.type === 'Offer / Discount' && (!form.couponCode.trim() || Number(form.discountValue) <= 0)) {
      toast({ title: 'Enter a coupon code and valid discount value.', status: 'warning', duration: 3000 });
      return false;
    }
    if (form.type === 'Video Promotion' && !isSupportedVideoUrl(form.videoUrl.trim())) {
      toast({ title: 'Enter a valid YouTube, Vimeo, or direct MP4 URL.', status: 'warning', duration: 3000 });
      return false;
    }
    if (form.startDate && form.endDate && new Date(form.endDate) <= new Date(form.startDate)) {
      toast({ title: 'End date must be after start date.', status: 'warning', duration: 3000 });
      return false;
    }
    return true;
  };

  const savePopup = async (status) => {
    if (status !== 'Draft' && !validateForm()) return;
    if (status === 'Scheduled' && !form.startDate) {
      toast({ title: 'Select a start date & time to schedule this popup.', status: 'warning', duration: 3000 });
      return;
    }

    setSaving(true);
    try {
      const token = localStorage.getItem('adminToken');
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const payload = {
        ...form,
        name: form.name.trim() || 'Untitled Popup',
        couponCode: form.couponCode.trim().toUpperCase(),
        discountValue: Number(form.discountValue) || 0,
        minBooking: Number(form.minBooking) || 0,
        maxDiscount: Number(form.maxDiscount) || 0,
        usageLimit: Number(form.usageLimit) || 0,
        startDate: form.startDate || null,
        endDate: form.endDate || null,
        status,
      };

      if (editingId) {
        await axios.put(`${API_BASE_URL}/popups/${editingId}`, payload, { headers });
        toast({ title: 'Popup updated successfully.', status: 'success', duration: 2500 });
      } else {
        await axios.post(`${API_BASE_URL}/popups`, payload, { headers });
        toast({
          title:
            status === 'Active'
              ? 'Popup published!'
              : status === 'Scheduled'
              ? 'Popup scheduled!'
              : 'Popup saved as draft.',
          status: 'success',
          duration: 2500,
        });
      }
      resetForm();
      await fetchPopups();
      navigate('/popups/manage');
    } catch (err) {
      toast({
        title: 'Save failed',
        description: err?.response?.data?.message || err.message,
        status: 'error',
        duration: 3000,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (p) => {
    setEditingId(p._id);
    setForm({
      ...EMPTY_FORM,
      ...p,
      channels: Array.isArray(p.channels) ? p.channels : ['Website'],
      discountValue: p.discountValue || '',
      minBooking: p.minBooking || '',
      maxDiscount: p.maxDiscount || '',
      usageLimit: p.usageLimit || '',
      startDate: toDatetimeLocal(p.startDate),
      endDate: toDatetimeLocal(p.endDate),
    });
    navigate('/popups/create');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleStatus = (p) => {
    const next = p.status === 'Active' ? 'Paused' : 'Active';
    setConfirmAction({
      title: `${next} popup?`,
      message: `Are you sure you want to ${next.toLowerCase()} "${p.name}"?`,
      onConfirm: async () => {
        const token = localStorage.getItem('adminToken');
        await axios.patch(
          `${API_BASE_URL}/popups/${p._id}/status`,
          { status: next },
          { headers: token ? { Authorization: `Bearer ${token}` } : {} }
        );
        toast({ title: `Popup ${next.toLowerCase()}.`, status: 'success', duration: 2000 });
        fetchPopups();
      },
    });
  };

  const handleDuplicate = async (p) => {
    try {
      const token = localStorage.getItem('adminToken');
      const { _id, createdAt, updatedAt, __v, ...rest } = p;
      await axios.post(
        `${API_BASE_URL}/popups`,
        { ...rest, name: `${p.name} (Copy)`, status: 'Draft' },
        { headers: token ? { Authorization: `Bearer ${token}` } : {} }
      );
      toast({ title: 'Popup duplicated as draft.', status: 'success', duration: 2000 });
      fetchPopups();
    } catch {
      toast({ title: 'Could not duplicate popup.', status: 'error', duration: 2500 });
    }
  };

  const handleDelete = (p) => {
    setConfirmAction({
      title: 'Delete popup?',
      message: `Delete "${p.name}"? This action cannot be undone.`,
      onConfirm: async () => {
        const token = localStorage.getItem('adminToken');
        await axios.delete(`${API_BASE_URL}/popups/${p._id}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        toast({ title: 'Popup deleted.', status: 'info', duration: 2000 });
        fetchPopups();
      },
    });
  };

  const renderStatusBadge = (status) => {
    const map = {
      Active: { bg: '#e5f8ef', color: '#078454' },
      Scheduled: { bg: '#fff4df', color: '#a96b00' },
      Paused: { bg: '#ffecef', color: '#c72d42' },
      Draft: { bg: '#eef1f6', color: '#68768a' },
    };
    const st = map[status] || map.Draft;
    return (
      <Box
        as="span"
        px="2.5"
        py="1"
        borderRadius="full"
        fontSize="11px"
        fontWeight="800"
        bg={st.bg}
        color={st.color}
      >
        {status}
      </Box>
    );
  };

  const previewEmbed =
    previewData?.type === 'Video Promotion' && previewData?.videoUrl
      ? getVideoEmbedInfo(previewData.videoUrl, previewData.videoAutoplay)
      : null;

  return (
    <Box p={{ base: 4, md: 6 }} maxW="1450px" mx="auto">
      {/* Page Header */}
      <Flex justify="space-between" align={{ base: 'start', md: 'center' }} direction={{ base: 'column', md: 'row' }} gap="4" mb="6">
        <Box>
          <Heading size="lg" color="#1e293b" fontWeight="800">
            {view === 'create' ? (editingId ? 'Edit Popup' : 'Create New Popup') : 'Manage Popups'}
          </Heading>
          <Text fontSize="sm" color="#64748b" mt="1">
            {view === 'create'
              ? 'Create and publish announcements, offers, or video promotions across the Zomocook website and mobile apps.'
              : 'View, edit, activate, pause, or remove popups created for the website and mobile applications.'}
          </Text>
        </Box>
        <Flex gap="2.5" wrap="wrap">
          <Button
            size="sm"
            variant={view === 'create' ? 'solid' : 'outline'}
            bg={view === 'create' ? '#302d78' : 'white'}
            color={view === 'create' ? 'white' : '#334155'}
            _hover={{ opacity: 0.9 }}
            leftIcon={<Plus size={15} />}
            onClick={() => {
              resetForm();
              navigate('/popups/create');
            }}
          >
            Create Popup
          </Button>
          <Button
            size="sm"
            variant={view === 'manage' ? 'solid' : 'outline'}
            bg={view === 'manage' ? '#302d78' : 'white'}
            color={view === 'manage' ? 'white' : '#334155'}
            _hover={{ opacity: 0.9 }}
            onClick={() => navigate('/popups/manage')}
          >
            Manage Popups
          </Button>
          {view === 'create' && (
            <Button
              size="sm"
              variant="outline"
              leftIcon={<Eye size={15} />}
              onClick={() => setPreviewData(form)}
            >
              Preview Popup
            </Button>
          )}
        </Flex>
      </Flex>

      {/* Stats */}
      <Grid templateColumns={{ base: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }} gap="4" mb="6">
        {[
          { label: 'Total Popups', val: stats.total, bg: '#edf3ff', color: '#1c61b9' },
          { label: 'Currently Active', val: stats.active, bg: '#e9f9f1', color: '#0b9960' },
          { label: 'Scheduled', val: stats.scheduled, bg: '#fff4e9', color: '#e17a19' },
          { label: view === 'manage' ? 'Paused' : 'Drafts', val: view === 'manage' ? stats.paused : stats.draft, bg: '#f1edff', color: '#6a4bd1' },
        ].map((st) => (
          <Box key={st.label} bg="white" border="1px solid #e4eaf3" borderRadius="14px" p="4" boxShadow="sm">
            <Flex align="center" gap="3">
              <Box w="40px" h="40px" borderRadius="10px" bg={st.bg} color={st.color} display="grid" placeItems="center" fontWeight="900">
                ●
              </Box>
              <Box>
                <Text fontSize="22px" fontWeight="800" color="#1e293b" lineHeight="1.1">{st.val}</Text>
                <Text fontSize="xs" fontWeight="700" color="#64748b">{st.label}</Text>
              </Box>
            </Flex>
          </Box>
        ))}
      </Grid>

      {view === 'create' ? (
        <Box bg="white" border="1px solid #e4eaf3" borderRadius="16px" boxShadow="md" p={{ base: 4, md: 6 }}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              savePopup('Active');
            }}
          >
            <Text fontSize="xs" fontWeight="900" color="#302d78" letterSpacing="wider" textTransform="uppercase" pb="2" mb="4" borderBottom="1px solid #edf0f5">
              01 &nbsp; Basic Information
            </Text>
            <Grid templateColumns={{ base: '1fr', md: '1fr 1fr' }} gap="4" mb="6">
              <Box>
                <Text fontSize="xs" fontWeight="800" mb="1.5">Popup Name (Internal) *</Text>
                <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. December Hiring Offer" />
              </Box>
              <Box>
                <Text fontSize="xs" fontWeight="800" mb="1.5">Popup Type *</Text>
                <Select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} placeholder="Select popup type">
                  <option>Announcement</option>
                  <option>Offer / Discount</option>
                  <option>Service Promotion</option>
                  <option>App Update</option>
                  <option>Maintenance Notice</option>
                  <option>Lead Capture</option>
                  <option>Video Promotion</option>
                </Select>
              </Box>

              <Box gridColumn={{ md: '1 / -1' }}>
                <Text fontSize="xs" fontWeight="800" mb="2">Where should this popup appear? *</Text>
                <Grid templateColumns={{ base: '1fr 1fr', md: 'repeat(4, 1fr)' }} gap="2.5">
                  {[
                    { val: 'Website', title: '🌐 Website', desc: 'Desktop and mobile website' },
                    { val: 'Customer App', title: '📱 Customer App', desc: 'For customers & businesses' },
                    { val: 'Partner App', title: '👨‍🍳 Partner App', desc: 'For cooks & staff' },
                    { val: 'All Channels', title: '✦ All Channels', desc: 'Website and both apps' },
                  ].map((ch) => {
                    const checked = ch.val === 'All Channels' ? allThreeSelected : form.channels.includes(ch.val);
                    return (
                      <Box
                        key={ch.val}
                        as="label"
                        cursor="pointer"
                        p="3"
                        borderRadius="11px"
                        border={checked ? '1.5px solid #302d78' : '1px solid #dfe6f0'}
                        bg={checked ? '#f1f6ff' : 'white'}
                      >
                        <Flex gap="2" align="start">
                          <input type="checkbox" checked={checked} onChange={() => toggleChannel(ch.val)} style={{ marginTop: 3 }} />
                          <Box>
                            <Text fontSize="xs" fontWeight="800">{ch.title}</Text>
                            <Text fontSize="10px" color="#64748b">{ch.desc}</Text>
                          </Box>
                        </Flex>
                      </Box>
                    );
                  })}
                </Grid>
              </Box>

              <Box>
                <Text fontSize="xs" fontWeight="800" mb="1.5">Target Audience *</Text>
                <Select value={form.audience} onChange={(e) => setForm({ ...form, audience: e.target.value })}>
                  <option>Everyone</option>
                  <option>Website visitors</option>
                  <option>Customers only</option>
                  <option>Business owners only</option>
                  <option>Partners / Job seekers only</option>
                  <option>New users only</option>
                  <option>Existing users only</option>
                </Select>
              </Box>
              <Box>
                <Text fontSize="xs" fontWeight="800" mb="1.5">Priority</Text>
                <Select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                  <option>Normal</option>
                  <option>High</option>
                  <option>Urgent</option>
                </Select>
              </Box>
            </Grid>

            <Text fontSize="xs" fontWeight="900" color="#302d78" letterSpacing="wider" textTransform="uppercase" pb="2" mb="4" borderBottom="1px solid #edf0f5">
              02 &nbsp; Popup Content
            </Text>
            <Grid templateColumns={{ base: '1fr', md: '1fr 1fr' }} gap="4" mb="6">
              <Box>
                <Text fontSize="xs" fontWeight="800" mb="1.5">Popup Heading *</Text>
                <Input value={form.heading} onChange={(e) => setForm({ ...form, heading: e.target.value })} placeholder="Enter popup heading" />
              </Box>
              <Box>
                <Text fontSize="xs" fontWeight="800" mb="1.5">Short Subheading</Text>
                <Input value={form.subheading} onChange={(e) => setForm({ ...form, subheading: e.target.value })} placeholder="A short supporting line" />
              </Box>
              <Box gridColumn={{ md: '1 / -1' }}>
                <Text fontSize="xs" fontWeight="800" mb="1.5">Description / Message *</Text>
                <Textarea maxLength={500} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Write a clear message for your website or app visitors..." />
              </Box>
              <Box>
                <Text fontSize="xs" fontWeight="800" mb="1.5">Banner Image (Optional)</Text>
                <Box border="1.5px dashed #cbd7e7" bg="#f9fbff" borderRadius="11px" p="3.5" textAlign="center">
                  <Text fontSize="xs" color="#64748b" mb="2">JPG, PNG or WebP · Max 2 MB</Text>
                  <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleBannerUpload} />
                  {form.banner && (
                    <Box mt="3">
                      <img src={form.banner} alt="Banner preview" style={{ maxHeight: 110, margin: '0 auto', borderRadius: 8 }} />
                    </Box>
                  )}
                </Box>
              </Box>
              <Box>
                <Text fontSize="xs" fontWeight="800" mb="1.5">Popup Theme</Text>
                <Select value={form.theme} onChange={(e) => setForm({ ...form, theme: e.target.value })}>
                  <option value="navy">Zomocook Navy</option>
                  <option value="light">Clean White</option>
                  <option value="promo">Red / Orange Offer</option>
                  <option value="success">Green Success</option>
                </Select>
              </Box>
            </Grid>

            {form.type === 'Offer / Discount' && (
              <Box mb="6">
                <Text fontSize="xs" fontWeight="900" color="#302d78" letterSpacing="wider" textTransform="uppercase" pb="2" mb="4" borderBottom="1px solid #edf0f5">
                  03 &nbsp; Coupon &amp; Offer Settings
                </Text>
                <Grid templateColumns={{ base: '1fr', md: '1fr 1fr' }} gap="4">
                  <Box>
                    <Text fontSize="xs" fontWeight="800" mb="1.5">Coupon Code *</Text>
                    <Input value={form.couponCode} onChange={(e) => setForm({ ...form, couponCode: e.target.value.toUpperCase() })} placeholder="e.g. ZOMO2027" />
                  </Box>
                  <Box>
                    <Text fontSize="xs" fontWeight="800" mb="1.5">Discount Type *</Text>
                    <Select value={form.discountType} onChange={(e) => setForm({ ...form, discountType: e.target.value })}>
                      <option value="Percentage">Percentage (%)</option>
                      <option value="Flat Amount">Flat Amount (₹)</option>
                    </Select>
                  </Box>
                  <Box>
                    <Text fontSize="xs" fontWeight="800" mb="1.5">Discount Value *</Text>
                    <Input type="number" min={1} value={form.discountValue} onChange={(e) => setForm({ ...form, discountValue: e.target.value })} placeholder="e.g. 10" />
                  </Box>
                  <Box>
                    <Text fontSize="xs" fontWeight="800" mb="1.5">Minimum Booking Value (₹)</Text>
                    <Input type="number" min={0} value={form.minBooking} onChange={(e) => setForm({ ...form, minBooking: e.target.value })} placeholder="e.g. 2000" />
                  </Box>
                  <Box gridColumn={{ md: '1 / -1' }}>
                    <Text fontSize="xs" fontWeight="800" mb="1.5">Offer Terms &amp; Conditions</Text>
                    <Textarea value={form.offerTerms} onChange={(e) => setForm({ ...form, offerTerms: e.target.value })} placeholder="Mention eligible services, minimum booking, etc." />
                  </Box>
                </Grid>
              </Box>
            )}

            {form.type === 'Video Promotion' && (
              <Box mb="6">
                <Text fontSize="xs" fontWeight="900" color="#302d78" letterSpacing="wider" textTransform="uppercase" pb="2" mb="4" borderBottom="1px solid #edf0f5">
                  04 &nbsp; Video Popup Settings
                </Text>
                <Grid templateColumns={{ base: '1fr', md: '1fr 1fr' }} gap="4">
                  <Box gridColumn={{ md: '1 / -1' }}>
                    <Text fontSize="xs" fontWeight="800" mb="1.5">Video URL *</Text>
                    <Input value={form.videoUrl} onChange={(e) => setForm({ ...form, videoUrl: e.target.value })} placeholder="YouTube, Vimeo, or direct MP4 URL" />
                  </Box>
                  <Box>
                    <Text fontSize="xs" fontWeight="800" mb="1.5">Video Display</Text>
                    <Select value={form.videoDisplay} onChange={(e) => setForm({ ...form, videoDisplay: e.target.value })}>
                      <option value="16:9">Landscape (16:9)</option>
                      <option value="9:16">Portrait (9:16)</option>
                      <option value="1:1">Square (1:1)</option>
                    </Select>
                  </Box>
                  <Box>
                    <Text fontSize="xs" fontWeight="800" mb="1.5">Auto-play</Text>
                    <Select value={form.videoAutoplay} onChange={(e) => setForm({ ...form, videoAutoplay: e.target.value })}>
                      <option value="muted">Muted autoplay (recommended)</option>
                      <option value="click">Play only after visitor clicks</option>
                    </Select>
                  </Box>
                  <Box gridColumn={{ md: '1 / -1' }}>
                    <Text fontSize="xs" fontWeight="800" mb="1.5">Video Cover / Thumbnail URL (optional)</Text>
                    <Input value={form.videoPoster} onChange={(e) => setForm({ ...form, videoPoster: e.target.value })} placeholder="https://.../thumbnail.jpg" />
                  </Box>
                </Grid>
              </Box>
            )}

            <Text fontSize="xs" fontWeight="900" color="#302d78" letterSpacing="wider" textTransform="uppercase" pb="2" mb="4" borderBottom="1px solid #edf0f5">
              05 &nbsp; Call-to-Action Buttons
            </Text>
            <Grid templateColumns={{ base: '1fr', md: '1fr 1fr' }} gap="4" mb="6">
              <Box>
                <Text fontSize="xs" fontWeight="800" mb="1.5">Primary Button Text</Text>
                <Input value={form.ctaText} onChange={(e) => setForm({ ...form, ctaText: e.target.value })} placeholder="e.g. Explore Now" />
              </Box>
              <Box>
                <Text fontSize="xs" fontWeight="800" mb="1.5">Primary Button Link / Deep Link</Text>
                <Input value={form.ctaUrl} onChange={(e) => setForm({ ...form, ctaUrl: e.target.value })} placeholder="https://zomocook.com/... or /quick-hiring" />
              </Box>
              <Box>
                <Text fontSize="xs" fontWeight="800" mb="1.5">Secondary Button (Optional)</Text>
                <Input value={form.secondaryText} onChange={(e) => setForm({ ...form, secondaryText: e.target.value })} placeholder="e.g. Maybe Later" />
              </Box>
              <Box>
                <Text fontSize="xs" fontWeight="800" mb="1.5">Secondary Button Link (Optional)</Text>
                <Input value={form.secondaryUrl} onChange={(e) => setForm({ ...form, secondaryUrl: e.target.value })} placeholder="Optional link" />
              </Box>
            </Grid>

            <Text fontSize="xs" fontWeight="900" color="#302d78" letterSpacing="wider" textTransform="uppercase" pb="2" mb="4" borderBottom="1px solid #edf0f5">
              06 &nbsp; Display Rules &amp; Schedule
            </Text>
            <Grid templateColumns={{ base: '1fr', md: '1fr 1fr' }} gap="4" mb="6">
              <Box>
                <Text fontSize="xs" fontWeight="800" mb="1.5">Show Popup When</Text>
                <Select value={form.trigger} onChange={(e) => setForm({ ...form, trigger: e.target.value })}>
                  <option>On page / screen load</option>
                  <option>After 5 seconds</option>
                  <option>After 10 seconds</option>
                  <option>On exit intent (Website only)</option>
                  <option>On selected page / screen</option>
                </Select>
              </Box>
              <Box>
                <Text fontSize="xs" fontWeight="800" mb="1.5">Display Frequency</Text>
                <Select value={form.frequency} onChange={(e) => setForm({ ...form, frequency: e.target.value })}>
                  <option>Once per session</option>
                  <option>Once per day</option>
                  <option>Every visit</option>
                  <option>Once per user</option>
                </Select>
              </Box>
              <Box>
                <Text fontSize="xs" fontWeight="800" mb="1.5">Start Date &amp; Time</Text>
                <Input type="datetime-local" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
              </Box>
              <Box>
                <Text fontSize="xs" fontWeight="800" mb="1.5">End Date &amp; Time</Text>
                <Input type="datetime-local" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
              </Box>
              <Box>
                <Text fontSize="xs" fontWeight="800" mb="1.5">Specific Website Page (Optional)</Text>
                <Input value={form.pageTarget} onChange={(e) => setForm({ ...form, pageTarget: e.target.value })} placeholder="e.g. /quick-hiring or /fast-food-master-course" />
              </Box>
              <Box>
                <Text fontSize="xs" fontWeight="800" mb="1.5">Selected City (Optional)</Text>
                <Input value={form.cityTarget} onChange={(e) => setForm({ ...form, cityTarget: e.target.value })} placeholder="e.g. Lucknow, Delhi" />
              </Box>
            </Grid>

            <Flex justify="space-between" align="center" wrap="wrap" gap="3" pt="4" borderTop="1px solid #edf0f5">
              <Button variant="outline" size="sm" onClick={resetForm}>
                Reset Form
              </Button>
              <Flex gap="2.5" wrap="wrap">
                <Button size="sm" bg="#edf3ff" color="#1958a7" onClick={() => setPreviewData(form)}>
                  Preview
                </Button>
                <Button size="sm" variant="outline" isLoading={saving} onClick={() => savePopup('Draft')}>
                  Save as Draft
                </Button>
                <Button size="sm" bg="#302d78" color="white" isLoading={saving} onClick={() => savePopup('Scheduled')}>
                  Schedule Popup
                </Button>
                <Button type="submit" size="sm" bg="#ef272c" color="white" isLoading={saving}>
                  {editingId ? 'Update & Publish' : 'Publish Popup ↗'}
                </Button>
              </Flex>
            </Flex>
          </form>
        </Box>
      ) : (
        <Box bg="white" border="1px solid #e4eaf3" borderRadius="16px" boxShadow="md" overflow="hidden">
          <Flex p="4" gap="3" wrap="wrap" borderBottom="1px solid #edf0f5">
            <Input
              maxW="260px"
              size="sm"
              placeholder="Search popup name..."
              value={searchPopup}
              onChange={(e) => setSearchPopup(e.target.value)}
            />
            <Select maxW="180px" size="sm" value={filterChannel} onChange={(e) => setFilterChannel(e.target.value)}>
              <option value="">All Channels</option>
              <option>Website</option>
              <option>Customer App</option>
              <option>Partner App</option>
            </Select>
            <Select maxW="180px" size="sm" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
              <option value="">All Statuses</option>
              <option>Active</option>
              <option>Scheduled</option>
              <option>Draft</option>
              <option>Paused</option>
            </Select>
          </Flex>

          <Box overflowX="auto">
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 900 }}>
              <thead>
                <tr style={{ background: '#f1f4f9', color: '#66748b', fontSize: 11, textAlign: 'left' }}>
                  <th style={{ padding: '12px 14px' }}>POPUP NAME</th>
                  <th style={{ padding: '12px 14px' }}>TYPE</th>
                  <th style={{ padding: '12px 14px' }}>SHOW ON</th>
                  <th style={{ padding: '12px 14px' }}>AUDIENCE</th>
                  <th style={{ padding: '12px 14px' }}>SCHEDULE</th>
                  <th style={{ padding: '12px 14px' }}>STATUS</th>
                  <th style={{ padding: '12px 14px' }}>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', padding: 32, color: '#64748b' }}>
                      Loading popups...
                    </td>
                  </tr>
                ) : filteredPopups.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', padding: 32, color: '#64748b' }}>
                      No popups found. Click "Create Popup" to add one.
                    </td>
                  </tr>
                ) : (
                  filteredPopups.map((p) => (
                    <tr key={p._id} style={{ borderBottom: '1px solid #edf0f5', fontSize: 13 }}>
                      <td style={{ padding: '13px 14px' }}>
                        <Text fontWeight="800" color="#1e293b">{p.name}</Text>
                        <Text fontSize="11px" color="#64748b">{p.heading}</Text>
                      </td>
                      <td style={{ padding: '13px 14px' }}>
                        <Text fontWeight="600">{p.type}</Text>
                        {p.couponCode && <Text fontSize="11px" color="#0b9960" fontWeight="700">Code: {p.couponCode}</Text>}
                        {p.videoUrl && <Text fontSize="11px" color="#1c61b6" fontWeight="700">Video attached</Text>}
                      </td>
                      <td style={{ padding: '13px 14px' }}>
                        <Flex gap="1" wrap="wrap">
                          {(p.channels || []).map((c) => (
                            <Box
                              key={c}
                              as="span"
                              px="2"
                              py="0.5"
                              borderRadius="full"
                              fontSize="10px"
                              fontWeight="800"
                              bg={c === 'Website' ? '#eaf2ff' : '#f0ebff'}
                              color={c === 'Website' ? '#1c61b6' : '#6746be'}
                            >
                              {c}
                            </Box>
                          ))}
                        </Flex>
                      </td>
                      <td style={{ padding: '13px 14px' }}>{p.audience}</td>
                      <td style={{ padding: '13px 14px', fontSize: 11 }}>
                        <Text>{formatDateShort(p.startDate)}</Text>
                        <Text color="#64748b">To: {formatDateShort(p.endDate)}</Text>
                      </td>
                      <td style={{ padding: '13px 14px' }}>{renderStatusBadge(p.status)}</td>
                      <td style={{ padding: '13px 14px' }}>
                        <Flex gap="1.5">
                          <Button size="xs" variant="outline" title="Preview" onClick={() => setPreviewData(p)}>
                            <Eye size={13} />
                          </Button>
                          <Button size="xs" variant="outline" title="Edit" onClick={() => handleEdit(p)}>
                            <Edit2 size={13} />
                          </Button>
                          <Button size="xs" variant="outline" title={p.status === 'Active' ? 'Pause' : 'Activate'} onClick={() => handleToggleStatus(p)}>
                            {p.status === 'Active' ? <Pause size={13} /> : <Play size={13} />}
                          </Button>
                          <Button size="xs" variant="outline" title="Duplicate" onClick={() => handleDuplicate(p)}>
                            <Copy size={13} />
                          </Button>
                          <Button size="xs" colorScheme="red" variant="outline" title="Delete" onClick={() => handleDelete(p)}>
                            <Trash2 size={13} />
                          </Button>
                        </Flex>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </Box>
        </Box>
      )}

      {/* Preview Modal */}
      {previewData && (
        <Box
          position="fixed"
          inset="0"
          bg="blackAlpha.600"
          zIndex={1000}
          display="flex"
          alignItems="center"
          justifyContent="center"
          p="4"
          onClick={() => setPreviewData(null)}
        >
          <Box
            bg="white"
            borderRadius="18px"
            maxW="420px"
            w="100%"
            p="5"
            onClick={(e) => e.stopPropagation()}
          >
            <Flex justify="space-between" align="center" mb="4">
              <Text fontWeight="800" fontSize="md">Popup Live Preview</Text>
              <Button size="xs" variant="ghost" onClick={() => setPreviewData(null)}>
                <X size={16} />
              </Button>
            </Flex>
            <Box border="6px solid #1c2540" borderRadius="24px" p="3" bg="white" boxShadow="xl">
              {previewEmbed ? (
                <Box mb="3" borderRadius="12px" overflow="hidden" bg="black" aspectRatio={previewData.videoDisplay === '9:16' ? '9/16' : previewData.videoDisplay === '1:1' ? '1/1' : '16/9'}>
                  {previewEmbed.kind === 'iframe' ? (
                    <iframe src={previewEmbed.src} title="Video Preview" style={{ width: '100%', height: '100%', border: 0 }} allowFullScreen />
                  ) : (
                    <video src={previewEmbed.src} controls playsInline style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                  )}
                </Box>
              ) : (
                <Box
                  h="95px"
                  borderRadius="12px"
                  mb="3"
                  display="grid"
                  placeItems="center"
                  color={previewData.theme === 'light' ? '#18345e' : 'white'}
                  fontWeight="900"
                  fontSize="xl"
                  bg={
                    previewData.banner
                      ? undefined
                      : previewData.theme === 'promo'
                      ? 'linear-gradient(120deg,#ef272c,#ff6534)'
                      : previewData.theme === 'success'
                      ? 'linear-gradient(120deg,#08784b,#16b878)'
                      : previewData.theme === 'light'
                      ? '#eaf2ff'
                      : 'linear-gradient(120deg,#193b70,#2472bd)'
                  }
                  backgroundImage={previewData.banner ? `url(${previewData.banner})` : undefined}
                  backgroundSize="cover"
                  backgroundPosition="center"
                >
                  {!previewData.banner && 'ZOMOCOOK'}
                </Box>
              )}

              <Text fontWeight="800" fontSize="md" color="#1c2d4b" mb="1">
                {previewData.heading || 'Your popup heading'}
              </Text>
              {previewData.subheading && (
                <Text fontSize="xs" fontWeight="700" color="#475569" mb="1">
                  {previewData.subheading}
                </Text>
              )}
              <Text fontSize="xs" color="#64748b" mb="3">
                {previewData.message || 'Your popup description will appear here.'}
              </Text>
              {previewData.type === 'Offer / Discount' && previewData.couponCode && (
                <Box mb="3" p="2.5" border="2px dashed #e7a52e" borderRadius="10px" bg="#fff8ea" textAlign="center">
                  <Text fontSize="9px" fontWeight="800" color="#8a641d">COUPON CODE</Text>
                  <Text fontSize="md" fontWeight="900" letterSpacing="wider" color="#172449">
                    {previewData.couponCode}
                  </Text>
                </Box>
              )}
              <Box bg="linear-gradient(90deg,#ef272c,#ff6534)" color="white" textAlign="center" py="2.5" borderRadius="8px" fontSize="xs" fontWeight="800">
                {previewData.ctaText || 'Explore Now'}
              </Box>
            </Box>
          </Box>
        </Box>
      )}

      {/* Confirm Modal */}
      {confirmAction && (
        <Box
          position="fixed"
          inset="0"
          bg="blackAlpha.600"
          zIndex={1000}
          display="flex"
          alignItems="center"
          justifyContent="center"
          p="4"
          onClick={() => setConfirmAction(null)}
        >
          <Box bg="white" borderRadius="16px" maxW="400px" w="100%" p="5" onClick={(e) => e.stopPropagation()}>
            <Text fontWeight="800" fontSize="md" mb="2">{confirmAction.title}</Text>
            <Text fontSize="sm" color="#64748b" mb="5">{confirmAction.message}</Text>
            <Flex justify="end" gap="2.5">
              <Button size="sm" variant="outline" onClick={() => setConfirmAction(null)}>Cancel</Button>
              <Button
                size="sm"
                bg="#302d78"
                color="white"
                onClick={async () => {
                  const fn = confirmAction.onConfirm;
                  setConfirmAction(null);
                  await fn();
                }}
              >
                Confirm
              </Button>
            </Flex>
          </Box>
        </Box>
      )}
    </Box>
  );
}
