import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import Swal from 'sweetalert2';
import {
  Box, Flex, Grid, GridItem, Heading, Text, Button, Input, Select, Textarea,
  Checkbox, HStack, VStack, SimpleGrid, Badge, IconButton, Image, Collapse,
  Modal, ModalOverlay, ModalContent, ModalHeader, ModalBody, ModalCloseButton,
  Spinner, Switch, FormControl, FormLabel, InputGroup, InputRightElement,
  Tag as ChakraTag, TagLabel, TagCloseButton, Wrap, WrapItem
} from '@chakra-ui/react';
import {
  ArrowLeft, Eye, Save, Rocket, Check, Monitor, Tablet, Smartphone,
  GripVertical, ArrowUp, ArrowDown, Copy, Trash2, Plus, Search,
  Image as ImageIcon, Type, LayoutGrid, Star, ListOrdered, Tag,
  MessageSquareQuote, HelpCircle, MousePointerClick, Images, Video,
  FileSpreadsheet, ChevronDown, ChevronUp, Settings2, Palette, Sliders,
  X, Upload
} from 'lucide-react';
import API_BASE_URL, { UPLOAD_BASE_URL } from '../apiConfig';

const SECTION_CATALOG = [
  {
    type: 'hero',
    label: 'Hero / Banner',
    desc: 'Main banner with heading, text & CTA',
    icon: ImageIcon,
    defaultContent: {
      heading: 'Hire a Professional Cook in Lucknow',
      subheading: 'Verified, Experienced and Reliable Home Cooks for Families, Bachelors and Working Professionals.',
      features: ['Trained & Verified Cooks', 'Trial Before Final Hiring', 'Easy & Hassle-Free Process'],
      primaryBtnText: 'Hire a Cook Now',
      primaryBtnUrl: '/#services',
      secondaryBtnText: 'Get a Free Consultation',
      secondaryBtnUrl: '/contact',
      image: '/chef-occasion.jpg'
    },
    defaultDesign: { backgroundColor: '#fff5f5', textColor: '#0f172a', accentColor: '#dc2626', paddingY: 'md', alignment: 'left' }
  },
  {
    type: 'text',
    label: 'Text / Content',
    desc: 'Add rich text, image and description',
    icon: Type,
    defaultContent: {
      heading: 'About Our Cook Hiring Service',
      body: 'ZomoCook connects households and hospitality businesses with verified, experienced cooks and chefs. Every candidate undergoes strict background and skill verification.',
      image: ''
    },
    defaultDesign: { backgroundColor: '#ffffff', textColor: '#0f172a', accentColor: '#2563eb', paddingY: 'md', alignment: 'left' }
  },
  {
    type: 'services',
    label: 'Service Cards',
    desc: 'Show services in 2, 3 or 4 columns',
    icon: LayoutGrid,
    defaultContent: {
      badge: 'Our Services',
      heading: 'Our Cook Hiring Services in Lucknow',
      subheading: 'Choose from a wide range of verified kitchen staff for your home or business needs.',
      columns: 4,
      cards: [
        { icon: '🏠', title: 'Home Cook', description: 'Daily cooking support for families & bachelors', link: '/services/domestic-cook' },
        { icon: '👨‍🍳', title: 'Chef on Demand', description: 'Professional chef for parties, events & occasions', link: '/services/chef-for-party' },
        { icon: '🏨', title: 'Commercial Staffing', description: 'Cooks, chefs & kitchen team for Hotels, Restaurants & Cafes', link: '/services/hotel-staff' },
        { icon: '🍽️', title: 'Trained Kitchen Staff', description: 'Helpers, stewards and allied kitchen staff', link: '/services/daily-staff' }
      ]
    },
    defaultDesign: { backgroundColor: '#ffffff', textColor: '#0f172a', accentColor: '#dc2626', paddingY: 'md', alignment: 'center' }
  },
  {
    type: 'why_choose_us',
    label: 'Why Choose Us',
    desc: 'Key benefits and features',
    icon: Star,
    defaultContent: {
      heading: 'Why Choose ZomoCook?',
      subheading: 'Trusted by 10,000+ families and 15,500+ hospitality partners across India.',
      items: [
        { icon: '🛡️', title: 'Aadhaar & Police Verified', description: 'Complete KYC & background verification for every cook.' },
        { icon: '🍳', title: 'Skill-Tested Chefs', description: 'Practical cooking assessment across Indian & multicuisine dishes.' },
        { icon: '🔄', title: 'Free Replacement', description: 'Quick replacement support if you ever need a change.' }
      ]
    },
    defaultDesign: { backgroundColor: '#f8fafc', textColor: '#0f172a', accentColor: '#2563eb', paddingY: 'md', alignment: 'center' }
  },
  {
    type: 'how_it_works',
    label: 'How It Works',
    desc: 'Step-by-step process',
    icon: ListOrdered,
    defaultContent: {
      heading: 'How It Works',
      subheading: 'Hire a verified cook in 3 simple steps.',
      steps: [
        { step: '01', title: 'Share Requirement', description: 'Tell us your location, food preference, and timing.' },
        { step: '02', title: 'Interview & Trial', description: 'Meet shortlisted cooks and take a cooking trial.' },
        { step: '03', title: 'Start Service', description: 'Finalize your cook with ZomoCook guarantee.' }
      ]
    },
    defaultDesign: { backgroundColor: '#ffffff', textColor: '#0f172a', accentColor: '#2563eb', paddingY: 'md', alignment: 'center' }
  },
  {
    type: 'pricing',
    label: 'Pricing / Packages',
    desc: 'Add plans, pricing and benefits',
    icon: Tag,
    defaultContent: {
      heading: 'Transparent Cook Packages',
      subheading: 'Choose a plan that fits your family or business needs.',
      plans: [
        { name: 'Basic Cook', price: '₹15,000 – ₹18,000/mo', features: ['Home-style daily meals', 'Morning & evening visits', 'Verified background'] },
        { name: 'Standard Cook', price: '₹18,000 – ₹25,000/mo', features: ['North & South Indian + Chinese', '10 Hours / Live-in options', 'Free replacement'] },
        { name: 'Premium Chef', price: 'Above ₹25,000/mo', features: ['Multicuisine & Continental', 'Curated party menus', 'Dedicated support'] }
      ]
    },
    defaultDesign: { backgroundColor: '#f8fafc', textColor: '#0f172a', accentColor: '#0f766e', paddingY: 'md', alignment: 'center' }
  },
  {
    type: 'testimonials',
    label: 'Testimonials',
    desc: 'Customer reviews and ratings',
    icon: MessageSquareQuote,
    defaultContent: {
      heading: 'What Our Customers Say',
      subheading: 'Real reviews from families and restaurant owners.',
      items: [
        { name: 'Ankit Sharma', role: 'Lucknow', rating: 5, quote: 'Found an amazing North Indian cook within 2 days. Very hygienic and punctual!' },
        { name: 'Priya Verma', role: 'Delhi NCR', rating: 5, quote: 'ZomoCook helped us hire 4 kitchen staff for our cafe smoothly.' }
      ]
    },
    defaultDesign: { backgroundColor: '#ffffff', textColor: '#0f172a', accentColor: '#f59e0b', paddingY: 'md', alignment: 'center' }
  },
  {
    type: 'faqs',
    label: 'FAQs',
    desc: 'Add frequently asked questions',
    icon: HelpCircle,
    defaultContent: {
      heading: 'Frequently Asked Questions',
      subheading: 'Everything you need to know before hiring.',
      items: [
        { question: 'How quickly can I get a cook?', answer: 'Most requirements are matched with verified candidates within 24 to 48 hours.' },
        { question: 'Is there any replacement guarantee?', answer: 'Yes, we provide free replacement support during your plan validity.' }
      ]
    },
    defaultDesign: { backgroundColor: '#f8fafc', textColor: '#0f172a', accentColor: '#2563eb', paddingY: 'md', alignment: 'center' }
  },
  {
    type: 'cta',
    label: 'Call To Action (CTA)',
    desc: 'Final action section with button',
    icon: MousePointerClick,
    defaultContent: {
      heading: 'Need a Verified Cook Today?',
      subheading: 'Post your requirement in 1 minute and get matched with top cooks near you.',
      buttonText: 'Hire Staff Now',
      buttonUrl: '/#services'
    },
    defaultDesign: { backgroundColor: '#1e3a8a', textColor: '#ffffff', accentColor: '#dc2626', paddingY: 'md', alignment: 'center' }
  },
  {
    type: 'gallery',
    label: 'Image Gallery',
    desc: 'Add multiple images',
    icon: Images,
    defaultContent: {
      heading: 'Our Culinary Team in Action',
      images: ['/chef-occasion.jpg', '/chef-occasion-female.jpg']
    },
    defaultDesign: { backgroundColor: '#ffffff', textColor: '#0f172a', accentColor: '#2563eb', paddingY: 'md', alignment: 'center' }
  },
  {
    type: 'video',
    label: 'Video Section',
    desc: 'Embed YouTube or upload video',
    icon: Video,
    defaultContent: {
      heading: 'Watch How ZomoCook Trains & Verifies Chefs',
      videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      caption: 'Behind the scenes of our chef verification process.'
    },
    defaultDesign: { backgroundColor: '#f8fafc', textColor: '#0f172a', accentColor: '#dc2626', paddingY: 'md', alignment: 'center' }
  },
  {
    type: 'enquiry_form',
    label: 'Contact / Enquiry Form',
    desc: 'Add a lead or booking form',
    icon: FileSpreadsheet,
    defaultContent: {
      heading: 'Request a Free Callback',
      subheading: 'Leave your details and our hiring specialist will call you within 15 minutes.',
      buttonText: 'Request Callback'
    },
    defaultDesign: { backgroundColor: '#ffffff', textColor: '#0f172a', accentColor: '#2563eb', paddingY: 'md', alignment: 'center' }
  }
];

