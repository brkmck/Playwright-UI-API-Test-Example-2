const axios = require('axios');
const { logger } = require('./Logger');

class APIHelpers {
  constructor() {
    this.baseURL = 'https://dummyjson.com';
    this.timeout = 10000;
    this.headers = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    };
    this.authToken = null;
  }

  async initialize() {
    try {
      // Test API connectivity
      const response = await axios.get(`${this.baseURL}/products`, { timeout: 5000 });
      logger.info('API initialized successfully', { status: response.status });
      return true;
    } catch (error) {
      logger.error('Failed to initialize API', { error: error.message });
      return false;
    }
  }

  async close() {
    // Cleanup if needed
    logger.info('API helpers closed');
  }

  async isAPIAvailable() {
    try {
      const response = await axios.get(`${this.baseURL}/products`, { timeout: 5000 });
      return response.status === 200;
    } catch (error) {
      return false;
    }
  }

  async get(endpoint) {
    const startTime = Date.now();
    try {
      const response = await axios.get(`${this.baseURL}${endpoint}`, {
        headers: this.headers,
        timeout: this.timeout,
      });
      const responseTime = Date.now() - startTime;

      logger.logApiCall('GET', endpoint, response.status, responseTime);

      return {
        status: response.status,
        data: response.data,
        headers: response.headers,
        responseTime,
      };
    } catch (error) {
      const responseTime = Date.now() - startTime;
      logger.logApiCall('GET', endpoint, error.response?.status || 0, responseTime);
      throw error;
    }
  }

  async post(endpoint, data) {
    const startTime = Date.now();
    try {
      const response = await axios.post(`${this.baseURL}${endpoint}`, data, {
        headers: this.headers,
        timeout: this.timeout,
      });
      const responseTime = Date.now() - startTime;

      logger.logApiCall('POST', endpoint, response.status, responseTime);

      return {
        status: response.status,
        data: response.data,
        headers: response.headers,
        responseTime,
      };
    } catch (error) {
      const responseTime = Date.now() - startTime;
      logger.logApiCall('POST', endpoint, error.response?.status || 0, responseTime);
      throw error;
    }
  }

  async put(endpoint, data) {
    const startTime = Date.now();
    try {
      const response = await axios.put(`${this.baseURL}${endpoint}`, data, {
        headers: this.headers,
        timeout: this.timeout,
      });
      const responseTime = Date.now() - startTime;

      logger.logApiCall('PUT', endpoint, response.status, responseTime);

      return {
        status: response.status,
        data: response.data,
        headers: response.headers,
        responseTime,
      };
    } catch (error) {
      const responseTime = Date.now() - startTime;
      logger.logApiCall('PUT', endpoint, error.response?.status || 0, responseTime);
      throw error;
    }
  }

  async delete(endpoint) {
    const startTime = Date.now();
    try {
      const response = await axios.delete(`${this.baseURL}${endpoint}`, {
        headers: this.headers,
        timeout: this.timeout,
      });
      const responseTime = Date.now() - startTime;

      logger.logApiCall('DELETE', endpoint, response.status, responseTime);

      return {
        status: response.status,
        data: response.data,
        headers: response.headers,
        responseTime,
      };
    } catch (error) {
      const responseTime = Date.now() - startTime;
      logger.logApiCall('DELETE', endpoint, error.response?.status || 0, responseTime);
      throw error;
    }
  }

  async setAuthHeader(token) {
    this.authToken = token;
    this.headers['Authorization'] = `Bearer ${token}`;
    logger.info('Authorization header set', { token: token.substring(0, 10) + '...' });
  }

  async setContentTypeHeader(contentType) {
    this.headers['Content-Type'] = contentType;
    logger.info('Content-Type header set', { contentType });
  }

  async addCustomHeader(headerName, headerValue) {
    this.headers[headerName] = headerValue;
    logger.info('Custom header added', { headerName, headerValue });
  }

  async setTimeout(timeout) {
    this.timeout = timeout;
    logger.info('Request timeout set', { timeout });
  }

  async getWithQueryParams(endpoint, params) {
    const queryString = new URLSearchParams(params).toString();
    const fullEndpoint = `${endpoint}?${queryString}`;
    return await this.get(fullEndpoint);
  }

  async uploadFile(endpoint, filePath) {
    const startTime = Date.now();
    try {
      const FormData = require('form-data');
      const fs = require('fs');

      const form = new FormData();
      form.append('file', fs.createReadStream(filePath));

      const response = await axios.post(`${this.baseURL}${endpoint}`, form, {
        headers: {
          ...this.headers,
          ...form.getHeaders(),
        },
        timeout: this.timeout,
      });

      const responseTime = Date.now() - startTime;
      logger.logApiCall('POST', endpoint, response.status, responseTime);

      return {
        status: response.status,
        data: response.data,
        headers: response.headers,
        responseTime,
      };
    } catch (error) {
      const responseTime = Date.now() - startTime;
      logger.logApiCall('POST', endpoint, error.response?.status || 0, responseTime);
      throw error;
    }
  }

  // Assertion methods for every scenario
  async validateResponseSchema(data) {
    try {
      if (typeof data === 'object' && data !== null) {
        return true;
      }
      return false;
    } catch (error) {
      logger.error('Schema validation failed', { error: error.message });
      return false;
    }
  }

  async validateProductStructure(product) {
    const requiredFields = ['id', 'title', 'description', 'price', 'category', 'brand'];
    return requiredFields.every(field => product.hasOwnProperty(field));
  }

  async validateProductsListStructure(response) {
    const requiredFields = ['products', 'total', 'skip', 'limit'];
    return requiredFields.every(field => response.hasOwnProperty(field));
  }

  async validateUserStructure(user) {
    const requiredFields = ['id', 'firstName', 'lastName', 'email', 'username'];
    return requiredFields.every(field => user.hasOwnProperty(field));
  }

  async validateUsersListStructure(response) {
    const requiredFields = ['users', 'total', 'skip', 'limit'];
    return requiredFields.every(field => response.hasOwnProperty(field));
  }

  async validateCartStructure(cart) {
    const requiredFields = ['id', 'products', 'total', 'discountedTotal'];
    return requiredFields.every(field => cart.hasOwnProperty(field));
  }

  async validatePostStructure(post) {
    const requiredFields = ['id', 'title', 'body', 'userId'];
    return requiredFields.every(field => post.hasOwnProperty(field));
  }

  async validatePostsListStructure(response) {
    const requiredFields = ['posts', 'total', 'skip', 'limit'];
    return requiredFields.every(field => response.hasOwnProperty(field));
  }

  async validateTodoStructure(todo) {
    const requiredFields = ['id', 'todo', 'completed', 'userId'];
    return requiredFields.every(field => todo.hasOwnProperty(field));
  }

  async validateTodosListStructure(response) {
    const requiredFields = ['todos', 'total', 'skip', 'limit'];
    return requiredFields.every(field => response.hasOwnProperty(field));
  }

  async validateCommentStructure(comment) {
    const requiredFields = ['id', 'body', 'postId', 'user'];
    return requiredFields.every(field => comment.hasOwnProperty(field));
  }

  async validateCommentsListStructure(response) {
    const requiredFields = ['comments', 'total', 'skip', 'limit'];
    return requiredFields.every(field => response.hasOwnProperty(field));
  }

  async validateQuoteStructure(quote) {
    const requiredFields = ['id', 'quote', 'author'];
    return requiredFields.every(field => quote.hasOwnProperty(field));
  }

  async validateQuotesListStructure(response) {
    const requiredFields = ['quotes', 'total', 'skip', 'limit'];
    return requiredFields.every(field => response.hasOwnProperty(field));
  }

  async validatePaginationStructure(response) {
    const requiredFields = ['total', 'skip', 'limit'];
    return requiredFields.every(field => response.hasOwnProperty(field));
  }

  async validateSearchResults(products, searchTerm) {
    return products.every(product =>
      product.title.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }

  async validateCategoryProducts(products, expectedCategory) {
    return products.every(product => product.category === expectedCategory);
  }

  async validateProductId(product, expectedId) {
    return product.id === parseInt(expectedId);
  }

  async validateUserId(user, expectedId) {
    return user.id === parseInt(expectedId);
  }

  async validateCartUserId(cart, expectedUserId) {
    return cart.userId === parseInt(expectedUserId);
  }

  async validatePostUserId(post, expectedUserId) {
    return post.userId === parseInt(expectedUserId);
  }

  async validateTodoUserId(todo, expectedUserId) {
    return todo.userId === parseInt(expectedUserId);
  }

  async validateCommentPostId(comment, expectedPostId) {
    return comment.postId === parseInt(expectedPostId);
  }

  async validateResponseTime(responseTime, maxTime) {
    return responseTime < maxTime;
  }

  async validateArrayLength(array, expectedLength) {
    return array.length <= expectedLength;
  }

  async validateDataTypes(data, expectedTypes) {
    for (const [field, expectedType] of Object.entries(expectedTypes)) {
      if (data.hasOwnProperty(field)) {
        const actualType = Array.isArray(data[field]) ? 'array' : typeof data[field];
        if (actualType !== expectedType) {
          return false;
        }
      }
    }
    return true;
  }

  async sendConcurrentRequests(count) {
    const requests = [];
    for (let i = 0; i < count; i++) {
      requests.push(this.get('/products'));
    }

    try {
      const responses = await Promise.all(requests);
      return responses;
    } catch (error) {
      logger.error('Concurrent requests failed', { error: error.message });
      return [];
    }
  }

  async checkDataConsistency() {
    try {
      const response1 = await this.get('/products');
      const response2 = await this.get('/products');

      return response1.status === 200 && response2.status === 200;
    } catch (error) {
      logger.error('Data consistency check failed', { error: error.message });
      return false;
    }
  }

  // Legacy method for backward compatibility
  async getMarketData() {
    return await this.get('/products');
  }

  // Login and Authentication Methods
  async loginUser(credentials) {
    try {
      const response = await this.post('/auth/login', credentials);

      if (response.status === 200 && response.data.token) {
        // Store the token for subsequent API calls
        await this.setAuthHeader(response.data.token);
        logger.info('User logged in successfully', {
          userId: response.data.id,
          token: response.data.token.substring(0, 10) + '...',
        });
      }

      return response;
    } catch (error) {
      logger.error('Login failed', {
        error: error.message,
        credentials: { email: credentials.username || credentials.email },
      });
      throw error;
    }
  }

  async getUserCredentials(userId = null) {
    try {
      let endpoint = '/users';
      if (userId) {
        endpoint = `/users/${userId}`;
      }

      const response = await this.get(endpoint);

      if (response.status === 200) {
        logger.info('User credentials retrieved successfully', {
          userId: userId || 'all',
          count: userId ? 1 : response.data.users?.length || 0,
        });
      }

      return response;
    } catch (error) {
      logger.error('Failed to get user credentials', {
        error: error.message,
        userId: userId,
      });
      throw error;
    }
  }

  async validateLoginResponse(response) {
    try {
      const requiredFields = [
        'id',
        'username',
        'email',
        'firstName',
        'lastName',
        'gender',
        'image',
        'token',
      ];
      const hasAllFields = requiredFields.every(field => response.data.hasOwnProperty(field));

      if (!hasAllFields) {
        logger.warn('Login response missing required fields', {
          missingFields: requiredFields.filter(field => !response.data.hasOwnProperty(field)),
        });
        return false;
      }

      // Validate token format (should be a non-empty string)
      if (
        !response.data.token ||
        typeof response.data.token !== 'string' ||
        response.data.token.length < 10
      ) {
        logger.warn('Invalid token format in login response');
        return false;
      }

      // Validate user ID (should be a positive integer)
      if (!response.data.id || typeof response.data.id !== 'number' || response.data.id <= 0) {
        logger.warn('Invalid user ID in login response');
        return false;
      }

      logger.info('Login response validation passed');
      return true;
    } catch (error) {
      logger.error('Login response validation failed', { error: error.message });
      return false;
    }
  }

  async validateUserCredentials(user) {
    try {
      const requiredFields = ['id', 'username', 'email', 'firstName', 'lastName'];
      const hasAllFields = requiredFields.every(field => user.hasOwnProperty(field));

      if (!hasAllFields) {
        logger.warn('User credentials missing required fields', {
          missingFields: requiredFields.filter(field => !user.hasOwnProperty(field)),
        });
        return false;
      }

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(user.email)) {
        logger.warn('Invalid email format in user credentials');
        return false;
      }

      // Validate username (should be non-empty string)
      if (!user.username || typeof user.username !== 'string' || user.username.trim() === '') {
        logger.warn('Invalid username in user credentials');
        return false;
      }

      logger.info('User credentials validation passed');
      return true;
    } catch (error) {
      logger.error('User credentials validation failed', { error: error.message });
      return false;
    }
  }

  async testProtectedEndpoint(endpoint) {
    try {
      if (!this.authToken) {
        throw new Error('No authentication token available');
      }

      const response = await this.get(endpoint);
      logger.info('Protected endpoint accessed successfully', {
        endpoint,
        status: response.status,
      });
      return response;
    } catch (error) {
      logger.error('Failed to access protected endpoint', {
        error: error.message,
        endpoint,
        hasToken: !!this.authToken,
      });
      throw error;
    }
  }

  async logout() {
    try {
      // Clear the stored token
      this.authToken = null;
      delete this.headers['Authorization'];
      logger.info('User logged out successfully');
      return true;
    } catch (error) {
      logger.error('Logout failed', { error: error.message });
      return false;
    }
  }

  // Products API Methods
  async getProductsWithLimit(limit = 10, skip = 0) {
    try {
      if (!this.authToken) {
        throw new Error('Authentication required. Please login first.');
      }

      const endpoint = `/auth/products?limit=${limit}&skip=${skip}`;
      const response = await this.get(endpoint);

      if (response.status === 200) {
        logger.info('Products retrieved successfully with authentication', {
          limit,
          skip,
          actualCount: response.data.products?.length || 0,
          total: response.data.total || 0,
        });
      }

      return response;
    } catch (error) {
      logger.error('Failed to get products with limit', {
        error: error.message,
        limit,
        skip,
        hasToken: !!this.authToken,
      });
      throw error;
    }
  }

  async getProductsByCategory(category, limit = 10) {
    try {
      if (!this.authToken) {
        throw new Error('Authentication required. Please login first.');
      }

      const endpoint = `/auth/products/category/${encodeURIComponent(category)}?limit=${limit}`;
      const response = await this.get(endpoint);

      if (response.status === 200) {
        logger.info('Products by category retrieved successfully', {
          category,
          limit,
          actualCount: response.data.products?.length || 0,
        });
      }

      return response;
    } catch (error) {
      logger.error('Failed to get products by category', {
        error: error.message,
        category,
        limit,
        hasToken: !!this.authToken,
      });
      throw error;
    }
  }

  async searchProducts(query, limit = 10) {
    try {
      if (!this.authToken) {
        throw new Error('Authentication required. Please login first.');
      }

      const endpoint = `/auth/products/search?q=${encodeURIComponent(query)}&limit=${limit}`;
      const response = await this.get(endpoint);

      if (response.status === 200) {
        logger.info('Products search completed successfully', {
          query,
          limit,
          actualCount: response.data.products?.length || 0,
          total: response.data.total || 0,
        });
      }

      return response;
    } catch (error) {
      logger.error('Failed to search products', {
        error: error.message,
        query,
        limit,
        hasToken: !!this.authToken,
      });
      throw error;
    }
  }

  async validateProductsResponse(response, expectedLimit) {
    try {
      // Check if response has required structure
      if (!response.data || !response.data.products) {
        logger.warn('Products response missing required structure');
        return false;
      }

      const actualCount = response.data.products.length;
      const total = response.data.total || 0;
      const skip = response.data.skip || 0;
      const limit = response.data.limit || 0;

      // Validate that products array contains exactly the number of items specified by limit
      if (actualCount !== expectedLimit) {
        logger.warn('Products count mismatch', {
          expected: expectedLimit,
          actual: actualCount,
          total,
          skip,
          limit,
        });
        return false;
      }

      // Validate pagination structure
      if (limit !== expectedLimit) {
        logger.warn('Limit value mismatch', { expected: expectedLimit, actual: limit });
        return false;
      }

      // Validate that we don't exceed total available products
      if (skip + actualCount > total && total > 0) {
        logger.warn('Pagination exceeds total products', { skip, actualCount, total });
        return false;
      }

      // Validate each product structure
      for (const product of response.data.products) {
        const isValidProduct = await this.validateProductStructure(product);
        if (!isValidProduct) {
          logger.warn('Invalid product structure found', { productId: product.id });
          return false;
        }
      }

      logger.info('Products response validation passed', {
        count: actualCount,
        limit: expectedLimit,
        total,
        skip,
      });
      return true;
    } catch (error) {
      logger.error('Products response validation failed', { error: error.message });
      return false;
    }
  }

  async validateProductStructure(product) {
    try {
      const requiredFields = ['id', 'title', 'description', 'price', 'category', 'brand'];
      const hasAllFields = requiredFields.every(field => product.hasOwnProperty(field));

      if (!hasAllFields) {
        logger.warn('Product missing required fields', {
          productId: product.id,
          missingFields: requiredFields.filter(field => !product.hasOwnProperty(field)),
        });
        return false;
      }

      // Validate data types
      if (typeof product.id !== 'number' || product.id <= 0) {
        logger.warn('Invalid product ID', { productId: product.id });
        return false;
      }

      if (typeof product.title !== 'string' || product.title.trim() === '') {
        logger.warn('Invalid product title', { productId: product.id });
        return false;
      }

      if (typeof product.price !== 'number' || product.price < 0) {
        logger.warn('Invalid product price', { productId: product.id, price: product.price });
        return false;
      }

      if (typeof product.category !== 'string' || product.category.trim() === '') {
        logger.warn('Invalid product category', { productId: product.id });
        return false;
      }

      return true;
    } catch (error) {
      logger.error('Product structure validation failed', { error: error.message });
      return false;
    }
  }

  async testProductsEndpointWithDifferentLimits(limits = [5, 10, 20, 50]) {
    try {
      if (!this.authToken) {
        throw new Error('Authentication required. Please login first.');
      }

      const results = [];

      for (const limit of limits) {
        try {
          const response = await this.getProductsWithLimit(limit);
          const isValid = await this.validateProductsResponse(response, limit);

          results.push({
            limit,
            success: true,
            isValid,
            actualCount: response.data.products?.length || 0,
            total: response.data.total || 0,
            responseTime: response.responseTime,
          });
        } catch (error) {
          results.push({
            limit,
            success: false,
            error: error.message,
            isValid: false,
          });
        }
      }

      logger.info('Products endpoint testing with different limits completed', {
        totalTests: limits.length,
        successfulTests: results.filter(r => r.success).length,
        validResponses: results.filter(r => r.isValid).length,
      });

      return results;
    } catch (error) {
      logger.error('Failed to test products endpoint with different limits', {
        error: error.message,
      });
      throw error;
    }
  }

  // Case Study 3: Update and Delete Product Methods
  async getFirstProduct() {
    try {
      if (!this.authToken) {
        throw new Error('Authentication required. Please login first.');
      }

      const response = await this.get('/auth/products?limit=1');

      if (response.status === 200 && response.data.products && response.data.products.length > 0) {
        const firstProduct = response.data.products[0];
        logger.info('First product retrieved successfully', {
          productId: firstProduct.id,
          productTitle: firstProduct.title,
        });
        return firstProduct;
      } else {
        throw new Error('No products available or invalid response structure');
      }
    } catch (error) {
      logger.error('Failed to get first product', { error: error.message });
      throw error;
    }
  }

  async updateProduct(productId, updateData) {
    try {
      if (!this.authToken) {
        throw new Error('Authentication required. Please login first.');
      }

      const response = await this.put(`/auth/products/${productId}`, updateData);

      if (response.status === 200) {
        logger.info('Product updated successfully', {
          productId,
          updateData,
          responseData: response.data,
        });
      }

      return response;
    } catch (error) {
      logger.error('Failed to update product', {
        error: error.message,
        productId,
        updateData,
      });
      throw error;
    }
  }

  async deleteProduct(productId) {
    try {
      if (!this.authToken) {
        throw new Error('Authentication required. Please login first.');
      }

      const response = await this.delete(`/auth/products/${productId}`);

      if (response.status === 200) {
        logger.info('Product deleted successfully', {
          productId,
          responseData: response.data,
        });
      }

      return response;
    } catch (error) {
      logger.error('Failed to delete product', {
        error: error.message,
        productId,
      });
      throw error;
    }
  }

  async verifyProductDeleted(productId) {
    try {
      if (!this.authToken) {
        throw new Error('Authentication required. Please login first.');
      }

      const response = await this.get(`/auth/products/${productId}`);

      // If product is deleted, this should return 404 or error
      if (response.status === 404) {
        logger.info('Product deletion verified successfully', { productId });
        return true;
      } else {
        logger.warn('Product still exists after deletion attempt', {
          productId,
          status: response.status,
        });
        return false;
      }
    } catch (error) {
      // If the product is deleted, the API might return an error
      if (error.response && error.response.status === 404) {
        logger.info('Product deletion verified successfully (404 error)', { productId });
        return true;
      }
      logger.error('Error verifying product deletion', {
        error: error.message,
        productId,
      });
      throw error;
    }
  }

  async validateProductUpdateResponse(response, originalProduct, updateData) {
    try {
      if (!response.data) {
        logger.warn('Update response missing data');
        return false;
      }

      const updatedProduct = response.data;

      // Verify the product was updated with the new data
      for (const [field, value] of Object.entries(updateData)) {
        if (updatedProduct[field] !== value) {
          logger.warn('Product update validation failed', {
            field,
            expected: value,
            actual: updatedProduct[field],
          });
          return false;
        }
      }

      // Verify other fields remain unchanged
      const unchangedFields = ['id', 'category', 'brand', 'price'];
      for (const field of unchangedFields) {
        if (originalProduct[field] !== updatedProduct[field]) {
          logger.warn('Product unchanged field was modified', {
            field,
            original: originalProduct[field],
            updated: updatedProduct[field],
          });
          return false;
        }
      }

      logger.info('Product update validation passed');
      return true;
    } catch (error) {
      logger.error('Product update validation failed', { error: error.message });
      return false;
    }
  }
}

module.exports = { APIHelpers };
