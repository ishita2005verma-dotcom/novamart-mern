
import React, { useEffect, useState } from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  Search,
  User,
  LogOut,
  Package,
  Plus,
  Trash2
} from 'lucide-react';

import api from './api';

const money = (n) =>
  '₹' + Number(n || 0).toLocaleString('en-IN');

// ================= MAIN APP =================

function App() {
  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem('user') || 'null')
  );

  const [cart, setCart] = useState(
    JSON.parse(localStorage.getItem('cart') || '[]')
  );

  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [notice, setNotice] = useState('');

  const nav = useNavigate();

  // Load products
  const load = async () => {
    try {
      const response = await api.get('/products', {
        params: { search, category }
      });

      setProducts(response.data);
    } catch (error) {
      setNotice(
        error.response?.data?.message ||
        'API unavailable. Start the server and MongoDB.'
      );
    }
  };

  useEffect(() => {
    load();
  }, [search, category]);

  // Save cart
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  // Add product to cart
  const add = (product) => {
    setCart((oldCart) => {
      const found = oldCart.find(
        (item) => item.product === product._id
      );

      if (found) {
        return oldCart.map((item) =>
          item.product === product._id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [
        ...oldCart,
        {
          product: product._id,
          name: product.name,
          price: product.price,
          image: product.image,
          quantity: 1
        }
      ];
    });

    setNotice('Added to cart');
  };

  // Logout
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');

    setUser(null);
    nav('/');
  };

  // Login and registration
  async function auth(e, mode) {
    e.preventDefault();

    const data = Object.fromEntries(new FormData(e.target));

    try {
      const response = await api.post('/auth/' + mode, data);

      localStorage.setItem('token', response.data.token);

      localStorage.setItem(
        'user',
        JSON.stringify(response.data.user)
      );

      setUser(response.data.user);
      setNotice('Authentication successful');

      nav('/');
    } catch (error) {
      setNotice(
        error.response?.data?.message ||
        'Authentication failed'
      );
    }
  }

  // Checkout
  async function checkout(e) {
    e.preventDefault();

    const data = Object.fromEntries(new FormData(e.target));

    try {
      const response = await api.post('/orders', {
        items: cart,
        shipping: data,
        paymentMethod: 'COD'
      });

      setCart([]);

      setNotice(
        'Order placed! Order ID: ' + response.data._id
      );

      nav('/orders');
    } catch (error) {
      setNotice(
        error.response?.data?.message ||
        'Checkout failed'
      );
    }
  }

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  // ================= JSX =================

  return (
    <>
      <header>
        <Link className="brand" to="/">
          NOVA<span>MART</span>
        </Link>

        <div className="search">
          <Search size={18} />

          <input
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <nav>
          <Link to="/orders">
            <Package size={18} />
            Orders
          </Link>

          <Link to="/cart">
            <ShoppingBag size={18} />
            Cart (
            {cart.reduce(
              (sum, item) => sum + item.quantity,
              0
            )}
            )
          </Link>

          {user ? (
            <button className="linkbtn" onClick={logout}>
              <LogOut size={18} />
              Logout
            </button>
          ) : (
            <Link to="/login">
              <User size={18} />
              Login
            </Link>
          )}

          <Link to="/admin">Admin</Link>
        </nav>
      </header>

      {notice && (
        <div
          className="notice"
          onClick={() => setNotice('')}
        >
          {notice} ×
        </div>
      )}

      <Routes>
        {/* HOME PAGE */}

        <Route
          path="/"
          element={
            <>
              <section className="hero">
                <div>
                  <p className="eyebrow">
                    CURATED FOR YOUR EVERYDAY
                  </p>

                  <h1>
                    Good things.
                    <br />
                    <em>Better living.</em>
                  </h1>

                  <p>
                    Thoughtful essentials for work, life,
                    and everything in between.
                  </p>

                  <a href="#shop" className="cta">
                    Explore collection →
                  </a>
                </div>

                <img
                  src="https://images.unsplash.com/photo-1441986300917-64674bd600d8"
                  alt="NovaMart lifestyle"
                />
              </section>

              <main id="shop">
                <div className="sectionhead">
                  <div>
                    <p className="eyebrow">
                      THE COLLECTION
                    </p>

                    <h2>Shop favorites</h2>
                  </div>

                  <select
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value)
                    }
                  >
                    <option>All</option>

                    {[
                      'Accessories',
                      'Electronics',
                      'Fashion',
                      'Home'
                    ].map((item) => (
                      <option key={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid">
                  {products.map((product) => (
                    <article
                      className="product"
                      key={product._id}
                    >
                      <div className="photo">
                        <img
                          src={product.image}
                          alt={product.name}
                          onError={(e) => {
                            e.currentTarget.src =
                              'https://placehold.co/600x400?text=NovaMart';
                          }}
                        />

                        {product.featured && (
                          <span>FEATURED</span>
                        )}
                      </div>

                      <div className="productinfo">
                        <small>{product.category}</small>

                        <h3>{product.name}</h3>

                        <p>{product.description}</p>

                        <div className="buy">
                          <strong>
                            {money(product.price)}
                          </strong>

                          <button
                            onClick={() => add(product)}
                            disabled={!product.stock}
                          >
                            <Plus size={17} />
                            Add
                          </button>
                        

                        </div>

                        <ReviewSection
                          product={product}
                          user={user}
                          setNotice={setNotice}
                        />
                      </div>
                    </article>
                  ))}
                </div>

                {!products.length && (
                  <p>No products found.</p>
                )}
              </main>
            </>
          }
        />

        {/* LOGIN */}

        <Route
          path="/login"
          element={
            <Auth
              title="Welcome back"
              mode="login"
              auth={auth}
            />
          }
        />

        {/* REGISTER */}

        <Route
          path="/register"
          element={
            <Auth
              title="Create account"
              mode="register"
              auth={auth}
            />
          }
        />

        {/* CART */}

        <Route
          path="/cart"
          element={
            <main>
              <h2>Your cart</h2>

              {cart.map((item) => (
                <div
                  className="cartrow"
                  key={item.product}
                >
                  <img
                    src={item.image}
                    alt={item.name}
                  />

                  <div>
                    <b>{item.name}</b>

                    <p>
                      {money(item.price)} · Qty{' '}
                      {item.quantity}
                    </p>
                  </div>

                  <button
                    className="danger"
                    onClick={() =>
                      setCart((oldCart) =>
                        oldCart.filter(
                          (x) =>
                            x.product !== item.product
                        )
                      )
                    }
                  >
                    <Trash2 />
                  </button>
                </div>
              ))}

              <h3>Total: {money(total)}</h3>

              {cart.length > 0 ? (
                user ? (
                  <form
                    className="form"
                    onSubmit={checkout}
                  >
                    <h3>Shipping details</h3>

                    <input
                      name="name"
                      placeholder="Full name"
                      required
                    />

                    <input
                      name="address"
                      placeholder="Street address"
                      required
                    />

                    <input
                      name="city"
                      placeholder="City"
                      required
                    />

                    <input
                      name="postalCode"
                      placeholder="Postal code"
                      required
                    />

                    <button className="cta">
                      Place COD order
                    </button>
                  </form>
                ) : (
                  <Link className="cta" to="/login">
                    Login to checkout
                  </Link>
                )
              ) : (
                <Link to="/" className="cta">
                  Start shopping
                </Link>
              )}
            </main>
          }
        />

        {/* ORDER HISTORY */}

        <Route
          path="/orders"
          element={<Orders user={user} />}
        />

        {/* ADMIN */}

        <Route
          path="/admin"
          element={
            <Admin
              user={user}
              products={products}
              reload={load}
            />
          }
        />
      </Routes>

      <footer>
        © 2026 NovaMart · Made for everyday living
      </footer>
    </>
  );
}

// ================= AUTH COMPONENT =================

function Auth({ title, mode, auth }) {
  return (
    <main className="auth">
      <form
        className="form"
        onSubmit={(e) => auth(e, mode)}
      >
        <p className="eyebrow">
          NOVAMART ACCOUNT
        </p>

        <h2>{title}</h2>

        {mode === 'register' && (
          <input
            name="name"
            placeholder="Full name"
            required
          />
        )}

        <input
          name="email"
          type="email"
          placeholder="Email"
          required
        />

        <input
          name="password"
          type="password"
          placeholder="Password (8+ characters)"
          minLength="8"
          required
        />

        <button className="cta">
          {mode === 'login'
            ? 'Login'
            : 'Create account'}
        </button>

        <p>
          {mode === 'login' ? (
            <>
              New here?{' '}
              <Link to="/register">
                Create account
              </Link>
            </>
          ) : (
            <>
              Already registered?{' '}
              <Link to="/login">Login</Link>
            </>
          )}
        </p>
      </form>
    </main>
  );
}


 // ================= PRODUCT REVIEWS COMPONENT =================

function ReviewSection({ product, user, setNotice }) {
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');

  async function loadReviews() {
    try {
      const response = await api.get('/reviews/' + product._id);

      setReviews(response.data.reviews);
      setAverageRating(response.data.averageRating);
      setTotalReviews(response.data.totalReviews);
    } catch (err) {
      setError('Unable to load reviews');
    }
  }

  useEffect(() => {
    loadReviews();
  }, [product._id]);

  async function submitReview(e) {
    e.preventDefault();

    if (!user) {
      setNotice('Please login to submit a review');
      return;
    }

    try {
      await api.post('/reviews', {
        productId: product._id,
        rating,
        comment
      });

      setComment('');
      setRating(5);
      setNotice('Review submitted successfully!');
      loadReviews();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to submit review'
      );
    }
  }

  return (
    <div style={{ marginTop: '15px' }}>
      <div>
        <strong>
          ⭐ {averageRating} / 5
        </strong>
        <small> ({totalReviews} reviews)</small>
      </div>

      {error && <p>{error}</p>}

      <div style={{ marginTop: '10px' }}>
        {reviews.map((review) => (
          <div
            key={review._id}
            style={{
              borderTop: '1px solid #ddd',
              padding: '10px 0'
            }}
          >
            <strong>
              {review.user?.name || 'Customer'}
            </strong>

            <p>
              {'⭐'.repeat(review.rating)}
            </p>

            <p>{review.comment}</p>
          </div>
        ))}
      </div>

      {user ? (
        <form
          className="form"
          onSubmit={submitReview}
          style={{ marginTop: '10px' }}
        >
          <h4>Write a review</h4>

          <select
            value={rating}
            onChange={(e) =>
              setRating(Number(e.target.value))
            }
          >
            <option value={5}>5 Stars ⭐⭐⭐⭐⭐</option>
            <option value={4}>4 Stars ⭐⭐⭐⭐</option>
            <option value={3}>3 Stars ⭐⭐⭐</option>
            <option value={2}>2 Stars ⭐⭐</option>
            <option value={1}>1 Star ⭐</option>
          </select>

          <textarea
            placeholder="Share your experience..."
            value={comment}
            onChange={(e) =>
              setComment(e.target.value)
            }
            maxLength={500}
            required
          />

          <button className="cta">
            Submit Review
          </button>
        </form>
      ) : (
        <p>Login to write a review.</p>
      )}
    </div>
  );
}


// ================= ORDERS COMPONENT =================


function Orders({ user }) {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      api
        .get('/orders/mine')
        .then((response) => setOrders(response.data))
        .catch((err) =>
          setError(
            err.response?.data?.message ||
              'Unable to load orders'
          )
        );
    }
  }, [user]);

  const steps = [
    'Pending',
    'Processing',
    'Shipped',
    'Delivered'
  ];

  return (
    <main>
      <p className="eyebrow">YOUR ACCOUNT</p>
      <h2>My Orders</h2>

      {!user ? (
        <p>Please login to view your orders.</p>
      ) : error ? (
        <p>{error}</p>
      ) : !orders.length ? (
        <p>No orders yet. Start shopping!</p>
      ) : (
        orders.map((order) => {
          const currentStep = steps.indexOf(order.status);

          return (
            <article className="order" key={order._id}>
              <h3>Order #{order._id.slice(-8)}</h3>

              <p>
                <strong>Order Status:</strong>{' '}
                {order.status}
              </p>

              <p>
                <strong>Products:</strong>{' '}
                {order.items
                  .map(
                    (item) =>
                      `${item.name} ×${item.quantity}`
                  )
                  .join(', ')}
              </p>

              <h3>Total: {money(order.total)}</h3>

              {order.status === 'Cancelled' ? (
                <p style={{ color: 'red' }}>
                  This order has been cancelled.
                </p>
              ) : (
                <div style={{ marginTop: '20px' }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: '8px',
                      flexWrap: 'wrap'
                    }}
                  >
                    {steps.map((step, index) => (
                      <div
                        key={step}
                        style={{
                          textAlign: 'center',
                          flex: 1,
                          color:
                            index <= currentStep
                              ? 'green'
                              : '#999'
                        }}
                      >
                        <div
                          style={{
                            fontSize: '20px',
                            fontWeight: 'bold'
                          }}
                        >
                          {index <= currentStep
                            ? '✓'
                            : '○'}
                        </div>

                        <small>{step}</small>
                      </div>
                    ))}
                  </div>

                  <div
                    style={{
                      height: '5px',
                      background: '#ddd',
                      marginTop: '10px',
                      borderRadius: '5px',
                      overflow: 'hidden'
                    }}
                  >
                    <div
                      style={{
                        height: '100%',
                        width:
                          currentStep >= 0
                            ? `${(currentStep / 3) * 100}%`
                            : '0%',
                        background: 'green',
                        transition: 'width 0.3s'
                      }}
                    />
                  </div>
                </div>
              )}
            </article>
          );
        })
      )}
    </main>
  );
}


