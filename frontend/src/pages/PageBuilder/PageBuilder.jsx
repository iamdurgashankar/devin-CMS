import React, { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  AppBar,
  Toolbar,
  Typography,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Tooltip,
  CircularProgress,
} from '@mui/material';
import {
  Save,
  Preview,
  Undo,
  Redo,
  Settings,
  Code,
  Smartphone,
  Tablet,
  Computer,
  ArrowBack,
  Publish,
} from '@mui/icons-material';
import { useForm, Controller } from 'react-hook-form';
import 'grapesjs/dist/css/grapes.min.css';
import grapesjs from 'grapesjs';
import gjsPresetWebpage from 'grapesjs-preset-webpage';
import gjsBlocksBasic from 'grapesjs-blocks-basic';
import gjsPluginForms from 'grapesjs-plugin-forms';
import gjsNavbar from 'grapesjs-navbar';
import gjsCountdown from 'grapesjs-component-countdown';
import gjsTabs from 'grapesjs-tabs';
import gjsCustomCode from 'grapesjs-custom-code';
import gjsTouch from 'grapesjs-touch';
import gjsParser from 'grapesjs-parser-postcss';
import gjsTooltip from 'grapesjs-tooltip';
import gjsTyped from 'grapesjs-typed';
import { fetchPages, createPage, updatePage } from '../../store/slices/contentSlice';