const FALLBACK_CHEF_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#fee2e2"/>
          <stop offset="100%" stop-color="#fef2f2"/>
        </linearGradient>
      </defs>
      <rect width="400" height="260" rx="16" fill="url(#bg)"/>
      <circle cx="200" cy="110" r="46" fill="#fecaca"/>
      <path d="M165 78c0-20 16-34 35-34s35 14 35 34H165z" fill="#ffffff"/>
      <circle cx="200" cy="106" r="26" fill="#fde68a"/>
      <path d="M135 225c0-38 29-65 65-65s65 27 65 65H135z" fill="#1e293b"/>
      <rect x="175" y="182" width="50" height="14" rx="4" fill="#dc2626"/>
      <text x="200" y="246" text-anchor="middle" font-family="Arial,sans-serif" font-size="13" font-weight="bold" fill="#991b1b">Verified ZomoCook Chef</text>
    </svg>`
  );

const getAuthHeaders = () => {
  const token = localStorage.getItem('adminToken');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const resolveImgUrl = (url) => {
  if (!url) return FALLBACK_CHEF_SVG;
  if (url.startsWith('http') || url.startsWith('data:')) return url;
  if (url.startsWith('/uploads')) return `${UPLOAD_BASE_URL}${url}`;
  if (url.startsWith('/')) return `https://zomocook.in${url}`;
  return url;
};

