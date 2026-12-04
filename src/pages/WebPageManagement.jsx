import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import Swal from 'sweetalert2';
import {
  Plus, Search, Edit3, Trash2, Eye, Globe, FileText, MapPin,
  HelpCircle, LayoutTemplate, ArrowRightLeft, History, Settings,
  Image as ImageIcon, Menu, PanelTop, RotateCcw, Upload, Copy, Check
} from 'lucide-react';
import API_BASE_URL, { UPLOAD_BASE_URL } from '../apiConfig';

const getAuthHeaders = () => {
  const token = localStorage.getItem('adminToken');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const TAB_TITLES = {
  all: { title: 'All Web Pages', subtitle: 'Manage all published & draft dynamic website pages', icon: FileText },
  builder: { title: 'Page Builder (Sections)', subtitle: 'Select a page to open the visual Drag & Drop Page Builder', icon: LayoutTemplate },
  menus: { title: 'Menus & Navigation', subtitle: 'Configure website top navigation links & dropdown items', icon: Menu },
  'header-footer': { title: 'Header & Footer', subtitle: 'Customize global website header CTA, phone, email & footer text', icon: PanelTop },
  media: { title: 'Media Library', subtitle: 'Upload and manage images for dynamic pages & blogs', icon: ImageIcon },
  seo: { title: 'SEO Management', subtitle: 'Global SEO defaults and per-page meta tag overview', icon: Globe },
  blogs: { title: 'Blog Management', subtitle: 'Write, edit & publish SEO blog posts', icon: FileText },
  'city-pages': { title: 'City Pages Management', subtitle: 'Create city-specific hiring pages (e.g. /hire-cook-in-lucknow)', icon: MapPin },
  faqs: { title: 'FAQs Management', subtitle: 'Manage reusable frequently asked questions', icon: HelpCircle },
  templates: { title: 'Page Templates', subtitle: 'Manage reusable section templates for quick page creation', icon: LayoutTemplate },
  redirects: { title: 'Redirects (301 / 308)', subtitle: 'Manage permanent & temporary URL redirects', icon: ArrowRightLeft },
  revisions: { title: 'Revision History', subtitle: 'Inspect & restore previous versions of any web page', icon: History },
  settings: { title: 'Web Page Builder Settings', subtitle: 'Configure global CMS & page builder defaults', icon: Settings }
};

export default function WebPageManagement() {
  const navigate = useNavigate();
  const { section = 'all' } = useParams();
  const activeSection = TAB_TITLES[section] ? section : 'all';
  const meta = TAB_TITLES[activeSection];
  const HeaderIcon = meta.icon;

  const [loading, setLoading] = useState(false);
  const [pages, setPages] = useState([]);
  const [cmsItems, setCmsItems] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Revision History state
  const [selectedRevisionPageId, setSelectedRevisionPageId] = useState('');
  const [revisionsList, setRevisionsList] = useState([]);

  // Singleton Form States (Header/Footer, Global SEO, CMS Settings)
  const [headerFooter, setHeaderFooter] = useState({
    brandName: 'ZomoCook',
    phone: '+91 9696559848',
    email: 'support@zomocook.in',
    ctaText: 'Hire Staff Now',
    ctaUrl: '/#services',
    footerAbout: 'India\'s trusted platform for verified home cooks, commercial chefs & party hospitality staff.',
    copyright: '© 2026 ZomoCook. All rights reserved.'
  });

  const [globalSeo, setGlobalSeo] = useState({
    defaultMetaTitleSuffix: '| ZomoCook',
    defaultOgImage: '/chef-occasion.jpg',
    robotsTxtNote: 'Allow: /',
    googleVerificationCode: ''
  });

  const [cmsSettings, setCmsSettings] = useState({
    websiteBaseUrl: 'https://zomocook.in',
    defaultPageType: 'Service Page',
    defaultTemplate: 'Service Page Template',
    enableAutoRevisions: true
  });

  // Quick Add Forms for Menus, FAQs, Redirects
  const [newMenu, setNewMenu] = useState({ label: '', url: '', placement: 'header', order: 1 });
  const [newFaq, setNewFaq] = useState({ question: '', answer: '', category: 'General' });
  const [newRedirect, setNewRedirect] = useState({ fromSlug: '', toUrl: '', code: '301' });

  const websiteBase = window.location.hostname === 'localhost' ? 'http://localhost:3000' : 'https://zomocook.in';

  const loadData = async () => {
    setLoading(true);
    try {
      if (['all', 'builder', 'blogs', 'city-pages', 'seo', 'revisions'].includes(activeSection)) {
        const params = {};
        if (activeSection === 'blogs') params.pageType = 'Blog Post';
        if (activeSection === 'city-pages') params.pageType = 'City Page';
        if (statusFilter !== 'all') params.status = statusFilter;
        if (searchTerm.trim()) params.search = searchTerm.trim();

        const res = await axios.get(`${API_BASE_URL}/web-pages`, { params, headers: getAuthHeaders() });
        if (res.data?.success) {
          setPages(res.data.pages || []);
          if (activeSection === 'revisions' && res.data.pages?.length > 0 && !selectedRevisionPageId) {
            setSelectedRevisionPageId(res.data.pages[0]._id);
          }
        }
      } else {
        const kindMap = {
          menus: 'menu',
          'header-footer': 'header_footer',
          media: 'media',
          faqs: 'faq',
          templates: 'template',
          redirects: 'redirect',
          settings: 'cms_settings'
        };
        const kind = kindMap[activeSection];
        if (kind) {
          const res = await axios.get(`${API_BASE_URL}/web-pages/cms/${kind}`, { headers: getAuthHeaders() });
          if (res.data?.success) {
            const items = res.data.items || [];
            setCmsItems(items);
            if (activeSection === 'header-footer' && items[0]?.data) {
              setHeaderFooter(prev => ({ ...prev, ...items[0].data }));
            }
            if (activeSection === 'settings' && items[0]?.data) {
              setCmsSettings(prev => ({ ...prev, ...items[0].data }));
            }
          }
        }
      }

      if (activeSection === 'seo') {
        const seoRes = await axios.get(`${API_BASE_URL}/web-pages/cms/seo_global`, { headers: getAuthHeaders() });
        if (seoRes.data?.success && seoRes.data.item?.data) {
          setGlobalSeo(prev => ({ ...prev, ...seoRes.data.item.data }));
        } else if (seoRes.data?.items?.[0]?.data) {
          setGlobalSeo(prev => ({ ...prev, ...seoRes.data.items[0].data }));
        }
      }
    } catch (err) {
      console.error('WebPageManagement load error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [activeSection, statusFilter]);

  useEffect(() => {
    if (activeSection === 'revisions' && selectedRevisionPageId) {
      axios
        .get(`${API_BASE_URL}/web-pages/${selectedRevisionPageId}`, { headers: getAuthHeaders() })
        .then(res => {
          if (res.data?.success) {
            setRevisionsList([...(res.data.page?.revisions || [])].reverse());
          }
        })
        .catch(() => {});
    }
  }, [activeSection, selectedRevisionPageId]);

  const handleDeletePage = async (pageId, pageTitle) => {
    const confirm = await Swal.fire({
      icon: 'warning',
      title: 'Delete Page?',
      text: `Are you sure you want to delete "${pageTitle}"?`,
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      confirmButtonText: 'Yes, Delete'
    });
    if (!confirm.isConfirmed) return;
    try {
      await axios.delete(`${API_BASE_URL}/web-pages/${pageId}`, { headers: getAuthHeaders() });
      setPages(prev => prev.filter(p => p._id !== pageId));
      Swal.fire({ icon: 'success', title: 'Deleted!', timer: 1400, showConfirmButton: false });
    } catch (err) {
      Swal.fire('Error', err.message, 'error');
    }
  };

  const handleTogglePageStatus = async (page) => {
    const nextStatus = page.status === 'Published' ? 'Draft' : 'Published';
    try {
      const res = await axios.put(
        `${API_BASE_URL}/web-pages/${page._id}`,
        { status: nextStatus, revisionNote: `Changed status to ${nextStatus}` },
        { headers: getAuthHeaders() }
      );
      if (res.data?.success) {
        setPages(prev => prev.map(p => p._id === page._id ? { ...p, status: nextStatus } : p));
      }
    } catch (err) {
      Swal.fire('Error', err.message, 'error');
    }
  };

  const handleSaveSingleton = async (kind, dataObj) => {
    try {
      await axios.post(
        `${API_BASE_URL}/web-pages/cms/${kind}`,
        { name: kind, data: dataObj },
        { headers: getAuthHeaders() }
      );
      Swal.fire({ icon: 'success', title: 'Saved!', timer: 1400, showConfirmButton: false });
    } catch (err) {
      Swal.fire('Error', err.message, 'error');
    }
  };

  const handleCreateCmsItem = async (kind, name, dataObj, resetFn) => {
    try {
      const res = await axios.post(
        `${API_BASE_URL}/web-pages/cms/${kind}`,
        { name, data: dataObj, status: 'active' },
        { headers: getAuthHeaders() }
      );
      if (res.data?.success) {
        setCmsItems(prev => [res.data.item, ...prev]);
        if (resetFn) resetFn();
        Swal.fire({ icon: 'success', title: 'Added!', timer: 1200, showConfirmButton: false });
      }
    } catch (err) {
      Swal.fire('Error', err.message, 'error');
    }
  };

  const handleDeleteCmsItem = async (itemId) => {
    try {
      await axios.delete(`${API_BASE_URL}/web-pages/cms/item/${itemId}`, { headers: getAuthHeaders() });
      setCmsItems(prev => prev.filter(i => i._id !== itemId));
    } catch (err) {
      Swal.fire('Error', err.message, 'error');
    }
  };

  const handleMediaUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    fd.append('name', file.name);
    try {
      const res = await axios.post(`${API_BASE_URL}/web-pages/cms/media`, fd, {
        headers: { ...getAuthHeaders(), 'Content-Type': 'multipart/form-data' }
      });
      if (res.data?.success) {
        setCmsItems(prev => [res.data.item, ...prev]);
        Swal.fire({ icon: 'success', title: 'Uploaded!', timer: 1300, showConfirmButton: false });
      }
    } catch (err) {
      Swal.fire('Upload Failed', err.message, 'error');
    }
  };

  const handleRestoreRevision = async (version) => {
    if (!selectedRevisionPageId) return;
    try {
      const res = await axios.post(
        `${API_BASE_URL}/web-pages/${selectedRevisionPageId}/restore/${version}`,
        {},
        { headers: getAuthHeaders() }
      );
      if (res.data?.success) {
        setRevisionsList([...(res.data.page?.revisions || [])].reverse());
        Swal.fire('Restored!', `Page restored to Version v${version}.`, 'success');
      }
    } catch (err) {
      Swal.fire('Restore Failed', err.message, 'error');
    }
  };

  const newPagePath =
    activeSection === 'blogs'
      ? '/web-pages/add?type=Blog%20Post'
      : activeSection === 'city-pages'
      ? '/web-pages/add?type=City%20Page'
      : '/web-pages/add';

  return (
    <div className="space-y-5">
      {/* HEADER */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <HeaderIcon className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold text-slate-900">{meta.title}</h1>
            <p className="text-xs text-slate-500">{meta.subtitle}</p>
          </div>
        </div>

        {['all', 'builder', 'blogs', 'city-pages'].includes(activeSection) && (
          <button
            type="button"
            onClick={() => navigate(newPagePath)}
            className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>
              {activeSection === 'blogs'
                ? 'Add Blog Post'
                : activeSection === 'city-pages'
                ? 'Add City Page'
                : 'Add New Page'}
            </span>
          </button>
        )}
      </div>

      {/* PAGES TABLE VIEW (all, builder, blogs, city-pages) */}
      {['all', 'builder', 'blogs', 'city-pages'].includes(activeSection) && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[220px] max-w-sm">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && loadData()}
                placeholder="Search by title or slug..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="flex items-center gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold bg-white"
              >
                <option value="all">All Status</option>
                <option value="Published">Published</option>
                <option value="Draft">Draft</option>
              </select>
              <button
                type="button"
                onClick={loadData}
                className="px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold"
              >
                Refresh
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase text-[11px]">
                <tr>
                  <th className="px-4 py-3 font-extrabold">Page Title</th>
                  <th className="px-4 py-3 font-extrabold">URL Slug</th>
                  <th className="px-4 py-3 font-extrabold">Type</th>
                  <th className="px-4 py-3 font-extrabold">Sections</th>
                  <th className="px-4 py-3 font-extrabold">Status</th>
                  <th className="px-4 py-3 font-extrabold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-400">Loading pages...</td>
                  </tr>
                ) : pages.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-500">
                      No pages found. Click &ldquo;Add New Page&rdquo; to build your first dynamic page!
                    </td>
                  </tr>
                ) : (
                  pages.map((p) => (
                    <tr key={p._id} className="hover:bg-slate-50/60">
                      <td className="px-4 py-3 font-bold text-slate-900">{p.title}</td>
                      <td className="px-4 py-3 font-mono text-blue-700">/{p.slug}</td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-semibold">
                          {p.pageType}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-600">{p.sections?.length || 0} blocks</td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => handleTogglePageStatus(p)}
                          className={`px-2.5 py-1 rounded-full font-bold text-[11px] ${
                            p.status === 'Published'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {p.status}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-right space-x-1.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => window.open(`${websiteBase}/${p.slug}?preview=true`, '_blank')}
                          className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600"
                          title="Preview"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => navigate(`/web-pages/edit/${p._id}`)}
                          className="p-1.5 rounded-lg border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-700"
                          title="Open in Page Builder"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeletePage(p._id, p.title)}
                          className="p-1.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-600"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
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

      {/* MENUS & NAVIGATION */}
      {activeSection === 'menus' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            <h3 className="text-sm font-extrabold text-slate-900">Add Menu Item</h3>
            <input
              type="text"
              value={newMenu.label}
              onChange={(e) => setNewMenu({ ...newMenu, label: e.target.value })}
              placeholder="Label (e.g. Hire in Lucknow)"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
            <input
              type="text"
              value={newMenu.url}
              onChange={(e) => setNewMenu({ ...newMenu, url: e.target.value })}
              placeholder="URL (e.g. /hire-cook-in-lucknow)"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono"
            />
            <select
              value={newMenu.placement}
              onChange={(e) => setNewMenu({ ...newMenu, placement: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
            >
              <option value="header">Header Navbar</option>
              <option value="footer">Footer Links</option>
            </select>
            <button
              type="button"
              onClick={() => newMenu.label && newMenu.url && handleCreateCmsItem('menu', newMenu.label, newMenu, () => setNewMenu({ label: '', url: '', placement: 'header', order: 1 }))}
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs"
            >
              + Add Menu Link
            </button>
          </div>

          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-4 space-y-2">
            <h3 className="text-sm font-extrabold text-slate-900 mb-2">Active Navigation Items</h3>
            {cmsItems.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">No custom menu items added yet.</p>
            ) : (
              cmsItems.map(m => (
                <div key={m._id} className="p-3 rounded-xl border border-slate-200 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-extrabold text-slate-900">{m.data?.label || m.name}</div>
                    <div className="text-[11px] font-mono text-blue-600">{m.data?.url} • <span className="uppercase">{m.data?.placement}</span></div>
                  </div>
                  <button type="button" onClick={() => handleDeleteCmsItem(m._id)} className="text-rose-500 p-1.5 hover:bg-rose-50 rounded-lg">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* HEADER & FOOTER */}
      {activeSection === 'header-footer' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 max-w-3xl">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Brand Name</label>
              <input type="text" value={headerFooter.brandName} onChange={(e) => setHeaderFooter({ ...headerFooter, brandName: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Support Phone</label>
              <input type="text" value={headerFooter.phone} onChange={(e) => setHeaderFooter({ ...headerFooter, phone: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Support Email</label>
              <input type="text" value={headerFooter.email} onChange={(e) => setHeaderFooter({ ...headerFooter, email: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Header CTA Button Text</label>
              <input type="text" value={headerFooter.ctaText} onChange={(e) => setHeaderFooter({ ...headerFooter, ctaText: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Footer About Description</label>
            <textarea rows={3} value={headerFooter.footerAbout} onChange={(e) => setHeaderFooter({ ...headerFooter, footerAbout: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Copyright Text</label>
            <input type="text" value={headerFooter.copyright} onChange={(e) => setHeaderFooter({ ...headerFooter, copyright: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
          </div>
          <button
            type="button"
            onClick={() => handleSaveSingleton('header_footer', headerFooter)}
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs"
          >
            Save Header &amp; Footer
          </button>
        </div>
      )}

      {/* MEDIA LIBRARY */}
      {activeSection === 'media' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <div className="flex items-center justify-between border-b pb-3">
            <h3 className="text-sm font-extrabold text-slate-900">Uploaded Images ({cmsItems.length})</h3>
            <label className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Image</span>
              <input type="file" accept="image/*" onChange={handleMediaUpload} className="hidden" />
            </label>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
            {cmsItems.map(m => (
              <div key={m._id} className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50 flex flex-col">
                <img src={`${UPLOAD_BASE_URL}${m.data?.url}`} alt={m.name} className="w-full h-28 object-cover" />
                <div className="p-2 flex items-center justify-between gap-1 text-[10.5px]">
                  <span className="truncate font-semibold text-slate-700">{m.name}</span>
                  <button type="button" onClick={() => handleDeleteCmsItem(m._id)} className="text-rose-500 hover:text-rose-700">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* FAQS MANAGEMENT */}
      {activeSection === 'faqs' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            <h3 className="text-sm font-extrabold text-slate-900">Add New FAQ</h3>
            <input
              type="text"
              value={newFaq.question}
              onChange={(e) => setNewFaq({ ...newFaq, question: e.target.value })}
              placeholder="Question"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold"
            />
            <textarea
              rows={3}
              value={newFaq.answer}
              onChange={(e) => setNewFaq({ ...newFaq, answer: e.target.value })}
              placeholder="Answer"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
            <button
              type="button"
              onClick={() => newFaq.question && newFaq.answer && handleCreateCmsItem('faq', newFaq.question, newFaq, () => setNewFaq({ question: '', answer: '', category: 'General' }))}
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs"
            >
              + Add FAQ
            </button>
          </div>
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5">
            <h3 className="text-sm font-extrabold text-slate-900">FAQs List</h3>
            {cmsItems.map(f => (
              <div key={f._id} className="p-3 rounded-xl border border-slate-200 flex items-start justify-between gap-3">
                <div>
                  <div className="text-xs font-extrabold text-slate-900">{f.data?.question || f.name}</div>
                  <p className="text-xs text-slate-600 mt-1">{f.data?.answer}</p>
                </div>
                <button type="button" onClick={() => handleDeleteCmsItem(f._id)} className="text-rose-500 p-1"><Trash2 className="w-4 h-4" /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* PAGE TEMPLATES */}
      {activeSection === 'templates' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {cmsItems.map(tpl => (
            <div key={tpl._id} className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5 shadow-2xs">
              <div className="text-sm font-extrabold text-slate-900">{tpl.name}</div>
              <p className="text-xs text-slate-500">{tpl.data?.description}</p>
              <div className="text-[11px] font-bold text-blue-600">{tpl.data?.sections?.length || 0} Pre-configured Sections</div>
              <button
                type="button"
                onClick={() => navigate('/web-pages/add')}
                className="w-full py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs"
              >
                Use Template
              </button>
            </div>
          ))}
        </div>
      )}

      {/* REDIRECTS (301 / 308) */}
      {activeSection === 'redirects' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            <h3 className="text-sm font-extrabold text-slate-900">Add Redirect Rule</h3>
            <input
              type="text"
              value={newRedirect.fromSlug}
              onChange={(e) => setNewRedirect({ ...newRedirect, fromSlug: e.target.value })}
              placeholder="From Slug (e.g. /old-cook-page)"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono"
            />
            <input
              type="text"
              value={newRedirect.toUrl}
              onChange={(e) => setNewRedirect({ ...newRedirect, toUrl: e.target.value })}
              placeholder="To URL (e.g. /hire-cook-in-lucknow)"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono"
            />
            <select
              value={newRedirect.code}
              onChange={(e) => setNewRedirect({ ...newRedirect, code: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
            >
              <option value="301">301 (Permanent Redirect)</option>
              <option value="308">308 (Permanent Preserve Method)</option>
            </select>
            <button
              type="button"
              onClick={() => newRedirect.fromSlug && newRedirect.toUrl && handleCreateCmsItem('redirect', `${newRedirect.fromSlug} -> ${newRedirect.toUrl}`, newRedirect, () => setNewRedirect({ fromSlug: '', toUrl: '', code: '301' }))}
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs"
            >
              + Add Redirect
            </button>
          </div>
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-4 space-y-2">
            <h3 className="text-sm font-extrabold text-slate-900">Active Redirects</h3>
            {cmsItems.map(r => (
              <div key={r._id} className="p-3 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
                <div className="font-mono">
                  <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-bold mr-2">{r.data?.code || 301}</span>
                  <span className="text-slate-700">/{r.data?.fromSlug}</span> → <span className="text-emerald-700 font-bold">{r.data?.toUrl}</span>
                </div>
                <button type="button" onClick={() => handleDeleteCmsItem(r._id)} className="text-rose-500 p-1"><Trash2 className="w-4 h-4" /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SEO MANAGEMENT */}
      {activeSection === 'seo' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 max-w-2xl">
            <h3 className="text-sm font-extrabold text-slate-900">Global SEO Defaults</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Meta Title Suffix</label>
                <input type="text" value={globalSeo.defaultMetaTitleSuffix} onChange={(e) => setGlobalSeo({ ...globalSeo, defaultMetaTitleSuffix: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Google Verification Code</label>
                <input type="text" value={globalSeo.googleVerificationCode} onChange={(e) => setGlobalSeo({ ...globalSeo, googleVerificationCode: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
              </div>
            </div>
            <button type="button" onClick={() => handleSaveSingleton('seo_global', globalSeo)} className="px-4 py-2 rounded-xl bg-blue-600 text-white font-bold text-xs">
              Save Global SEO
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-4">
            <h3 className="text-sm font-extrabold text-slate-900 mb-3">Page-Level SEO Overview</h3>
            <div className="space-y-2">
              {pages.map(p => (
                <div key={p._id} className="p-3 rounded-xl border border-slate-200 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-slate-900">{p.seo?.metaTitle || p.title}</div>
                    <div className="text-[11px] font-mono text-emerald-700">https://zomocook.in/{p.slug}</div>
                    <div className="text-[11px] text-slate-500 truncate">{p.seo?.metaDescription || 'No meta description'}</div>
                  </div>
                  <button type="button" onClick={() => navigate(`/web-pages/edit/${p._id}`)} className="px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 text-xs font-bold shrink-0">
                    Edit SEO
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* REVISION HISTORY */}
      {activeSection === 'revisions' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Select Page</label>
              <select
                value={selectedRevisionPageId}
                onChange={(e) => setSelectedRevisionPageId(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold bg-white min-w-[260px]"
              >
                {pages.map(p => (
                  <option key={p._id} value={p._id}>{p.title} (/{p.slug})</option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            {revisionsList.length === 0 ? (
              <p className="text-xs text-slate-400 py-4">No revision history found for this page.</p>
            ) : (
              revisionsList.map((rev) => (
                <div key={rev.version} className="p-3 rounded-xl border border-slate-200 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-extrabold text-slate-900">
                      Version v{rev.version} — <span className="text-blue-600">{rev.note || 'Saved'}</span>
                    </div>
                    <div className="text-[11px] text-slate-500">
                      By {rev.savedBy} • {new Date(rev.savedAt).toLocaleString()} • {rev.sections?.length || 0} sections
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRestoreRevision(rev.version)}
                    className="px-3 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-bold text-xs flex items-center gap-1"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Restore
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* CMS SETTINGS */}
      {activeSection === 'settings' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 max-w-2xl">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Live Website Base URL</label>
            <input type="text" value={cmsSettings.websiteBaseUrl} onChange={(e) => setCmsSettings({ ...cmsSettings, websiteBaseUrl: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Default Page Type</label>
              <select value={cmsSettings.defaultPageType} onChange={(e) => setCmsSettings({ ...cmsSettings, defaultPageType: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white">
                <option>Service Page</option>
                <option>City Page</option>
                <option>Landing Page</option>
                <option>Blog Post</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Default Template</label>
              <input type="text" value={cmsSettings.defaultTemplate} onChange={(e) => setCmsSettings({ ...cmsSettings, defaultTemplate: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
            </div>
          </div>
          <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
            <input type="checkbox" checked={cmsSettings.enableAutoRevisions} onChange={(e) => setCmsSettings({ ...cmsSettings, enableAutoRevisions: e.target.checked })} className="accent-blue-600" />
            <span>Automatically save Revision History on every draft/publish</span>
          </label>
          <button type="button" onClick={() => handleSaveSingleton('cms_settings', cmsSettings)} className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs">
            Save Builder Settings
          </button>
        </div>
      )}
    </div>
  );
}
