import { useEffect, useState } from "react";

import AdminSidebar from "../../components/admin/AdminSidebar";
import AdminHeader from "../../components/admin/AdminHeader";
import API_URL from "../../config/apiConfig";

function AdminProducts() {
  const token = localStorage.getItem("token");

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    categoryId: "",
    name: "",
    description: "",
    price: "",
    brand: "The Monarch Collection",
    featured: false,
    variantName: "Color",
  });

  const [variants, setVariants] = useState([
    {
      value: "",
      quantity: 0,
    },
  ]);

  const [images, setImages] = useState([]);
  const [imageLoading, setImageLoading] = useState(false);

  useEffect(() => {
    loadProducts();
    loadCategories();
  }, []);

  async function loadProducts() {
    try {
      setLoading(true);

      const response = await fetch(
        `${API_URL}/products`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to load products"
        );
      }

      setProducts(data);
    } catch (error) {
      console.error(error);

      setError(
        error.message || "Failed to load products"
      );
    } finally {
      setLoading(false);
    }
  }

  async function loadCategories() {
    try {
      const response = await fetch(
        `${API_URL}/categories`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to load categories"
        );
      }

      setCategories(data);
    } catch (error) {
      console.error(error);

      setError(
        error.message || "Failed to load categories"
      );
    }
  }

  function handleChange(event) {
    const {
      name,
      value,
      type,
      checked,
    } = event.target;

    setForm((current) => ({
      ...current,
      [name]:
        type === "checkbox"
          ? checked
          : value,
    }));
  }

  function addVariant() {
    setVariants((current) => [
      ...current,
      {
        value: "",
        quantity: 0,
      },
    ]);
  }

  function removeVariant(index) {
    setVariants((current) =>
      current.filter(
        (_, variantIndex) =>
          variantIndex !== index
      )
    );
  }

  function updateVariant(
    index,
    field,
    value
  ) {
    setVariants((current) =>
      current.map(
        (variant, variantIndex) =>
          variantIndex === index
            ? {
                ...variant,
                [field]: value,
              }
            : variant
      )
    );
  }

  function handleImageChange(event) {
    const selectedFiles = Array.from(
      event.target.files
    );

    if (selectedFiles.length > 8) {
      setError(
        "You can upload a maximum of 8 images."
      );

      event.target.value = "";
      setImages([]);
      return;
    }

    setError("");
    setImages(selectedFiles);
  }

  function resetForm() {
    setEditingId(null);
    setShowForm(false);

    setForm({
      categoryId: "",
      name: "",
      description: "",
      price: "",
      brand: "The Monarch Collection",
      featured: false,
      variantName: "Color",
    });

    setVariants([
      {
        value: "",
        quantity: 0,
      },
    ]);

    setImages([]);
  }

  function openAddProductForm() {
    setEditingId(null);
    setShowForm(true);

    setForm({
      categoryId: "",
      name: "",
      description: "",
      price: "",
      brand: "The Monarch Collection",
      featured: false,
      variantName: "Color",
    });

    setVariants([
      {
        value: "",
        quantity: 0,
      },
    ]);

    setImages([]);

    setMessage("");
    setError("");

    setTimeout(() => {
      document
        .getElementById("product-form")
        ?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
    }, 100);
  }

  async function addImagesToProduct() {
  if (!editingId) {
    return;
  }

  if (images.length === 0) {
    setError(
      "Please select at least one image."
    );

    return;
  }

  try {
    setImageLoading(true);
    setError("");
    setMessage("");

    const formData =
      new FormData();

    images.forEach((image) => {
      formData.append(
        "images",
        image
      );
    });

    const response =
      await fetch(
        `${API_URL}/products/${editingId}/images`,
        {
          method: "POST",

          headers: {
            Authorization:
              `Bearer ${token}`,
          },

          body: formData,
        }
      );

    const data =
      await response.json();

    if (!response.ok) {
      throw new Error(
        data.message ||
          "Failed to add images"
      );
    }

    setMessage(
      "Images added successfully."
    );

    setImages([]);

    await loadProducts();
  } catch (error) {
    console.error(error);

    setError(
      error.message ||
        "Failed to add images"
    );
  } finally {
    setImageLoading(false);
  }
}

