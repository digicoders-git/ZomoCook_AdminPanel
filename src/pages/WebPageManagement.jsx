import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import Swal from 'sweetalert2';
import {
  Box, Flex, Grid, GridItem, Heading, Text, Button, Input, Select, Textarea,
  Table, Thead, Tbody, Tr, Th, Td, TableContainer, Badge, IconButton,
  HStack, VStack, Checkbox, SimpleGrid, Image, Spinner, Card, CardBody
} from '@chakra-ui/react';
import {
  Plus, Search, Edit3, Trash2, Eye, Globe, FileText, MapPin,
  HelpCircle, LayoutTemplate, ArrowRightLeft, History, Settings,
  Image as ImageIcon, Menu, PanelTop, RotateCcw, Upload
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
  const [apiError, setApiError] = useState('');
  const [pages, setPages] = useState([]);
  const [cmsItems, setCmsItems] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [selectedRevisionPageId, setSelectedRevisionPageId] = useState('');
  const [revisionsList, setRevisionsList] = useState([]);

  const [headerFooter, setHeaderFooter] = useState({
    brandName: 'ZomoCook',
    phone: '+91 9696559848',
    email: 'support@zomocook.in',
    ctaText: 'Hire Staff Now',
    ctaUrl: '/#services',
    footerAbout: "India's trusted platform for verified home cooks, commercial chefs & party hospitality staff.",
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

  const [newMenu, setNewMenu] = useState({ label: '', url: '', placement: 'header', order: 1 });
  const [newFaq, setNewFaq] = useState({ question: '', answer: '', category: 'General' });
  const [newRedirect, setNewRedirect] = useState({ fromSlug: '', toUrl: '', code: '301' });

  const websiteBase = window.location.hostname === 'localhost' ? 'http://localhost:3000' : 'https://zomocook.in';

  const loadData = async () => {
    setLoading(true);
    setApiError('');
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
        if (seoRes.data?.success && seoRes.data.items?.[0]?.data) {
          setGlobalSeo(prev => ({ ...prev, ...seoRes.data.items[0].data }));
        }
      }
    } catch (err) {
      console.error('WebPageManagement load error:', err);
      setApiError(err.response?.status === 404
        ? 'Backend CMS API (/api/web-pages) not live yet — please deploy/restart ZomoCook_Backend.'
        : (err.response?.data?.message || err.message));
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
    <Box p={{ base: 2, md: 4 }}>
      {/* HEADER CARD */}
      <Flex
        bg="white"
        border="1px solid"
        borderColor="gray.200"
        borderRadius="2xl"
        p={5}
        mb={5}
        justify="space-between"
        align="center"
        wrap="wrap"
        gap={3}
        boxShadow="sm"
      >
        <HStack spacing={3}>
          <Flex w={11} h={11} borderRadius="xl" bg="blue.50" color="blue.600" align="center" justify="center">
            <HeaderIcon size={22} />
          </Flex>
          <Box>
            <Heading size="md" color="gray.800">{meta.title}</Heading>
            <Text fontSize="xs" color="gray.500" mt={0.5}>{meta.subtitle}</Text>
          </Box>
        </HStack>

        {['all', 'builder', 'blogs', 'city-pages'].includes(activeSection) && (
          <Button
            leftIcon={<Plus size={16} />}
            colorScheme="blue"
            size="sm"
            borderRadius="xl"
            px={5}
            onClick={() => navigate(newPagePath)}
          >
            {activeSection === 'blogs'
              ? 'Add Blog Post'
              : activeSection === 'city-pages'
              ? 'Add City Page'
              : 'Add New Page'}
          </Button>
        )}
      </Flex>

      {apiError && (
        <Box bg="orange.50" border="1px solid" borderColor="orange.200" color="orange.800" p={3} borderRadius="xl" mb={4} fontSize="xs" fontWeight="600">
          ⚠️ {apiError}
        </Box>
      )}

      {/* PAGES TABLE VIEW */}
      {['all', 'builder', 'blogs', 'city-pages'].includes(activeSection) && (
        <Box bg="white" border="1px solid" borderColor="gray.200" borderRadius="2xl" boxShadow="sm" overflow="hidden">
          <Flex p={4} borderBottom="1px solid" borderColor="gray.100" justify="space-between" align="center" wrap="wrap" gap={3}>
            <Flex position="relative" maxW="320px" flex="1">
              <Box position="absolute" left={3} top="50%" transform="translateY(-50%)" color="gray.400" zIndex={2}>
                <Search size={15} />
              </Box>
              <Input
                pl={9}
                size="sm"
                borderRadius="xl"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && loadData()}
                placeholder="Search by title or slug..."
              />
            </Flex>

            <HStack spacing={2}>
              <Select
                size="sm"
                borderRadius="xl"
                w="140px"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">All Status</option>
                <option value="Published">Published</option>
                <option value="Draft">Draft</option>
              </Select>
              <Button size="sm" variant="outline" borderRadius="xl" onClick={loadData}>
                Refresh
              </Button>
            </HStack>
          </Flex>

          <TableContainer>
            <Table variant="simple" size="sm">
              <Thead bg="gray.50">
                <Tr>
                  <Th py={3}>Page Title</Th>
                  <Th>URL Slug</Th>
                  <Th>Type</Th>
                  <Th>Sections</Th>
                  <Th>Status</Th>
                  <Th isNumeric>Actions</Th>
                </Tr>
              </Thead>
              <Tbody>
                {loading ? (
                  <Tr>
                    <Td colSpan={6} textAlign="center" py={10}>
                      <Spinner size="sm" color="blue.500" mr={2} /> Loading pages...
                    </Td>
                  </Tr>
                ) : pages.length === 0 ? (
                  <Tr>
                    <Td colSpan={6} textAlign="center" py={10} color="gray.500">
                      No pages found. Click &ldquo;Add New Page&rdquo; to build your first dynamic page!
                    </Td>
                  </Tr>
                ) : (
                  pages.map((p) => (
                    <Tr key={p._id} _hover={{ bg: 'gray.50' }}>
                      <Td fontWeight="700" color="gray.800">{p.title}</Td>
                      <Td fontFamily="mono" fontSize="xs" color="blue.600">/{p.slug}</Td>
                      <Td>
                        <Badge colorScheme="purple" borderRadius="md" px={2} py={0.5} fontSize="10px">
                          {p.pageType}
                        </Badge>
                      </Td>
                      <Td fontSize="xs" color="gray.600" fontWeight="600">{p.sections?.length || 0} blocks</Td>
                      <Td>
                        <Badge
                          cursor="pointer"
                          onClick={() => handleTogglePageStatus(p)}
                          colorScheme={p.status === 'Published' ? 'green' : 'yellow'}
                          borderRadius="full"
                          px={2.5}
                          py={0.5}
                          fontSize="10px"
                        >
                          {p.status}
                        </Badge>
                      </Td>
                      <Td isNumeric>
                        <HStack spacing={1.5} justify="flex-end">
                          <IconButton
                            aria-label="Preview"
                            icon={<Eye size={14} />}
                            size="xs"
                            variant="outline"
                            onClick={() => window.open(`${websiteBase}/${p.slug}?preview=true`, '_blank')}
                          />
                          <IconButton
                            aria-label="Edit"
                            icon={<Edit3 size={14} />}
                            size="xs"
                            colorScheme="blue"
                            variant="subtle"
                            bg="blue.50"
                            color="blue.600"
                            onClick={() => navigate(`/web-pages/edit/${p._id}`)}
                          />
                          <IconButton
                            aria-label="Delete"
                            icon={<Trash2 size={14} />}
                            size="xs"
                            colorScheme="red"
                            variant="subtle"
                            bg="red.50"
                            color="red.600"
                            onClick={() => handleDeletePage(p._id, p.title)}
                          />
                        </HStack>
                      </Td>
                    </Tr>
                  ))
                )}
              </Tbody>
            </Table>
          </TableContainer>
        </Box>
      )}

      {/* MENUS & NAVIGATION */}
      {activeSection === 'menus' && (
        <Grid templateColumns={{ base: '1fr', lg: '1fr 2fr' }} gap={5}>
          <Box bg="white" border="1px solid" borderColor="gray.200" borderRadius="2xl" p={5} boxShadow="sm">
            <Heading size="xs" mb={3}>Add Menu Item</Heading>
            <VStack spacing={3} align="stretch">
              <Input size="sm" borderRadius="xl" value={newMenu.label} onChange={(e) => setNewMenu({ ...newMenu, label: e.target.value })} placeholder="Label (e.g. Hire in Lucknow)" />
              <Input size="sm" borderRadius="xl" fontFamily="mono" value={newMenu.url} onChange={(e) => setNewMenu({ ...newMenu, url: e.target.value })} placeholder="URL (e.g. /hire-cook-in-lucknow)" />
              <Select size="sm" borderRadius="xl" value={newMenu.placement} onChange={(e) => setNewMenu({ ...newMenu, placement: e.target.value })}>
                <option value="header">Header Navbar</option>
                <option value="footer">Footer Links</option>
              </Select>
              <Button size="sm" colorScheme="blue" borderRadius="xl" onClick={() => newMenu.label && newMenu.url && handleCreateCmsItem('menu', newMenu.label, newMenu, () => setNewMenu({ label: '', url: '', placement: 'header', order: 1 }))}>
                + Add Menu Link
              </Button>
            </VStack>
          </Box>

          <Box bg="white" border="1px solid" borderColor="gray.200" borderRadius="2xl" p={5} boxShadow="sm">
            <Heading size="xs" mb={3}>Active Navigation Items</Heading>
            <VStack spacing={2} align="stretch">
              {cmsItems.length === 0 ? (
                <Text fontSize="xs" color="gray.400" py={6} textAlign="center">No custom menu items added yet.</Text>
              ) : (
                cmsItems.map(m => (
                  <Flex key={m._id} p={3} border="1px solid" borderColor="gray.200" borderRadius="xl" justify="space-between" align="center">
                    <Box>
                      <Text fontSize="xs" fontWeight="700">{m.data?.label || m.name}</Text>
                      <Text fontSize="11px" fontFamily="mono" color="blue.600">{m.data?.url} • {(m.data?.placement || '').toUpperCase()}</Text>
                    </Box>
                    <IconButton aria-label="Delete" icon={<Trash2 size={15} />} size="xs" colorScheme="red" variant="ghost" onClick={() => handleDeleteCmsItem(m._id)} />
                  </Flex>
                ))
              )}
            </VStack>
          </Box>
        </Grid>
      )}

      {/* HEADER & FOOTER */}
      {activeSection === 'header-footer' && (
        <Box bg="white" border="1px solid" borderColor="gray.200" borderRadius="2xl" p={5} maxW="750px" boxShadow="sm">
          <SimpleGrid columns={{ base: 1, sm: 2 }} spacing={4} mb={4}>
            <Box>
              <Text fontSize="xs" fontWeight="700" mb={1}>Brand Name</Text>
              <Input size="sm" borderRadius="xl" value={headerFooter.brandName} onChange={(e) => setHeaderFooter({ ...headerFooter, brandName: e.target.value })} />
            </Box>
            <Box>
              <Text fontSize="xs" fontWeight="700" mb={1}>Support Phone</Text>
              <Input size="sm" borderRadius="xl" value={headerFooter.phone} onChange={(e) => setHeaderFooter({ ...headerFooter, phone: e.target.value })} />
            </Box>
            <Box>
              <Text fontSize="xs" fontWeight="700" mb={1}>Support Email</Text>
              <Input size="sm" borderRadius="xl" value={headerFooter.email} onChange={(e) => setHeaderFooter({ ...headerFooter, email: e.target.value })} />
            </Box>
            <Box>
              <Text fontSize="xs" fontWeight="700" mb={1}>Header CTA Button Text</Text>
              <Input size="sm" borderRadius="xl" value={headerFooter.ctaText} onChange={(e) => setHeaderFooter({ ...headerFooter, ctaText: e.target.value })} />
            </Box>
          </SimpleGrid>
          <Box mb={4}>
            <Text fontSize="xs" fontWeight="700" mb={1}>Footer About Description</Text>
            <Textarea size="sm" borderRadius="xl" rows={3} value={headerFooter.footerAbout} onChange={(e) => setHeaderFooter({ ...headerFooter, footerAbout: e.target.value })} />
          </Box>
          <Box mb={4}>
            <Text fontSize="xs" fontWeight="700" mb={1}>Copyright Text</Text>
            <Input size="sm" borderRadius="xl" value={headerFooter.copyright} onChange={(e) => setHeaderFooter({ ...headerFooter, copyright: e.target.value })} />
          </Box>
          <Button size="sm" colorScheme="blue" borderRadius="xl" onClick={() => handleSaveSingleton('header_footer', headerFooter)}>
            Save Header &amp; Footer
          </Button>
        </Box>
      )}

      {/* MEDIA LIBRARY */}
      {activeSection === 'media' && (
        <Box bg="white" border="1px solid" borderColor="gray.200" borderRadius="2xl" p={5} boxShadow="sm">
          <Flex justify="space-between" align="center" borderBottom="1px solid" borderColor="gray.100" pb={3} mb={4}>
            <Heading size="xs">Uploaded Images ({cmsItems.length})</Heading>
            <Button as="label" size="sm" colorScheme="blue" borderRadius="xl" leftIcon={<Upload size={14} />} cursor="pointer">
              Upload Image
              <input type="file" accept="image/*" onChange={handleMediaUpload} style={{ display: 'none' }} />
            </Button>
          </Flex>
          <SimpleGrid columns={{ base: 2, sm: 3, md: 5 }} spacing={3}>
            {cmsItems.map(m => (
              <Box key={m._id} border="1px solid" borderColor="gray.200" borderRadius="xl" overflow="hidden" bg="gray.50">
                <Image src={`${UPLOAD_BASE_URL}${m.data?.url}`} alt={m.name} w="full" h="110px" objectFit="cover" />
                <Flex p={2} justify="space-between" align="center">
                  <Text fontSize="11px" fontWeight="600" noOfLines={1}>{m.name}</Text>
                  <IconButton aria-label="Delete" icon={<Trash2 size={13} />} size="xs" colorScheme="red" variant="ghost" onClick={() => handleDeleteCmsItem(m._id)} />
                </Flex>
              </Box>
            ))}
          </SimpleGrid>
        </Box>
      )}

      {/* FAQS MANAGEMENT */}
      {activeSection === 'faqs' && (
        <Grid templateColumns={{ base: '1fr', lg: '1fr 2fr' }} gap={5}>
          <Box bg="white" border="1px solid" borderColor="gray.200" borderRadius="2xl" p={5} boxShadow="sm">
            <Heading size="xs" mb={3}>Add New FAQ</Heading>
            <VStack spacing={3} align="stretch">
              <Input size="sm" borderRadius="xl" value={newFaq.question} onChange={(e) => setNewFaq({ ...newFaq, question: e.target.value })} placeholder="Question" />
              <Textarea size="sm" borderRadius="xl" rows={3} value={newFaq.answer} onChange={(e) => setNewFaq({ ...newFaq, answer: e.target.value })} placeholder="Answer" />
              <Button size="sm" colorScheme="blue" borderRadius="xl" onClick={() => newFaq.question && newFaq.answer && handleCreateCmsItem('faq', newFaq.question, newFaq, () => setNewFaq({ question: '', answer: '', category: 'General' }))}>
                + Add FAQ
              </Button>
            </VStack>
          </Box>
          <Box bg="white" border="1px solid" borderColor="gray.200" borderRadius="2xl" p={5} boxShadow="sm">
            <Heading size="xs" mb={3}>FAQs List</Heading>
            <VStack spacing={2.5} align="stretch">
              {cmsItems.map(f => (
                <Flex key={f._id} p={3} border="1px solid" borderColor="gray.200" borderRadius="xl" justify="space-between" align="start" gap={3}>
                  <Box>
                    <Text fontSize="xs" fontWeight="800">{f.data?.question || f.name}</Text>
                    <Text fontSize="xs" color="gray.600" mt={1}>{f.data?.answer}</Text>
                  </Box>
                  <IconButton aria-label="Delete" icon={<Trash2 size={14} />} size="xs" colorScheme="red" variant="ghost" onClick={() => handleDeleteCmsItem(f._id)} />
                </Flex>
              ))}
            </VStack>
          </Box>
        </Grid>
      )}

      {/* PAGE TEMPLATES */}
      {activeSection === 'templates' && (
        <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={4}>
          {cmsItems.map(tpl => (
            <Card key={tpl._id} borderRadius="2xl" border="1px solid" borderColor="gray.200" boxShadow="sm">
              <CardBody>
                <Heading size="xs" mb={1.5}>{tpl.name}</Heading>
                <Text fontSize="xs" color="gray.500" mb={2}>{tpl.data?.description}</Text>
                <Badge colorScheme="blue" mb={3}>{tpl.data?.sections?.length || 0} Pre-configured Sections</Badge>
                <Button w="full" size="sm" colorScheme="blue" borderRadius="xl" onClick={() => navigate('/web-pages/add')}>
                  Use Template
                </Button>
              </CardBody>
            </Card>
          ))}
        </SimpleGrid>
      )}

      {/* REDIRECTS (301 / 308) */}
      {activeSection === 'redirects' && (
        <Grid templateColumns={{ base: '1fr', lg: '1fr 2fr' }} gap={5}>
          <Box bg="white" border="1px solid" borderColor="gray.200" borderRadius="2xl" p={5} boxShadow="sm">
            <Heading size="xs" mb={3}>Add Redirect Rule</Heading>
            <VStack spacing={3} align="stretch">
              <Input size="sm" borderRadius="xl" fontFamily="mono" value={newRedirect.fromSlug} onChange={(e) => setNewRedirect({ ...newRedirect, fromSlug: e.target.value })} placeholder="From Slug (e.g. /old-cook-page)" />
              <Input size="sm" borderRadius="xl" fontFamily="mono" value={newRedirect.toUrl} onChange={(e) => setNewRedirect({ ...newRedirect, toUrl: e.target.value })} placeholder="To URL (e.g. /hire-cook-in-lucknow)" />
              <Select size="sm" borderRadius="xl" value={newRedirect.code} onChange={(e) => setNewRedirect({ ...newRedirect, code: e.target.value })}>
                <option value="301">301 (Permanent Redirect)</option>
                <option value="308">308 (Permanent Preserve Method)</option>
              </Select>
              <Button size="sm" colorScheme="blue" borderRadius="xl" onClick={() => newRedirect.fromSlug && newRedirect.toUrl && handleCreateCmsItem('redirect', `${newRedirect.fromSlug} -> ${newRedirect.toUrl}`, newRedirect, () => setNewRedirect({ fromSlug: '', toUrl: '', code: '301' }))}>
                + Add Redirect
              </Button>
            </VStack>
          </Box>
          <Box bg="white" border="1px solid" borderColor="gray.200" borderRadius="2xl" p={5} boxShadow="sm">
            <Heading size="xs" mb={3}>Active Redirects</Heading>
            <VStack spacing={2} align="stretch">
              {cmsItems.map(r => (
                <Flex key={r._id} p={3} border="1px solid" borderColor="gray.200" borderRadius="xl" justify="space-between" align="center" fontSize="xs">
                  <Box fontFamily="mono">
                    <Badge colorScheme="blue" mr={2}>{r.data?.code || 301}</Badge>
                    <Text as="span">/{r.data?.fromSlug} → </Text>
                    <Text as="span" color="green.600" fontWeight="700">{r.data?.toUrl}</Text>
                  </Box>
                  <IconButton aria-label="Delete" icon={<Trash2 size={14} />} size="xs" colorScheme="red" variant="ghost" onClick={() => handleDeleteCmsItem(r._id)} />
                </Flex>
              ))}
            </VStack>
          </Box>
        </Grid>
      )}

      {/* SEO MANAGEMENT */}
      {activeSection === 'seo' && (
        <VStack spacing={4} align="stretch">
          <Box bg="white" border="1px solid" borderColor="gray.200" borderRadius="2xl" p={5} maxW="700px" boxShadow="sm">
            <Heading size="xs" mb={3}>Global SEO Defaults</Heading>
            <SimpleGrid columns={{ base: 1, sm: 2 }} spacing={3} mb={3}>
              <Box>
                <Text fontSize="xs" fontWeight="700" mb={1}>Meta Title Suffix</Text>
                <Input size="sm" borderRadius="xl" value={globalSeo.defaultMetaTitleSuffix} onChange={(e) => setGlobalSeo({ ...globalSeo, defaultMetaTitleSuffix: e.target.value })} />
              </Box>
              <Box>
                <Text fontSize="xs" fontWeight="700" mb={1}>Google Verification Code</Text>
                <Input size="sm" borderRadius="xl" value={globalSeo.googleVerificationCode} onChange={(e) => setGlobalSeo({ ...globalSeo, googleVerificationCode: e.target.value })} />
              </Box>
            </SimpleGrid>
            <Button size="sm" colorScheme="blue" borderRadius="xl" onClick={() => handleSaveSingleton('seo_global', globalSeo)}>
              Save Global SEO
            </Button>
          </Box>

          <Box bg="white" border="1px solid" borderColor="gray.200" borderRadius="2xl" p={5} boxShadow="sm">
            <Heading size="xs" mb={3}>Page-Level SEO Overview</Heading>
            <VStack spacing={2} align="stretch">
              {pages.map(p => (
                <Flex key={p._id} p={3} border="1px solid" borderColor="gray.200" borderRadius="xl" justify="space-between" align="center" gap={3}>
                  <Box minW={0}>
                    <Text fontSize="xs" fontWeight="800">{p.seo?.metaTitle || p.title}</Text>
                    <Text fontSize="11px" fontFamily="mono" color="green.600">https://zomocook.in/{p.slug}</Text>
                    <Text fontSize="11px" color="gray.500" noOfLines={1}>{p.seo?.metaDescription || 'No meta description'}</Text>
                  </Box>
                  <Button size="xs" colorScheme="blue" variant="outline" onClick={() => navigate(`/web-pages/edit/${p._id}`)}>
                    Edit SEO
                  </Button>
                </Flex>
              ))}
            </VStack>
          </Box>
        </VStack>
      )}

      {/* REVISION HISTORY */}
      {activeSection === 'revisions' && (
        <Box bg="white" border="1px solid" borderColor="gray.200" borderRadius="2xl" p={5} boxShadow="sm">
          <Box mb={4} maxW="320px">
            <Text fontSize="xs" fontWeight="700" mb={1}>Select Page</Text>
            <Select size="sm" borderRadius="xl" value={selectedRevisionPageId} onChange={(e) => setSelectedRevisionPageId(e.target.value)}>
              {pages.map(p => (
                <option key={p._id} value={p._id}>{p.title} (/{p.slug})</option>
              ))}
            </Select>
          </Box>

          <VStack spacing={2} align="stretch">
            {revisionsList.length === 0 ? (
              <Text fontSize="xs" color="gray.400" py={4}>No revision history found for this page.</Text>
            ) : (
              revisionsList.map((rev) => (
                <Flex key={rev.version} p={3} border="1px solid" borderColor="gray.200" borderRadius="xl" justify="space-between" align="center" gap={3}>
                  <Box>
                    <Text fontSize="xs" fontWeight="800">
                      Version v{rev.version} — <Text as="span" color="blue.600">{rev.note || 'Saved'}</Text>
                    </Text>
                    <Text fontSize="11px" color="gray.500">
                      By {rev.savedBy} • {new Date(rev.savedAt).toLocaleString()} • {rev.sections?.length || 0} sections
                    </Text>
                  </Box>
                  <Button size="xs" colorScheme="orange" variant="outline" leftIcon={<RotateCcw size={13} />} onClick={() => handleRestoreRevision(rev.version)}>
                    Restore
                  </Button>
                </Flex>
              ))
            )}
          </VStack>
        </Box>
      )}

      {/* CMS SETTINGS */}
      {activeSection === 'settings' && (
        <Box bg="white" border="1px solid" borderColor="gray.200" borderRadius="2xl" p={5} maxW="650px" boxShadow="sm">
          <VStack spacing={4} align="stretch">
            <Box>
              <Text fontSize="xs" fontWeight="700" mb={1}>Live Website Base URL</Text>
              <Input size="sm" borderRadius="xl" fontFamily="mono" value={cmsSettings.websiteBaseUrl} onChange={(e) => setCmsSettings({ ...cmsSettings, websiteBaseUrl: e.target.value })} />
            </Box>
            <SimpleGrid columns={2} spacing={3}>
              <Box>
                <Text fontSize="xs" fontWeight="700" mb={1}>Default Page Type</Text>
                <Select size="sm" borderRadius="xl" value={cmsSettings.defaultPageType} onChange={(e) => setCmsSettings({ ...cmsSettings, defaultPageType: e.target.value })}>
                  <option>Service Page</option>
                  <option>City Page</option>
                  <option>Landing Page</option>
                  <option>Blog Post</option>
                </Select>
              </Box>
              <Box>
                <Text fontSize="xs" fontWeight="700" mb={1}>Default Template</Text>
                <Input size="sm" borderRadius="xl" value={cmsSettings.defaultTemplate} onChange={(e) => setCmsSettings({ ...cmsSettings, defaultTemplate: e.target.value })} />
              </Box>
            </SimpleGrid>
            <Checkbox isChecked={cmsSettings.enableAutoRevisions} onChange={(e) => setCmsSettings({ ...cmsSettings, enableAutoRevisions: e.target.checked })} size="sm">
              Automatically save Revision History on every draft/publish
            </Checkbox>
            <Button size="sm" colorScheme="blue" borderRadius="xl" alignSelf="flex-start" onClick={() => handleSaveSingleton('cms_settings', cmsSettings)}>
              Save Builder Settings
            </Button>
          </VStack>
        </Box>
      )}
    </Box>
  );
}
