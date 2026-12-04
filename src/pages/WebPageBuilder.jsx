import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import Swal from 'sweetalert2';
import {
  ArrowLeft, Eye, Save, Rocket, Check, Monitor, Tablet, Smartphone,
  GripVertical, ArrowUp, ArrowDown, Copy, Edit3, Trash2, Plus, Search,
  Image as ImageIcon, Type, LayoutGrid, Star, ListOrdered, Tag,
  MessageSquareQuote, HelpCircle, MousePointerClick, Images, Video,
  FileSpreadsheet, ChevronDown, ChevronUp, Settings2, Palette, Sliders,
  Globe, X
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

const getAuthHeaders = () => {
  const token = localStorage.getItem('adminToken');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const resolveImgUrl = (url) => {
  if (!url) return '/chef-occasion.jpg';
  if (url.startsWith('http') || url.startsWith('data:')) return url;
  if (url.startsWith('/uploads')) return `${UPLOAD_BASE_URL}${url}`;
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
  const [leftTab, setLeftTab] = useState('sections'); // 'sections' | 'templates'
  const [rightTab, setRightTab] = useState('content'); // 'content' | 'design' | 'advanced'
  const [previewDevice, setPreviewDevice] = useState('desktop'); // 'desktop' | 'tablet' | 'mobile'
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
        // Fallback initial sections from catalog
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
        if (res.data?.success) setSlugAvailable(res.data.available);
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

  // Save Draft or Publish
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

  if (loading) {
    return (
      <div className="p-10 text-center text-slate-600 font-semibold">
        Loading Page Builder...
      </div>
    );
  }

  const canvasWidthClass =
    previewDevice === 'mobile'
      ? 'max-w-[390px]'
      : previewDevice === 'tablet'
      ? 'max-w-[768px]'
      : 'w-full';

  return (
    <div className="min-h-screen bg-[#F1F5F9] -m-4 md:-m-6 flex flex-col">
      {/* TOP BAR */}
      <div className="bg-white border-b border-slate-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-30 shadow-2xs">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/web-pages/all')}
            className="w-8 h-8 rounded-lg border border-slate-200 hover:bg-slate-100 flex items-center justify-center text-slate-700"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-base font-extrabold text-slate-900 leading-tight">
              {isEditMode ? 'Edit Page' : 'Add New Page'}
            </h1>
            <p className="text-xs text-slate-500">Web Page Management &gt; {isEditMode ? title : 'Add New Page'}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleOpenPreview}
            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs flex items-center gap-1.5"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Preview</span>
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave('Draft')}
            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 font-bold text-xs flex items-center gap-1.5 disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Draft</span>
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave('Published')}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm disabled:opacity-50"
          >
            <Rocket className="w-3.5 h-3.5" />
            <span>{saving ? 'Saving...' : 'Publish'}</span>
          </button>
        </div>
      </div>

      {/* METADATA BAR */}
      <div className="bg-white border-b border-slate-200 px-4 py-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div>
          <label className="block text-[11px] font-bold text-slate-600 mb-1">
            Page Title <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => handleTitleChange(e.target.value)}
            placeholder="e.g. Hire a Cook in Lucknow"
            className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-900 focus:outline-none focus:border-blue-600"
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-600 mb-1">
            Page URL / Slug <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="/hire-cook-in-lucknow"
              className="w-full pl-3 pr-7 py-2 rounded-lg border border-slate-200 text-xs font-mono font-semibold text-slate-900 focus:outline-none focus:border-blue-600"
            />
            {slugAvailable ? (
              <Check className="w-4 h-4 text-emerald-600 absolute right-2 top-1/2 -translate-y-1/2" />
            ) : (
              <X className="w-4 h-4 text-rose-500 absolute right-2 top-1/2 -translate-y-1/2" />
            )}
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-600 mb-1">Page Type</label>
          <select
            value={pageType}
            onChange={(e) => setPageType(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-900 bg-white focus:outline-none focus:border-blue-600"
          >
            <option>Service Page</option>
            <option>City Page</option>
            <option>Landing Page</option>
            <option>Blog Post</option>
            <option>Custom Page</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-600 mb-1">Template</label>
          <select
            value={template}
            onChange={(e) => {
              const chosen = templatesList.find(t => t.name === e.target.value);
              if (chosen) applyTemplate(chosen);
              else setTemplate(e.target.value);
            }}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-900 bg-white focus:outline-none focus:border-blue-600"
          >
            <option value="Service Page Template">Service Page Template</option>
            {templatesList.map(t => (
              <option key={t._id} value={t.name}>{t.name}</option>
            ))}
            <option value="Blank">Blank Canvas</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-600 mb-1">Page Status</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className={`w-full px-3 py-2 rounded-lg border text-xs font-bold focus:outline-none ${
              status === 'Published'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-amber-50 border-amber-200 text-amber-800'
            }`}
          >
            <option value="Draft">Draft</option>
            <option value="Published">Published</option>
          </select>
        </div>
      </div>

      {/* MAIN 3-COLUMN STUDIO */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 items-start">
        {/* LEFT PANEL: ADD SECTION */}
        <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="p-3.5 border-b border-slate-200">
            <h2 className="text-sm font-extrabold text-slate-900">Add Section</h2>
            <div className="grid grid-cols-2 gap-1 bg-slate-100 p-1 rounded-xl mt-2.5">
              <button
                type="button"
                onClick={() => setLeftTab('sections')}
                className={`py-1.5 rounded-lg text-xs font-bold transition-all ${
                  leftTab === 'sections' ? 'bg-white text-blue-700 shadow-2xs' : 'text-slate-600'
                }`}
              >
                Sections
              </button>
              <button
                type="button"
                onClick={() => setLeftTab('templates')}
                className={`py-1.5 rounded-lg text-xs font-bold transition-all ${
                  leftTab === 'templates' ? 'bg-white text-blue-700 shadow-2xs' : 'text-slate-600'
                }`}
              >
                Templates
              </button>
            </div>
          </div>

          <div className="p-2.5 space-y-2 max-h-[680px] overflow-y-auto">
            {leftTab === 'sections' ? (
              SECTION_CATALOG.map((item) => {
                const IconComp = item.icon;
                return (
                  <button
                    key={item.type}
                    type="button"
                    onClick={() => addSectionFromCatalog(item)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 hover:border-blue-400 hover:bg-blue-50/40 flex items-center gap-2.5 text-left transition-all group"
                  >
                    <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                      <IconComp className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold text-slate-800 truncate">{item.label}</div>
                      <div className="text-[10.5px] text-slate-500 truncate">{item.desc}</div>
                    </div>
                  </button>
                );
              })
            ) : (
              templatesList.map((tpl) => (
                <div
                  key={tpl._id}
                  className="p-3 rounded-xl border border-slate-200 hover:border-blue-400 space-y-2"
                >
                  <div className="text-xs font-extrabold text-slate-900">{tpl.name}</div>
                  <p className="text-[11px] text-slate-500">{tpl.data?.description}</p>
                  <button
                    type="button"
                    onClick={() => applyTemplate(tpl)}
                    className="w-full py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs"
                  >
                    Load Template
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* CENTER PANEL: LIVE PAGE BUILDER CANVAS + SEO */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
            {/* Builder Canvas Toolbar */}
            <div className="px-4 py-2.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 bg-slate-50/70">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-800">
                <GripVertical className="w-4 h-4 text-slate-400" />
                <span>Page Builder</span>
                <span className="text-[11px] font-medium text-slate-500 hidden sm:inline">
                  (Drag &amp; Drop to Reorder Sections)
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center bg-white border border-slate-200 rounded-lg p-0.5">
                  <button
                    type="button"
                    onClick={() => setPreviewDevice('desktop')}
                    className={`p-1.5 rounded-md ${previewDevice === 'desktop' ? 'bg-blue-600 text-white' : 'text-slate-500'}`}
                    title="Desktop View"
                  >
                    <Monitor className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewDevice('tablet')}
                    className={`p-1.5 rounded-md ${previewDevice === 'tablet' ? 'bg-blue-600 text-white' : 'text-slate-500'}`}
                    title="Tablet View"
                  >
                    <Tablet className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewDevice('mobile')}
                    className={`p-1.5 rounded-md ${previewDevice === 'mobile' ? 'bg-blue-600 text-white' : 'text-slate-500'}`}
                    title="Mobile View"
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                  </button>
                </div>

                <label className="flex items-center gap-1.5 text-[11px] font-bold text-slate-700 cursor-pointer">
                  <span>Full Width</span>
                  <input
                    type="checkbox"
                    checked={isFullWidth}
                    onChange={(e) => setIsFullWidth(e.target.checked)}
                    className="accent-blue-600"
                  />
                </label>
              </div>
            </div>

            {/* Live Preview Canvas */}
            <div className="p-3 sm:p-4 bg-slate-100/80 min-h-[420px]">
              <div className={`mx-auto bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden transition-all ${canvasWidthClass}`}>
                {/* Simulated Website Header */}
                <div className="px-4 py-2.5 border-b border-slate-100 flex items-center justify-between text-[11px] bg-white">
                  <span className="font-black text-rose-600 text-sm">Zomocook</span>
                  <div className="hidden sm:flex items-center gap-3 text-slate-600 font-semibold">
                    <span>Home</span>
                    <span>Services</span>
                    <span>For Business</span>
                    <span>About Us</span>
                    <span>Contact</span>
                  </div>
                  <span className="px-2.5 py-1 rounded-md bg-rose-600 text-white font-bold text-[10px]">
                    Hire Staff Now
                  </span>
                </div>

                {/* Sections List */}
                {sections.length === 0 ? (
                  <div className="p-12 text-center text-slate-400 text-xs font-semibold">
                    Click any section on the left to add it to this page.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {sections.map((sec, idx) => {
                      const isSelected = sec.id === selectedSectionId;
                      return (
                        <div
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
                          style={{
                            backgroundColor: sec.design?.backgroundColor || '#ffffff',
                            color: sec.design?.textColor || '#0f172a'
                          }}
                          className={`relative p-4 sm:p-5 cursor-pointer transition-all ${
                            isSelected ? 'ring-2 ring-inset ring-blue-500' : 'hover:ring-1 hover:ring-inset hover:ring-blue-300'
                          } ${!sec.enabled ? 'opacity-45' : ''}`}
                        >
                          {/* Section Label & Action Bar */}
                          <div className="flex items-center justify-between mb-2">
                            <span className="px-2 py-0.5 rounded bg-blue-600 text-white text-[10px] font-bold">
                              {sec.label || sec.type} {!sec.enabled && '(Disabled)'}
                            </span>

                            <div className="flex items-center gap-1 bg-blue-600 text-white rounded-md px-1.5 py-0.5 shadow-xs" onClick={(e) => e.stopPropagation()}>
                              <button type="button" onClick={() => moveSection(idx, -1)} className="p-0.5 hover:bg-blue-700 rounded" title="Move Up"><ArrowUp className="w-3 h-3" /></button>
                              <button type="button" onClick={() => moveSection(idx, 1)} className="p-0.5 hover:bg-blue-700 rounded" title="Move Down"><ArrowDown className="w-3 h-3" /></button>
                              <button type="button" onClick={() => duplicateSection(idx)} className="p-0.5 hover:bg-blue-700 rounded" title="Duplicate"><Copy className="w-3 h-3" /></button>
                              <button type="button" onClick={() => setSelectedSectionId(sec.id)} className="p-0.5 hover:bg-blue-700 rounded" title="Edit"><Edit3 className="w-3 h-3" /></button>
                              <button type="button" onClick={() => deleteSection(sec.id)} className="p-0.5 bg-rose-500 hover:bg-rose-600 rounded" title="Delete"><Trash2 className="w-3 h-3" /></button>
                            </div>
                          </div>

                          {/* Lightweight Live Section Preview */}
                          {sec.type === 'hero' && (
                            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                              <div className="sm:col-span-7 space-y-1.5">
                                <h3 className="text-lg font-black leading-tight">{sec.content?.heading}</h3>
                                <p className="text-[11px] opacity-80">{sec.content?.subheading}</p>
                                <div className="flex flex-wrap gap-2 pt-1">
                                  {(sec.content?.features || []).map((f, fi) => (
                                    <span key={fi} className="text-[10px] font-bold text-rose-700">✓ {f}</span>
                                  ))}
                                </div>
                                <div className="flex flex-wrap gap-2 pt-1.5">
                                  <span className="px-3 py-1 rounded-md bg-rose-600 text-white text-[10px] font-bold">
                                    {sec.content?.primaryBtnText || 'Hire Now'}
                                  </span>
                                  {sec.content?.secondaryBtnText && (
                                    <span className="px-3 py-1 rounded-md border border-slate-300 bg-white text-slate-800 text-[10px] font-bold">
                                      {sec.content.secondaryBtnText}
                                    </span>
                                  )}
                                </div>
                              </div>
                              <div className="sm:col-span-5">
                                <img
                                  src={resolveImgUrl(sec.content?.image)}
                                  alt="Hero"
                                  className="w-full h-28 object-cover rounded-xl border border-slate-200"
                                />
                              </div>
                            </div>
                          )}

                          {sec.type === 'services' && (
                            <div className="text-center space-y-2">
                              {sec.content?.badge && (
                                <span className="inline-block px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold">
                                  {sec.content.badge}
                                </span>
                              )}
                              <h4 className="text-sm font-black">{sec.content?.heading}</h4>
                              <p className="text-[11px] opacity-75">{sec.content?.subheading}</p>
                              <div className={`grid gap-2 pt-1 ${previewDevice === 'mobile' ? 'grid-cols-2' : 'grid-cols-4'}`}>
                                {(sec.content?.cards || []).map((c, ci) => (
                                  <div key={ci} className="p-2 rounded-lg border border-slate-200 bg-white text-left">
                                    <div className="text-base">{c.icon}</div>
                                    <div className="text-[11px] font-extrabold text-slate-900 mt-0.5">{c.title}</div>
                                    <div className="text-[9.5px] text-slate-500 leading-tight mt-0.5">{c.description}</div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {sec.type !== 'hero' && sec.type !== 'services' && (
                            <div className="space-y-1">
                              <h4 className="text-sm font-extrabold">{sec.content?.heading || sec.label}</h4>
                              <p className="text-[11px] opacity-75 line-clamp-2">
                                {sec.content?.subheading || sec.content?.body || sec.content?.caption || 'Section content configured in Right Panel.'}
                              </p>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* SEO & SEARCH SETTINGS PANEL */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
            <button
              type="button"
              onClick={() => setSeoOpen(!seoOpen)}
              className="w-full px-4 py-3 flex items-center justify-between bg-blue-50/40 border-b border-slate-200 text-left"
            >
              <div className="flex items-center gap-2">
                <Search className="w-4 h-4 text-blue-600" />
                <div>
                  <div className="text-xs font-extrabold text-slate-900">SEO &amp; Search Settings</div>
                  <div className="text-[10.5px] text-slate-500">Manage how your page appears in search engines (Google, Bing, etc.)</div>
                </div>
              </div>
              {seoOpen ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
            </button>

            {seoOpen && (
              <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-[11px] font-bold text-slate-700 mb-1">
                      <span>Meta Title *</span>
                      <span className="text-slate-400">{(seo.metaTitle || '').length} / 70</span>
                    </div>
                    <input
                      type="text"
                      value={seo.metaTitle}
                      onChange={(e) => setSeo({ ...seo, metaTitle: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-900 focus:outline-none focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] font-bold text-slate-700 mb-1">
                      <span>Meta Description *</span>
                      <span className="text-slate-400">{(seo.metaDescription || '').length} / 160</span>
                    </div>
                    <textarea
                      rows={3}
                      value={seo.metaDescription}
                      onChange={(e) => setSeo({ ...seo, metaDescription: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-blue-600"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Search Keywords (Focus &amp; Related)
                    </label>
                    <div className="flex flex-wrap gap-1.5 p-2 rounded-lg border border-slate-200 min-h-[60px] bg-slate-50/50">
                      {(seo.keywords || []).map((kw, ki) => (
                        <span key={ki} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-100 text-blue-800 text-[11px] font-bold">
                          {kw}
                          <button
                            type="button"
                            onClick={() => setSeo({ ...seo, keywords: seo.keywords.filter((_, i) => i !== ki) })}
                            className="text-blue-600 hover:text-rose-600"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                      <input
                        type="text"
                        value={keywordInput}
                        onChange={(e) => setKeywordInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && keywordInput.trim()) {
                            e.preventDefault();
                            setSeo({ ...seo, keywords: [...(seo.keywords || []), keywordInput.trim()] });
                            setKeywordInput('');
                          }
                        }}
                        placeholder="Add keyword and press Enter..."
                        className="flex-1 min-w-[140px] bg-transparent text-xs focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5 text-xs">
                    <div className="text-[11px] font-bold text-slate-700">Additional SEO Options</div>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={seo.indexPage}
                        onChange={(e) => setSeo({ ...seo, indexPage: e.target.checked })}
                        className="accent-blue-600"
                      />
                      <span>Index this page (Allow in search results)</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={seo.followLinks}
                        onChange={(e) => setSeo({ ...seo, followLinks: e.target.checked })}
                        className="accent-blue-600"
                      />
                      <span>Follow links (Pass SEO value)</span>
                    </label>
                    <input
                      type="text"
                      value={seo.canonicalUrl}
                      onChange={(e) => setSeo({ ...seo, canonicalUrl: e.target.value })}
                      placeholder="Optional Canonical URL (https://zomocook.in/...)"
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs mt-1"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT PANEL: SECTION SETTINGS */}
        <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="p-3.5 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-slate-900">Section Settings</h2>
            {selectedSection && (
              <label className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 cursor-pointer">
                <span>Enabled</span>
                <input
                  type="checkbox"
                  checked={selectedSection.enabled}
                  onChange={(e) => updateSelectedSection({ enabled: e.target.checked })}
                  className="accent-emerald-600"
                />
              </label>
            )}
          </div>

          {!selectedSection ? (
            <div className="p-6 text-center text-xs text-slate-400">
              Select a section from the canvas to edit its settings.
            </div>
          ) : (
            <div className="p-3.5 space-y-3 max-h-[760px] overflow-y-auto">
              {/* Tabs: Content | Design | Advanced */}
              <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => setRightTab('content')}
                  className={`py-1.5 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 ${
                    rightTab === 'content' ? 'bg-white text-blue-700 shadow-2xs' : 'text-slate-600'
                  }`}
                >
                  <Settings2 className="w-3 h-3" /> Content
                </button>
                <button
                  type="button"
                  onClick={() => setRightTab('design')}
                  className={`py-1.5 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 ${
                    rightTab === 'design' ? 'bg-white text-blue-700 shadow-2xs' : 'text-slate-600'
                  }`}
                >
                  <Palette className="w-3 h-3" /> Design
                </button>
                <button
                  type="button"
                  onClick={() => setRightTab('advanced')}
                  className={`py-1.5 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 ${
                    rightTab === 'advanced' ? 'bg-white text-blue-700 shadow-2xs' : 'text-slate-600'
                  }`}
                >
                  <Sliders className="w-3 h-3" /> Advanced
                </button>
              </div>

              {rightTab === 'content' && (
                <div className="space-y-3">
                  {/* Common Heading & Subheading */}
                  {'heading' in (selectedSection.content || {}) && (
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Heading *</label>
                      <input
                        type="text"
                        value={selectedSection.content.heading || ''}
                        onChange={(e) => updateSelectedContent('heading', e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs font-semibold"
                      />
                    </div>
                  )}

                  {'subheading' in (selectedSection.content || {}) && (
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Subheading</label>
                      <textarea
                        rows={2}
                        value={selectedSection.content.subheading || ''}
                        onChange={(e) => updateSelectedContent('subheading', e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs"
                      />
                    </div>
                  )}

                  {'body' in (selectedSection.content || {}) && (
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Body Text</label>
                      <textarea
                        rows={4}
                        value={selectedSection.content.body || ''}
                        onChange={(e) => updateSelectedContent('body', e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs"
                      />
                    </div>
                  )}

                  {/* Features / Bullet Points (Hero) */}
                  {Array.isArray(selectedSection.content?.features) && (
                    <div className="space-y-1.5">
                      <label className="block text-[11px] font-bold text-slate-700">Features / Bullet Points</label>
                      {selectedSection.content.features.map((feat, fi) => (
                        <div key={fi} className="flex gap-1.5">
                          <input
                            type="text"
                            value={feat}
                            onChange={(e) => {
                              const next = [...selectedSection.content.features];
                              next[fi] = e.target.value;
                              updateSelectedContent('features', next);
                            }}
                            className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => updateSelectedContent('features', selectedSection.content.features.filter((_, i) => i !== fi))}
                            className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() => updateSelectedContent('features', [...selectedSection.content.features, 'New Feature'])}
                        className="w-full py-1.5 rounded-lg border border-dashed border-blue-300 text-blue-600 text-xs font-bold hover:bg-blue-50"
                      >
                        + Add Feature
                      </button>
                    </div>
                  )}

                  {/* Hero Buttons */}
                  {selectedSection.type === 'hero' && (
                    <>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[10.5px] font-bold text-slate-600 mb-1">Primary Button</label>
                          <input
                            type="text"
                            value={selectedSection.content.primaryBtnText || ''}
                            onChange={(e) => updateSelectedContent('primaryBtnText', e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[10.5px] font-bold text-slate-600 mb-1">Link URL</label>
                          <input
                            type="text"
                            value={selectedSection.content.primaryBtnUrl || ''}
                            onChange={(e) => updateSelectedContent('primaryBtnUrl', e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-mono"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[10.5px] font-bold text-slate-600 mb-1">Secondary Button</label>
                          <input
                            type="text"
                            value={selectedSection.content.secondaryBtnText || ''}
                            onChange={(e) => updateSelectedContent('secondaryBtnText', e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[10.5px] font-bold text-slate-600 mb-1">Link URL</label>
                          <input
                            type="text"
                            value={selectedSection.content.secondaryBtnUrl || ''}
                            onChange={(e) => updateSelectedContent('secondaryBtnUrl', e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-mono"
                          />
                        </div>
                      </div>
                    </>
                  )}

                  {/* Image Picker */}
                  {'image' in (selectedSection.content || {}) && (
                    <div className="space-y-1.5">
                      <label className="block text-[11px] font-bold text-slate-700">Banner / Section Image</label>
                      <div className="flex items-center gap-2">
                        <img
                          src={resolveImgUrl(selectedSection.content.image)}
                          alt="Preview"
                          className="w-16 h-12 rounded-lg object-cover border border-slate-200"
                        />
                        <button
                          type="button"
                          onClick={openMediaPicker}
                          className="flex-1 py-2 px-3 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-700"
                        >
                          Change Image
                        </button>
                      </div>
                      <input
                        type="text"
                        value={selectedSection.content.image || ''}
                        onChange={(e) => updateSelectedContent('image', e.target.value)}
                        placeholder="/chef-occasion.jpg or https://..."
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-[11px] font-mono"
                      />
                    </div>
                  )}

                  {/* Service Cards Array */}
                  {selectedSection.type === 'services' && Array.isArray(selectedSection.content?.cards) && (
                    <div className="space-y-2">
                      <label className="block text-[11px] font-bold text-slate-700">Service Cards</label>
                      {selectedSection.content.cards.map((card, ci) => (
                        <div key={ci} className="p-2.5 rounded-xl border border-slate-200 bg-slate-50 space-y-1.5">
                          <div className="flex justify-between items-center">
                            <span className="text-[10.5px] font-bold text-slate-600">Card #{ci + 1}</span>
                            <button
                              type="button"
                              onClick={() => updateSelectedContent('cards', selectedSection.content.cards.filter((_, i) => i !== ci))}
                              className="text-rose-500 text-xs font-bold"
                            >
                              Remove
                            </button>
                          </div>
                          <input
                            type="text"
                            value={card.title}
                            onChange={(e) => {
                              const next = [...selectedSection.content.cards];
                              next[ci] = { ...next[ci], title: e.target.value };
                              updateSelectedContent('cards', next);
                            }}
                            placeholder="Title"
                            className="w-full px-2 py-1 rounded border border-slate-200 text-xs bg-white font-bold"
                          />
                          <input
                            type="text"
                            value={card.description}
                            onChange={(e) => {
                              const next = [...selectedSection.content.cards];
                              next[ci] = { ...next[ci], description: e.target.value };
                              updateSelectedContent('cards', next);
                            }}
                            placeholder="Description"
                            className="w-full px-2 py-1 rounded border border-slate-200 text-xs bg-white"
                          />
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() => updateSelectedContent('cards', [...selectedSection.content.cards, { icon: '👨‍🍳', title: 'New Service', description: 'Service details', link: '/#services' }])}
                        className="w-full py-1.5 rounded-lg border border-dashed border-blue-300 text-blue-600 text-xs font-bold"
                      >
                        + Add Service Card
                      </button>
                    </div>
                  )}

                  {/* FAQs / Testimonials / Why Choose Us Items */}
                  {Array.isArray(selectedSection.content?.items) && (
                    <div className="space-y-2">
                      <label className="block text-[11px] font-bold text-slate-700">Items</label>
                      {selectedSection.content.items.map((it, ii) => (
                        <div key={ii} className="p-2.5 rounded-xl border border-slate-200 bg-slate-50 space-y-1.5">
                          <div className="flex justify-between items-center">
                            <span className="text-[10.5px] font-bold text-slate-600">Item #{ii + 1}</span>
                            <button
                              type="button"
                              onClick={() => updateSelectedContent('items', selectedSection.content.items.filter((_, i) => i !== ii))}
                              className="text-rose-500 text-xs font-bold"
                            >
                              Remove
                            </button>
                          </div>
                          {'question' in it ? (
                            <>
                              <input
                                type="text"
                                value={it.question}
                                onChange={(e) => {
                                  const next = [...selectedSection.content.items];
                                  next[ii] = { ...next[ii], question: e.target.value };
                                  updateSelectedContent('items', next);
                                }}
                                placeholder="Question"
                                className="w-full px-2 py-1 rounded border border-slate-200 text-xs bg-white font-bold"
                              />
                              <textarea
                                rows={2}
                                value={it.answer}
                                onChange={(e) => {
                                  const next = [...selectedSection.content.items];
                                  next[ii] = { ...next[ii], answer: e.target.value };
                                  updateSelectedContent('items', next);
                                }}
                                placeholder="Answer"
                                className="w-full px-2 py-1 rounded border border-slate-200 text-xs bg-white"
                              />
                            </>
                          ) : 'quote' in it ? (
                            <>
                              <input
                                type="text"
                                value={it.name}
                                onChange={(e) => {
                                  const next = [...selectedSection.content.items];
                                  next[ii] = { ...next[ii], name: e.target.value };
                                  updateSelectedContent('items', next);
                                }}
                                placeholder="Customer Name"
                                className="w-full px-2 py-1 rounded border border-slate-200 text-xs bg-white font-bold"
                              />
                              <textarea
                                rows={2}
                                value={it.quote}
                                onChange={(e) => {
                                  const next = [...selectedSection.content.items];
                                  next[ii] = { ...next[ii], quote: e.target.value };
                                  updateSelectedContent('items', next);
                                }}
                                placeholder="Review"
                                className="w-full px-2 py-1 rounded border border-slate-200 text-xs bg-white"
                              />
                            </>
                          ) : (
                            <>
                              <input
                                type="text"
                                value={it.title}
                                onChange={(e) => {
                                  const next = [...selectedSection.content.items];
                                  next[ii] = { ...next[ii], title: e.target.value };
                                  updateSelectedContent('items', next);
                                }}
                                placeholder="Title"
                                className="w-full px-2 py-1 rounded border border-slate-200 text-xs bg-white font-bold"
                              />
                              <input
                                type="text"
                                value={it.description}
                                onChange={(e) => {
                                  const next = [...selectedSection.content.items];
                                  next[ii] = { ...next[ii], description: e.target.value };
                                  updateSelectedContent('items', next);
                                }}
                                placeholder="Description"
                                className="w-full px-2 py-1 rounded border border-slate-200 text-xs bg-white"
                              />
                            </>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* CTA / Form Button */}
                  {'buttonText' in (selectedSection.content || {}) && (
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10.5px] font-bold text-slate-600 mb-1">Button Text</label>
                        <input
                          type="text"
                          value={selectedSection.content.buttonText || ''}
                          onChange={(e) => updateSelectedContent('buttonText', e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
                        />
                      </div>
                      {'buttonUrl' in (selectedSection.content || {}) && (
                        <div>
                          <label className="block text-[10.5px] font-bold text-slate-600 mb-1">Button URL</label>
                          <input
                            type="text"
                            value={selectedSection.content.buttonUrl || ''}
                            onChange={(e) => updateSelectedContent('buttonUrl', e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-mono"
                          />
                        </div>
                      )}
                    </div>
                  )}

                  {/* Video URL */}
                  {'videoUrl' in (selectedSection.content || {}) && (
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">YouTube / Video URL</label>
                      <input
                        type="text"
                        value={selectedSection.content.videoUrl || ''}
                        onChange={(e) => updateSelectedContent('videoUrl', e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-mono"
                      />
                    </div>
                  )}
                </div>
              )}

              {rightTab === 'design' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Background Color</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={selectedSection.design?.backgroundColor || '#ffffff'}
                        onChange={(e) => updateSelectedDesign('backgroundColor', e.target.value)}
                        className="w-9 h-9 rounded border border-slate-200 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={selectedSection.design?.backgroundColor || '#ffffff'}
                        onChange={(e) => updateSelectedDesign('backgroundColor', e.target.value)}
                        className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-mono"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Text Color</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={selectedSection.design?.textColor || '#0f172a'}
                        onChange={(e) => updateSelectedDesign('textColor', e.target.value)}
                        className="w-9 h-9 rounded border border-slate-200 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={selectedSection.design?.textColor || '#0f172a'}
                        onChange={(e) => updateSelectedDesign('textColor', e.target.value)}
                        className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-mono"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Padding Vertical</label>
                    <select
                      value={selectedSection.design?.paddingY || 'md'}
                      onChange={(e) => updateSelectedDesign('paddingY', e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white"
                    >
                      <option value="sm">Compact (Small)</option>
                      <option value="md">Standard (Medium)</option>
                      <option value="lg">Spacious (Large)</option>
                    </select>
                  </div>
                </div>
              )}

              {rightTab === 'advanced' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">HTML Anchor ID</label>
                    <input
                      type="text"
                      value={selectedSection.advanced?.anchorId || ''}
                      onChange={(e) => updateSelectedAdvanced('anchorId', e.target.value)}
                      placeholder="e.g. hero-section"
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Custom CSS Class</label>
                    <input
                      type="text"
                      value={selectedSection.advanced?.customClass || ''}
                      onChange={(e) => updateSelectedAdvanced('customClass', e.target.value)}
                      placeholder="e.g. shadow-lg"
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-mono"
                    />
                  </div>
                  <label className="flex items-center gap-2 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(selectedSection.advanced?.hideOnMobile)}
                      onChange={(e) => updateSelectedAdvanced('hideOnMobile', e.target.checked)}
                      className="accent-blue-600"
                    />
                    <span>Hide on Mobile</span>
                  </label>
                  <label className="flex items-center gap-2 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(selectedSection.advanced?.hideOnDesktop)}
                      onChange={(e) => updateSelectedAdvanced('hideOnDesktop', e.target.checked)}
                      className="accent-blue-600"
                    />
                    <span>Hide on Desktop</span>
                  </label>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* MEDIA PICKER MODAL */}
      {mediaModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={() => setMediaModalOpen(false)}>
          <div className="bg-white rounded-2xl max-w-2xl w-full p-5 space-y-4 max-h-[85vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-base font-extrabold text-slate-900">Select or Upload Image</h3>
              <button type="button" onClick={() => setMediaModalOpen(false)} className="text-slate-500 font-bold">✕</button>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Upload New Image</label>
              <input type="file" accept="image/*" onChange={handleUploadMediaFile} className="text-xs" />
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
              {['/chef-occasion.jpg', '/chef-occasion-female.jpg', '/india-map.png'].map((builtIn) => (
                <button
                  key={builtIn}
                  type="button"
                  onClick={() => {
                    updateSelectedContent('image', builtIn);
                    setMediaModalOpen(false);
                  }}
                  className="border rounded-xl overflow-hidden hover:ring-2 hover:ring-blue-600"
                >
                  <img src={builtIn} alt={builtIn} className="w-full h-24 object-cover" />
                </button>
              ))}
              {mediaItems.map((m) => (
                <button
                  key={m._id}
                  type="button"
                  onClick={() => {
                    updateSelectedContent('image', m.data?.url);
                    setMediaModalOpen(false);
                  }}
                  className="border rounded-xl overflow-hidden hover:ring-2 hover:ring-blue-600"
                >
                  <img src={resolveImgUrl(m.data?.url)} alt={m.name} className="w-full h-24 object-cover" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
