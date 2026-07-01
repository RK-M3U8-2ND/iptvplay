document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  let portal = params.get('portal');
  let plan = params.get('plan');
  if (!portal || !plan) {
    document.getElementById('dynamicContent').innerHTML = `
      <div class="error-state">
        <i class="fas fa-exclamation-triangle"></i>
        <h3>Invalid checkout session</h3>
        <button id="errorGoBack" class="confirm-btn" style="background:#334155;">Go Back</button>
      </div>
    `;
    document.getElementById('errorGoBack').addEventListener('click', () => window.location.href = 'plan.html');
    return;
  }

  portal = decodeURIComponent(portal);
  plan = decodeURIComponent(plan);

  let sessionToken = null;
  let orderId = null;
  let trackId = null;
  let priceINR = 0;
  let selectedMethod = null;
  let expiryTime = null;
  let timerInterval = null;
  let isExpired = false;
  let isProcessing = false;

  const root = document.getElementById('dynamicContent');

  function escapeHtml(str) {
    if (!str) return '';
    return String(str).replace(/[&<>]/g, m => {
      if (m === '&') return '&amp;';
      if (m === '<') return '&lt;';
      if (m === '>') return '&gt;';
      return m;
    });
  }

  function formatConvertedAmount(method, inr) {
    return '₹' + inr;
  }

  async function fetchPortalDetails() {
    try {
      const res = await fetch(`/api/portal-plans?portal=${encodeURIComponent(portal)}`);
      if (!res.ok) throw new Error('Failed to fetch portal data');
      const data = await res.json();
      const plans = data.plans;
      const selectedPlan = plans.find(p => p.duration === plan);
      if (!selectedPlan) throw new Error('Plan not found');
      priceINR = selectedPlan.price;
      renderPlanSummary(portal, plan, priceINR);
      renderMethods();
    } catch (err) {
      console.error(err);
      root.innerHTML = `
        <div class="error-state">
          <i class="fas fa-exclamation-circle"></i>
          <h3>Error loading checkout</h3>
          <p>${escapeHtml(err.message)}</p>
          <button id="errorGoBack" class="confirm-btn" style="background:#334155;">Go Back</button>
        </div>
      `;
      document.getElementById('errorGoBack').addEventListener('click', () => window.location.href = 'plan.html');
    }
  }

  function renderPlanSummary(portalName, planName, price) {
    const summaryHtml = `
      <div class="plan-summary">
        <div class="portal"><i class="fas fa-tv"></i> ${escapeHtml(portalName)}</div>
        <div class="plan-name">${escapeHtml(planName)}</div>
        <div class="price">₹${price}</div>
      </div>
    `;
    return summaryHtml;
  }

  function renderMethods() {
    const methods = [
      { key: 'UPI', label: 'UPI (Google Pay / PhonePe)', icon: 'fas fa-mobile-alt' },
      { key: 'USDT_TRC20', label: 'USDT (TRC20)', icon: 'fas fa-coins' },
      { key: 'BTC', label: 'Bitcoin (BTC)', icon: 'fab fa-bitcoin' },
      { key: 'EPAY', label: 'Epay / Credit Card', icon: 'fas fa-credit-card' }
    ];

    let methodsHtml = '';
    for (const m of methods) {
      methodsHtml += `
        <div class="method-btn" data-method="${m.key}">
          <i class="${m.icon}"></i>
          <span>${m.label}</span>
          <i class="fas fa-chevron-right" style="font-size:0.9rem;"></i>
        </div>
      `;
    }

    const summaryHtml = renderPlanSummary(portal, plan, priceINR);
    root.innerHTML = `
      ${summaryHtml}
      <div class="methods-list" id="methodsContainer">${methodsHtml}</div>
      <div class="trust-footer">
        <span><i class="fas fa-lock"></i> 256-Bit SSL Encrypted Checkout</span>
        <span><i class="fas fa-cloud-upload-alt"></i> Protected by Cloudflare Security</span>
        <span><i class="fas fa-book"></i> Verified Merchant Ledger</span>
      </div>
    `;

    document.querySelectorAll('.method-btn').forEach(btn => {
      btn.addEventListener('click', () => createPaymentSession(btn.getAttribute('data-method')));
    });
  }

  async function createPaymentSession(method) {
    if (isProcessing) return;
    isProcessing = true;

    root.innerHTML = `<div class="glow-loader"><div class="loader"></div></div>`;

    try {
      const res = await fetch('/api/create-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ portal, plan, method })
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to create session');
      }
      const data = await res.json();
      sessionToken = data.sessionToken;
      orderId = data.orderId;
      trackId = data.trackId;
      priceINR = data.amount;
      expiryTime = new Date(data.expiry);
      selectedMethod = method;

      renderDetailScreen(data);
    } catch (err) {
      console.error(err);
      root.innerHTML = `
        <div class="error-state">
          <i class="fas fa-exclamation-circle"></i>
          <h3>Error</h3>
          <p>${escapeHtml(err.message)}</p>
          <button id="errorGoBack" class="confirm-btn" style="background:#334155;">Go Back</button>
        </div>
      `;
      document.getElementById('errorGoBack').addEventListener('click', () => window.location.href = 'plan.html');
    } finally {
      isProcessing = false;
    }
  }

  function renderDetailScreen(data) {
    const { address, network, qrUrl, expiry, methodName, amount } = data;
    const convertedAmount = formatConvertedAmount(selectedMethod, amount);
    const methodDisplay = methodName || selectedMethod;

    let buttonText = '<i class="fas fa-lock"></i> Verify & Submit';
    if (selectedMethod === 'UPI') buttonText = '<i class="fas fa-lock"></i> Verify UTR & Activate';
    else if (selectedMethod === 'USDT_TRC20' || selectedMethod === 'BTC') buttonText = '<i class="fas fa-lock"></i> Verify Blockchain Hash';
    else buttonText = '<i class="fas fa-lock"></i> Verify Payment';

    const detailHtml = `
      <div class="back-link" id="backToMethodsBtn"><i class="fas fa-arrow-left"></i> Change payment method</div>
      <div class="plan-summary" style="padding:0.6rem;">
        <div class="plan-name">${escapeHtml(plan)}</div>
        <div class="price">₹${amount}</div>
      </div>
      <div class="detail-card">
        <div class="info-row"><span>💰 Amount to pay:</span><strong>${convertedAmount}</strong></div>
        <div class="info-row"><span>💳 Method:</span><strong>${escapeHtml(methodDisplay)}</strong></div>
        <div class="info-row"><span>🏦 Address / ID:</span></div>
        <div class="address-wrapper">
          <span id="paymentAddressSpan">${escapeHtml(address)}</span>
          <div class="tooltip">
            <button class="copy-addr-btn" id="copyAddressBtn"><i class="far fa-copy"></i> Copy</button>
            <span class="tooltiptext" id="copyTooltipSpan">Copy</span>
          </div>
        </div>
        ${network ? `<div class="info-row"><span>📡 Network:</span><small>${escapeHtml(network)}</small></div>` : ''}
        <div class="qr-place">${qrUrl ? `<img src="${escapeHtml(qrUrl)}" alt="QR" onerror="this.style.display='none'">` : '<small>QR not available</small>'}</div>
        <div class="info-row"><span>⏱️ Time left:</span><span class="timer" id="timerSpan">10:00</span></div>
        <div class="info-row"><span>🆔 Order ID:</span><strong>${orderId}</strong></div>
        <div class="info-row"><span>🔢 Track ID:</span><strong>${trackId}</strong> <span class="status-badge"><i class="fas fa-clock"></i> Awaiting Network Confirmation</span></div>
      </div>
      <div>
        <label>Transaction ID / UTR / Hash <span style="color:#e11d48;">*</span></label>
        <input type="text" id="txnInput" class="tx-input" placeholder="${
          selectedMethod === 'UPI' ? '12-digit UTR (e.g., 123456789012)' : (selectedMethod === 'USDT_TRC20' || selectedMethod === 'BTC') ? 'Blockchain TX Hash (64+ hex chars)' : 'Transaction reference / ID'
        }">
        <div id="txError" style="color:#f43f5e; font-size:0.7rem; margin-top:4px;"></div>
        <div class="support-link">
          <a href="https://t.me/nubcarder?text=I%20have%20paid%20but%20my%20Transaction%20ID%20is%20not%20being%20accepted%20on%20checkout" target="_blank">
            <i class="fas fa-life-ring"></i> Transaction not accepting? Get Help
          </a>
        </div>
      </div>
      <button id="confirmPayBtn" class="confirm-btn">${buttonText}</button>
      <div class="trust-footer" style="margin-top:1rem;">
        <span><i class="fas fa-shield-alt"></i> Real-time Hash Validation</span>
        <span><i class="fas fa-hand-holding-usd"></i> Manual Anti-Fraud Ledger</span>
      </div>
    `;

    root.innerHTML = detailHtml;

    document.getElementById('backToMethodsBtn').addEventListener('click', () => {
      stopTimer();
      renderMethods();
    });

    document.getElementById('copyAddressBtn').addEventListener('click', () => {
      const addrSpan = document.getElementById('paymentAddressSpan');
      if (addrSpan) navigator.clipboard.writeText(addrSpan.innerText);
      const tipSpan = document.getElementById('copyTooltipSpan');
      if (tipSpan) {
        const orig = tipSpan.innerText;
        tipSpan.innerText = 'Copied!';
        setTimeout(() => { if (tipSpan) tipSpan.innerText = 'Copy'; }, 1500);
      }
    });

    const timerSpan = document.getElementById('timerSpan');
    startTimer(expiryTime, timerSpan);

    const confirmBtn = document.getElementById('confirmPayBtn');
    const txnInput = document.getElementById('txnInput');
    confirmBtn.addEventListener('click', () => handlePaymentSubmit(txnInput));
  }

  function stopTimer() {
    if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }
  }

  function startTimer(expiry, displayEl) {
    stopTimer();
    const updateTimer = () => {
      const now = new Date();
      const diff = Math.max(0, Math.floor((expiry - now) / 1000));
      const mins = Math.floor(diff / 60);
      const secs = diff % 60;
      displayEl.innerText = diff <= 0 ? 'EXPIRED' : String(mins).padStart(2, '0') + ':' + String(secs).padStart(2, '0');
      if (diff <= 0) {
        displayEl.classList.add('expired');
        clearInterval(timerInterval);
        timerInterval = null;
        isExpired = true;
        const txnInput = document.getElementById('txnInput');
        const confirmBtn = document.getElementById('confirmPayBtn');
        if (txnInput) txnInput.disabled = true;
        if (confirmBtn) confirmBtn.disabled = true;
      }
    };
    updateTimer();
    timerInterval = setInterval(updateTimer, 1000);
  }

  async function handlePaymentSubmit(txnInput) {
    if (isProcessing) return;
    if (isExpired) {
      alert('⏰ Payment session expired. Please go back and select method again.');
      return;
    }
    const rawTxn = txnInput.value.trim();
    if (!rawTxn) {
      showShakeError(txnInput, 'Transaction ID / UTR / Hash is required');
      return;
    }
    let isValid = false;
    if (selectedMethod === 'UPI') {
      isValid = /^\d{12}$/.test(rawTxn);
    } else if (selectedMethod === 'USDT_TRC20' || selectedMethod === 'BTC') {
      isValid = /^[A-Fa-f0-9]{60,128}$/.test(rawTxn);
    } else if (selectedMethod === 'EPAY') {
      isValid = /^[A-Za-z0-9\-]{5,30}$/.test(rawTxn);
    }
    if (!isValid) {
      let msg = '';
      if (selectedMethod === 'UPI') msg = 'Invalid UTR. Must be exactly 12 digits numeric.';
      else if (selectedMethod === 'USDT_TRC20' || selectedMethod === 'BTC') msg = 'Invalid blockchain hash: must be 60–128 alphanumeric characters (hex).';
      else msg = 'Invalid Transaction ID format.';
      showShakeError(txnInput, msg);
      return;
    }
    const errDiv = document.getElementById('txError');
    if (errDiv) errDiv.innerText = '';

    isProcessing = true;
    const confirmBtn = document.getElementById('confirmPayBtn');
    const originalText = confirmBtn.innerHTML;
    confirmBtn.disabled = true;
    confirmBtn.innerHTML = '<i class="fas fa-spinner fa-pulse"></i> Searching Network Ledger...';

    try {
      const res = await fetch('/api/submit-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionToken, transactionId: rawTxn })
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Payment submission failed');
      }
      const data = await res.json();
      showWarningModal(data);
    } catch (err) {
      console.error(err);
      showShakeError(txnInput, err.message || 'Submission failed. Please try again.');
    } finally {
      confirmBtn.disabled = false;
      confirmBtn.innerHTML = originalText;
      isProcessing = false;
    }
  }

  function showShakeError(inputEl, msg) {
    const errDiv = document.getElementById('txError');
    if (errDiv) errDiv.innerText = '❌ ' + msg;
    if (inputEl) {
      inputEl.classList.add('shake-error');
      setTimeout(() => inputEl.classList.remove('shake-error'), 600);
    }
  }

  function showWarningModal(orderData) {
    const message =
      '🛒 *NEW PAYMENT VERIFICATION*\n\n' +
      '📺 Portal: ' + portal + '\n' +
      '📆 Plan: ' + plan + '\n' +
      '💰 Base Amount: ₹' + priceINR + '\n' +
      '💱 Paid As: ₹' + priceINR + '\n' +
      '🏦 Method: ' + selectedMethod + '\n\n' +
      '🆔 Order ID: ' + orderData.orderId + '\n' +
      '🔢 Track ID: ' + orderData.trackId + '\n' +
      '✅ *User TXN ID:* ' + orderData.transactionId + '\n\n' +
      '🔗 Please verify and issue MAC.';

    const tgUrl = 'https://t.me/nubcarder?text=' + encodeURIComponent(message);

    const modal = document.getElementById('warningModal');
    if (!modal) {
      alert('Payment submitted! Redirecting to Telegram...');
      window.location.href = tgUrl;
      return;
    }
    modal.classList.add('active');
    const ackBtn = document.getElementById('acknowledgeBtn');
    ackBtn.onclick = () => {
      modal.classList.remove('active');
      window.location.href = tgUrl;
    };
  }

  fetchPortalDetails();
});
