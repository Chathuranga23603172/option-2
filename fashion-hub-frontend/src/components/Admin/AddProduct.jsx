// src/components/Admin/AddProduct.jsx
import React, { useState, useEffect } from 'react';
import API from '../../api/axios';
import { toast } from 'react-toastify';
import { FaImage, FaTimes, FaDownload } from 'react-icons/fa';
import { imageToBase64Compressed } from '../../utils/imageCompressor';

const AddProduct = () => {
  const [activeCategory, setActiveCategory] = useState('menswear');
  const [products, setProducts] = useState([]);
  const [viewMode, setViewMode] = useState('add'); // 'add' or 'list'
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: 'menswear',
    subcategory: '',
    images: [],
    price: '',
    discountPercentage: 0,
    sizes: [],
    stock: '',
    brand: '',
    isBestSeller: false,
    growthStage: '',
    comboType: ''
  });

  const [imagePreview, setImagePreview] = useState([]);
  const [uploading, setUploading] = useState(false);

  const subcategories = {
    menswear: ['T-shirts', 'Trousers', 'Accessories', 'Footwear'],
    womenswear: ['T-shirts', 'Jeans', 'Skirts', 'Accessories', 'Footwear'],
    kidswear: ['T-shirts', 'Trousers', 'Accessories', 'Footwear'],
    stylecombo: ['Wedding fits', 'Smart Casuals', 'Summer kits']
  };

  const growthStages = ['Baby 0-36mts', 'Kids 2-12yrs', 'Teens 13-16yrs'];
  const allSizes = ['S', 'M', 'L', 'XL', 'XXL'];

  useEffect(() => {
    if (viewMode === 'list') {
      fetchProducts();
    }
  }, [viewMode, activeCategory]);

  const fetchProducts = async () => {
    try {
      const { data } = await API.get(`/products?category=${activeCategory}`);
      setProducts(data.products);
    } catch (error) {
      console.error('Error fetching products:', error);
      toast.error('Failed to load products');
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleSizeToggle = (size) => {
    setFormData({
      ...formData,
      sizes: formData.sizes.includes(size)
        ? formData.sizes.filter(s => s !== size)
        : [...formData.sizes, size]
    });
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    
    if (imagePreview.length + files.length > 4) {
      toast.error('Maximum 4 images allowed');
      return;
    }

    setUploading(true);

    try {
      const uploadedUrls = [];
      
      for (let file of files) {
        // Validate file size BEFORE compression
        if (file.size > 10 * 1024 * 1024) { // 10MB limit
          toast.error(`${file.name} is too large. Maximum size is 10MB`);
          continue;
        }

        // Allow any image/* mime type
        if (!file.type || !file.type.startsWith('image/')) {
          toast.error(`${file.name} is not an image file`);
          continue;
        }

        try {
          // Compress image before converting to base64
          const compressedBase64 = await imageToBase64Compressed(file);
          
          // Check compressed size (base64 is about 33% larger than original)
          const compressedSizeKB = (compressedBase64.length * 0.75) / 1024;
          console.log(`Original: ${(file.size / 1024).toFixed(2)}KB, Compressed: ${compressedSizeKB.toFixed(2)}KB`);
          
          uploadedUrls.push(compressedBase64);
        } catch (compressionError) {
          console.error('Compression error:', compressionError);
          toast.error(`Failed to compress ${file.name}`);
        }
      }

      if (uploadedUrls.length > 0) {
        setImagePreview([...imagePreview, ...uploadedUrls]);
        setFormData({
          ...formData,
          images: [...formData.images, ...uploadedUrls]
        });
        toast.success(`${uploadedUrls.length} image(s) uploaded successfully`);
      }
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Failed to upload images');
    }

    setUploading(false);
  };

  const removeImage = (index) => {
    setImagePreview(imagePreview.filter((_, i) => i !== index));
    setFormData({
      ...formData,
      images: formData.images.filter((_, i) => i !== index)
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.images.length === 0) {
      toast.error('Please upload at least one image');
      return;
    }

    if (formData.sizes.length === 0) {
      toast.error('Please select at least one size');
      return;
    }

    try {
      // Calculate salePrice before sending
      const salePrice = formData.price - (formData.price * formData.discountPercentage / 100);
      
      const productData = {
        ...formData,
        salePrice: salePrice,
        price: parseFloat(formData.price),
        discountPercentage: parseFloat(formData.discountPercentage),
        stock: parseInt(formData.stock)
      };

      console.log('Submitting product data:', productData);
      const response = await API.post('/products', productData);
      console.log('Product created successfully:', response.data);
      toast.success('Product added successfully!');
      handleReset();
      if (viewMode === 'list') {
        fetchProducts();
      }
    } catch (error) {
      console.error('Error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        headers: error.response?.headers
      });
      
      if (error.response?.status === 401) {
        toast.error('Unauthorized. Please login as admin.');
      } else if (error.response?.status === 403) {
        toast.error('Access denied. Admin privileges required.');
      } else if (error.response?.status === 400) {
        toast.error(error.response?.data?.message || 'Invalid product data');
      } else {
        toast.error(error.response?.data?.message || 'Failed to add product');
      }
    }
  };

  const handleReset = () => {
    setFormData({
      name: '',
      description: '',
      category: activeCategory,
      subcategory: '',
      images: [],
      price: '',
      discountPercentage: 0,
      sizes: [],
      stock: '',
      brand: '',
      isBestSeller: false,
      growthStage: '',
      comboType: ''
    });
    setImagePreview([]);
  };

  const handleDelete = async (productId) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;

    try {
      await API.delete(`/products/${productId}`);
      toast.success('Product deleted successfully');
      fetchProducts();
    } catch (error) {
      console.error('Error deleting product:', error);
      toast.error(error.response?.data?.message || 'Failed to delete product');
    }
  };

  const downloadProductPDF = async () => {
    try {
      const response = await API.get(`/pdf/products/${activeCategory}`, {
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${activeCategory}_products.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      toast.success('PDF downloaded!');
    } catch (error) {
      console.error('Error downloading PDF:', error);
      toast.error('Failed to download PDF');
    }
  };

  return (
    <div className="add-product-container">
      <div className="page-header">
        <h1>Product Management</h1>
        <div className="view-toggle">
          <button 
            className={viewMode === 'add' ? 'active' : ''}
            onClick={() => setViewMode('add')}
          >
            Add Product
          </button>
          <button 
            className={viewMode === 'list' ? 'active' : ''}
            onClick={() => setViewMode('list')}
          >
            View Products
          </button>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="category-tabs">
        <button
          className={activeCategory === 'menswear' ? 'active' : ''}
          onClick={() => {
            setActiveCategory('menswear');
            setFormData({ ...formData, category: 'menswear', subcategory: '', growthStage: '', comboType: '' });
          }}
        >
          Menswear
        </button>
        <button
          className={activeCategory === 'womenswear' ? 'active' : ''}
          onClick={() => {
            setActiveCategory('womenswear');
            setFormData({ ...formData, category: 'womenswear', subcategory: '', growthStage: '', comboType: '' });
          }}
        >
          Womenswear
        </button>
        <button
          className={activeCategory === 'kidswear' ? 'active' : ''}
          onClick={() => {
            setActiveCategory('kidswear');
            setFormData({ ...formData, category: 'kidswear', subcategory: '', growthStage: '', comboType: '' });
          }}
        >
          Kidswear
        </button>
        <button
          className={activeCategory === 'stylecombo' ? 'active' : ''}
          onClick={() => {
            setActiveCategory('stylecombo');
            setFormData({ ...formData, category: 'stylecombo', subcategory: '', growthStage: '', comboType: '' });
          }}
        >
          StyleCombo
        </button>
      </div>

      {viewMode === 'add' ? (
        <form onSubmit={handleSubmit} className="product-form">
          {/* Image Upload */}
          <div className="form-section">
            <h3>Product Images (Max 4)</h3>
            <p className="helper-text">Images will be automatically compressed. Max 10MB per image.</p>
            <div className="image-upload-grid">
              {imagePreview.map((img, index) => (
                <div key={index} className="image-preview">
                  <img src={img} alt={`Preview ${index + 1}`} />
                  <button 
                    type="button" 
                    className="remove-image"
                    onClick={() => removeImage(index)}
                  >
                    <FaTimes />
                  </button>
                </div>
              ))}
              
              {imagePreview.length < 4 && (
                <label className="image-upload-box">
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageUpload}
                    disabled={uploading}
                  />
                  <FaImage />
                  <span>{uploading ? 'Uploading...' : 'Add Image'}</span>
                </label>
              )}
            </div>
          </div>

          {/* Product Details */}
          <div className="form-section">
            <h3>Product Details</h3>
            <div className="form-grid">
              <div className="form-group">
                <label>Product Name *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Brand</label>
                <input
                  type="text"
                  name="brand"
                  value={formData.brand}
                  onChange={handleInputChange}
                />
              </div>

              <div className="form-group">
                <label>Subcategory *</label>
                <select
                  name="subcategory"
                  value={formData.subcategory}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">Select subcategory</option>
                  {subcategories[activeCategory].map(sub => (
                    <option key={sub} value={sub}>{sub}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Stock Quantity *</label>
                <input
                  type="number"
                  name="stock"
                  value={formData.stock}
                  onChange={handleInputChange}
                  min="0"
                  required
                />
              </div>

              {activeCategory === 'kidswear' && (
                <div className="form-group">
                  <label>Growth Stage</label>
                  <select
                    name="growthStage"
                    value={formData.growthStage}
                    onChange={handleInputChange}
                  >
                    <option value="">Select growth stage</option>
                    {growthStages.map(stage => (
                      <option key={stage} value={stage}>{stage}</option>
                    ))}
                  </select>
                </div>
              )}

              {activeCategory === 'stylecombo' && (
                <div className="form-group">
                  <label>Combo Type</label>
                  <select
                    name="comboType"
                    value={formData.comboType}
                    onChange={handleInputChange}
                  >
                    <option value="">Select combo type</option>
                    {subcategories.stylecombo.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="form-group full-width">
                <label>Product Description *</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows="4"
                  required
                />
              </div>
            </div>
          </div>

          {/* Sizes */}
          <div className="form-section">
            <h3>Select Sizes *</h3>
            <div className="size-selector-grid">
              {allSizes.map(size => (
                <button
                  key={size}
                  type="button"
                  className={`size-box ${formData.sizes.includes(size) ? 'selected' : ''}`}
                  onClick={() => handleSizeToggle(size)}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* Pricing */}
          <div className="form-section">
            <h3>Pricing</h3>
            <div className="form-grid">
              <div className="form-group">
                <label>Product Price ($) *</label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleInputChange}
                  min="0"
                  step="0.01"
                  required
                />
              </div>

              <div className="form-group">
                <label>Discount Percentage (%)</label>
                <input
                  type="number"
                  name="discountPercentage"
                  value={formData.discountPercentage}
                  onChange={handleInputChange}
                  min="0"
                  max="100"
                />
              </div>

              {formData.price && formData.discountPercentage > 0 && (
                <div className="form-group">
                  <label>Sale Price</label>
                  <input
                    type="text"
                    value={`$${(formData.price - (formData.price * formData.discountPercentage / 100)).toFixed(2)}`}
                    disabled
                    className="calculated-price"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Best Seller */}
          <div className="form-section">
            <label className="checkbox-label">
              <input
                type="checkbox"
                name="isBestSeller"
                checked={formData.isBestSeller}
                onChange={handleInputChange}
              />
              <span>Mark as Best Seller</span>
            </label>
          </div>

          {/* Action Buttons */}
          <div className="form-actions">
            <button type="submit" className="submit-btn">
              Add Product
            </button>
            <button type="button" className="reset-btn" onClick={handleReset}>
              Reset
            </button>
          </div>
        </form>
      ) : (
        <div className="products-list">
          <div className="list-header">
            <h3>{products.length} Products</h3>
            <button className="download-pdf-btn" onClick={downloadProductPDF}>
              <FaDownload /> Download PDF
            </button>
          </div>
          
          <div className="products-table">
            <table>
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Name</th>
                  <th>Brand</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map(product => (
                  <tr key={product._id}>
                    <td>
                      <img src={product.images[0]} alt={product.name} className="table-image" />
                    </td>
                    <td>{product.name}</td>
                    <td>{product.brand || 'N/A'}</td>
                    <td>${product.salePrice.toFixed(2)}</td>
                    <td>{product.stock}</td>
                    <td>
                      <span className={`status-badge ${product.stock > 10 ? 'in-stock' : 'low-stock'}`}>
                        {product.stock > 10 ? 'In Stock' : 'Low Stock'}
                      </span>
                    </td>
                    <td>
                      <button 
                        className="delete-btn-small"
                        onClick={() => handleDelete(product._id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AddProduct;