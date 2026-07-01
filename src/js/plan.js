document.addEventListener('DOMContentLoaded', () => {
  const urlParams = new URLSearchParams(window.location.search);
  let portalName = urlParams.get('portal') || 'Selected Portal';
  document.getElementById('portalTitle').innerText = portalName;

  // Load logo (same as original logic)
  const logoContainer = document.getElementById('portalLogoContent');
  // We'll keep the original logo loading function
  function getBannerImage(portalName) {
    let slug = portalName.toLowerCase()
      .replace(/portal/g, '')
      .replace(/[^a-z0-9]/g, '');
    const specialMaps = {
      '4kspicetv': '4kspicetv',
      'newjiotv': 'newjiotv',
      'zee5': 'zee5',
      'plat4k': 'plat4k',
      'alphaott': 'alphaott',
      'iristv': 'iristv',
      'starshare': 'starshare',
      'b1g': 'b1g',
      'dittotv': 'dittotv',
      'true8k': 'true8k',
      'newmaxtv': 'newmaxtv',
      'tvfusion4k': 'tvfusion4k',
      'mainlightott': 'mainlightott',
      'tatatv': 'tatatv',
      'cineplus': 'cineplus',
      'trexlive': 'trexlive',
      'doordarshan': 'doordarshan'
    };
    const fileName = specialMaps[slug] || slug;
    return `logos/${fileName}.png`;
  }

  const logoPath = getBannerImage(portalName);
  logoContainer.innerHTML = `
    <img src="${logoPath}" alt="${portalName} logo" 
         style="width:100%; height:100%; object-fit:cover;"
         onerror="this.onerror=null; this.parentElement.innerHTML='<div class=\\'portal-logo-fallback\\'><i class=\\'fas fa-tv\\'></i></div>';">
  `;

  // Fetch plans from backend
  const plansContainer = document.getElementById('plansContainer');
  plansContainer.innerHTML = '<div style="text-align:center;padding:2rem;">Loading plans...</div>';

  fetch(`/api/portal-plans?portal=${encodeURIComponent(portalName)}`)
    .then(res => {
      if (!res.ok) throw new Error('Failed to fetch plans');
      return res.json();
    })
    .then(data => {
      const plans = data.plans;
      if (!plans || plans.length === 0) {
        throw new Error('No plans available');
      }

      // Render cards (similar to original but using data from backend)
      let html = '';
      const featureMap = {
        '1 Month': [
          '📺 1 Device Connection (MAC Locked)',
          '🎬 HD (720p/1080p) Quality',
          '📡 Full Channel Access (depends on portal)',
          '🎞️ Basic VOD Library',
          '💬 Standard Telegram Support',
          '⚡ Regular Streaming'
        ],
        '3 Months': [
          '📺 1 Device Connection (MAC Locked)',
          '🎬 Full HD 1080p Quality',
          '📡 Full Channel Access (depends on portal)',
          '🎞️ Full VOD + Series (2500+)',
          '💬 Priority Telegram Support',
          '🛡️ Anti-Freeze Lite Technology',
          '🚫 Catch-up Not Available'
        ],
        '6 Months': [
          '📺 1 Device Connection (MAC Locked)',
          '🎬 4K Ultra HD Quality',
          '📡 Full Channel Access (depends on portal)',
          '🎞️ Premium VOD + Series',
          '🚫 Catch-up Not Available',
          '🛡️ Premium Anti-Freeze',
          '⚡ Priority 24/7 WhatsApp Support'
        ],
        '12 Months': [
          '📺 1 Device Connection (MAC Locked)',
          '🎬 4K Ready Streams',
          '📡 Full Channel Access (depends on portal)',
          '🎞️ Ultimate VOD',
          '🚫 Catch-up Not Available',
          '🛡️ Zero-Buffering Technology',
          '👑 Lifetime Support',
          '🔄 Free Automatic Updates'
        ]
      };

      const popularDuration = '6 Months';
      const premiumDurations = ['6 Months', '12 Months'];

      plans.forEach((plan, index) => {
        const isPopular = plan.duration === popularDuration;
        const isPremium = premiumDurations.includes(plan.duration);
        const delay = index * 0.1;
        const features = featureMap[plan.duration] || ['📺 Full Access'];
        const basePrice = plans.find(p => p.duration === '1 Month')?.price || plan.price;
        const saveAmount = plan.price < basePrice * (plan.duration === '1 Month' ? 1 : parseInt(plan.duration)) ? `Save ₹${(basePrice * parseInt(plan.duration) - plan.price)}` : null;

        html += `
          <div class="plan-card ${isPremium ? 'premium' : ''}" style="animation-delay: ${delay}s">
            ${isPopular ? '<div class="popular-badge">🔥 MOST POPULAR</div>' : ''}
            <div class="plan-duration">${plan.duration}</div>
            <div class="price-block">
              <span class="currency">₹</span>
              <span class="current-price">${plan.price}</span>
              ${saveAmount ? `<span class="save-badge">${saveAmount}</span>` : ''}
            </div>
            <ul class="features-list">
              ${features.map(f => `<li><i class="fas fa-check-circle"></i> ${f}</li>`).join('')}
            </ul>
            <button class="btn-book" onclick="sendToTelegram('${plan.duration}')">
              <i class="fab fa-telegram"></i> Select Plan
            </button>
          </div>
        `;
      });

      plansContainer.innerHTML = html;

      window.sendToTelegram = function(duration) {
        const encodedPortal = encodeURIComponent(portalName);
        const encodedPlan = encodeURIComponent(duration);
        window.location.href = `checkout.html?portal=${encodedPortal}&plan=${encodedPlan}`;
      };
    })
    .catch(err => {
      console.error('Error fetching plans:', err);
      plansContainer.innerHTML = `
        <div style="text-align:center;padding:2rem;color:#e11d48;">
          <i class="fas fa-exclamation-triangle"></i> Failed to load plans. Please refresh or contact support.
        </div>
      `;
    });
});
