const { Given, When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');
const { logger } = require('../utils/Logger');
const { APIHelpers } = require('../utils/APIHelpers');

// Background steps (reuse from existing step definitions)
Given('I have access to the dummyjson.com API', async function () {
  this.apiHelpers = new APIHelpers();
  await this.apiHelpers.initialize();
  this.storedTokens = new Map();
  logger.logStep('Initialize API access', 'PASSED');
});

Given('the API service is running', async function () {
  const isAvailable = await this.apiHelpers.isAPIAvailable();
  expect(isAvailable).toBeTruthy();
  logger.logStep('Verify API service is running', 'PASSED');
});

Given('I have successfully logged in and received an access token', async function () {
  try {
    // First get user credentials
    const usersResponse = await this.apiHelpers.getUserCredentials();
    expect(usersResponse.status).toBe(200);
    expect(usersResponse.data.users).toBeDefined();
    expect(usersResponse.data.users.length).toBeGreaterThan(0);

    this.validUser = usersResponse.data.users[0];

    // Login to get access token
    const response = await this.apiHelpers.loginUser({
      username: this.validUser.username,
      password: this.validUser.password,
    });

    expect(response.status).toBe(200);
    expect(response.data.token).toBeDefined();

    // Store the token
    this.currentToken = response.data.token;
    this.currentUserId = response.data.id;

    logger.logStep('Login and receive access token', 'PASSED');
  } catch (error) {
    logger.error('Failed to login and get token', { error: error.message });
    throw error;
  }
});

// Case Study 3 specific setup steps
Given('I want to retrieve the first product from the products endpoint', async function () {
  this.operationType = 'retrieve_first_product';
  logger.logStep('Setup first product retrieval', 'PASSED');
});

Given('I have retrieved the first product for validation', async function () {
  try {
    this.firstProduct = await this.apiHelpers.getFirstProduct();
    expect(this.firstProduct).toBeDefined();
    expect(this.firstProduct.id).toBeDefined();
    logger.logStep('Retrieve first product for validation', 'PASSED');
  } catch (error) {
    logger.error('Failed to retrieve first product for validation', { error: error.message });
    throw error;
  }
});

Given('I have an invalid product identifier', async function () {
  this.invalidProductId = 999999; // Use a very high ID that likely doesn't exist
  logger.logStep('Setup invalid product identifier', 'PASSED');
});

Given('I want to measure operation performance', async function () {
  this.performanceTracking = true;
  this.operationStartTime = Date.now();
  logger.logStep('Setup performance tracking', 'PASSED');
});

// Action steps
When('I retrieve the first product using the stored token', async function () {
  try {
    this.firstProduct = await this.apiHelpers.getFirstProduct();
    this.retrievalTime = Date.now();
    logger.logStep('Retrieve first product using stored token', 'PASSED');
  } catch (error) {
    this.retrievalError = error;
    logger.logStep('First product retrieval failed', 'FAILED');
  }
});

When('I update the product name to {string}', async function (newProductName) {
  try {
    expect(this.firstProduct).toBeDefined();
    expect(this.firstProduct.id).toBeDefined();

    this.updateData = { title: newProductName };
    this.updateStartTime = Date.now();

    this.updateResponse = await this.apiHelpers.updateProduct(
      this.firstProduct.id,
      this.updateData
    );

    this.updateTime = Date.now() - this.updateStartTime;
    logger.logStep(`Update product name to "${newProductName}"`, 'PASSED');
  } catch (error) {
    this.updateError = error;
    logger.logStep('Product name update failed', 'FAILED');
  }
});

When('I update multiple fields of the product', async function () {
  try {
    expect(this.firstProduct).toBeDefined();
    expect(this.firstProduct.id).toBeDefined();

    this.multipleUpdateData = {
      title: 'Multi-Field Updated Product',
      description: 'This product has been updated with multiple fields for Case Study 3',
      price: 99.99,
    };

    this.multipleUpdateResponse = await this.apiHelpers.updateProduct(
      this.firstProduct.id,
      this.multipleUpdateData
    );

    logger.logStep('Update multiple product fields', 'PASSED');
  } catch (error) {
    this.multipleUpdateError = error;
    logger.logStep('Multiple field update failed', 'FAILED');
  }
});

When('I delete the updated product using its identifier', async function () {
  try {
    expect(this.firstProduct).toBeDefined();
    expect(this.firstProduct.id).toBeDefined();

    this.deleteStartTime = Date.now();

    this.deleteResponse = await this.apiHelpers.deleteProduct(this.firstProduct.id);

    this.deleteTime = Date.now() - this.deleteStartTime;
    logger.logStep('Delete updated product using identifier', 'PASSED');
  } catch (error) {
    this.deleteError = error;
    logger.logStep('Product deletion failed', 'FAILED');
  }
});

When('I delete the product after multiple updates', async function () {
  try {
    expect(this.firstProduct).toBeDefined();
    expect(this.firstProduct.id).toBeDefined();

    this.finalDeleteResponse = await this.apiHelpers.deleteProduct(this.firstProduct.id);

    logger.logStep('Delete product after multiple updates', 'PASSED');
  } catch (error) {
    this.finalDeleteError = error;
    logger.logStep('Final product deletion failed', 'FAILED');
  }
});

When('I attempt to update the invalid product', async function () {
  try {
    this.invalidUpdateResponse = await this.apiHelpers.updateProduct(this.invalidProductId, {
      title: 'Invalid Product Update',
    });
    logger.logStep('Attempt to update invalid product', 'PASSED');
  } catch (error) {
    this.invalidUpdateError = error;
    logger.logStep('Invalid product update failed as expected', 'PASSED');
  }
});

When('I attempt to delete the invalid product', async function () {
  try {
    this.invalidDeleteResponse = await this.apiHelpers.deleteProduct(this.invalidProductId);
    logger.logStep('Attempt to delete invalid product', 'PASSED');
  } catch (error) {
    this.invalidDeleteError = error;
    logger.logStep('Invalid product deletion failed as expected', 'PASSED');
  }
});

When('I execute the complete update and delete sequence', async function () {
  try {
    // Execute the complete sequence
    this.sequenceStartTime = Date.now();

    // Step 1: Get first product
    this.firstProduct = await this.apiHelpers.getFirstProduct();

    // Step 2: Update product
    this.updateResponse = await this.apiHelpers.updateProduct(this.firstProduct.id, {
      title: 'Sequential Update and Delete Test',
    });

    // Step 3: Delete product
    this.deleteResponse = await this.apiHelpers.deleteProduct(this.firstProduct.id);

    this.sequenceTime = Date.now() - this.sequenceStartTime;
    logger.logStep('Execute complete update and delete sequence', 'PASSED');
  } catch (error) {
    this.sequenceError = error;
    logger.logStep('Complete sequence execution failed', 'FAILED');
  }
});

// Assertion steps
Then('I should receive a valid product with all required fields', async function () {
  expect(this.firstProduct).toBeDefined();
  expect(this.firstProduct.id).toBeDefined();
  expect(this.firstProduct.title).toBeDefined();
  expect(this.firstProduct.description).toBeDefined();
  expect(this.firstProduct.price).toBeDefined();
  expect(this.firstProduct.category).toBeDefined();
  expect(this.firstProduct.brand).toBeDefined();

  logger.logStep('Verify valid product with all required fields', 'PASSED');
});

Then('the product should have a unique identifier', async function () {
  expect(this.firstProduct.id).toBeGreaterThan(0);
  expect(typeof this.firstProduct.id).toBe('number');

  logger.logStep('Verify product has unique identifier', 'PASSED');
});

Then('the product should be updated successfully', async function () {
  expect(this.updateResponse).toBeDefined();
  expect(this.updateResponse.status).toBe(200);
  expect(this.updateResponse.data).toBeDefined();

  logger.logStep('Verify product update success', 'PASSED');
});

Then('the response should contain the updated product information', async function () {
  expect(this.updateResponse.data.id).toBe(this.firstProduct.id);
  expect(this.updateResponse.data.title).toBe(this.updateData.title);

  logger.logStep('Verify updated product information in response', 'PASSED');
});

Then('the product name should match the new value exactly', async function () {
  expect(this.updateResponse.data.title).toBe(this.updateData.title);

  logger.logStep('Verify product name matches new value exactly', 'PASSED');
});

Then('other product fields should remain unchanged', async function () {
  const unchangedFields = ['id', 'category', 'brand', 'price'];

  for (const field of unchangedFields) {
    expect(this.updateResponse.data[field]).toBe(this.firstProduct[field]);
  }

  logger.logStep('Verify other product fields remain unchanged', 'PASSED');
});

Then('the update response should be valid according to business rules', async function () {
  const isValid = await this.apiHelpers.validateProductUpdateResponse(
    this.updateResponse,
    this.firstProduct,
    this.updateData
  );
  expect(isValid).toBeTruthy();

  logger.logStep('Verify update response validity according to business rules', 'PASSED');
});

Then('the product should be deleted successfully', async function () {
  expect(this.deleteResponse).toBeDefined();
  expect(this.deleteResponse.status).toBe(200);

  logger.logStep('Verify product deletion success', 'PASSED');
});

Then('the deletion response should indicate success', async function () {
  expect(this.deleteResponse.data).toBeDefined();
  // The API might return the deleted product data or a success message
  expect(this.deleteResponse.status).toBe(200);

  logger.logStep('Verify deletion response indicates success', 'PASSED');
});

Then('the product should no longer exist in the system', async function () {
  const isDeleted = await this.apiHelpers.verifyProductDeleted(this.firstProduct.id);
  expect(isDeleted).toBeTruthy();

  logger.logStep('Verify product no longer exists in system', 'PASSED');
});

Then('subsequent attempts to access the deleted product should fail', async function () {
  try {
    await this.apiHelpers.get(`/auth/products/${this.firstProduct.id}`);
    throw new Error('Deleted product should not be accessible');
  } catch (error) {
    // This is expected - the product should not be found
    expect(error.response?.status).toBe(404);
    logger.logStep('Verify subsequent access to deleted product fails', 'PASSED');
  }
});

Then('all specified fields should be updated correctly', async function () {
  expect(this.multipleUpdateResponse).toBeDefined();
  expect(this.multipleUpdateResponse.status).toBe(200);

  for (const [field, value] of Object.entries(this.multipleUpdateData)) {
    expect(this.multipleUpdateResponse.data[field]).toBe(value);
  }

  logger.logStep('Verify all specified fields updated correctly', 'PASSED');
});

Then('the response should maintain data consistency', async function () {
  const isValid = await this.apiHelpers.validateProductUpdateResponse(
    this.multipleUpdateResponse,
    this.firstProduct,
    this.multipleUpdateData
  );
  expect(isValid).toBeTruthy();

  logger.logStep('Verify response maintains data consistency', 'PASSED');
});

Then('the product structure should remain valid', async function () {
  const isValid = await this.apiHelpers.validateProductStructure(this.multipleUpdateResponse.data);
  expect(isValid).toBeTruthy();

  logger.logStep('Verify product structure remains valid', 'PASSED');
});

Then('the deletion should be successful', async function () {
  expect(this.finalDeleteResponse).toBeDefined();
  expect(this.finalDeleteResponse.status).toBe(200);

  logger.logStep('Verify final deletion success', 'PASSED');
});

Then('the product should be completely removed from the system', async function () {
  const isDeleted = await this.apiHelpers.verifyProductDeleted(this.firstProduct.id);
  expect(isDeleted).toBeTruthy();

  logger.logStep('Verify product completely removed from system', 'PASSED');
});

Then('data integrity should be maintained', async function () {
  // Verify that the deletion was clean and didn't affect other data
  try {
    const productsResponse = await this.apiHelpers.getProductsWithLimit(1);
    expect(productsResponse.status).toBe(200);
    expect(productsResponse.data.products).toBeDefined();

    // The deleted product should not be in the first result
    if (productsResponse.data.products.length > 0) {
      const newFirstProduct = productsResponse.data.products[0];
      expect(newFirstProduct.id).not.toBe(this.firstProduct.id);
    }

    logger.logStep('Verify data integrity maintained', 'PASSED');
  } catch (error) {
    logger.error('Failed to verify data integrity', { error: error.message });
    throw error;
  }
});

Then('the request should fail with appropriate error response', async function () {
  expect(this.invalidUpdateError).toBeDefined();
  expect(this.invalidUpdateError.response).toBeDefined();
  expect(this.invalidUpdateError.response.status).toBeGreaterThanOrEqual(400);

  logger.logStep('Verify invalid update request fails with appropriate error', 'PASSED');
});

Then('the error message should be descriptive', async function () {
  if (this.invalidUpdateError.response?.data?.message) {
    expect(typeof this.invalidUpdateError.response.data.message).toBe('string');
    expect(this.invalidUpdateError.response.data.message.length).toBeGreaterThan(0);
  }

  logger.logStep('Verify error message is descriptive', 'PASSED');
});

Then('the deletion request should fail with appropriate error response', async function () {
  expect(this.invalidDeleteError).toBeDefined();
  expect(this.invalidDeleteError.response).toBeDefined();
  expect(this.invalidDeleteError.response.status).toBeGreaterThanOrEqual(400);

  logger.logStep('Verify invalid deletion request fails with appropriate error', 'PASSED');
});

Then('the error should indicate the product was not found', async function () {
  expect(this.invalidDeleteError.response.status).toBe(404);

  logger.logStep('Verify error indicates product not found', 'PASSED');
});

Then('all operations should complete within acceptable time limits', async function () {
  const maxAcceptableTime = 30000; // 30 seconds
  expect(this.sequenceTime).toBeLessThan(maxAcceptableTime);

  logger.logStep('Verify all operations complete within acceptable time limits', 'PASSED');
});

Then('the response times should be logged for analysis', async function () {
  expect(this.sequenceTime).toBeDefined();
  expect(typeof this.sequenceTime).toBe('number');
  expect(this.sequenceTime).toBeGreaterThan(0);

  logger.info('Performance metrics logged', {
    totalSequenceTime: this.sequenceTime,
    operationType: 'update_and_delete_sequence',
  });

  logger.logStep('Verify response times logged for analysis', 'PASSED');
});

Then('the sequence should complete successfully without timeouts', async function () {
  expect(this.sequenceError).toBeUndefined();
  expect(this.updateResponse).toBeDefined();
  expect(this.deleteResponse).toBeDefined();

  logger.logStep('Verify sequence completes successfully without timeouts', 'PASSED');
});

// Helper function for logging steps
function logStep(stepName, status) {
  logger.info(`Step: ${stepName} - ${status}`);
}
