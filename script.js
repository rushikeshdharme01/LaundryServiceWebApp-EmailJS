// script.js - Laundry Services Web App
// NOTE: Replace the EmailJS values below with your own keys before deploying:
// 1) emailjs.init('YOUR_EMAILJS_USER_ID');
// 2) service_id and template_id in sendBookingEmail function.

document.addEventListener('DOMContentLoaded', () => {
  // Initialize EmailJS (replace with your user id)
  if(window.emailjs){
    // TODO: replace with your EmailJS user/public key
    emailjs.init('heS3W2-S45UonryLR');
  }

  // Sample services data
  const services = [
    { id: 's1', name: 'Wash & Fold (per kg)', price: 60 },
    { id: 's2', name: 'Dry Cleaning (per item)', price: 120 },
    { id: 's3', name: 'Ironing (per item)', price: 20 },
    { id: 's4', name: 'Bed Sheet Wash', price: 180 },
    { id: 's5', name: 'Shoe Cleaning', price: 200 }
  ];

  const serviceList = document.getElementById('serviceList');
  const cartItemsEl = document.getElementById('cartItems');
  const totalAmountEl = document.getElementById('totalAmount');
  const bookingForm = document.getElementById('bookingForm');
  const orderDetailsInput = document.getElementById('orderDetails');
  const bookingMsg = document.getElementById('bookingMsg');
  const bookScrollBtn = document.getElementById('bookScrollBtn');

  // Cart state
  const cart = {};

  // Render services
  function renderServices(){
    serviceList.innerHTML = '';
    services.forEach(s => {
      const div = document.createElement('div');
      div.className = 'service-item';
      div.innerHTML = `
        <div class="service-meta">
          <div>
            <strong>${s.name}</strong><br/><small>₹ ${s.price}</small>
          </div>
        </div>
        <div class="service-actions">
          <button data-id="${s.id}" class="add-btn">Add Item</button>
          <button data-id="${s.id}" class="remove-btn">Remove</button>
        </div>
      `;
      serviceList.appendChild(div);
    });
  }

  // Update cart UI
  function updateCartUI(){
    const keys = Object.keys(cart);
    if(keys.length === 0){
      cartItemsEl.textContent = 'No items added.';
      totalAmountEl.textContent = '0';
      return;
    }
    cartItemsEl.innerHTML = '';
    let total = 0;
    keys.forEach(k => {
      const item = cart[k];
      const row = document.createElement('div');
      row.style.display = 'flex';
      row.style.justifyContent = 'space-between';
      row.style.marginBottom = '8px';
      row.innerHTML = `<div>${item.name} x ${item.qty}</div><div>₹ ${item.qty * item.price}</div>`;
      cartItemsEl.appendChild(row);
      total += item.qty * item.price;
    });
    totalAmountEl.textContent = total;
  }

  // Add / Remove handlers
  serviceList.addEventListener('click', (e) => {
    const addBtn = e.target.closest('.add-btn');
    const remBtn = e.target.closest('.remove-btn');
    if(addBtn){
      const id = addBtn.dataset.id;
      const svc = services.find(s => s.id === id);
      if(!cart[id]) cart[id] = { ...svc, qty: 0 };
      cart[id].qty += 1;
      updateCartUI();
    } else if(remBtn){
      const id = remBtn.dataset.id;
      if(cart[id]){
        cart[id].qty -= 1;
        if(cart[id].qty <= 0) delete cart[id];
        updateCartUI();
      }
    }
  });

  // Book Scroll
  bookScrollBtn.addEventListener('click', () => {
    document.querySelector('#services').scrollIntoView({behavior:'smooth'});
  });

  // Booking form submit
  bookingForm.addEventListener('submit', (e) => {
    e.preventDefault();
    bookingMsg.textContent = '';
    // validate cart
    const cartKeys = Object.keys(cart);
    if(cartKeys.length === 0){
      bookingMsg.style.color = 'crimson';
      bookingMsg.textContent = 'Please add at least one item to the cart before booking.';
      return;
    }
    const fullName = document.getElementById('fullName').value.trim();
    const email = document.getElementById('email').value.trim();
    const phone = document.getElementById('phone').value.trim();
    // build order detail string
    const details = cartKeys.map(k => `${cart[k].name} x ${cart[k].qty} (₹${cart[k].price})`).join('; ');
    orderDetailsInput.value = details;
    // Prepare template params
    const templateParams = {
      full_name: fullName,
      email: email,
      phone: phone,
      order: details,
      total: totalAmountEl.textContent
    };

    // Send email using EmailJS
    sendBookingEmail(templateParams)
      .then(() => {
        bookingMsg.style.color = 'green';
        bookingMsg.textContent = 'Thank you For Booking the Service! We will get back to you soon!';
        // reset cart & form after booking
        Object.keys(cart).forEach(k => delete cart[k]);
        updateCartUI();
        bookingForm.reset();
      })
      .catch((err) => {
        console.error('Email send error:', err);
        bookingMsg.style.color = 'crimson';
        bookingMsg.textContent = 'There was an error sending confirmation email. Please check console and EmailJS keys.';
      });
  });

  // Newsletter subscribe handler (local-only demo)
  const newsletterForm = document.getElementById('newsletterForm');
  const nlMsg = document.getElementById('nlMsg');
  newsletterForm.addEventListener('submit', (e) => {
    e.preventDefault();
    nlMsg.style.color = 'green';
    nlMsg.textContent = 'Subscribed! Thanks for joining our newsletter.';
    newsletterForm.reset();
  });

  // function to send booking email via EmailJS
  function sendBookingEmail(templateParams){
    // Replace these with your EmailJS service/template IDs
    const service_id = 'service_szs2mr9';
    const template_id = 'template_yc0vcao';
    if(!window.emailjs || service_id.startsWith('YOUR_')){
      return Promise.reject(new Error('EmailJS not configured. Replace service_id/template_id/user id.'));
    }
    return emailjs.send(service_id, template_id, templateParams);
  }

  // initial render
  renderServices();
  updateCartUI();

  // simple nav-toggle for mobile
  const navToggle = document.querySelector('.nav-toggle');
  navToggle.addEventListener('click', () => {
    const nav = document.querySelector('.nav-links');
    if(nav.style.display === 'flex') nav.style.display = 'none';
    else nav.style.display = 'flex';
  });
});
