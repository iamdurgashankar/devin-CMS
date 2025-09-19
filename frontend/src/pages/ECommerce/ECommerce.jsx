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
  CardMedia,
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
  InputAdornment,
  Badge,
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  MoreVert,
  ShoppingCart,
  Inventory,
  Receipt,
  TrendingUp,
  Visibility,
  VisibilityOff,
  Search,
  FilterList,
  AttachMoney,
  LocalShipping,
  CheckCircle,
  Cancel,
  Pending,
} from '@mui/icons-material';
import { useForm, Controller } from 'react-hook-form';
import {
  fetchProducts,
  fetchOrders,
  createProduct,
  updateProduct,
  deleteProduct,
  updateOrderStatus,
} from '../../store/slices/ecommerceSlice';

const TabPanel = ({ children, value, index, ...other }) => {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`ecommerce-tabpanel-${index}`}
      aria-labelledby={`ecommerce-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
};

const ProductCard = ({ product, onEdit, onDelete, onToggleStatus }) => {
  const [anchorEl, setAnchorEl] = useState(null);
  
  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };
  
  const handleMenuClose = () => {
    setAnchorEl(null);
  };
  
  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'success';
      case 'inactive':
        return 'default';
      case 'out_of_stock':
        return 'error';
      default:
        return 'default';
    }
  };
  
  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardMedia
        component="img"
        height="200"
        image={product.image || 'https://via.placeholder.com/300x200?text=No+Image'}
        alt={product.name}
        sx={{ objectFit: 'cover' }}
      />
      <CardContent sx={{ flexGrow: 1 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
          <Typography variant="h6" component="h3" sx={{ fontWeight: 'bold', lineHeight: 1.2 }}>
            {product.name}
          </Typography>
          <IconButton size="small" onClick={handleMenuOpen}>
            <MoreVert />
          </IconButton>
        </Box>
        
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {product.description && product.description.length > 100
            ? `${product.description.substring(0, 100)}...`
            : product.description}
        </Typography>
        
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6" color="primary" sx={{ fontWeight: 'bold' }}>
            ${product.price}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Stock: {product.stock || 0}
          </Typography>
        </Box>
        
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          <Chip
            label={product.status || 'active'}
            color={getStatusColor(product.status)}
            size="small"
          />
          {product.category && (
            <Chip
              label={product.category}
              variant="outlined"
              size="small"
            />
          )}
        </Box>
      </CardContent>
      
      <CardActions>
        <Button size="small" startIcon={<Edit />} onClick={() => onEdit(product)}>
          Edit
        </Button>
        <Button size="small" startIcon={<Delete />} color="error" onClick={() => onDelete(product._id)}>
          Delete
        </Button>
        <IconButton
          size="small"
          onClick={() => onToggleStatus(product._id, product.status === 'active' ? 'inactive' : 'active')}
        >
          {product.status === 'active' ? <Visibility /> : <VisibilityOff />}
        </IconButton>
      </CardActions>
      
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItemComponent onClick={() => { onEdit(product); handleMenuClose(); }}>
          <Edit sx={{ mr: 1 }} /> Edit
        </MenuItemComponent>
        <MenuItemComponent onClick={() => { onDelete(product._id); handleMenuClose(); }}>
          <Delete sx={{ mr: 1 }} /> Delete
        </MenuItemComponent>
        <MenuItemComponent onClick={() => { onToggleStatus(product._id, product.status === 'active' ? 'inactive' : 'active'); handleMenuClose(); }}>
          {product.status === 'active' ? <VisibilityOff sx={{ mr: 1 }} /> : <Visibility sx={{ mr: 1 }} />}
          {product.status === 'active' ? 'Deactivate' : 'Activate'}
        </MenuItemComponent>
      </Menu>
    </Card>
  );
};

const ProductDialog = ({ open, onClose, product, onSave }) => {
  const { control, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: {
      name: '',
      description: '',
      price: '',
      stock: '',
      category: '',
      status: 'active',
      image: '',
      sku: '',
      weight: '',
      dimensions: '',
    },
  });
  
  useEffect(() => {
    if (product) {
      reset(product);
    } else {
      reset({
        name: '',
        description: '',
        price: '',
        stock: '',
        category: '',
        status: 'active',
        image: '',
        sku: '',
        weight: '',
        dimensions: '',
      });
    }
  }, [product, reset]);
  
  const onSubmit = (data) => {
    onSave(data);
    onClose();
  };
  
  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogTitle>{product ? 'Edit Product' : 'Create Product'}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            <Controller
              name="name"
              control={control}
              rules={{ required: 'Product name is required' }}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Product Name"
                  fullWidth
                  error={!!errors.name}
                  helperText={errors.name?.message}
                />
              )}
            />
            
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
            
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Controller
                name="price"
                control={control}
                rules={{ required: 'Price is required', min: { value: 0, message: 'Price must be positive' } }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Price"
                    type="number"
                    fullWidth
                    InputProps={{
                      startAdornment: <InputAdornment position="start">$</InputAdornment>,
                    }}
                    error={!!errors.price}
                    helperText={errors.price?.message}
                  />
                )}
              />
              
              <Controller
                name="stock"
                control={control}
                rules={{ required: 'Stock is required', min: { value: 0, message: 'Stock must be positive' } }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Stock Quantity"
                    type="number"
                    fullWidth
                    error={!!errors.stock}
                    helperText={errors.stock?.message}
                  />
                )}
              />
            </Box>
            
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Controller
                name="category"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Category"
                    fullWidth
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
                      <MenuItem value="active">Active</MenuItem>
                      <MenuItem value="inactive">Inactive</MenuItem>
                      <MenuItem value="out_of_stock">Out of Stock</MenuItem>
                    </Select>
                  </FormControl>
                )}
              />
            </Box>
            
            <Controller
              name="image"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Image URL"
                  fullWidth
                  helperText="URL to product image"
                />
              )}
            />
            
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Controller
                name="sku"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="SKU"
                    fullWidth
                    helperText="Stock Keeping Unit"
                  />
                )}
              />
              
              <Controller
                name="weight"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Weight (kg)"
                    type="number"
                    fullWidth
                  />
                )}
              />
            </Box>
            
            <Controller
              name="dimensions"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Dimensions"
                  fullWidth
                  helperText="L x W x H (cm)"
                />
              )}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="contained">
            {product ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

const OrdersTable = ({ orders, onUpdateStatus }) => {
  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <CheckCircle color="success" />;
      case 'cancelled':
        return <Cancel color="error" />;
      case 'processing':
        return <LocalShipping color="info" />;
      case 'pending':
      default:
        return <Pending color="warning" />;
    }
  };
  
  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'success';
      case 'cancelled':
        return 'error';
      case 'processing':
        return 'info';
      case 'pending':
      default:
        return 'warning';
    }
  };
  
  return (
    <TableContainer component={Paper}>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Order ID</TableCell>
            <TableCell>Customer</TableCell>
            <TableCell>Items</TableCell>
            <TableCell>Total</TableCell>
            <TableCell>Status</TableCell>
            <TableCell>Date</TableCell>
            <TableCell>Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {orders.map((order) => (
            <TableRow key={order._id}>
              <TableCell>
                <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                  #{order._id.slice(-8)}
                </Typography>
              </TableCell>
              <TableCell>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Avatar sx={{ width: 32, height: 32 }}>
                    {order.customer?.name?.charAt(0) || 'U'}
                  </Avatar>
                  <Box>
                    <Typography variant="body2">{order.customer?.name || 'Unknown'}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {order.customer?.email || 'No email'}
                    </Typography>
                  </Box>
                </Box>
              </TableCell>
              <TableCell>
                <Typography variant="body2">
                  {order.items?.length || 0} items
                </Typography>
              </TableCell>
              <TableCell>
                <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                  ${order.total || '0.00'}
                </Typography>
              </TableCell>
              <TableCell>
                <Chip
                  icon={getStatusIcon(order.status)}
                  label={order.status || 'pending'}
                  color={getStatusColor(order.status)}
                  size="small"
                />
              </TableCell>
              <TableCell>
                <Typography variant="body2">
                  {new Date(order.createdAt || Date.now()).toLocaleDateString()}
                </Typography>
              </TableCell>
              <TableCell>
                <FormControl size="small" sx={{ minWidth: 120 }}>
                  <Select
                    value={order.status || 'pending'}
                    onChange={(e) => onUpdateStatus(order._id, e.target.value)}
                  >
                    <MenuItem value="pending">Pending</MenuItem>
                    <MenuItem value="processing">Processing</MenuItem>
                    <MenuItem value="completed">Completed</MenuItem>
                    <MenuItem value="cancelled">Cancelled</MenuItem>
                  </Select>
                </FormControl>
              </TableCell>
            </TableRow>
          ))}
          {orders.length === 0 && (
            <TableRow>
              <TableCell colSpan={7} sx={{ textAlign: 'center', py: 4 }}>
                <Receipt sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                <Typography variant="h6" color="text.secondary">
                  No orders found
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Orders will appear here when customers make purchases
                </Typography>
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

const ECommerce = () => {
  const dispatch = useDispatch();
  const { products, orders, loading, error } = useSelector((state) => state.ecommerce);
  const [tabValue, setTabValue] = useState(0);
  const [productDialogOpen, setProductDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  useEffect(() => {
    dispatch(fetchProducts());
    dispatch(fetchOrders());
  }, [dispatch]);
  
  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };
  
  const handleCreateProduct = () => {
    setEditingProduct(null);
    setProductDialogOpen(true);
  };
  
  const handleEditProduct = (product) => {
    setEditingProduct(product);
    setProductDialogOpen(true);
  };
  
  const handleDeleteProduct = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await dispatch(deleteProduct(id)).unwrap();
      } catch (error) {
        console.error('Delete failed:', error);
      }
    }
  };
  
  const handleSaveProduct = async (data) => {
    try {
      if (editingProduct) {
        await dispatch(updateProduct({ id: editingProduct._id, data })).unwrap();
      } else {
        await dispatch(createProduct(data)).unwrap();
      }
    } catch (error) {
      console.error('Save failed:', error);
    }
  };
  
  const handleToggleProductStatus = async (id, newStatus) => {
    try {
      await dispatch(updateProduct({ id, data: { status: newStatus } })).unwrap();
    } catch (error) {
      console.error('Status update failed:', error);
    }
  };
  
  const handleUpdateOrderStatus = async (id, newStatus) => {
    try {
      await dispatch(updateOrderStatus({ id, status: newStatus })).unwrap();
    } catch (error) {
      console.error('Order status update failed:', error);
    }
  };
  
  const filteredProducts = products.filter((product) =>
    product.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  const filteredOrders = orders.filter((order) =>
    order._id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.customer?.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  // Calculate stats
  const totalProducts = products.length;
  const activeProducts = products.filter(p => p.status === 'active').length;
  const totalOrders = orders.length;
  const pendingOrders = orders.filter(o => o.status === 'pending').length;
  const totalRevenue = orders
    .filter(o => o.status === 'completed')
    .reduce((sum, order) => sum + (order.total || 0), 0);
  
  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
          E-Commerce
        </Typography>
        
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          <TextField
            placeholder="Search..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            size="small"
            InputProps={{
              startAdornment: <Search sx={{ mr: 1, color: 'text.secondary' }} />,
            }}
          />
          {tabValue === 0 && (
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={handleCreateProduct}
              sx={{ textTransform: 'none' }}
            >
              Add Product
            </Button>
          )}
        </Box>
      </Box>
      
      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar sx={{ bgcolor: 'primary.main' }}>
                  <Inventory />
                </Avatar>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                    {totalProducts}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Total Products
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar sx={{ bgcolor: 'success.main' }}>
                  <CheckCircle />
                </Avatar>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                    {activeProducts}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Active Products
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar sx={{ bgcolor: 'info.main' }}>
                  <Receipt />
                </Avatar>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                    {totalOrders}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Total Orders
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar sx={{ bgcolor: 'success.main' }}>
                  <AttachMoney />
                </Avatar>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                    ${totalRevenue.toFixed(2)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Total Revenue
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      
      <Paper sx={{ width: '100%', mb: 2 }}>
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          aria-label="ecommerce tabs"
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab
            icon={<Inventory />}
            label={`Products (${totalProducts})`}
            iconPosition="start"
            sx={{ textTransform: 'none' }}
          />
          <Tab
            icon={
              <Badge badgeContent={pendingOrders} color="error">
                <Receipt />
              </Badge>
            }
            label={`Orders (${totalOrders})`}
            iconPosition="start"
            sx={{ textTransform: 'none' }}
          />
        </Tabs>
        
        <TabPanel value={tabValue} index={0}>
          <Grid container spacing={3}>
            {filteredProducts.map((product) => (
              <Grid item xs={12} sm={6} md={4} lg={3} key={product._id}>
                <ProductCard
                  product={product}
                  onEdit={handleEditProduct}
                  onDelete={handleDeleteProduct}
                  onToggleStatus={handleToggleProductStatus}
                />
              </Grid>
            ))}
            {filteredProducts.length === 0 && (
              <Grid item xs={12}>
                <Box sx={{ textAlign: 'center', py: 8 }}>
                  <Inventory sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                  <Typography variant="h6" color="text.secondary">
                    No products found
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                    Create your first product to start selling
                  </Typography>
                  <Button variant="contained" startIcon={<Add />} onClick={handleCreateProduct}>
                    Add Product
                  </Button>
                </Box>
              </Grid>
            )}
          </Grid>
        </TabPanel>
        
        <TabPanel value={tabValue} index={1}>
          <OrdersTable orders={filteredOrders} onUpdateStatus={handleUpdateOrderStatus} />
        </TabPanel>
      </Paper>
      
      <ProductDialog
        open={productDialogOpen}
        onClose={() => setProductDialogOpen(false)}
        product={editingProduct}
        onSave={handleSaveProduct}
      />
      
      {tabValue === 0 && (
        <Fab
          color="primary"
          aria-label="add product"
          onClick={handleCreateProduct}
          sx={{
            position: 'fixed',
            bottom: 16,
            right: 16,
          }}
        >
          <Add />
        </Fab>
      )}
    </Container>
  );
};

export default ECommerce;