const PageBuilder = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { id } = useParams();
  const editorRef = useRef(null);
  const [editor, setEditor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [currentDevice, setCurrentDevice] = useState('desktop');
  const [pageData, setPageData] = useState(null);
  
  const { pages } = useSelector((state) => state.content);
  const { user } = useSelector((state) => state.auth);
  
  const { control, handleSubmit, reset, watch } = useForm({
    defaultValues: {
      title: '',
      slug: '',
      status: 'draft',
      metaTitle: '',
      metaDescription: '',
      customCSS: '',
      customJS: '',
    },
  });
  
  const watchedTitle = watch('title');
  
  useEffect(() => {
    if (id && pages.length > 0) {
      const page = pages.find(p => p._id === id);
      if (page) {
        setPageData(page);
        reset({
          title: page.title || '',
          slug: page.slug || '',
          status: page.status || 'draft',
          metaTitle: page.metaTitle || '',
          metaDescription: page.metaDescription || '',
          customCSS: page.customCSS || '',
          customJS: page.customJS || '',
        });
      }
    }
  }, [id, pages, reset]);
  
  useEffect(() => {
    if (!editor && editorRef.current) {
      initializeEditor();
    }
    
    return () => {
      if (editor) {
        editor.destroy();
      }
    };
  }, []);
  
  const initializeEditor = () => {
    const grapesEditor = grapesjs.init({
      container: editorRef.current,
      height: 'calc(100vh - 64px)',
      width: '100%',
      storageManager: false,
      plugins: [
        gjsPresetWebpage,
        gjsBlocksBasic,
        gjsPluginForms,
        gjsNavbar,
        gjsCountdown,
        gjsTabs,
        gjsCustomCode,
        gjsTouch,
        gjsParser,
        gjsTooltip,
        gjsTyped,
      ],
      pluginsOpts: {
        [gjsPresetWebpage]: {
          modalImportTitle: 'Import Template',
          modalImportLabel: '<div style="margin-bottom: 10px; font-size: 13px;">Paste here your HTML/CSS and click Import</div>',
          modalImportContent: function(editor) {
            return editor.getHtml() + '<style>' + editor.getCss() + '</style>';
          },
        },
        [gjsBlocksBasic]: {},
        [gjsPluginForms]: {},
        [gjsNavbar]: {},
        [gjsCountdown]: {},
        [gjsTabs]: {},
        [gjsCustomCode]: {},
        [gjsTouch]: {},
        [gjsParser]: {},
        [gjsTooltip]: {},
        [gjsTyped]: {},
      },
      canvas: {
        styles: [
          'https://stackpath.bootstrapcdn.com/bootstrap/4.1.3/css/bootstrap.min.css',
        ],
        scripts: [
          'https://code.jquery.com/jquery-3.3.1.slim.min.js',
          'https://stackpath.bootstrapcdn.com/bootstrap/4.1.3/js/bootstrap.min.js',
        ],
      },
      deviceManager: {
        devices: [
          {
            id: 'desktop',
            name: 'Desktop',
            width: '',
          },
          {
            id: 'tablet',
            name: 'Tablet',
            width: '768px',
            widthMedia: '992px',
          },
          {
            id: 'mobile',
            name: 'Mobile',
            width: '320px',
            widthMedia: '768px',
          },
        ],
      },
      panels: {
        defaults: [
          {
            id: 'layers',
            el: '.panel__right',
            resizable: {
              maxDim: 350,
              minDim: 200,
              tc: 0,
              cl: 1,
              cr: 0,
              bc: 0,
              keyWidth: 'flex-basis',
            },
          },
          {
            id: 'panel-switcher',
            el: '.panel__switcher',
            buttons: [
              {
                id: 'show-layers',
                active: true,
                label: 'Layers',
                command: 'show-layers',
                togglable: false,
              },
              {
                id: 'show-style',
                active: true,
                label: 'Styles',
                command: 'show-styles',
                togglable: false,
              },
              {
                id: 'show-traits',
                active: true,
                label: 'Settings',
                command: 'show-traits',
                togglable: false,
              },
            ],
          },
        ],
      },
      layerManager: {
        appendTo: '.layers-container',
      },
      traitManager: {
        appendTo: '.traits-container',
      },
      selectorManager: {
        appendTo: '.styles-container',
      },
      styleManager: {
        appendTo: '.styles-container',
        sectors: [
          {
            name: 'Dimension',
            open: false,
            buildProps: ['width', 'min-height', 'padding'],
            properties: [
              {
                type: 'integer',
                name: 'The width',
                property: 'width',
                units: ['px', '%'],
                defaults: 'auto',
                min: 0,
              },
            ],
          },
          {
            name: 'Extra',
            open: false,
            buildProps: ['background-color', 'box-shadow', 'custom-prop'],
            properties: [
              {
                id: 'custom-prop',
                name: 'Custom Label',
                property: 'font-size',
                type: 'select',
                defaults: '32px',
                options: [
                  { value: '12px', name: 'Tiny' },
                  { value: '18px', name: 'Medium' },
                  { value: '32px', name: 'Big' },
                ],
              },
            ],
          },
        ],
      },
      blockManager: {
        appendTo: '.blocks-container',
        blocks: [
          {
            id: 'section',
            label: '<b>Section</b>',
            attributes: { class: 'gjs-block-section' },
            content: `<section>
              <h1>This is a simple title</h1>
              <div>This is just a Lorem text: Lorem ipsum dolor sit amet</div>
            </section>`,
          },
          {
            id: 'text',
            label: 'Text',
            content: '<div data-gjs-type="text">Insert your text here</div>',
          },
          {
            id: 'image',
            label: 'Image',
            select: true,
            content: { type: 'image' },
            activate: true,
          },
        ],
      },
    });
    
    // Load existing content if editing
    if (pageData && pageData.content) {
      grapesEditor.setComponents(pageData.content.html || '');
      grapesEditor.setStyle(pageData.content.css || '');
    }
    
    // Add custom commands
    grapesEditor.Commands.add('show-layers', {
      getRowEl(editor) { return editor.getContainer().closest('.editor-row'); },
      getLayersEl(row) { return row.querySelector('.layers-container'); },
      run(editor, sender) {
        const lmEl = this.getLayersEl(this.getRowEl(editor));
        lmEl.style.display = '';
      },
      stop(editor, sender) {
        const lmEl = this.getLayersEl(this.getRowEl(editor));
        lmEl.style.display = 'none';
      },
    });
    
    grapesEditor.Commands.add('show-styles', {
      getRowEl(editor) { return editor.getContainer().closest('.editor-row'); },
      getStyleEl(row) { return row.querySelector('.styles-container'); },
      run(editor, sender) {
        const smEl = this.getStyleEl(this.getRowEl(editor));
        smEl.style.display = '';
      },
      stop(editor, sender) {
        const smEl = this.getStyleEl(this.getRowEl(editor));
        smEl.style.display = 'none';
      },
    });
    
    grapesEditor.Commands.add('show-traits', {
      getRowEl(editor) { return editor.getContainer().closest('.editor-row'); },
      getTraitsEl(row) { return row.querySelector('.traits-container'); },
      run(editor, sender) {
        const tmEl = this.getTraitsEl(this.getRowEl(editor));
        tmEl.style.display = '';
      },
      stop(editor, sender) {
        const tmEl = this.getTraitsEl(this.getRowEl(editor));
        tmEl.style.display = 'none';
      },
    });
    
    setEditor(grapesEditor);
    setLoading(false);
  };
  
  const handleSave = async (formData) => {
    if (!editor) return;
    
    setSaving(true);
    try {
      const html = editor.getHtml();
      const css = editor.getCss();
      const components = editor.getComponents();
      
      const pageContent = {
        title: formData.title,
        slug: formData.slug || formData.title.toLowerCase().replace(/\s+/g, '-'),
        status: formData.status,
        content: {
          html,
          css,
          components: components.toJSON(),
        },
        metaTitle: formData.metaTitle,
        metaDescription: formData.metaDescription,
        customCSS: formData.customCSS,
        customJS: formData.customJS,
        author: user?._id,
      };
      
      if (id) {
        await dispatch(updatePage({ id, data: pageContent })).unwrap();
      } else {
        const result = await dispatch(createPage(pageContent)).unwrap();
        navigate(`/page-builder/${result._id}`);
      }
      
      setSettingsOpen(false);
    } catch (error) {
      console.error('Save failed:', error);
    } finally {
      setSaving(false);
    }
  };
  
  const handlePreview = () => {
    if (!editor) return;
    
    const html = editor.getHtml();
    const css = editor.getCss();
    const previewContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1">
          <title>Preview</title>
          <style>${css}</style>
        </head>
        <body>${html}</body>
      </html>
    `;
    
    const previewWindow = window.open('', '_blank');
    previewWindow.document.write(previewContent);
    previewWindow.document.close();
  };
  
  const handleDeviceChange = (device) => {
    if (!editor) return;
    
    setCurrentDevice(device);
    editor.setDevice(device);
  };
  
  const handleUndo = () => {
    if (editor) {
      editor.UndoManager.undo();
    }
  };
  
  const handleRedo = () => {
    if (editor) {
      editor.UndoManager.redo();
    }
  };
  
  const handleBack = () => {
    navigate('/content-management');
  };
  
  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }
  
  return (
    <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Top Toolbar */}
      <AppBar position="static" elevation={1} sx={{ bgcolor: 'background.paper', color: 'text.primary' }}>
        <Toolbar variant="dense">
          <IconButton edge="start" onClick={handleBack} sx={{ mr: 2 }}>
            <ArrowBack />
          </IconButton>
          
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            {pageData ? `Edit: ${pageData.title}` : 'New Page'}
          </Typography>
          
          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
            {/* Device Switcher */}
            <Box sx={{ display: 'flex', gap: 0.5 }}>
              <Tooltip title="Desktop">
                <IconButton
                  size="small"
                  onClick={() => handleDeviceChange('desktop')}
                  color={currentDevice === 'desktop' ? 'primary' : 'default'}
                >
                  <Computer />
                </IconButton>
              </Tooltip>
              <Tooltip title="Tablet">
                <IconButton
                  size="small"
                  onClick={() => handleDeviceChange('tablet')}
                  color={currentDevice === 'tablet' ? 'primary' : 'default'}
                >
                  <Tablet />
                </IconButton>
              </Tooltip>
              <Tooltip title="Mobile">
                <IconButton
                  size="small"
                  onClick={() => handleDeviceChange('mobile')}
                  color={currentDevice === 'mobile' ? 'primary' : 'default'}
                >
                  <Smartphone />
                </IconButton>
              </Tooltip>
            </Box>
            
            <Box sx={{ width: 1, height: 24, bgcolor: 'divider', mx: 1 }} />
            
            {/* Action Buttons */}
            <Tooltip title="Undo">
              <IconButton size="small" onClick={handleUndo}>
                <Undo />
              </IconButton>
            </Tooltip>
            <Tooltip title="Redo">
              <IconButton size="small" onClick={handleRedo}>
                <Redo />
              </IconButton>
            </Tooltip>
            
            <Button
              startIcon={<Preview />}
              onClick={handlePreview}
              size="small"
              sx={{ textTransform: 'none' }}
            >
              Preview
            </Button>
            
            <Button
              startIcon={<Settings />}
              onClick={() => setSettingsOpen(true)}
              size="small"
              sx={{ textTransform: 'none' }}
            >
              Settings
            </Button>
            
            <Button
              variant="contained"
              startIcon={<Save />}
              onClick={() => setSettingsOpen(true)}
              size="small"
              sx={{ textTransform: 'none' }}
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save'}
            </Button>
          </Box>
        </Toolbar>
      </AppBar>
      
      {/* Editor Container */}
      <Box sx={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* Left Panel - Blocks */}
        <Box sx={{ width: 250, borderRight: 1, borderColor: 'divider', overflow: 'auto' }}>
          <Box sx={{ p: 2 }}>
            <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 'bold' }}>
              Blocks
            </Typography>
            <div className="blocks-container"></div>
          </Box>
        </Box>
        
        {/* Main Editor */}
        <Box sx={{ flex: 1, position: 'relative' }} className="editor-row">
          <div ref={editorRef} style={{ height: '100%', width: '100%' }} />
        </Box>
        
        {/* Right Panel - Layers, Styles, Settings */}
        <Box sx={{ width: 300, borderLeft: 1, borderColor: 'divider', display: 'flex', flexDirection: 'column' }}>
          <Box className="panel__switcher" sx={{ borderBottom: 1, borderColor: 'divider' }}></Box>
          
          <Box sx={{ flex: 1, overflow: 'auto' }}>
            <Box className="layers-container" sx={{ p: 2 }}>
              <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 'bold' }}>
                Layers
              </Typography>
            </Box>
            
            <Box className="styles-container" sx={{ p: 2, display: 'none' }}>
              <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 'bold' }}>
                Styles
              </Typography>
            </Box>
            
            <Box className="traits-container" sx={{ p: 2, display: 'none' }}>
              <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 'bold' }}>
                Settings
              </Typography>
            </Box>
          </Box>
        </Box>
      </Box>
      
      {/* Settings Dialog */}
      <Dialog open={settingsOpen} onClose={() => setSettingsOpen(false)} maxWidth="md" fullWidth>
        <form onSubmit={handleSubmit(handleSave)}>
          <DialogTitle>Page Settings</DialogTitle>
          <DialogContent>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
              <Controller
                name="title"
                control={control}
                rules={{ required: 'Title is required' }}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    {...field}
                    label="Page Title"
                    fullWidth
                    error={!!error}
                    helperText={error?.message}
                  />
                )}
              />
              
              <Controller
                name="slug"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="URL Slug"
                    fullWidth
                    helperText="Leave empty to auto-generate from title"
                    placeholder={watchedTitle ? watchedTitle.toLowerCase().replace(/\s+/g, '-') : ''}
                  />
                )}
              />
              
              <Controller
                name="status"
                control={control}
                render={({ field }) => (
                  <FormControl fullWidth>
                    <InputLabel>Status</InputLabel>
                    <Select {...field} label="Status">
                      <MenuItem value="draft">Draft</MenuItem>
                      <MenuItem value="published">Published</MenuItem>
                      <MenuItem value="archived">Archived</MenuItem>
                    </Select>
                  </FormControl>
                )}
              />
              
              <Controller
                name="metaTitle"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Meta Title"
                    fullWidth
                    helperText="SEO title for search engines"
                  />
                )}
              />
              
              <Controller
                name="metaDescription"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Meta Description"
                    multiline
                    rows={3}
                    fullWidth
                    helperText="SEO description for search engines"
                  />
                )}
              />
              
              <Controller
                name="customCSS"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Custom CSS"
                    multiline
                    rows={4}
                    fullWidth
                    helperText="Additional CSS styles for this page"
                  />
                )}
              />
              
              <Controller
                name="customJS"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Custom JavaScript"
                    multiline
                    rows={4}
                    fullWidth
                    helperText="Additional JavaScript code for this page"
                  />
                )}
              />
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setSettingsOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={saving}>
              {saving ? 'Saving...' : 'Save Page'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default PageBuilder;