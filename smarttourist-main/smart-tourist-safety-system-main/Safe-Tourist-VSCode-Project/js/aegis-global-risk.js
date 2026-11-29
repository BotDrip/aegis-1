'use strict';
/* ============================================================================
   AEGISTRAVEL · UNIVERSAL GLOBAL MAP RISK ZONES & INSPECTOR
   ----------------------------------------------------------------------------
   Works across Guest, Tourist, and Admin/Authority roles everywhere globally:
     • Safe Zone (Green #10b981)        : Risk 0–33
     • Moderate Risk (Yellow #f59e0b)   : Risk 34–66
     • High Risk (Red #ef4444)          : Risk 67–100

   Zoom-adaptive & water-aware:
     • Zoom < 11  : crisp, non-overlapping land-anchored hub markers
     • Zoom >= 11 : clean neighborhood geofence circles + center beacons
     • Open water : excluded from land zone crowding; clicking water shows
                    Maritime / Coast Guard guidance.
   ========================================================================== */
(function () {
  const $ = (id) => document.getElementById(id);
  const escHtml = (v) => (typeof esc === 'function' ? esc(v) : String(v == null ? '' : v));

  const COLORS = {
    safe: '#10b981',
    moderate: '#f59e0b',
    high: '#ef4444'
  };

  const state = {
    filters: { safe: true, moderate: true, high: true },
    nvg: false,
    layer: null,
    lastKey: '',
    selectedPoint: null,
    revCache: {}
  };

  function reverseGeocodePlace(lat, lng, onResolved) {
    const key = lat.toFixed(3) + ',' + lng.toFixed(3);
    if (state.revCache[key]) { onResolved(state.revCache[key]); return; }
    if (typeof fetch !== 'function') return;
    fetch('https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=' + encodeURIComponent(lat) + '&lon=' + encodeURIComponent(lng) + '&zoom=14', {
      headers: { 'Accept': 'application/json' }
    })
      .then(r => (r.ok ? r.json() : null))
      .then(data => {
        if (!data || !data.address) return;
        const a = data.address;
        const name = a.city || a.town || a.suburb || a.village || a.county || a.state_district || a.state || data.name;
        if (name) {
          state.revCache[key] = name;
          onResolved(name);
        }
      })
      .catch(() => {});
  }

  try { state.nvg = localStorage.getItem('aegis_map_nvg') === '1'; } catch (e) {}

  function allOn() {
    return state.filters.safe && state.filters.moderate && state.filters.high;
  }

  function ensureControlPanel() {
    const mapWrap = document.querySelector('#cmdMap')?.parentNode;
    if (!mapWrap) return;

    const searchInput = $('indiaSearch');
    if (searchInput) {
      searchInput.placeholder = 'Search anywhere globally — Tokyo, Paris, Leh, Goa…';
    }

    if (!$('riskZonePanel')) {
      const panel = document.createElement('div');
      panel.id = 'riskZonePanel';
      panel.className = 'risk-ctrl-panel';
      panel.setAttribute('aria-label', 'Global risk zone layer controls');
      panel.innerHTML =
        '<div class="risk-ctrl-head"><b>Global Risk Zones</b>' +
          '<div style="display:flex;gap:4px;align-items:center">' +
            '<button type="button" id="nvgToggleBtn" class="nvg-btn' + (state.nvg ? ' active' : '') + '" onclick="aegisToggleNightVision()" title="Toggle Night Vision map view">☾ NVG</button>' +
            '<span class="chip" id="riskZoneCount">LIVE</span>' +
            '<button type="button" class="icon-btn" style="width:22px;height:22px;font-size:11px" onclick="aegisCenterMap()" title="Recenter map">⌖</button>' +
          '</div></div>' +
        '<div class="risk-ctrl-pills">' +
          '<button type="button" class="risk-tier-btn active" data-tier="all" onclick="aegisToggleRiskTier(\'all\')">All Zones</button>' +
          '<button type="button" class="risk-tier-btn active" data-tier="safe" onclick="aegisToggleRiskTier(\'safe\')"><i style="background:#10b981"></i>Safe <span id="rzSafeN"></span></button>' +
          '<button type="button" class="risk-tier-btn active" data-tier="moderate" onclick="aegisToggleRiskTier(\'moderate\')"><i style="background:#f59e0b"></i>Mod <span id="rzModN"></span></button>' +
          '<button type="button" class="risk-tier-btn active" data-tier="high" onclick="aegisToggleRiskTier(\'high\')"><i style="background:#ef4444"></i>High <span id="rzHighN"></span></button>' +
        '</div>' +
        '<div class="risk-ctrl-hint">Click any zone or point on land/water to inspect risk breakdown.</div>';
      mapWrap.appendChild(panel);
    }

    if (!$('riskInspectCard')) {
      const card = document.createElement('div');
      card.id = 'riskInspectCard';
      card.className = 'risk-inspect-card hidden';
      card.setAttribute('role', 'region');
      card.setAttribute('aria-label', 'Location risk breakdown');
      mapWrap.appendChild(card);
    }

    syncPanelButtons();
    applyNightVision();
  }

  function syncPanelButtons() {
    const panel = $('riskZonePanel');
    if (!panel) return;
    const allBtn = panel.querySelector('[data-tier="all"]');
    if (allBtn) allBtn.classList.toggle('active', allOn());
    ['safe', 'moderate', 'high'].forEach(t => {
      const btn = panel.querySelector('[data-tier="' + t + '"]');
      if (btn) btn.classList.toggle('active', !!state.filters[t]);
    });
  }

  function applyNightVision() {
    const mapWrap = document.querySelector('#cmdMap')?.parentNode;
    if (mapWrap) mapWrap.classList.toggle('nvg-active', state.nvg);
    const btn = $('nvgToggleBtn');
    if (btn) {
      btn.classList.toggle('active', state.nvg);
      btn.setAttribute('aria-pressed', state.nvg ? 'true' : 'false');
    }
  }

  window.aegisToggleNightVision = function () {
    state.nvg = !state.nvg;
    try { localStorage.setItem('aegis_map_nvg', state.nvg ? '1' : '0'); } catch (e) {}
    applyNightVision();
    renderGlobalZones(true);
    if (state.selectedPoint) inspectLocation(state.selectedPoint.lat, state.selectedPoint.lng, state.selectedPoint.place);
    if (typeof toast === 'function') {
      toast(state.nvg ? 'Night Vision ON — tactical map optics & night risk prior active' : 'Night Vision OFF — standard map view', 'info');
    }
  };

  window.aegisToggleRiskTier = function (tier) {
    if (tier === 'all') {
      const next = !allOn();
      state.filters.safe = next;
      state.filters.moderate = next;
      state.filters.high = next;
    } else if (tier in state.filters) {
      state.filters[tier] = !state.filters[tier];
    }
    syncPanelButtons();
    renderGlobalZones(true);
  };

  window.aegisCloseRiskCard = function () {
    const card = $('riskInspectCard');
    if (card) card.classList.add('hidden');
  };

  window.aegisPinZoneFromInspector = function () {
    const pt = state.selectedPoint;
    if (!pt || typeof S === 'undefined') return;
    if (S.role !== 'authority') {
      if (typeof toast === 'function') toast('Switch to Command/Admin role to publish official geofences', 'info');
      return;
    }
    const zType = pt.tier === 'safe' ? 'Safe' : pt.tier === 'moderate' ? 'Caution' : 'Restricted';
    S.zones = S.zones || [];
    S.zones.push({
      id: 'Z-' + Date.now().toString(36).toUpperCase(),
      name: pt.place + ' (' + zType + ')',
      type: zType,
      lat: pt.lat,
      lng: pt.lng,
      radius: 450
    });
    if (typeof save === 'function') try { save(); } catch (e) {}
    if (typeof aegisDrawZones === 'function') aegisDrawZones();
    if (typeof toast === 'function') toast('Official ' + zType + ' geofence pinned at ' + pt.place, 'success');
  };

  function inspectLocation(lat, lng, customName) {
    if (typeof MLRisk === 'undefined' || typeof MLRisk.classifyAt !== 'function') return;
    const res = MLRisk.classifyAt(lat, lng, state.nvg ? { hour: 1 } : undefined);
    const isWater = !!res.isWater && !customName;
    const riskScore = isWater
      ? Math.min(62, Math.max(38, res.riskScore || 48))
      : (res.riskScore != null ? res.riskScore : Math.max(0, Math.min(100, 100 - res.score)));
    const tier = isWater ? 'moderate' : (res.tier || (riskScore <= 33 ? 'safe' : riskScore <= 66 ? 'moderate' : 'high'));
    const place = isWater ? 'Maritime / Open Water' : (customName || res.city || res.region || 'Global Sector');
    const tierLabel = tier === 'safe' ? 'Safe Zone' : tier === 'moderate' ? 'Moderate Risk' : 'High Risk';
    const topFactors = isWater
      ? 'Open sea corridor · Low telecom coverage · Weather exposure'
      : ((res.factors || []).slice(0, 3).map(f => escHtml(f.label)).join(' · ') || 'Baseline spatial prior');
    const haven = isWater
      ? 'Maritime Coast Guard / Nearest Port Relay'
      : ((res.havens && res.havens[0])
        ? escHtml(res.havens[0].name) + ' (' + res.havens[0].distance + ' m)'
        : 'Local emergency dispatch');

    state.selectedPoint = { lat, lng, place, tier, riskScore };

    const card = $('riskInspectCard');
    if (!card) return;
    const isAuthority = typeof S !== 'undefined' && S.role === 'authority';
    const isTourist = typeof S !== 'undefined' && S.role === 'tourist';

    let roleLine = '<div style="margin-top:8px;font-size:10px;color:var(--faint)">Guest Mode · Read-only global risk inspection</div>';
    if (isTourist) {
      roleLine = '<div style="margin-top:8px;font-size:10.5px;color:var(--cyan)">' +
        (tier === 'high' ? '⚠ Proximity advisory: stay on lit corridors & keep Safety Pulse armed.' : '✓ Route safety telemetry active for this sector.') +
        '</div>';
    } else if (isAuthority) {
      roleLine = '<div style="margin-top:8px;display:flex;gap:6px">' +
        '<button type="button" class="btn tiny primary wide" onclick="aegisPinZoneFromInspector()">Pin Official Geofence</button>' +
        '</div>';
    }

    card.innerHTML =
      '<div class="ric-head">' +
        '<div><div class="ric-title" id="ricTitle">' + escHtml(place) + '</div>' +
        '<div class="ric-coords">' + lat.toFixed(4) + ', ' + lng.toFixed(4) + (isWater ? ' · Offshore' : ' · ' + escHtml(res.region)) + '</div></div>' +
        '<button type="button" class="icon-btn" onclick="aegisCloseRiskCard()" aria-label="Close breakdown">✕</button>' +
      '</div>' +
      '<div class="ric-score-row">' +
        '<div><div style="font-size:9.5px;color:var(--faint);font-family:var(--font-m)">RISK SCORE</div>' +
        '<div class="ric-score-num" style="color:' + COLORS[tier] + '">' + riskScore + '<small style="font-size:11px;color:var(--muted)"> / 100</small></div></div>' +
        '<span class="ric-badge ' + tier + '">' + tierLabel + '</span>' +
      '</div>' +
      '<div class="ric-meta">' +
        '<div><b>Primary Factors:</b> ' + topFactors + '</div>' +
        '<div><b>Nearest Help:</b> ' + haven + '</div>' +
      '</div>' +
      roleLine;

    card.classList.remove('hidden');

    if (!isWater && !customName) {
      reverseGeocodePlace(lat, lng, (realName) => {
        if (!state.selectedPoint || state.selectedPoint.lat !== lat || state.selectedPoint.lng !== lng) return;
        state.selectedPoint.place = realName;
        const titleEl = $('ricTitle');
        if (titleEl) titleEl.textContent = realName;
      });
    }
  }

  function renderGlobalZones(force) {
    if (typeof CMAP === 'undefined' || !CMAP || !CMAP.m || !window.L) return;
    if (typeof MLRisk === 'undefined' || typeof MLRisk.riskZonesAround !== 'function') return;

    const map = CMAP.m;
    if (!state.layer || !map.hasLayer(state.layer)) {
      state.layer = L.layerGroup().addTo(map);
    }

    const zoom = map.getZoom();
    const b = map.getBounds();
    const key = [
      zoom,
      state.nvg ? 1 : 0,
      b.getNorth().toFixed(2), b.getSouth().toFixed(2),
      b.getEast().toFixed(2), b.getWest().toFixed(2),
      state.filters.safe, state.filters.moderate, state.filters.high
    ].join('|');
    if (!force && key === state.lastKey) return;
    state.lastKey = key;

    state.layer.clearLayers();

    const zones = MLRisk.riskZonesAround({
      north: b.getNorth(),
      south: b.getSouth(),
      east: b.getEast(),
      west: b.getWest()
    }, { zoom, hour: state.nvg ? 1 : undefined });

    const counts = { safe: 0, moderate: 0, high: 0 };
    zones.forEach(z => { counts[z.tier] = (counts[z.tier] || 0) + 1; });

    let visibleCount = 0;
    zones.forEach(z => {
      if (!state.filters[z.tier]) return;
      visibleCount++;
      const col = COLORS[z.tier];
      const tip = '<b>' + escHtml(z.name) + '</b><br/>' + z.label + ' · Risk ' + z.riskScore + '/100';

      if (zoom < 11) {
        // Regional / global zoom: crisp non-overlapping pixel markers + soft halo
        L.circleMarker([z.lat, z.lng], {
          radius: z.tier === 'high' ? 12 : 10,
          stroke: false,
          fillColor: col,
          fillOpacity: 0.18,
          interactive: false
        }).addTo(state.layer);

        const dot = L.circleMarker([z.lat, z.lng], {
          radius: z.tier === 'high' ? 6 : 5,
          color: '#090D16',
          weight: 1.5,
          fillColor: col,
          fillOpacity: 0.92
        }).addTo(state.layer);
        dot.bindTooltip(tip, { direction: 'top' });
        dot.on('click', (ev) => {
          if (L.DomEvent) L.DomEvent.stopPropagation(ev);
          inspectLocation(z.lat, z.lng, z.name);
        });
      } else {
        // City / street zoom: realistic geofence circle + center beacon
        const circle = L.circle([z.lat, z.lng], {
          radius: z.radius,
          color: col,
          weight: z.tier === 'high' ? 1.8 : 1.2,
          opacity: 0.72,
          fillColor: col,
          fillOpacity: z.tier === 'high' ? 0.16 : 0.10,
          dashArray: z.tier === 'high' ? '4 4' : null
        }).addTo(state.layer);
        circle.bindTooltip(tip, { direction: 'top' });
        circle.on('click', (ev) => {
          if (L.DomEvent) L.DomEvent.stopPropagation(ev);
          inspectLocation(z.lat, z.lng, z.name);
        });
      }
    });

    // Live incident markers when High Risk filter is active
    if (state.filters.high && typeof S !== 'undefined' && Array.isArray(S.incidents)) {
      S.incidents.forEach(inc => {
        if (inc.lat == null || inc.lng == null) return;
        const mk = L.circleMarker([Number(inc.lat), Number(inc.lng)], {
          radius: 6, color: '#fff', weight: 1.5, fillColor: COLORS.high, fillOpacity: 0.95
        }).addTo(state.layer);
        mk.bindTooltip('<b>Incident: ' + escHtml(inc.type || 'Alert') + '</b><br/>' + escHtml(inc.location || ''), { direction: 'top' });
        mk.on('click', (ev) => {
          if (L.DomEvent) L.DomEvent.stopPropagation(ev);
          inspectLocation(Number(inc.lat), Number(inc.lng), inc.location || inc.type);
        });
      });
    }

    const badge = $('riskZoneCount');
    if (badge) badge.textContent = visibleCount + ' IN VIEW';
    const sEl = $('rzSafeN'), mEl = $('rzModN'), hEl = $('rzHighN');
    if (sEl) sEl.textContent = '(' + counts.safe + ')';
    if (mEl) mEl.textContent = '(' + counts.moderate + ')';
    if (hEl) hEl.textContent = '(' + counts.high + ')';
  }

  function bindMapHooks() {
    if (typeof CMAP === 'undefined' || !CMAP || !CMAP.m) return;
    const map = CMAP.m;
    if (map.__aegisGlobalBound) return;
    map.__aegisGlobalBound = true;

    let moveT = null;
    map.on('moveend zoomend', () => {
      clearTimeout(moveT);
      moveT = setTimeout(() => renderGlobalZones(false), 220);
    });
    map.on('click', (ev) => {
      if (ev && ev.latlng) inspectLocation(ev.latlng.lat, ev.latlng.lng);
    });
  }

  const prevAfter = window.aegisAfterRender;
  window.aegisAfterRender = function (page) {
    const res = typeof prevAfter === 'function' ? prevAfter.apply(this, arguments) : undefined;
    if (page === 'command') {
      ensureControlPanel();
      setTimeout(() => {
        bindMapHooks();
        renderGlobalZones(true);
      }, 180);
    }
    return res;
  };
})();