export default function WebPageBuilder() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const isEditMode = Boolean(id);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Page Meta
  const [title, setTitle] = useState('Hire a Cook in Lucknow');
  const [slug, setSlug] = useState('/hire-cook-in-lucknow');
  const [slugAvailable, setSlugAvailable] = useState(true);
  const [pageType, setPageType] = useState(searchParams.get('type') || 'Service Page');
  const [template, setTemplate] = useState('Service Page Template');
  const [status, setStatus] = useState('Draft');
  const [cityName, setCityName] = useState('');
  const [isFullWidth, setIsFullWidth] = useState(false);

  // Sections & Selection
  const [sections, setSections] = useState([]);
  const [selectedSectionId, setSelectedSectionId] = useState(null);
  const [dragIndex, setDragIndex] = useState(null);

  // Builder Panels State
  const [leftTab, setLeftTab] = useState('sections');
  const [rightTab, setRightTab] = useState('content');
  const [previewDevice, setPreviewDevice] = useState('desktop');
  const [seoOpen, setSeoOpen] = useState(true);

  // SEO State
  const [seo, setSeo] = useState({
    metaTitle: 'Hire a Professional Cook in Lucknow | Home Cook Services | ZomoCook',
    metaDescription: 'Hire verified and experienced home cooks in Lucknow with ZomoCook. Get trained, reliable and background-checked cooks for families, bachelors and working professionals.',
    keywords: ['hire cook in lucknow', 'home cook in lucknow', 'cook services lucknow', 'domestic cook lucknow'],
    indexPage: true,
    followLinks: true,
    canonicalUrl: ''
  });
  const [keywordInput, setKeywordInput] = useState('');

  // Dynamic Templates & Media Library
  const [templatesList, setTemplatesList] = useState([]);
  const [mediaModalOpen, setMediaModalOpen] = useState(false);
  const [mediaItems, setMediaItems] = useState([]);

  // Load templates & initial page
  useEffect(() => {
    const fetchInitial = async () => {
      try {
        const tplRes = await axios.get(`${API_BASE_URL}/web-pages/cms/template`, { headers: getAuthHeaders() });
        if (tplRes.data?.success) {
          setTemplatesList(tplRes.data.items || []);
          if (!isEditMode && tplRes.data.items?.length > 0 && sections.length === 0) {
            const firstTpl = tplRes.data.items[0];
            if (firstTpl.data?.sections) {
              setSections(firstTpl.data.sections);
              setSelectedSectionId(firstTpl.data.sections[0]?.id || null);
            }
          }
        }
      } catch (e) {
        console.warn('Template fetch warning:', e.message);
      }

      if (isEditMode) {
        setLoading(true);
        try {
          const res = await axios.get(`${API_BASE_URL}/web-pages/${id}`, { headers: getAuthHeaders() });
          if (res.data?.success && res.data.page) {
            const p = res.data.page;
            setTitle(p.title || '');
            setSlug(p.slug ? `/${p.slug.replace(/^\/+/, '')}` : '');
            setPageType(p.pageType || 'Service Page');
            setTemplate(p.template || 'Service Page Template');
            setStatus(p.status || 'Draft');
            setCityName(p.cityName || '');
            setIsFullWidth(Boolean(p.isFullWidth));
            setSections(p.sections || []);
            setSelectedSectionId(p.sections?.[0]?.id || null);
            if (p.seo) {
              setSeo({
                metaTitle: p.seo.metaTitle || '',
                metaDescription: p.seo.metaDescription || '',
                keywords: p.seo.keywords || [],
                indexPage: p.seo.indexPage !== false,
                followLinks: p.seo.followLinks !== false,
                canonicalUrl: p.seo.canonicalUrl || ''
              });
            }
          }
        } catch (err) {
          Swal.fire('Error', 'Failed to load page details', 'error');
        } finally {
          setLoading(false);
        }
      } else if (sections.length === 0) {
        const heroMeta = SECTION_CATALOG[0];
        const svcMeta = SECTION_CATALOG[2];
        const initialSecs = [
          { id: `sec-${Date.now()}-1`, type: heroMeta.type, label: heroMeta.label, enabled: true, content: { ...heroMeta.defaultContent }, design: { ...heroMeta.defaultDesign }, advanced: {} },
          { id: `sec-${Date.now()}-2`, type: svcMeta.type, label: svcMeta.label, enabled: true, content: { ...svcMeta.defaultContent }, design: { ...svcMeta.defaultDesign }, advanced: {} }
        ];
        setSections(initialSecs);
        setSelectedSectionId(initialSecs[0].id);
      }
    };
    fetchInitial();
  }, [id]);

  // Check slug availability debounced
  useEffect(() => {
    const clean = slug.replace(/^\/+|\/+$/g, '').trim();
    if (!clean) {
      setSlugAvailable(false);
      return;
    }
    const t = setTimeout(async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/web-pages/check-slug/${encodeURIComponent(clean)}`, {
          params: isEditMode ? { excludeId: id } : {},
          headers: getAuthHeaders()
        });
        if (res.data?.success && typeof res.data.available === 'boolean') {
          setSlugAvailable(res.data.available);
        }
      } catch {
        setSlugAvailable(true);
      }
    }, 350);
    return () => clearTimeout(t);
  }, [slug, id, isEditMode]);

  const handleTitleChange = (val) => {
    setTitle(val);
    if (!isEditMode) {
      const autoSlug = '/' + val.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-');
      setSlug(autoSlug);
    }
  };

  const addSectionFromCatalog = (item) => {
    const newSec = {
      id: `sec-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      type: item.type,
      label: item.label,
      enabled: true,
      content: JSON.parse(JSON.stringify(item.defaultContent)),
      design: JSON.parse(JSON.stringify(item.defaultDesign)),
      advanced: { customClass: '', anchorId: '', hideOnMobile: false, hideOnDesktop: false }
    };
    setSections(prev => [...prev, newSec]);
    setSelectedSectionId(newSec.id);
  };

  const applyTemplate = (tpl) => {
    if (!tpl?.data?.sections) return;
    const cloned = tpl.data.sections.map((s, i) => ({
      ...JSON.parse(JSON.stringify(s)),
      id: `sec-${Date.now()}-${i}`
    }));
    setTemplate(tpl.name);
    setSections(cloned);
    setSelectedSectionId(cloned[0]?.id || null);
    Swal.fire({ icon: 'success', title: 'Template Applied!', text: `${tpl.name} loaded into builder.`, timer: 1400, showConfirmButton: false });
  };

  const moveSection = (index, dir) => {
    const target = index + dir;
    if (target < 0 || target >= sections.length) return;
    const next = [...sections];
    const [removed] = next.splice(index, 1);
    next.splice(target, 0, removed);
    setSections(next);
  };

  const duplicateSection = (index) => {
    const orig = sections[index];
    const copy = {
      ...JSON.parse(JSON.stringify(orig)),
      id: `sec-${Date.now()}-copy`
    };
    const next = [...sections];
    next.splice(index + 1, 0, copy);
    setSections(next);
    setSelectedSectionId(copy.id);
  };

  const deleteSection = (secId) => {
    const next = sections.filter(s => s.id !== secId);
    setSections(next);
    if (selectedSectionId === secId) {
      setSelectedSectionId(next[0]?.id || null);
    }
  };

  const selectedSection = sections.find(s => s.id === selectedSectionId) || null;

  const updateSelectedSection = useCallback((patch) => {
    if (!selectedSectionId) return;
    setSections(prev => prev.map(sec => sec.id === selectedSectionId ? { ...sec, ...patch } : sec));
  }, [selectedSectionId]);

  const updateSelectedContent = (key, val) => {
    if (!selectedSection) return;
    updateSelectedSection({
      content: { ...(selectedSection.content || {}), [key]: val }
    });
  };

  const updateSelectedDesign = (key, val) => {
    if (!selectedSection) return;
    updateSelectedSection({
      design: { ...(selectedSection.design || {}), [key]: val }
    });
  };

  const updateSelectedAdvanced = (key, val) => {
    if (!selectedSection) return;
    updateSelectedSection({
      advanced: { ...(selectedSection.advanced || {}), [key]: val }
    });
  };

  const handleSave = async (targetStatus) => {
    if (!title.trim() || !slug.trim()) {
      Swal.fire('Required', 'Page Title and Page URL / Slug are required.', 'warning');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        slug: slug.trim(),
        pageType,
        template,
        status: targetStatus || status,
        isFullWidth,
        cityName,
        sections,
        seo
      };

      let res;
      if (isEditMode) {
        res = await axios.put(`${API_BASE_URL}/web-pages/${id}`, payload, { headers: getAuthHeaders() });
      } else {
        res = await axios.post(`${API_BASE_URL}/web-pages`, payload, { headers: getAuthHeaders() });
      }

      if (res.data?.success) {
        setStatus(res.data.page.status);
        Swal.fire({
          icon: 'success',
          title: targetStatus === 'Published' ? 'Page Published!' : 'Draft Saved!',
          text: targetStatus === 'Published'
            ? `Live at /${res.data.page.slug}`
            : 'Your changes have been saved as a draft.',
          timer: 1800,
          showConfirmButton: false
        });
        if (!isEditMode && res.data.page?._id) {
          navigate(`/web-pages/edit/${res.data.page._id}`, { replace: true });
        }
      }
    } catch (err) {
      Swal.fire('Save Failed', err.response?.data?.message || err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleOpenPreview = () => {
    const clean = slug.replace(/^\/+|\/+$/g, '');
    const websiteBase = window.location.hostname === 'localhost' ? 'http://localhost:3000' : 'https://zomocook.in';
    window.open(`${websiteBase}/${clean}?preview=true`, '_blank');
  };

  const openMediaPicker = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/web-pages/cms/media`, { headers: getAuthHeaders() });
      if (res.data?.success) setMediaItems(res.data.items || []);
    } catch {}
    setMediaModalOpen(true);
  };

  const handleUploadMediaFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    fd.append('name', file.name);
    try {
      const res = await axios.post(`${API_BASE_URL}/web-pages/cms/media`, fd, {
        headers: { ...getAuthHeaders(), 'Content-Type': 'multipart/form-data' }
      });
      if (res.data?.success && res.data.item?.data?.url) {
        updateSelectedContent('image', res.data.item.data.url);
        setMediaItems(prev => [res.data.item, ...prev]);
        setMediaModalOpen(false);
      }
    } catch (err) {
      Swal.fire('Upload Failed', err.message, 'error');
    }
  };

  const addKeyword = () => {
    const kw = keywordInput.trim();
    if (!kw) return;
    if (!seo.keywords.includes(kw)) {
      setSeo(prev => ({ ...prev, keywords: [...prev.keywords, kw] }));
    }
    setKeywordInput('');
  };

  if (loading) {
    return (
      <Flex py={16} justify="center" align="center" gap={3}>
        <Spinner color="blue.600" />
        <Text fontWeight="bold" color="gray.600">Loading Page Builder...</Text>
      </Flex>
    );
  }

  const canvasMaxW = previewDevice === 'mobile' ? '375px' : previewDevice === 'tablet' ? '720px' : '100%';

  return (
    <Box minH="100vh" bg="#F1F5F9" m={{ base: -2, md: -4 }} display="flex" flexDirection="column">
      {/* TOP BAR */}
      <Flex
        bg="white"
        borderBottom="1px solid"
        borderColor="gray.200"
        px={5}
        py={3}
        align="center"
        justify="space-between"
        flexWrap="wrap"
        gap={3}
        position="sticky"
        top={0}
        zIndex={30}
        boxShadow="xs"
      >
        <HStack spacing={3}>
          <IconButton
            aria-label="Back to All Pages"
            icon={<ArrowLeft size={16} />}
            size="sm"
            variant="outline"
            borderRadius="lg"
            onClick={() => navigate('/web-pages/all')}
          />
          <Box>
            <Heading size="sm" color="gray.900" fontWeight="extrabold">
              {isEditMode ? 'Edit Page' : 'Add New Page'}
            </Heading>
            <Text fontSize="xs" color="gray.500">
              Web Page Management &gt; {isEditMode ? title : 'Add New Page'}
            </Text>
          </Box>
        </HStack>

        <HStack spacing={2}>
          <Button
            size="sm"
            variant="outline"
            leftIcon={<Eye size={14} />}
            borderRadius="xl"
            onClick={handleOpenPreview}
          >
            Preview
          </Button>
          <Button
            size="sm"
            variant="outline"
            leftIcon={<Save size={14} />}
            borderRadius="xl"
            isLoading={saving}
            onClick={() => handleSave('Draft')}
          >
            Save Draft
          </Button>
          <Button
            size="sm"
            colorScheme="blue"
            leftIcon={<Rocket size={14} />}
            borderRadius="xl"
            isLoading={saving}
            onClick={() => handleSave('Published')}
          >
            Publish
          </Button>
        </HStack>
      </Flex>

      {/* METADATA BAR */}
      <SimpleGrid
        columns={{ base: 1, sm: 2, lg: 5 }}
        spacing={3}
        bg="white"
        borderBottom="1px solid"
        borderColor="gray.200"
        px={5}
        py={3}
      >
        <FormControl>
          <FormLabel fontSize="11px" fontWeight="bold" color="gray.600" mb={1}>
            Page Title <Text as="span" color="red.500">*</Text>
          </FormLabel>
          <Input
            size="sm"
            bg="gray.50"
            borderRadius="lg"
            fontWeight="semibold"
            value={title}
            onChange={(e) => handleTitleChange(e.target.value)}
            placeholder="e.g. Hire a Cook in Lucknow"
          />
        </FormControl>

        <FormControl>
          <FormLabel fontSize="11px" fontWeight="bold" color="gray.600" mb={1}>
            Page URL / Slug <Text as="span" color="red.500">*</Text>
          </FormLabel>
          <InputGroup size="sm">
            <Input
              bg="gray.50"
              borderRadius="lg"
              fontWeight="semibold"
              fontFamily="mono"
              fontSize="xs"
              pr={8}
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="/hire-cook-in-lucknow"
            />
            <InputRightElement>
              {slugAvailable ? <Check size={14} color="#16a34a" /> : <X size={14} color="#dc2626" />}
            </InputRightElement>
          </InputGroup>
        </FormControl>

        <FormControl>
          <FormLabel fontSize="11px" fontWeight="bold" color="gray.600" mb={1}>
            Page Type
          </FormLabel>
          <Select size="sm" bg="gray.50" borderRadius="lg" fontWeight="semibold" value={pageType} onChange={(e) => setPageType(e.target.value)}>
            <option value="Service Page">Service Page</option>
            <option value="City Page">City Page</option>
            <option value="Blog Post">Blog Post</option>
            <option value="Landing Page">Landing Page</option>
            <option value="FAQ Page">FAQ Page</option>
            <option value="Custom">Custom</option>
          </Select>
        </FormControl>

        <FormControl>
          <FormLabel fontSize="11px" fontWeight="bold" color="gray.600" mb={1}>
            Template
          </FormLabel>
          <Select size="sm" bg="gray.50" borderRadius="lg" fontWeight="semibold" value={template} onChange={(e) => setTemplate(e.target.value)}>
            <option value="Service Page Template">Service Page Template</option>
            <option value="City Landing Template">City Landing Template</option>
            <option value="Blog Article Template">Blog Article Template</option>
            <option value="Blank Canvas">Blank Canvas</option>
          </Select>
        </FormControl>

        <FormControl>
          <FormLabel fontSize="11px" fontWeight="bold" color="gray.600" mb={1}>
            Page Status
          </FormLabel>
          <Select size="sm" bg="gray.50" borderRadius="lg" fontWeight="bold" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="Draft">Draft</option>
            <option value="Published">Published</option>
            <option value="Archived">Archived</option>
          </Select>
        </FormControl>
      </SimpleGrid>

      {/* 3-COLUMN BUILDER WORKSPACE */}
      <Grid
        templateColumns={{ base: '1fr', lg: '220px 1fr 290px', '2xl': '250px 1fr 320px' }}
        flex={1}
        gap={3}
        p={3}
        alignItems="start"
      >
        {/* LEFT PANEL: ADD SECTION / TEMPLATES */}
        <GridItem bg="white" borderRadius="xl" border="1px solid" borderColor="gray.200" overflow="hidden" boxShadow="xs">
          <Box px={3} pt={3} pb={2}>
            <Heading size="xs" fontWeight="extrabold" color="gray.900" mb={2.5}>Add Section</Heading>
            <Grid templateColumns="1fr 1fr" bg="gray.100" p={1} borderRadius="lg" gap={1}>
              <Button
                size="xs"
                borderRadius="md"
                variant={leftTab === 'sections' ? 'solid' : 'ghost'}
                bg={leftTab === 'sections' ? 'white' : 'transparent'}
                boxShadow={leftTab === 'sections' ? 'xs' : 'none'}
                color={leftTab === 'sections' ? 'blue.600' : 'gray.600'}
                onClick={() => setLeftTab('sections')}
              >
                Sections
              </Button>
              <Button
                size="xs"
                borderRadius="md"
                variant={leftTab === 'templates' ? 'solid' : 'ghost'}
                bg={leftTab === 'templates' ? 'white' : 'transparent'}
                boxShadow={leftTab === 'templates' ? 'xs' : 'none'}
                color={leftTab === 'templates' ? 'blue.600' : 'gray.600'}
                onClick={() => setLeftTab('templates')}
              >
                Templates
              </Button>
            </Grid>
          </Box>

          <VStack spacing={1.5} p={2.5} maxH="660px" overflowY="auto" align="stretch">
            {leftTab === 'sections' ? (
              SECTION_CATALOG.map((item) => {
                const IconComp = item.icon;
                return (
                  <Flex
                    key={item.type}
                    as="button"
                    type="button"
                    onClick={() => addSectionFromCatalog(item)}
                    align="center"
                    gap={2.5}
                    p={2}
                    borderRadius="lg"
                    border="1px solid"
                    borderColor="gray.200"
                    bg="white"
                    textAlign="left"
                    transition="all 0.15s"
                    _hover={{ borderColor: 'blue.400', bg: 'blue.50' }}
                  >
                    <Flex w={7} h={7} borderRadius="md" bg="blue.50" color="blue.600" align="center" justify="center" flexShrink={0}>
                      <IconComp size={14} />
                    </Flex>
                    <Box flex={1} minW={0}>
                      <Text fontSize="11px" fontWeight="bold" color="gray.900" noOfLines={1}>{item.label}</Text>
                      <Text fontSize="10px" color="gray.500" noOfLines={1}>{item.desc}</Text>
                    </Box>
                    <Plus size={12} color="#94a3b8" />
                  </Flex>
                );
              })
            ) : (
              templatesList.length === 0 ? (
                <Text fontSize="xs" color="gray.500" textAlign="center" py={6}>No saved templates found.</Text>
              ) : (
                templatesList.map((tpl) => (
                  <Box key={tpl._id} p={2.5} borderRadius="lg" border="1px solid" borderColor="gray.200" bg="gray.50">
                    <Text fontSize="xs" fontWeight="bold" color="gray.900">{tpl.name}</Text>
                    <Text fontSize="10px" color="gray.500" mt={0.5} mb={2}>{tpl.data?.description || `${tpl.data?.sections?.length || 0} sections`}</Text>
                    <Button size="xs" colorScheme="blue" w="full" onClick={() => applyTemplate(tpl)}>
                      Apply Template
                    </Button>
                  </Box>
                ))
              )
            )}
          </VStack>
        </GridItem>

        {/* CENTER PANEL: LIVE PAGE BUILDER CANVAS + SEO */}
        <GridItem minW={0}>
          {/* BUILDER TOOLBAR */}
          <Flex
            bg="white"
            borderRadius="xl"
            border="1px solid"
            borderColor="gray.200"
            px={3.5}
            py={2}
            mb={3}
            align="center"
            justify="space-between"
            flexWrap="wrap"
            gap={2}
            boxShadow="xs"
          >
            <HStack spacing={2}>
              <LayoutGrid size={14} color="#2563eb" />
              <Text fontSize="xs" fontWeight="extrabold" color="gray.900">Page Builder</Text>
              <Text fontSize="10px" color="gray.500" display={{ base: 'none', '2xl': 'inline' }}>
                (Drag &amp; Drop to Reorder)
              </Text>
            </HStack>

            <HStack spacing={2.5}>
              <HStack bg="gray.100" p={0.5} borderRadius="lg" spacing={0.5}>
                <IconButton
                  aria-label="Desktop View"
                  icon={<Monitor size={13} />}
                  size="xs"
                  colorScheme={previewDevice === 'desktop' ? 'blue' : 'gray'}
                  variant={previewDevice === 'desktop' ? 'solid' : 'ghost'}
                  onClick={() => setPreviewDevice('desktop')}
                />
                <IconButton
                  aria-label="Tablet View"
                  icon={<Tablet size={13} />}
                  size="xs"
                  colorScheme={previewDevice === 'tablet' ? 'blue' : 'gray'}
                  variant={previewDevice === 'tablet' ? 'solid' : 'ghost'}
                  onClick={() => setPreviewDevice('tablet')}
                />
                <IconButton
                  aria-label="Mobile View"
                  icon={<Smartphone size={13} />}
                  size="xs"
                  colorScheme={previewDevice === 'mobile' ? 'blue' : 'gray'}
                  variant={previewDevice === 'mobile' ? 'solid' : 'ghost'}
                  onClick={() => setPreviewDevice('mobile')}
                />
              </HStack>

              <HStack spacing={1.5}>
                <Text fontSize="11px" fontWeight="semibold" color="gray.600" whiteSpace="nowrap">Full Width</Text>
                <Switch size="sm" colorScheme="blue" isChecked={isFullWidth} onChange={(e) => setIsFullWidth(e.target.checked)} />
              </HStack>
            </HStack>
          </Flex>

          {/* CANVAS */}
          <Box
            mx="auto"
            maxW={canvasMaxW}
            w="full"
            bg="white"
            borderRadius="xl"
            border="1px solid"
            borderColor="gray.200"
            overflow="hidden"
            boxShadow="sm"
            transition="max-width 0.2s"
          >
            {/* Simulated Website Header (never overlaps or clips) */}
            <Flex
              px={4}
              py={2.5}
              borderBottom="1px solid"
              borderColor="gray.100"
              align="center"
              justify="space-between"
              gap={2}
              bg="white"
            >
              <HStack spacing={1.5} flexShrink={0}>
                <Flex w={5} h={5} borderRadius="md" bg="red.600" color="white" align="center" justify="center" fontSize="10px" fontWeight="extrabold">
                  Z
                </Flex>
                <Text fontSize="xs" fontWeight="extrabold" color="gray.900" whiteSpace="nowrap">Zomocook</Text>
              </HStack>

              {previewDevice !== 'mobile' && (
                <HStack spacing={3} fontSize="10px" color="gray.600" fontWeight="semibold" overflow="hidden">
                  <Text whiteSpace="nowrap">Home</Text>
                  <Text whiteSpace="nowrap">Services</Text>
                  <Text whiteSpace="nowrap">For Business</Text>
                  <Text whiteSpace="nowrap">About</Text>
                  <Text whiteSpace="nowrap">Contact</Text>
                </HStack>
              )}

              <Box
                bg="red.600"
                color="white"
                fontSize="10px"
                fontWeight="bold"
                px={2.5}
                py={1}
                borderRadius="md"
                whiteSpace="nowrap"
                flexShrink={0}
              >
                Hire Staff Now
              </Box>
            </Flex>

            {/* Sections List */}
            {sections.length === 0 ? (
              <Flex py={16} direction="column" align="center" justify="center" color="gray.400">
                <LayoutGrid size={36} />
                <Text fontSize="sm" fontWeight="bold" mt={2} color="gray.600">Canvas is Empty</Text>
                <Text fontSize="xs">Click any block in "Add Section" on the left to build your page.</Text>
              </Flex>
            ) : (
              sections.map((sec, idx) => {
                const isSelected = sec.id === selectedSectionId;
                return (
                  <Box
                    key={sec.id}
                    draggable
                    onDragStart={() => setDragIndex(idx)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => {
                      if (dragIndex === null || dragIndex === idx) return;
                      const next = [...sections];
                      const [moved] = next.splice(dragIndex, 1);
                      next.splice(idx, 0, moved);
                      setSections(next);
                      setDragIndex(null);
                    }}
                    onClick={() => setSelectedSectionId(sec.id)}
                    position="relative"
                    cursor="pointer"
                    border="2px solid"
                    borderColor={isSelected ? 'blue.500' : 'transparent'}
                    opacity={sec.enabled === false ? 0.45 : 1}
                    _hover={{ borderColor: isSelected ? 'blue.500' : 'blue.200' }}
                  >
                    {/* Section Hover/Selected Control Bar */}
                    <Flex
                      position="absolute"
                      top={2}
                      left={2}
                      right={2}
                      zIndex={10}
                      justify="space-between"
                      align="center"
                      pointerEvents="none"
                    >
                      <HStack
                        bg="blue.600"
                        color="white"
                        px={2}
                        py={0.5}
                        borderRadius="md"
                        fontSize="10px"
                        fontWeight="bold"
                        spacing={1}
                        pointerEvents="auto"
                      >
                        <GripVertical size={11} />
                        <Text>{sec.label || sec.type}</Text>
                        {sec.enabled === false && <Badge colorScheme="yellow" fontSize="9px">Hidden</Badge>}
                      </HStack>

                      {isSelected && (
                        <HStack bg="blue.600" p={0.5} borderRadius="md" spacing={0.5} pointerEvents="auto" boxShadow="md">
                          <IconButton
                            aria-label="Move Up"
                            icon={<ArrowUp size={11} />}
                            size="xs"
                            minW={5}
                            h={5}
                            variant="ghost"
                            color="white"
                            _hover={{ bg: 'blue.700' }}
                            onClick={(e) => { e.stopPropagation(); moveSection(idx, -1); }}
                          />
                          <IconButton
                            aria-label="Move Down"
                            icon={<ArrowDown size={11} />}
                            size="xs"
                            minW={5}
                            h={5}
                            variant="ghost"
                            color="white"
                            _hover={{ bg: 'blue.700' }}
                            onClick={(e) => { e.stopPropagation(); moveSection(idx, 1); }}
                          />
                          <IconButton
                            aria-label="Duplicate"
                            icon={<Copy size={11} />}
                            size="xs"
                            minW={5}
                            h={5}
                            variant="ghost"
                            color="white"
                            _hover={{ bg: 'blue.700' }}
                            onClick={(e) => { e.stopPropagation(); duplicateSection(idx); }}
                          />
                          <IconButton
                            aria-label="Delete"
                            icon={<Trash2 size={11} />}
                            size="xs"
                            minW={5}
                            h={5}
                            colorScheme="red"
                            onClick={(e) => { e.stopPropagation(); deleteSection(sec.id); }}
                          />
                        </HStack>
                      )}
                    </Flex>

                    {/* Section Visual Preview */}
                    <SectionCanvasPreview section={sec} previewDevice={previewDevice} />
                  </Box>
                );
              })
            )}
          </Box>

          {/* SEO & SEARCH SETTINGS */}
          <Box mt={3} bg="white" borderRadius="xl" border="1px solid" borderColor="gray.200" overflow="hidden" boxShadow="xs">
            <Flex
              px={4}
              py={3}
              align="center"
              justify="space-between"
              cursor="pointer"
              onClick={() => setSeoOpen(!seoOpen)}
              borderBottom={seoOpen ? '1px solid' : 'none'}
              borderColor="gray.100"
            >
              <HStack spacing={2.5}>
                <Flex w={7} h={7} borderRadius="lg" bg="blue.50" color="blue.600" align="center" justify="center">
                  <Search size={14} />
                </Flex>
                <Box>
                  <Heading size="xs" fontWeight="extrabold" color="gray.900">SEO &amp; Search Settings</Heading>
                  <Text fontSize="11px" color="gray.500">Manage how your page appears in Google &amp; search engines</Text>
                </Box>
              </HStack>
              {seoOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </Flex>

            <Collapse in={seoOpen} animateOpacity>
              <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4} p={4}>
                <VStack spacing={3} align="stretch">
                  <FormControl>
                    <Flex justify="space-between" mb={1}>
                      <FormLabel fontSize="xs" fontWeight="bold" color="gray.700" m={0}>Meta Title *</FormLabel>
                      <Text fontSize="11px" color={(seo.metaTitle?.length || 0) > 70 ? 'red.500' : 'gray.400'}>
                        {seo.metaTitle?.length || 0} / 70
                      </Text>
                    </Flex>
                    <Input
                      size="sm"
                      borderRadius="lg"
                      value={seo.metaTitle}
                      onChange={(e) => setSeo(prev => ({ ...prev, metaTitle: e.target.value }))}
                    />
                  </FormControl>

                  <FormControl>
                    <Flex justify="space-between" mb={1}>
                      <FormLabel fontSize="xs" fontWeight="bold" color="gray.700" m={0}>Meta Description *</FormLabel>
                      <Text fontSize="11px" color={(seo.metaDescription?.length || 0) > 160 ? 'red.500' : 'gray.400'}>
                        {seo.metaDescription?.length || 0} / 160
                      </Text>
                    </Flex>
                    <Textarea
                      size="sm"
                      rows={3}
                      borderRadius="lg"
                      value={seo.metaDescription}
                      onChange={(e) => setSeo(prev => ({ ...prev, metaDescription: e.target.value }))}
                    />
                  </FormControl>
                </VStack>

                <VStack spacing={3} align="stretch">
                  <FormControl>
                    <FormLabel fontSize="xs" fontWeight="bold" color="gray.700" mb={1}>
                      Search Keywords *
                    </FormLabel>
                    <Wrap spacing={1.5} p={2} border="1px solid" borderColor="gray.200" borderRadius="lg" mb={2} minH="40px">
                      {(seo.keywords || []).map((kw, i) => (
                        <WrapItem key={i}>
                          <ChakraTag size="sm" colorScheme="blue" borderRadius="full">
                            <TagLabel>{kw}</TagLabel>
                            <TagCloseButton
                              onClick={() => setSeo(prev => ({ ...prev, keywords: prev.keywords.filter((_, idx) => idx !== i) }))}
                            />
                          </ChakraTag>
                        </WrapItem>
                      ))}
                    </Wrap>
                    <HStack>
                      <Input
                        size="sm"
                        borderRadius="lg"
                        placeholder="Add keyword and press Enter"
                        value={keywordInput}
                        onChange={(e) => setKeywordInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            addKeyword();
                          }
                        }}
                      />
                      <Button size="sm" onClick={addKeyword}>Add</Button>
                    </HStack>
                  </FormControl>

                  <Box pt={1}>
                    <Text fontSize="xs" fontWeight="bold" color="gray.700" mb={1.5}>Additional SEO Options</Text>
                    <VStack align="start" spacing={1.5}>
                      <Checkbox
                        size="sm"
                        colorScheme="blue"
                        isChecked={seo.indexPage}
                        onChange={(e) => setSeo(prev => ({ ...prev, indexPage: e.target.checked }))}
                      >
                        <Text fontSize="xs">Index this page (Allow in search results)</Text>
                      </Checkbox>
                      <Checkbox
                        size="sm"
                        colorScheme="blue"
                        isChecked={seo.followLinks}
                        onChange={(e) => setSeo(prev => ({ ...prev, followLinks: e.target.checked }))}
                      >
                        <Text fontSize="xs">Follow links (Pass SEO value)</Text>
                      </Checkbox>
                      <Input
                        size="xs"
                        borderRadius="md"
                        placeholder="Canonical URL (optional)"
                        value={seo.canonicalUrl}
                        onChange={(e) => setSeo(prev => ({ ...prev, canonicalUrl: e.target.value }))}
                      />
                    </VStack>
                  </Box>
                </VStack>
              </SimpleGrid>
            </Collapse>
          </Box>
        </GridItem>

        {/* RIGHT PANEL: SECTION SETTINGS */}
        <GridItem bg="white" borderRadius="xl" border="1px solid" borderColor="gray.200" overflow="hidden" boxShadow="xs">
          <Flex px={3.5} py={3} borderBottom="1px solid" borderColor="gray.100" align="center" justify="space-between">
            <Heading size="xs" fontWeight="extrabold" color="gray.900">Section Settings</Heading>
            {selectedSection && (
              <HStack spacing={1.5}>
                <Text fontSize="11px" fontWeight="bold" color={selectedSection.enabled !== false ? 'green.600' : 'gray.400'}>
                  {selectedSection.enabled !== false ? 'Enabled' : 'Hidden'}
                </Text>
                <Switch
                  size="sm"
                  colorScheme="green"
                  isChecked={selectedSection.enabled !== false}
                  onChange={(e) => updateSelectedSection({ enabled: e.target.checked })}
                />
              </HStack>
            )}
          </Flex>

          {!selectedSection ? (
            <Box p={8} textAlign="center" color="gray.400">
              <Settings2 size={28} style={{ margin: '0 auto 8px' }} />
              <Text fontSize="xs" fontWeight="bold" color="gray.600">No Section Selected</Text>
              <Text fontSize="11px">Click any section on the canvas to edit its settings.</Text>
            </Box>
          ) : (
            <>
              <Box px={3.5} pt={2.5} pb={2} borderBottom="1px solid" borderColor="gray.100">
                <Badge colorScheme="blue" mb={2} fontSize="10px">{selectedSection.label || selectedSection.type}</Badge>
                <Grid templateColumns="repeat(3, 1fr)" gap={1} bg="gray.100" p={1} borderRadius="lg">
                  <Button
                    size="xs"
                    leftIcon={<Settings2 size={11} />}
                    variant={rightTab === 'content' ? 'solid' : 'ghost'}
                    bg={rightTab === 'content' ? 'white' : 'transparent'}
                    color={rightTab === 'content' ? 'blue.600' : 'gray.600'}
                    onClick={() => setRightTab('content')}
                  >
                    Content
                  </Button>
                  <Button
                    size="xs"
                    leftIcon={<Palette size={11} />}
                    variant={rightTab === 'design' ? 'solid' : 'ghost'}
                    bg={rightTab === 'design' ? 'white' : 'transparent'}
                    color={rightTab === 'design' ? 'blue.600' : 'gray.600'}
                    onClick={() => setRightTab('design')}
                  >
                    Design
                  </Button>
                  <Button
                    size="xs"
                    leftIcon={<Sliders size={11} />}
                    variant={rightTab === 'advanced' ? 'solid' : 'ghost'}
                    bg={rightTab === 'advanced' ? 'white' : 'transparent'}
                    color={rightTab === 'advanced' ? 'blue.600' : 'gray.600'}
                    onClick={() => setRightTab('advanced')}
                  >
                    Advanced
                  </Button>
                </Grid>
              </Box>

              <Box p={3.5} maxH="640px" overflowY="auto">
                {rightTab === 'content' && (
                  <SectionContentEditor
                    section={selectedSection}
                    onChange={updateSelectedContent}
                    onOpenMediaPicker={openMediaPicker}
                  />
                )}

                {rightTab === 'design' && (
                  <VStack spacing={3} align="stretch">
                    <FormControl>
                      <FormLabel fontSize="xs" fontWeight="bold" color="gray.700">Background Color</FormLabel>
                      <HStack>
                        <Input
                          type="color"
                          w={10}
                          h={8}
                          p={0.5}
                          value={selectedSection.design?.backgroundColor || '#ffffff'}
                          onChange={(e) => updateSelectedDesign('backgroundColor', e.target.value)}
                        />
                        <Input
                          size="sm"
                          value={selectedSection.design?.backgroundColor || '#ffffff'}
                          onChange={(e) => updateSelectedDesign('backgroundColor', e.target.value)}
                        />
                      </HStack>
                    </FormControl>

                    <FormControl>
                      <FormLabel fontSize="xs" fontWeight="bold" color="gray.700">Text Color</FormLabel>
                      <HStack>
                        <Input
                          type="color"
                          w={10}
                          h={8}
                          p={0.5}
                          value={selectedSection.design?.textColor || '#0f172a'}
                          onChange={(e) => updateSelectedDesign('textColor', e.target.value)}
                        />
                        <Input
                          size="sm"
                          value={selectedSection.design?.textColor || '#0f172a'}
                          onChange={(e) => updateSelectedDesign('textColor', e.target.value)}
                        />
                      </HStack>
                    </FormControl>

                    <FormControl>
                      <FormLabel fontSize="xs" fontWeight="bold" color="gray.700">Accent Color</FormLabel>
                      <HStack>
                        <Input
                          type="color"
                          w={10}
                          h={8}
                          p={0.5}
                          value={selectedSection.design?.accentColor || '#dc2626'}
                          onChange={(e) => updateSelectedDesign('accentColor', e.target.value)}
                        />
                        <Input
                          size="sm"
                          value={selectedSection.design?.accentColor || '#dc2626'}
                          onChange={(e) => updateSelectedDesign('accentColor', e.target.value)}
                        />
                      </HStack>
                    </FormControl>

                    <FormControl>
                      <FormLabel fontSize="xs" fontWeight="bold" color="gray.700">Vertical Padding</FormLabel>
                      <Select
                        size="sm"
                        value={selectedSection.design?.paddingY || 'md'}
                        onChange={(e) => updateSelectedDesign('paddingY', e.target.value)}
                      >
                        <option value="sm">Compact (Small)</option>
                        <option value="md">Standard (Medium)</option>
                        <option value="lg">Spacious (Large)</option>
                      </Select>
                    </FormControl>

                    <FormControl>
                      <FormLabel fontSize="xs" fontWeight="bold" color="gray.700">Alignment</FormLabel>
                      <Select
                        size="sm"
                        value={selectedSection.design?.alignment || 'left'}
                        onChange={(e) => updateSelectedDesign('alignment', e.target.value)}
                      >
                        <option value="left">Left</option>
                        <option value="center">Center</option>
                      </Select>
                    </FormControl>
                  </VStack>
                )}

                {rightTab === 'advanced' && (
                  <VStack spacing={3} align="stretch">
                    <FormControl>
                      <FormLabel fontSize="xs" fontWeight="bold" color="gray.700">Anchor ID (optional)</FormLabel>
                      <Input
                        size="sm"
                        placeholder="e.g. pricing-section"
                        value={selectedSection.advanced?.anchorId || ''}
                        onChange={(e) => updateSelectedAdvanced('anchorId', e.target.value)}
                      />
                    </FormControl>
                    <FormControl>
                      <FormLabel fontSize="xs" fontWeight="bold" color="gray.700">Custom CSS Class</FormLabel>
                      <Input
                        size="sm"
                        placeholder="e.g. shadow-lg rounded-2xl"
                        value={selectedSection.advanced?.customClass || ''}
                        onChange={(e) => updateSelectedAdvanced('customClass', e.target.value)}
                      />
                    </FormControl>
                    <Checkbox
                      size="sm"
                      isChecked={Boolean(selectedSection.advanced?.hideOnMobile)}
                      onChange={(e) => updateSelectedAdvanced('hideOnMobile', e.target.checked)}
                    >
                      <Text fontSize="xs">Hide on Mobile</Text>
                    </Checkbox>
                    <Checkbox
                      size="sm"
                      isChecked={Boolean(selectedSection.advanced?.hideOnDesktop)}
                      onChange={(e) => updateSelectedAdvanced('hideOnDesktop', e.target.checked)}
                    >
                      <Text fontSize="xs">Hide on Desktop</Text>
                    </Checkbox>
                  </VStack>
                )}
              </Box>
            </>
          )}
        </GridItem>
      </Grid>

      {/* MEDIA PICKER MODAL */}
      <Modal isOpen={mediaModalOpen} onClose={() => setMediaModalOpen(false)} size="xl">
        <ModalOverlay />
        <ModalContent borderRadius="2xl">
          <ModalHeader fontSize="md" fontWeight="extrabold">Select or Upload Image</ModalHeader>
          <ModalCloseButton />
          <ModalBody pb={6}>
            <Box mb={4} p={4} border="2px dashed" borderColor="blue.200" borderRadius="xl" bg="blue.50" textAlign="center">
              <Button as="label" size="sm" colorScheme="blue" leftIcon={<Upload size={14} />} cursor="pointer">
                Upload New Image
                <input type="file" accept="image/*" hidden onChange={handleUploadMediaFile} />
              </Button>
            </Box>
            {mediaItems.length === 0 ? (
              <Text fontSize="xs" color="gray.500" textAlign="center" py={4}>No uploaded media found yet.</Text>
            ) : (
              <SimpleGrid columns={3} spacing={3}>
                {mediaItems.map((m) => (
                  <Box
                    key={m._id}
                    border="1px solid"
                    borderColor="gray.200"
                    borderRadius="xl"
                    overflow="hidden"
                    cursor="pointer"
                    _hover={{ borderColor: 'blue.500' }}
                    onClick={() => {
                      updateSelectedContent('image', m.data?.url);
                      setMediaModalOpen(false);
                    }}
                  >
                    <Image src={resolveImgUrl(m.data?.url)} alt={m.name} h="90px" w="full" objectFit="cover" fallbackSrc={FALLBACK_CHEF_SVG} />
                    <Text fontSize="10px" p={1.5} noOfLines={1} fontWeight="semibold">{m.name}</Text>
                  </Box>
                ))}
              </SimpleGrid>
            )}
          </ModalBody>
        </ModalContent>
      </Modal>
    </Box>
  );
}

/* ============================================================================
   LIVE CANVAS PREVIEW RENDERER FOR ALL 12 SECTION TYPES
   ============================================================================ */
function SectionCanvasPreview({ section, previewDevice }) {
  const c = section.content || {};
  const d = section.design || {};
  const py = d.paddingY === 'sm' ? 4 : d.paddingY === 'lg' ? 10 : 7;
  const bg = d.backgroundColor || '#ffffff';
  const color = d.textColor || '#0f172a';
  const accent = d.accentColor || '#dc2626';
  const isMobile = previewDevice === 'mobile';

  if (section.type === 'hero') {
    return (
      <Box bg={bg} color={color} px={5} pt={9} pb={py}>
        <Grid templateColumns={isMobile ? '1fr' : '1.25fr 0.75fr'} gap={4} alignItems="center">
          <Box minW={0}>
            <Text fontSize="xl" fontWeight="extrabold" lineHeight="1.2" mb={2}>
              {c.heading}
            </Text>
            <Text fontSize="11px" opacity={0.85} lineHeight="1.45" mb={3}>
              {c.subheading}
            </Text>
            {(c.features || []).length > 0 && (
              <Wrap spacing={1.5} mb={3}>
                {c.features.map((f, i) => (
                  <WrapItem key={i}>
                    <Box
                      bg="white"
                      color="gray.800"
                      border="1px solid"
                      borderColor="gray.200"
                      borderRadius="full"
                      px={2.5}
                      py={0.5}
                      fontSize="10px"
                      fontWeight="semibold"
                    >
                      ✓ {f}
                    </Box>
                  </WrapItem>
                ))}
              </Wrap>
            )}
            <HStack spacing={2} flexWrap="wrap">
              {c.primaryBtnText && (
                <Button size="xs" px={3.5} py={4} bg={accent} color="white" _hover={{ opacity: 0.9 }} borderRadius="lg" fontSize="11px">
                  {c.primaryBtnText}
                </Button>
              )}
              {c.secondaryBtnText && (
                <Button size="xs" px={3.5} py={4} variant="outline" bg="white" color="gray.800" borderRadius="lg" fontSize="11px">
                  {c.secondaryBtnText}
                </Button>
              )}
            </HStack>
          </Box>
          <Box>
            <Image
              src={resolveImgUrl(c.image)}
              alt="Hero"
              borderRadius="xl"
              w="full"
              h={isMobile ? '140px' : '170px'}
              objectFit="cover"
              fallbackSrc={FALLBACK_CHEF_SVG}
              border="1px solid"
              borderColor="gray.200"
            />
          </Box>
        </Grid>
      </Box>
    );
  }

  if (section.type === 'services') {
    const cols = isMobile ? 1 : previewDevice === 'tablet' ? 2 : Math.min(Number(c.columns) || 4, 4);
    return (
      <Box bg={bg} color={color} px={5} pt={9} pb={py} textAlign="center">
        {c.badge && (
          <Box display="inline-block" bg="purple.50" color="purple.700" borderRadius="full" px={3} py={0.5} mb={2} fontSize="10px" fontWeight="bold">
            {c.badge}
          </Box>
        )}
        <Text fontSize="md" fontWeight="extrabold" mb={1}>{c.heading}</Text>
        <Text fontSize="11px" opacity={0.75} mb={4}>{c.subheading}</Text>
        <SimpleGrid columns={cols} spacing={2.5} textAlign="left">
          {(c.cards || []).map((card, i) => (
            <Box key={i} bg="white" p={3} borderRadius="xl" border="1px solid" borderColor="gray.200" boxShadow="xs">
              <Text fontSize="lg" mb={1}>{card.icon || '🍳'}</Text>
              <Text fontSize="11px" fontWeight="bold" color="gray.900" lineHeight="short">{card.title}</Text>
              <Text fontSize="10px" color="gray.500" mt={1} lineHeight="short">{card.description}</Text>
            </Box>
          ))}
        </SimpleGrid>
      </Box>
    );
  }

  if (section.type === 'text') {
    return (
      <Box bg={bg} color={color} px={5} pt={9} pb={py}>
        <Text fontSize="md" fontWeight="extrabold" mb={1.5}>{c.heading}</Text>
        <Text fontSize="xs" opacity={0.85} whiteSpace="pre-line">{c.body}</Text>
      </Box>
    );
  }

  if (section.type === 'why_choose_us') {
    return (
      <Box bg={bg} color={color} px={5} pt={9} pb={py} textAlign="center">
        <Text fontSize="md" fontWeight="extrabold" mb={1}>{c.heading}</Text>
        <Text fontSize="11px" opacity={0.75} mb={4}>{c.subheading}</Text>
        <SimpleGrid columns={isMobile ? 1 : 3} spacing={2.5} textAlign="left">
          {(c.items || []).map((item, i) => (
            <Box key={i} bg="white" p={3} borderRadius="xl" border="1px solid" borderColor="gray.200">
              <Text fontSize="lg" mb={1}>{item.icon || '⭐'}</Text>
              <Text fontSize="11px" fontWeight="bold" color="gray.900">{item.title}</Text>
              <Text fontSize="10px" color="gray.500" mt={1}>{item.description}</Text>
            </Box>
          ))}
        </SimpleGrid>
      </Box>
    );
  }

  if (section.type === 'how_it_works') {
    return (
      <Box bg={bg} color={color} px={5} pt={9} pb={py} textAlign="center">
        <Text fontSize="md" fontWeight="extrabold" mb={1}>{c.heading}</Text>
        <Text fontSize="11px" opacity={0.75} mb={4}>{c.subheading}</Text>
        <SimpleGrid columns={isMobile ? 1 : 3} spacing={2.5}>
          {(c.steps || []).map((st, i) => (
            <Box key={i} bg="gray.50" p={3} borderRadius="xl" border="1px solid" borderColor="gray.200">
              <Badge colorScheme="blue" mb={1}>{st.step || `0${i + 1}`}</Badge>
              <Text fontSize="11px" fontWeight="bold" color="gray.900">{st.title}</Text>
              <Text fontSize="10px" color="gray.500" mt={1}>{st.description}</Text>
            </Box>
          ))}
        </SimpleGrid>
      </Box>
    );
  }

  if (section.type === 'pricing') {
    return (
      <Box bg={bg} color={color} px={5} pt={9} pb={py} textAlign="center">
        <Text fontSize="md" fontWeight="extrabold" mb={1}>{c.heading}</Text>
        <Text fontSize="11px" opacity={0.75} mb={4}>{c.subheading}</Text>
        <SimpleGrid columns={isMobile ? 1 : 3} spacing={2.5} textAlign="left">
          {(c.plans || []).map((plan, i) => (
            <Box key={i} bg="white" p={3} borderRadius="xl" border="1px solid" borderColor="gray.200">
              <Text fontSize="xs" fontWeight="extrabold" color="gray.900">{plan.name}</Text>
              <Text fontSize="xs" fontWeight="extrabold" color={accent} my={1}>{plan.price}</Text>
              <VStack align="start" spacing={0.5} mt={1.5}>
                {(plan.features || []).map((f, idx) => (
                  <Text key={idx} fontSize="10px" color="gray.600">✓ {f}</Text>
                ))}
              </VStack>
            </Box>
          ))}
        </SimpleGrid>
      </Box>
    );
  }

  if (section.type === 'testimonials') {
    return (
      <Box bg={bg} color={color} px={5} pt={9} pb={py} textAlign="center">
        <Text fontSize="md" fontWeight="extrabold" mb={1}>{c.heading}</Text>
        <Text fontSize="11px" opacity={0.75} mb={4}>{c.subheading}</Text>
        <SimpleGrid columns={isMobile ? 1 : 2} spacing={2.5} textAlign="left">
          {(c.items || []).map((t, i) => (
            <Box key={i} bg="gray.50" p={3} borderRadius="xl" border="1px solid" borderColor="gray.200">
              <Text fontSize="11px" color="gray.700" fontStyle="italic">"{t.quote}"</Text>
              <Text fontSize="10px" fontWeight="bold" color="gray.900" mt={1.5}>{t.name} — {t.role}</Text>
            </Box>
          ))}
        </SimpleGrid>
      </Box>
    );
  }

  if (section.type === 'faqs') {
    return (
      <Box bg={bg} color={color} px={5} pt={9} pb={py}>
        <Text fontSize="md" fontWeight="extrabold" mb={1} textAlign="center">{c.heading}</Text>
        <Text fontSize="11px" opacity={0.75} mb={4} textAlign="center">{c.subheading}</Text>
        <VStack spacing={2} align="stretch">
          {(c.items || []).map((f, i) => (
            <Box key={i} bg="white" p={3} borderRadius="xl" border="1px solid" borderColor="gray.200">
              <Text fontSize="xs" fontWeight="bold" color="gray.900">{f.question}</Text>
              <Text fontSize="11px" color="gray.600" mt={0.5}>{f.answer}</Text>
            </Box>
          ))}
        </VStack>
      </Box>
    );
  }

  if (section.type === 'cta') {
    return (
      <Box bg={bg} color={color} px={5} pt={9} pb={py} textAlign="center">
        <Text fontSize="md" fontWeight="extrabold" mb={1}>{c.heading}</Text>
        <Text fontSize="11px" opacity={0.85} mb={3}>{c.subheading}</Text>
        <Button size="xs" px={4} py={4} bg={accent} color="white" borderRadius="lg">{c.buttonText || 'Get Started'}</Button>
      </Box>
    );
  }

  if (section.type === 'gallery') {
    return (
      <Box bg={bg} color={color} px={5} pt={9} pb={py} textAlign="center">
        <Text fontSize="md" fontWeight="extrabold" mb={3}>{c.heading}</Text>
        <SimpleGrid columns={isMobile ? 2 : 3} spacing={2.5}>
          {(c.images || []).map((img, i) => (
            <Image key={i} src={resolveImgUrl(img)} alt={`Gallery ${i + 1}`} h="95px" w="full" objectFit="cover" borderRadius="lg" fallbackSrc={FALLBACK_CHEF_SVG} />
          ))}
        </SimpleGrid>
      </Box>
    );
  }

  if (section.type === 'video') {
    return (
      <Box bg={bg} color={color} px={5} pt={9} pb={py} textAlign="center">
        <Text fontSize="md" fontWeight="extrabold" mb={2}>{c.heading}</Text>
        <Box bg="gray.900" color="white" p={6} borderRadius="xl" fontSize="xs">
          Video Embed: {c.videoUrl}
        </Box>
        {c.caption && <Text fontSize="11px" opacity={0.75} mt={2}>{c.caption}</Text>}
      </Box>
    );
  }

  if (section.type === 'enquiry_form') {
    return (
      <Box bg={bg} color={color} px={5} pt={9} pb={py} textAlign="center">
        <Text fontSize="md" fontWeight="extrabold" mb={1}>{c.heading}</Text>
        <Text fontSize="11px" opacity={0.75} mb={3}>{c.subheading}</Text>
        <SimpleGrid columns={isMobile ? 1 : 3} spacing={2} maxW="540px" mx="auto">
          <Input size="xs" placeholder="Your Name" isReadOnly bg="gray.50" />
          <Input size="xs" placeholder="Phone Number" isReadOnly bg="gray.50" />
          <Button size="xs" bg={accent} color="white">{c.buttonText || 'Submit'}</Button>
        </SimpleGrid>
      </Box>
    );
  }

  return <Box p={6}><Text fontSize="xs">Section: {section.type}</Text></Box>;
}

/* ============================================================================
   RIGHT PANEL CONTENT EDITOR
   ============================================================================ */
function SectionContentEditor({ section, onChange, onOpenMediaPicker }) {
  const c = section.content || {};

  if (section.type === 'hero') {
    const features = c.features || [];
    return (
      <VStack spacing={3} align="stretch">
        <FormControl>
          <FormLabel fontSize="xs" fontWeight="bold" color="gray.700">Heading *</FormLabel>
          <Textarea size="sm" rows={2} value={c.heading || ''} onChange={(e) => onChange('heading', e.target.value)} />
        </FormControl>

        <FormControl>
          <FormLabel fontSize="xs" fontWeight="bold" color="gray.700">Subheading</FormLabel>
          <Textarea size="sm" rows={3} value={c.subheading || ''} onChange={(e) => onChange('subheading', e.target.value)} />
        </FormControl>

        <Box>
          <FormLabel fontSize="xs" fontWeight="bold" color="gray.700">Features / Bullet Points</FormLabel>
          <VStack spacing={1.5} align="stretch">
            {features.map((feat, i) => (
              <HStack key={i}>
                <Input
                  size="xs"
                  value={feat}
                  onChange={(e) => {
                    const next = [...features];
                    next[i] = e.target.value;
                    onChange('features', next);
                  }}
                />
                <IconButton
                  aria-label="Remove feature"
                  icon={<Trash2 size={12} />}
                  size="xs"
                  colorScheme="red"
                  variant="ghost"
                  onClick={() => onChange('features', features.filter((_, idx) => idx !== i))}
                />
              </HStack>
            ))}
            <Button
              size="xs"
              variant="outline"
              leftIcon={<Plus size={12} />}
              onClick={() => onChange('features', [...features, 'New Feature'])}
            >
              Add Feature
            </Button>
          </VStack>
        </Box>

        <SimpleGrid columns={2} spacing={2}>
          <FormControl>
            <FormLabel fontSize="11px" fontWeight="bold" color="gray.600">Primary Button</FormLabel>
            <Input size="xs" value={c.primaryBtnText || ''} onChange={(e) => onChange('primaryBtnText', e.target.value)} />
          </FormControl>
          <FormControl>
            <FormLabel fontSize="11px" fontWeight="bold" color="gray.600">Link URL</FormLabel>
            <Input size="xs" value={c.primaryBtnUrl || ''} onChange={(e) => onChange('primaryBtnUrl', e.target.value)} />
          </FormControl>
        </SimpleGrid>

        <SimpleGrid columns={2} spacing={2}>
          <FormControl>
            <FormLabel fontSize="11px" fontWeight="bold" color="gray.600">Secondary Button</FormLabel>
            <Input size="xs" value={c.secondaryBtnText || ''} onChange={(e) => onChange('secondaryBtnText', e.target.value)} />
          </FormControl>
          <FormControl>
            <FormLabel fontSize="11px" fontWeight="bold" color="gray.600">Link URL</FormLabel>
            <Input size="xs" value={c.secondaryBtnUrl || ''} onChange={(e) => onChange('secondaryBtnUrl', e.target.value)} />
          </FormControl>
        </SimpleGrid>

        <FormControl>
          <FormLabel fontSize="xs" fontWeight="bold" color="gray.700">Banner Image</FormLabel>
          <HStack spacing={2}>
            <Image src={resolveImgUrl(c.image)} alt="Banner" w={12} h={10} borderRadius="md" objectFit="cover" fallbackSrc={FALLBACK_CHEF_SVG} />
            <Button size="xs" leftIcon={<ImageIcon size={12} />} onClick={onOpenMediaPicker} flex={1}>
              Change Image
            </Button>
            {c.image && (
              <IconButton
                aria-label="Clear image"
                icon={<Trash2 size={12} />}
                size="xs"
                colorScheme="red"
                variant="ghost"
                onClick={() => onChange('image', '')}
              />
            )}
          </HStack>
        </FormControl>
      </VStack>
    );
  }

  if (section.type === 'services') {
    const cards = c.cards || [];
    return (
      <VStack spacing={3} align="stretch">
        <FormControl>
          <FormLabel fontSize="xs" fontWeight="bold">Badge</FormLabel>
          <Input size="sm" value={c.badge || ''} onChange={(e) => onChange('badge', e.target.value)} />
        </FormControl>
        <FormControl>
          <FormLabel fontSize="xs" fontWeight="bold">Heading</FormLabel>
          <Input size="sm" value={c.heading || ''} onChange={(e) => onChange('heading', e.target.value)} />
        </FormControl>
        <FormControl>
          <FormLabel fontSize="xs" fontWeight="bold">Subheading</FormLabel>
          <Textarea size="sm" rows={2} value={c.subheading || ''} onChange={(e) => onChange('subheading', e.target.value)} />
        </FormControl>
        <FormControl>
          <FormLabel fontSize="xs" fontWeight="bold">Columns</FormLabel>
          <Select size="sm" value={c.columns || 4} onChange={(e) => onChange('columns', Number(e.target.value))}>
            <option value={2}>2 Columns</option>
            <option value={3}>3 Columns</option>
            <option value={4}>4 Columns</option>
          </Select>
        </FormControl>
        <Box>
          <FormLabel fontSize="xs" fontWeight="bold">Service Cards</FormLabel>
          <VStack spacing={2} align="stretch">
            {cards.map((card, i) => (
              <Box key={i} p={2.5} bg="gray.50" borderRadius="lg" border="1px solid" borderColor="gray.200">
                <HStack mb={1.5}>
                  <Input
                    size="xs"
                    w="50px"
                    value={card.icon || ''}
                    onChange={(e) => {
                      const next = [...cards];
                      next[i] = { ...card, icon: e.target.value };
                      onChange('cards', next);
                    }}
                  />
                  <Input
                    size="xs"
                    fontWeight="bold"
                    value={card.title || ''}
                    onChange={(e) => {
                      const next = [...cards];
                      next[i] = { ...card, title: e.target.value };
                      onChange('cards', next);
                    }}
                  />
                  <IconButton
                    aria-label="Delete card"
                    icon={<Trash2 size={12} />}
                    size="xs"
                    colorScheme="red"
                    variant="ghost"
                    onClick={() => onChange('cards', cards.filter((_, idx) => idx !== i))}
                  />
                </HStack>
                <Input
                  size="xs"
                  mb={1}
                  placeholder="Description"
                  value={card.description || ''}
                  onChange={(e) => {
                    const next = [...cards];
                    next[i] = { ...card, description: e.target.value };
                    onChange('cards', next);
                  }}
                />
                <Input
                  size="xs"
                  placeholder="Link URL"
                  value={card.link || ''}
                  onChange={(e) => {
                    const next = [...cards];
                    next[i] = { ...card, link: e.target.value };
                    onChange('cards', next);
                  }}
                />
              </Box>
            ))}
            <Button
              size="xs"
              variant="outline"
              leftIcon={<Plus size={12} />}
              onClick={() => onChange('cards', [...cards, { icon: '👨‍🍳', title: 'New Service', description: 'Service description', link: '/' }])}
            >
              Add Service Card
            </Button>
          </VStack>
        </Box>
      </VStack>
    );
  }

  if (section.type === 'text') {
    return (
      <VStack spacing={3} align="stretch">
        <FormControl>
          <FormLabel fontSize="xs" fontWeight="bold">Heading</FormLabel>
          <Input size="sm" value={c.heading || ''} onChange={(e) => onChange('heading', e.target.value)} />
        </FormControl>
        <FormControl>
          <FormLabel fontSize="xs" fontWeight="bold">Body Content</FormLabel>
          <Textarea size="sm" rows={6} value={c.body || ''} onChange={(e) => onChange('body', e.target.value)} />
        </FormControl>
      </VStack>
    );
  }

  if (section.type === 'cta' || section.type === 'enquiry_form') {
    return (
      <VStack spacing={3} align="stretch">
        <FormControl>
          <FormLabel fontSize="xs" fontWeight="bold">Heading</FormLabel>
          <Input size="sm" value={c.heading || ''} onChange={(e) => onChange('heading', e.target.value)} />
        </FormControl>
        <FormControl>
          <FormLabel fontSize="xs" fontWeight="bold">Subheading</FormLabel>
          <Textarea size="sm" rows={2} value={c.subheading || ''} onChange={(e) => onChange('subheading', e.target.value)} />
        </FormControl>
        <FormControl>
          <FormLabel fontSize="xs" fontWeight="bold">Button Text</FormLabel>
          <Input size="sm" value={c.buttonText || ''} onChange={(e) => onChange('buttonText', e.target.value)} />
        </FormControl>
        {section.type === 'cta' && (
          <FormControl>
            <FormLabel fontSize="xs" fontWeight="bold">Button URL</FormLabel>
            <Input size="sm" value={c.buttonUrl || ''} onChange={(e) => onChange('buttonUrl', e.target.value)} />
          </FormControl>
        )}
      </VStack>
    );
  }

  return (
    <VStack spacing={3} align="stretch">
      {c.heading !== undefined && (
        <FormControl>
          <FormLabel fontSize="xs" fontWeight="bold">Heading</FormLabel>
          <Input size="sm" value={c.heading || ''} onChange={(e) => onChange('heading', e.target.value)} />
        </FormControl>
      )}
      {c.subheading !== undefined && (
        <FormControl>
          <FormLabel fontSize="xs" fontWeight="bold">Subheading</FormLabel>
          <Textarea size="sm" rows={2} value={c.subheading || ''} onChange={(e) => onChange('subheading', e.target.value)} />
        </FormControl>
      )}
      {c.videoUrl !== undefined && (
        <FormControl>
          <FormLabel fontSize="xs" fontWeight="bold">Video Embed URL</FormLabel>
          <Input size="sm" value={c.videoUrl || ''} onChange={(e) => onChange('videoUrl', e.target.value)} />
        </FormControl>
      )}
      {c.caption !== undefined && (
        <FormControl>
          <FormLabel fontSize="xs" fontWeight="bold">Caption</FormLabel>
          <Input size="sm" value={c.caption || ''} onChange={(e) => onChange('caption', e.target.value)} />
        </FormControl>
      )}
      {(c.items || c.steps || c.plans) && (
        <FormControl>
          <FormLabel fontSize="xs" fontWeight="bold">Items (JSON)</FormLabel>
          <Textarea
            size="xs"
            rows={8}
            fontFamily="mono"
            value={JSON.stringify(c.items || c.steps || c.plans, null, 2)}
            onChange={(e) => {
              try {
                const parsed = JSON.parse(e.target.value);
                if (c.items !== undefined) onChange('items', parsed);
                else if (c.steps !== undefined) onChange('steps', parsed);
                else if (c.plans !== undefined) onChange('plans', parsed);
              } catch {}
            }}
          />
        </FormControl>
      )}
      {c.images && (
        <FormControl>
          <FormLabel fontSize="xs" fontWeight="bold">Image URLs (one per line)</FormLabel>
          <Textarea
            size="xs"
            rows={4}
            value={(c.images || []).join('\n')}
            onChange={(e) => onChange('images', e.target.value.split('\n').filter(Boolean))}
          />
        </FormControl>
      )}
    </VStack>
  );
}
