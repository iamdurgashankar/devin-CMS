import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box,
  Container,
  Typography,
  Button,
  Tabs,
  Tab,
  Card,
  CardContent,
  CardActions,
  Grid,
  IconButton,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Avatar,
  Menu,
  MenuItem as MenuItemComponent,
  Fab,
  Tooltip,
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  MoreVert,
  Article,
  Pages,
  Category,
  Visibility,
  VisibilityOff,
  Search,
  FilterList,
  DateRange,
} from '@mui/icons-material';
import { useForm, Controller } from 'react-hook-form';
import {
  fetchPosts,
  fetchPages,
  fetchCategories,
  createPost,
  updatePost,
  deletePost,
  createPage,
  updatePage,
  deletePage,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../../store/slices/contentSlice';

const TabPanel = ({ children, value, index, ...other }) => {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`content-tabpanel-${index}`}
      aria-labelledby={`content-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
};

const ContentCard = ({ item, type, onEdit, onDelete, onToggleStatus }) => {
  const [anchorEl, setAnchorEl] = useState(null);
  
  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };
  
  const handleMenuClose = () => {
    setAnchorEl(null);
  };
  
  const getStatusColor = (status) => {
    switch (status) {
      case 'published':
        return 'success';
      case 'draft':
        return 'warning';
      case 'archived':
        return 'default';
      default:
        return 'default';
    }
  };
  
  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardContent sx={{ flexGrow: 1 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Typography variant="h6" component="h3" sx={{ fontWeight: 'bold', lineHeight: 1.2 }}>
            {item.title}
          </Typography>
          <IconButton size="small" onClick={handleMenuOpen}>
            <MoreVert />
          </IconButton>
        </Box>
        
        {item.excerpt && (
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {item.excerpt.length > 100 ? `${item.excerpt.substring(0, 100)}...` : item.excerpt}
          </Typography>
        )}
        
        <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
          <Chip
            label={item.status || 'active'}
            color={getStatusColor(item.status)}
            size="small"
          />
          {item.category && (
            <Chip
              label={item.category}
              variant="outlined"
              size="small"
            />
          )}
        </Box>
        
        <Typography variant="caption" color="text.secondary">
          {type === 'categories' ? `${item.postCount || 0} posts` : 
           `Created: ${new Date(item.createdAt || Date.now()).toLocaleDateString()}`}
        </Typography>
      </CardContent>
      
      <CardActions>
        <Button size="small" startIcon={<Edit />} onClick={() => onEdit(item)}>
          Edit
        </Button>
        <Button size="small" startIcon={<Delete />} color="error" onClick={() => onDelete(item._id)}>
          Delete
        </Button>
        {(type === 'posts' || type === 'pages') && (
          <IconButton
            size="small"
            onClick={() => onToggleStatus(item._id, item.status === 'published' ? 'draft' : 'published')}
          >
            {item.status === 'published' ? <Visibility /> : <VisibilityOff />}
          </IconButton>
        )}
      </CardActions>
      
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItemComponent onClick={() => { onEdit(item); handleMenuClose(); }}>
          <Edit sx={{ mr: 1 }} /> Edit
        </MenuItemComponent>
        <MenuItemComponent onClick={() => { onDelete(item._id); handleMenuClose(); }}>
          <Delete sx={{ mr: 1 }} /> Delete
        </MenuItemComponent>
        {(type === 'posts' || type === 'pages') && (
          <MenuItemComponent onClick={() => { onToggleStatus(item._id, item.status === 'published' ? 'draft' : 'published'); handleMenuClose(); }}>
            {item.status === 'published' ? <VisibilityOff sx={{ mr: 1 }} /> : <Visibility sx={{ mr: 1 }} />}
            {item.status === 'published' ? 'Unpublish' : 'Publish'}
          </MenuItemComponent>
        )}
      </Menu>
    </Card>
  );
};

const ContentDialog = ({ open, onClose, item, type, categories, onSave }) => {
  const { control, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: {
      title: '',
      content: '',
      excerpt: '',
      category: '',
      status: 'draft',
      slug: '',
      description: '',
    },
  });
  
  useEffect(() => {
    if (item) {
      reset(item);
    } else {
      reset({
        title: '',
        content: '',
        excerpt: '',
        category: '',
        status: 'draft',
        slug: '',
        description: '',
      });
    }
  }, [item, reset]);
  
  const onSubmit = (data) => {
    onSave(data);
    onClose();
  };
  
  const getDialogTitle = () => {
    const action = item ? 'Edit' : 'Create';
    const typeLabel = type.slice(0, -1); // Remove 's' from end
    return `${action} ${typeLabel.charAt(0).toUpperCase() + typeLabel.slice(1)}`;
  };
  
  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogTitle>{getDialogTitle()}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            <Controller
              name="title"
              control={control}
              rules={{ required: 'Title is required' }}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Title"
                  fullWidth
                  error={!!errors.title}
                  helperText={errors.title?.message}
                />
              )}
            />
            
            {type === 'categories' ? (
              <Controller
                name="description"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Description"
                    multiline
                    rows={3}
                    fullWidth
                  />
                )}
              />
            ) : (
              <>
                <Controller
                  name="excerpt"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Excerpt"
                      multiline
                      rows={2}
                      fullWidth
                    />
                  )}
                />
                
                <Controller
                  name="content"
                  control={control}
                  rules={{ required: 'Content is required' }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Content"
                      multiline
                      rows={6}
                      fullWidth
                      error={!!errors.content}
                      helperText={errors.content?.message}
                    />
                  )}
                />
                
                <Controller
                  name="category"
                  control={control}
                  render={({ field }) => (
                    <FormControl fullWidth>
                      <InputLabel>Category</InputLabel>
                      <Select {...field} label="Category">
                        <MenuItem value="">None</MenuItem>
                        {categories.map((cat) => (
                          <MenuItem key={cat._id} value={cat.title}>
                            {cat.title}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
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
              </>
            )}
            
            <Controller
              name="slug"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Slug"
                  fullWidth
                  helperText="URL-friendly version of the title"
                />
              )}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="contained">
            {item ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

const ContentManagement = () => {
  const dispatch = useDispatch();
  const { posts, pages, categories, loading, error } = useSelector((state) => state.content);
  const [tabValue, setTabValue] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  useEffect(() => {
    dispatch(fetchPosts());
    dispatch(fetchPages());
    dispatch(fetchCategories());
  }, [dispatch]);
  
  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };
  
  const handleCreate = () => {
    setEditingItem(null);
    setDialogOpen(true);
  };
  
  const handleEdit = (item) => {
    setEditingItem(item);
    setDialogOpen(true);
  };
  
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this item?')) {
      try {
        switch (tabValue) {
          case 0:
            await dispatch(deletePost(id)).unwrap();
            break;
          case 1:
            await dispatch(deletePage(id)).unwrap();
            break;
          case 2:
            await dispatch(deleteCategory(id)).unwrap();
            break;
        }
      } catch (error) {
        console.error('Delete failed:', error);
      }
    }
  };
  
  const handleSave = async (data) => {
    try {
      switch (tabValue) {
        case 0:
          if (editingItem) {
            await dispatch(updatePost({ id: editingItem._id, data })).unwrap();
          } else {
            await dispatch(createPost(data)).unwrap();
          }
          break;
        case 1:
          if (editingItem) {
            await dispatch(updatePage({ id: editingItem._id, data })).unwrap();
          } else {
            await dispatch(createPage(data)).unwrap();
          }
          break;
        case 2:
          if (editingItem) {
            await dispatch(updateCategory({ id: editingItem._id, data })).unwrap();
          } else {
            await dispatch(createCategory(data)).unwrap();
          }
          break;
      }
    } catch (error) {
      console.error('Save failed:', error);
    }
  };
  
  const handleToggleStatus = async (id, newStatus) => {
    try {
      switch (tabValue) {
        case 0:
          await dispatch(updatePost({ id, data: { status: newStatus } })).unwrap();
          break;
        case 1:
          await dispatch(updatePage({ id, data: { status: newStatus } })).unwrap();
          break;
      }
    } catch (error) {
      console.error('Status update failed:', error);
    }
  };
  
  const getCurrentData = () => {
    switch (tabValue) {
      case 0:
        return posts;
      case 1:
        return pages;
      case 2:
        return categories;
      default:
        return [];
    }
  };
  
  const getCurrentType = () => {
    switch (tabValue) {
      case 0:
        return 'posts';
      case 1:
        return 'pages';
      case 2:
        return 'categories';
      default:
        return 'posts';
    }
  };
  
  const filteredData = getCurrentData().filter((item) =>
    item.title?.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
          Content Management
        </Typography>
        
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          <TextField
            placeholder="Search content..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            size="small"
            InputProps={{
              startAdornment: <Search sx={{ mr: 1, color: 'text.secondary' }} />,
            }}
          />
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={handleCreate}
            sx={{ textTransform: 'none' }}
          >
            Create New
          </Button>
        </Box>
      </Box>
      
      <Paper sx={{ width: '100%', mb: 2 }}>
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          aria-label="content management tabs"
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab
            icon={<Article />}
            label={`Posts (${posts.length})`}
            iconPosition="start"
            sx={{ textTransform: 'none' }}
          />
          <Tab
            icon={<Pages />}
            label={`Pages (${pages.length})`}
            iconPosition="start"
            sx={{ textTransform: 'none' }}
          />
          <Tab
            icon={<Category />}
            label={`Categories (${categories.length})`}
            iconPosition="start"
            sx={{ textTransform: 'none' }}
          />
        </Tabs>
        
        <TabPanel value={tabValue} index={0}>
          <Grid container spacing={3}>
            {filteredData.map((post) => (
              <Grid item xs={12} sm={6} md={4} key={post._id}>
                <ContentCard
                  item={post}
                  type="posts"
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  onToggleStatus={handleToggleStatus}
                />
              </Grid>
            ))}
            {filteredData.length === 0 && (
              <Grid item xs={12}>
                <Box sx={{ textAlign: 'center', py: 8 }}>
                  <Article sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                  <Typography variant="h6" color="text.secondary">
                    No posts found
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                    Create your first post to get started
                  </Typography>
                  <Button variant="contained" startIcon={<Add />} onClick={handleCreate}>
                    Create Post
                  </Button>
                </Box>
              </Grid>
            )}
          </Grid>
        </TabPanel>
        
        <TabPanel value={tabValue} index={1}>
          <Grid container spacing={3}>
            {filteredData.map((page) => (
              <Grid item xs={12} sm={6} md={4} key={page._id}>
                <ContentCard
                  item={page}
                  type="pages"
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  onToggleStatus={handleToggleStatus}
                />
              </Grid>
            ))}
            {filteredData.length === 0 && (
              <Grid item xs={12}>
                <Box sx={{ textAlign: 'center', py: 8 }}>
                  <Pages sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                  <Typography variant="h6" color="text.secondary">
                    No pages found
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                    Create your first page to get started
                  </Typography>
                  <Button variant="contained" startIcon={<Add />} onClick={handleCreate}>
                    Create Page
                  </Button>
                </Box>
              </Grid>
            )}
          </Grid>
        </TabPanel>
        
        <TabPanel value={tabValue} index={2}>
          <Grid container spacing={3}>
            {filteredData.map((category) => (
              <Grid item xs={12} sm={6} md={4} key={category._id}>
                <ContentCard
                  item={category}
                  type="categories"
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />
              </Grid>
            ))}
            {filteredData.length === 0 && (
              <Grid item xs={12}>
                <Box sx={{ textAlign: 'center', py: 8 }}>
                  <Category sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                  <Typography variant="h6" color="text.secondary">
                    No categories found
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                    Create your first category to organize content
                  </Typography>
                  <Button variant="contained" startIcon={<Add />} onClick={handleCreate}>
                    Create Category
                  </Button>
                </Box>
              </Grid>
            )}
          </Grid>
        </TabPanel>
      </Paper>
      
      <ContentDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        item={editingItem}
        type={getCurrentType()}
        categories={categories}
        onSave={handleSave}
      />
      
      <Fab
        color="primary"
        aria-label="add"
        onClick={handleCreate}
        sx={{
          position: 'fixed',
          bottom: 16,
          right: 16,
        }}
      >
        <Add />
      </Fab>
    </Container>
  );
};

export default ContentManagement;