// ================= ADMIN COMPONENT =================
function Admin({ user, products, reload }) {
  const [message, setMessage] = useState('');
  // ORDER MANAGEMENT
const [orders, setOrders] = useState([]);
const [ordersError, setOrdersError] = useState('');

  // USER MANAGEMENT
  const [users, setUsers] = useState([]);
  const [usersError, setUsersError] = useState('');

async function loadOrders() {
  try {
    const response = await api.get('/orders');
    setOrders(response.data);
    setOrdersError('');
  } catch (error) {
    setOrdersError(
      error.response?.data?.message ||
      'Unable to load orders'
    );
  }
}

// Load users
async function loadUsers() {
  try {
    const response = await api.get('/users');
    setUsers(response.data);
    setUsersError('');
  } catch (error) {
    setUsersError(
      error.response?.data?.message ||
      'Unable to load users'
    );
  }
}

useEffect(() => {
  if (user?.role === 'admin') {
    loadOrders();
  }
}, [user]);

// Load users for admin
useEffect(() => {
  if (user?.role === 'admin') {
    loadUsers();
  }
}, [user]);

async function updateOrderStatus(orderId, status) {
  try {
    await api.patch(`/orders/${orderId}/status`, {
      status
    });

    setMessage('Order status updated successfully!');
    loadOrders();
  } catch (error) {
    setMessage(
      error.response?.data?.message ||
      'Unable to update order status'
    );
  }
}
  const [stats, setStats] = useState(null);
  const [statsError, setStatsError] = useState('');

  // Load dashboard statistics
  async function loadStats() {
    try {
      const response = await api.get('/orders/admin/stats');
      setStats(response.data);
      setStatsError('');
    } catch (error) {
      setStatsError(
        error.response?.data?.message ||
        'Unable to load dashboard statistics'
      );
    }
  }

  useEffect(() => {
    if (user?.role === 'admin') {
      loadStats();
    }
  }, [user]);

  // Create product
  async function create(e) {
    e.preventDefault();

    try {
      await api.post(
        '/products',
        Object.fromEntries(new FormData(e.target))
      );

      setMessage('Product created successfully!');
      e.target.reset();
      reload();
      loadStats();
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        'Admin only'
      );
    }
  }

  // Delete product
  async function del(id) {
    try {
      await api.delete('/products/' + id);

      setMessage('Product deleted successfully!');
      reload();
      loadStats();
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        'Admin only'
      );
    }
  }

  return (
    <main>
      <p className="eyebrow">NOVAMART ADMIN</p>
      <h2>Dashboard</h2>

      {user?.role !== 'admin' ? (
        <p>
          Admin login required.
          <br />
          Demo: admin@novamart.local / Admin123!
        </p>
      ) : (
        <>
          {/* DASHBOARD STATISTICS */}

          <section className="grid">
            <article className="product">
              <small>Total Orders</small>
              <h2>{stats?.totalOrders ?? '...'}</h2>
            </article>

            <article className="product">
              <small>Total Customers</small>
              <h2>{stats?.totalUsers ?? '...'}</h2>
            </article>

            <article className="product">
              <small>Total Products</small>
              <h2>{stats?.totalProducts ?? '...'}</h2>
            </article>

            <article className="product">
              <small>Total Revenue</small>
              <h2>{money(stats?.revenue ?? 0)}</h2>
            </article>
          </section>

          {statsError && <p>{statsError}</p>}

          {/* RECENT ORDERS */}

          <h2>Recent Orders</h2>

          {!stats?.recentOrders?.length ? (
            <p>No orders yet.</p>
          ) : (
            stats.recentOrders.map((order) => (
              <article
                className="order"
                key={order._id}
              >
                <b>
                  Order #{order._id.slice(-8)}
                </b>

                <p>
                  Customer:{' '}
                  {order.user?.name || 'Unknown'}
                </p>

                <p>
                  {order.items
                    .map(
                      (item) =>
                        `${item.name} ×${item.quantity}`
                    )
                    .join(', ')}
                </p>

                <strong>
                  {money(order.total)}
                </strong>

                <span>
                  Status: {order.status}
                </span>
              </article>
            ))
          )}

          {/* ORDER MANAGEMENT */}

          <h2>Order Management</h2>

          {ordersError && <p>{ordersError}</p>}

          {!orders.length && !ordersError ? (
            <p>No orders found yet.</p>
          ) : (
            orders.map((order) => (
              <article className="order" key={order._id}>
                <b>Order #{order._id.slice(-8)}</b>

                <p>
                  Customer: {order.shipping?.name || order.user?.name || 'Customer'}
                </p>

                <p>
                  Items: {order.items
                    .map((item) => `${item.name} ×${item.quantity}`)
                    .join(', ')}
                </p>

                <p>Total: {money(order.total)}</p>

                <p>
                  Current Status: <strong>{order.status}</strong>
                </p>

                <select
                  value={order.status}
                  onChange={(e) => updateOrderStatus(order._id, e.target.value)}
                >
                  <option value="Pending">Pending</option>
                  <option value="Processing">Processing</option>
                  <option value="Shipped">Shipped</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </article>
            ))
          )}

          {/* USER MANAGEMENT */}

          <h2>User Management</h2>

          {usersError && <p>{usersError}</p>}

          {!users.length && !usersError ? (
            <p>No users found.</p>
          ) : (
            users.map((customer) => (
              <article className="order" key={customer._id}>
                <b>{customer.name}</b>

                <p>Email: {customer.email}</p>

                <p>
                  Role: <strong>{customer.role}</strong>
                </p>

                <p>
                  Joined: {
                    customer.createdAt
                      ? new Date(customer.createdAt).toLocaleDateString()
                      : 'N/A'
                  }
                </p>
              </article>
            ))
          )}

          {/* PRODUCT MANAGEMENT */}

          <h2>Product Management</h2>

          <form
            className="form"
            onSubmit={create}
          >
            <input
              name="name"
              placeholder="Product name"
              required
            />

            <input
              name="category"
              placeholder="Category"
              required
            />

            <input
              name="price"
              type="number"
              placeholder="Price"
              required
            />

            <input
              name="stock"
              type="number"
              placeholder="Stock"
              required
            />

            <input
              name="image"
              placeholder="Image URL"
            />

            <textarea
              name="description"
              placeholder="Description"
            />

            <button className="cta">
              Add Product
            </button>
          </form>

          <p>{message}</p>

          {products.map((product) => (
            <div
              className="cartrow"
              key={product._id}
            >
              <b>
                {product.name} · {money(product.price)}
              </b>

              <button
                className="danger"
                onClick={() => del(product._id)}
              >
                Delete
              </button>
            </div>
          ))}
        </>
      )}
    </main>
  );
}
// ================= EXPORT =================

export default App;