async function deleteProductImage(
  imageId
) {
  const confirmed =
    window.confirm(
      "Delete this image?"
    );

  if (!confirmed) {
    return;
  }

  try {
    setImageLoading(true);
    setError("");
    setMessage("");

    const response =
      await fetch(
        `${API_URL}/products/images/${imageId}`,
        {
          method: "DELETE",

          headers: {
            Authorization:
              `Bearer ${token}`,
          },
        }
      );

    const data =
      await response.json();

    if (!response.ok) {
      throw new Error(
        data.message ||
          "Failed to delete image"
      );
    }

    setMessage(
      "Image deleted successfully."
    );

    await loadProducts();
  } catch (error) {
    console.error(error);

    setError(
      error.message ||
        "Failed to delete image"
    );
  } finally {
    setImageLoading(false);
  }
}

async function setPrimaryImage(
  imageId
) {
  try {
    setImageLoading(true);
    setError("");
    setMessage("");

    const response =
      await fetch(
        `${API_URL}/products/images/${imageId}/primary`,
        {
          method: "PATCH",

          headers: {
            Authorization:
              `Bearer ${token}`,
          },
        }
      );

    const data =
      await response.json();

    if (!response.ok) {
      throw new Error(
        data.message ||
          "Failed to update primary image"
      );
    }

    setMessage(
      "Primary image updated successfully."
    );

    await loadProducts();
  } catch (error) {
    console.error(error);

    setError(
      error.message ||
        "Failed to update primary image"
    );
  } finally {
    setImageLoading(false);
  }
}

  async function handleSubmit(event) {
    event.preventDefault();

    try {
      setError("");
      setMessage("");

      if (editingId) {
        const response = await fetch(
          `${API_URL}/products/${editingId}`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              ...form,
            }),
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message ||
              "Failed to update product"
          );
        }

        setMessage(
          "Product updated successfully."
        );
      } else {
        const formData = new FormData();

        formData.append(
          "categoryId",
          form.categoryId
        );

        formData.append(
          "name",
          form.name
        );

        formData.append(
          "description",
          form.description
        );

        formData.append(
          "price",
          form.price
        );

        formData.append(
          "brand",
          form.brand
        );

        formData.append(
          "featured",
          form.featured
        );

        const preparedVariants =
          variants
            .filter(
              (variant) =>
                variant.value.trim() !== ""
            )
            .map((variant) => ({
              name: form.variantName,
              value: variant.value.trim(),
              quantity:
                Number(variant.quantity) || 0,
            }));

        formData.append(
          "variants",
          JSON.stringify(preparedVariants)
        );

        images.forEach((image) => {
          formData.append(
            "images",
            image
          );
        });

        const response = await fetch(
          `${API_URL}/products`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
            },
            body: formData,
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message ||
              "Failed to create product"
          );
        }

        setMessage(
          "Product created successfully."
        );
      }

      await loadProducts();
      resetForm();
    } catch (error) {
      console.error(error);

      setError(
        error.message ||
          "Failed to save product"
      );
    }
  }

  function startEditing(product) {
    setEditingId(product.id);
    setShowForm(true);

    setMessage("");
    setError("");

    setForm({
      categoryId:
        product.category_id || "",
      name: product.name,
      description:
        product.description || "",
      price: product.price,
      brand:
        product.brand ||
        "The Monarch Collection",
      featured:
        Boolean(product.featured),
      variantName:
        product.variants?.[0]
          ?.variant_name || "Color",
    });

    setVariants(
      product.variants?.length
        ? product.variants.map(
            (variant) => ({
              value:
                variant.variant_value,
              quantity:
                Number(variant.quantity) || 0,
            })
          )
        : [
            {
              value: "",
              quantity: 0,
            },
          ]
    );

    setImages([]);

    setTimeout(() => {
      document
        .getElementById("product-form")
        ?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
    }, 100);
  }

  async function handleDelete(id) {
    const confirmed =
      window.confirm(
        "Delete this product?"
      );

    if (!confirmed) {
      return;
    }

    try {
      setError("");
      setMessage("");

      const response = await fetch(
        `${API_URL}/products/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Failed to delete product"
        );
      }

      setMessage(
        "Product deleted successfully."
      );

      if (editingId === id) {
        resetForm();
      }

      loadProducts();
    } catch (error) {
      console.error(error);

      setError(
        error.message ||
          "Failed to delete product"
      );
    }
  }

  async function updateVariantInventory(
    variantId,
    quantity
  ) {
    try {
      setError("");
      setMessage("");

      if (
        !Number.isInteger(quantity) ||
        quantity < 0
      ) {
        throw new Error(
          "Inventory quantity must be a whole number of 0 or more."
        );
      }

      const response = await fetch(
        `${API_URL}/products/inventory/${variantId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type":
              "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            quantity,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Failed to update inventory"
        );
      }

      setMessage(
        "Inventory updated successfully."
      );

      loadProducts();
    } catch (error) {
      console.error(error);

      setError(
        error.message ||
          "Failed to update inventory"
      );
    }
  }

  const selectedProduct =
    products.find(
      (product) =>
        product.id === editingId
    );

  return (
    <div className="admin-layout">
      <AdminSidebar />

      <main className="admin-main">
        <AdminHeader title="Products" />

        {message && (
          <div className="admin-success">
            {message}
          </div>
        )}

        {error && (
          <div className="admin-error">
            {error}
          </div>
        )}

        {/* Product management header */}
        <section className="admin-table-card">
          <div className="admin-section-heading">
            <div>
              <p className="eyebrow">
                CATALOG
              </p>

              <h2>Product Management</h2>

              <p className="admin-help">
                Add, edit and manage the products
                in your store.
              </p>
            </div>

            <button
              type="button"
              className="admin-button primary"
              onClick={openAddProductForm}
            >
              + Add Product
            </button>
          </div>
        </section>

        {/* Product form */}
        {showForm && (
          <section
            className="admin-form-card"
            id="product-form"
          >
            <div className="admin-section-heading">
              <div>
                <p className="eyebrow">
                  {editingId
                    ? "EDIT PRODUCT"
                    : "NEW PRODUCT"}
                </p>

                <h2>
                  {editingId
                    ? "Edit Product"
                    : "Add Product"}
                </h2>
              </div>

              <button
                type="button"
                className="admin-button secondary"
                onClick={resetForm}
              >
                Cancel
              </button>
            </div>

            <form
              className="admin-product-form"
              onSubmit={handleSubmit}
            >
              <div className="admin-form-grid">
                <label>
                  Product Name

                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    required
                  />
                </label>

                <label>
                  Category

                  <select
                    name="categoryId"
                    value={form.categoryId}
                    onChange={handleChange}
                    required
                  >
                    <option value="">
                      Select category
                    </option>

                    {categories.map(
                      (category) => (
                        <option
                          key={category.id}
                          value={category.id}
                        >
                          {category.name}
                        </option>
                      )
                    )}
                  </select>
                </label>

                <label>
                  Price

                  <input
                    name="price"
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.price}
                    onChange={handleChange}
                    required
                  />
                </label>

                <label>
                  Brand

                  <input
                    name="brand"
                    value={form.brand}
                    onChange={handleChange}
                  />
                </label>

                <label className="full-width">
                  Description

                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    rows="5"
                  />
                </label>

                <label className="checkbox-field">
                  <input
                    name="featured"
                    type="checkbox"
                    checked={form.featured}
                    onChange={handleChange}
                  />

                  Featured product
                </label>
              </div>

              {/* Variants */}
              <div className="admin-form-subsection">
                <div className="admin-subsection-heading">
                  <div>
                    <h3>Variants & Stock</h3>

                    <p>
                      Example: Black, Brown,
                      Burgundy
                    </p>
                  </div>

                  <label>
                    Variant Type

                    <input
                      name="variantName"
                      value={form.variantName}
                      onChange={handleChange}
                    />
                  </label>
                </div>

                {variants.map(
                  (variant, index) => (
                    <div
                      className="variant-admin-row"
                      key={index}
                    >
                      <input
                        placeholder="Variant value"
                        value={
                          variant.value
                        }
                        onChange={(event) =>
                          updateVariant(
                            index,
                            "value",
                            event.target.value
                          )
                        }
                      />

                      <input
                        type="number"
                        min="0"
                        placeholder="Stock"
                        value={
                          variant.quantity
                        }
                        onChange={(event) =>
                          updateVariant(
                            index,
                            "quantity",
                            event.target.value
                          )
                        }
                      />

                      <button
                        type="button"
                        className="admin-button danger"
                        onClick={() =>
                          removeVariant(
                            index
                          )
                        }
                      >
                        Remove
                      </button>
                    </div>
                  )
                )}

                <button
                  type="button"
                  className="admin-button secondary"
                  onClick={addVariant}
                >
                  + Add Variant
                </button>
              </div>

              {/* Images - only upload new images when
                  creating a product for now */}
              {!editingId && (
                <div className="admin-form-subsection">
                  <h3>Product Images</h3>

                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    multiple
                    onChange={
                      handleImageChange
                    }
                  />

                  <p className="admin-help">
                    Select multiple images at
                    once. The first image will
                    become the primary image.
                    Maximum 8 images, 5 MB each.
                  </p>

                  {images.length > 0 && (
                    <div className="selected-images">
                      {images.map(
                        (
                          image,
                          index
                        ) => (
                          <div
                            className="selected-image"
                            key={`${image.name}-${index}`}
                          >
                            <img
                              src={URL.createObjectURL(
                                image
                              )}
                              alt={image.name}
                            />

                            <span>
                              {index === 0
                                ? "Primary"
                                : `Image ${
                                    index + 1
                                  }`}
                            </span>
                          </div>
                        )
                      )}
                    </div>
                  )}
                </div>
              )}

              {editingId && (
          <div className="admin-form-subsection">
            <div className="admin-subsection-heading">
              <div>
                <h3>Product Images</h3>

                <p>
                  Manage the images currently
                  attached to this product.
                </p>
              </div>
            </div>

            {selectedProduct?.images?.length ===
            0 ? (
              <p className="admin-help">
                This product does not have any
                images yet.
              </p>
            ) : (
              <div className="admin-product-images">
                {selectedProduct?.images?.map(
                  (image) => (
                    <div
                      className={
                        image.is_primary
                          ? "admin-product-image primary"
                          : "admin-product-image"
                      }
                      key={image.id}
                    >
                      <div className="admin-product-image-preview">
                        <img
                          src={image.image_url}
                          alt={
                            selectedProduct.name
                          }
                        />
                      </div>

                      <div className="admin-product-image-info">
                        {image.is_primary ? (
                          <span className="primary-badge">
                            Primary Image
                          </span>
                        ) : (
                          <button
                            type="button"
                            className="admin-button secondary"
                            onClick={() =>
                              setPrimaryImage(
                                image.id
                              )
                            }
                            disabled={
                              imageLoading
                            }
                          >
                            Set Primary
                          </button>
                        )}

                        <button
                          type="button"
                          className="admin-button danger"
                          onClick={() =>
                            deleteProductImage(
                              image.id
                            )
                          }
                          disabled={
                            imageLoading
                          }
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  )
                )}
              </div>
            )}

    <div className="admin-image-upload-existing">
      <h4>
        Add More Images
      </h4>

      <input
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        multiple
        onChange={handleImageChange}
      />

      <p className="admin-help">
        You can select multiple images.
        Maximum 8 images per upload.
      </p>

      {images.length > 0 && (
        <div className="selected-images">
          {images.map(
            (image, index) => (
              <div
                className="selected-image"
                key={`${image.name}-${index}`}
              >
                <img
                  src={URL.createObjectURL(
                    image
                  )}
                  alt={image.name}
                />

                <span>
                  Image {index + 1}
                </span>
              </div>
            )
          )}
        </div>
      )}

      <button
        type="button"
        className="admin-button primary"
        onClick={addImagesToProduct}
        disabled={
          imageLoading ||
          images.length === 0
        }
      >
        {imageLoading
          ? "Uploading..."
          : "Add Images"}
      </button>
    </div>
  </div>
)}

              <div className="table-actions">
                <button
                  type="submit"
                  className="admin-button primary"
                >
                  {editingId
                    ? "Save Changes"
                    : "Create Product"}
                </button>

                <button
                  type="button"
                  className="admin-button secondary"
                  onClick={resetForm}
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

        {/* Product catalog */}
        <section className="admin-table-card">
          <div className="admin-section-heading">
            <div>
              <p className="eyebrow">
                INVENTORY
              </p>

              <h2>Product Catalog</h2>
            </div>
          </div>

          {loading ? (
            <p>Loading products...</p>
          ) : products.length === 0 ? (
            <p>
              No products have been added yet.
            </p>
          ) : (
            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Featured</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {products.map(
                    (product) => (
                      <tr
                        key={product.id}
                      >
                        <td>
                          <strong>
                            {product.name}
                          </strong>
                        </td>

                        <td>
                          {product.category ||
                            "Uncategorized"}
                        </td>

                        <td>
                          ₦
                          {Number(
                            product.price
                          ).toLocaleString()}
                        </td>

                        <td>
                          {Number(
                            product.total_stock || 0
                          )}
                        </td>

                        <td>
                          {product.featured
                            ? "Yes"
                            : "No"}
                        </td>

                        <td>
                          <div className="table-actions">
                            <button
                              type="button"
                              className="admin-button secondary"
                              onClick={() =>
                                startEditing(
                                  product
                                )
                              }
                            >
                              Edit
                            </button>

                            <button
                              type="button"
                              className="admin-button danger"
                              onClick={() =>
                                handleDelete(
                                  product.id
                                )
                              }
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Inventory editor */}
        {editingId && (
          <section className="admin-table-card">
            <div className="admin-section-heading">
              <div>
                <p className="eyebrow">
                  SELECTED PRODUCT
                </p>

                <h2>
                  {selectedProduct?.name ||
                    "Inventory"}
                </h2>

                <p className="admin-help">
                  Change the stock quantity for
                  each variant.
                </p>
              </div>
            </div>

            {!selectedProduct?.variants ||
            selectedProduct.variants.length ===
              0 ? (
              <p className="admin-help">
                This product has no variants or
                inventory records yet.
              </p>
            ) : (
              selectedProduct.variants.map(
                (variant) => (
                  <div
                    className="inventory-row"
                    key={variant.id}
                  >
                    <div>
                      <strong>
                        {variant.variant_value}
                      </strong>

                      <span>
                        {variant.variant_name}
                      </span>
                    </div>

                    <input
                      type="number"
                      min="0"
                      defaultValue={
                        Number(
                          variant.quantity
                        )
                      }
                      onBlur={(event) =>
                        updateVariantInventory(
                          variant.id,
                          Number(
                            event.target.value
                          )
                        )
                      }
                    />
                  </div>
                )
              )
            )}
          </section>
        )}
      </main>
    </div>
  );
}

export default AdminProducts;