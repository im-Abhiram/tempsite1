/**
 * Thamarayyath Employee Portal — Premium Dark SaaS Client Scripts
 * Handles sidebar collapse/toggle, live digital clock, Chart.js dark-mode styling,
 * global search keyboard shortcut, alert auto-dismiss, and form submit guards.
 */

function initPortal() {
  // ── 1. Desktop Sidebar Collapse & Mobile Drawer ───────────────────────
  const layout = document.querySelector('.portal-layout');
  const sidebar = document.getElementById('portalSidebar');
  const sidebarToggle = document.getElementById('sidebarToggle');
  const sidebarCollapseBtn = document.getElementById('sidebarCollapseBtn');
  const sidebarBackdrop = document.getElementById('sidebarBackdrop');

  // Restore saved collapse state on desktop
  try {
    if (layout && window.innerWidth >= 1024) {
      if (localStorage.getItem('portal_sidebar_collapsed') === 'true') {
        layout.classList.add('sidebar-collapsed');
      }
    }
  } catch (err) {}

  // Desktop collapse toggle
  if (sidebarCollapseBtn && layout) {
    sidebarCollapseBtn.addEventListener('click', function (e) {
      e.preventDefault();
      layout.classList.toggle('sidebar-collapsed');
      const isCollapsed = layout.classList.contains('sidebar-collapsed');
      try {
        localStorage.setItem('portal_sidebar_collapsed', isCollapsed ? 'true' : 'false');
      } catch (err) {}
    });
  }

  // Mobile drawer controls with backdrop & body scroll lock
  function closeMobileDrawer() {
    if (sidebar) sidebar.classList.remove('show');
    if (sidebarBackdrop) sidebarBackdrop.classList.remove('show');
    document.body.classList.remove('sidebar-open');
  }

  function openMobileDrawer() {
    if (sidebar) sidebar.classList.add('show');
    if (sidebarBackdrop) sidebarBackdrop.classList.add('show');
    document.body.classList.add('sidebar-open');
  }

  function toggleMobileDrawer() {
    if (!sidebar) return;
    if (sidebar.classList.contains('show')) {
      closeMobileDrawer();
    } else {
      openMobileDrawer();
    }
  }

  if (sidebarToggle) {
    sidebarToggle.addEventListener('click', function (e) {
      e.stopPropagation();
      toggleMobileDrawer();
    });
  }

  if (sidebarBackdrop) {
    sidebarBackdrop.addEventListener('click', function (e) {
      e.preventDefault();
      closeMobileDrawer();
    });
  }

  // Close mobile drawer when clicking outside or tapping any nav link
  if (sidebar) {
    sidebar.querySelectorAll('.nav-link').forEach(function (link) {
      link.addEventListener('click', function () {
        if (window.innerWidth < 1024) {
          closeMobileDrawer();
        }
      });
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && sidebar && sidebar.classList.contains('show')) {
      closeMobileDrawer();
    }
  });

  // ── 2. Live Topbar Digital Clock ──────────────────────────────────────
  const clockEl = document.getElementById('topbarLiveClock');
  if (clockEl) {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    function updateClock() {
      const now = new Date();
      const dayName = days[now.getDay()];
      const day = String(now.getDate()).padStart(2, '0');
      const monthName = months[now.getMonth()];
      let hours = now.getHours();
      const minutes = String(now.getMinutes()).padStart(2, '0');
      const seconds = String(now.getSeconds()).padStart(2, '0');
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12;
      hours = hours ? hours : 12;
      const formattedHours = String(hours).padStart(2, '0');
      clockEl.innerHTML = `${dayName}, ${day} ${monthName} &bull; ${formattedHours}:${minutes}:${seconds} ${ampm}`;
    }
    updateClock();
    setInterval(updateClock, 1000);
  }

  // ── 3. Keyboard Shortcut for Global Search (Ctrl+K or /) ───────────────
  const searchInput = document.getElementById('globalSearchInput');
  if (searchInput) {
    document.addEventListener('keydown', function (e) {
      if ((e.ctrlKey && e.key.toLowerCase() === 'k') || (e.key === '/' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA')) {
        e.preventDefault();
        searchInput.focus();
        searchInput.select();
      }
    });
  }

  // ── 4. Global Chart.js Dark Theme Configuration ───────────────────────
  if (window.Chart) {
    Chart.defaults.color = '#9BAAB5';
    Chart.defaults.font.family = "'Inter', system-ui, -apple-system, sans-serif";
    Chart.defaults.font.size = 11.5;
    Chart.defaults.borderColor = 'rgba(255, 255, 255, 0.06)';
    
    // Default plugins configuration
    if (Chart.defaults.plugins && Chart.defaults.plugins.tooltip) {
      Chart.defaults.plugins.tooltip.backgroundColor = '#192630';
      Chart.defaults.plugins.tooltip.titleColor = '#F2F5F7';
      Chart.defaults.plugins.tooltip.bodyColor = '#9BAAB5';
      Chart.defaults.plugins.tooltip.borderColor = '#2C3C47';
      Chart.defaults.plugins.tooltip.borderWidth = 1;
      Chart.defaults.plugins.tooltip.padding = 10;
      Chart.defaults.plugins.tooltip.cornerRadius = 8;
    }
  }

  // ── 5. Auto-Dismiss Flash Alerts ──────────────────────────────────────
  const flashMessages = document.getElementById('flashMessages');
  if (flashMessages) {
    setTimeout(function () {
      const alerts = flashMessages.querySelectorAll('.alert:not(.alert-danger)');
      alerts.forEach(function (alert) {
        if (window.bootstrap && bootstrap.Alert) {
          const bsAlert = bootstrap.Alert.getOrCreateInstance(alert);
          if (bsAlert) bsAlert.close();
        }
      });
    }, 6000);
  }

  // ── 6. Tooltips Initialization ────────────────────────────────────────
  if (window.bootstrap && bootstrap.Tooltip) {
    const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    tooltipTriggerList.map(function (tooltipTriggerEl) {
      return new bootstrap.Tooltip(tooltipTriggerEl);
    });
  }

  // ── 7. Form Double-Submit Protection ──────────────────────────────────
  const forms = document.querySelectorAll('form[data-prevent-double-submit="true"], .needs-double-submit-guard');
  forms.forEach(function (form) {
    form.addEventListener('submit', function () {
      if (form.checkValidity && !form.checkValidity()) {
        return; // HTML5 validation halted submit
      }
      const submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) {
        submitBtn.disabled = true;
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Processing...';
        setTimeout(function () {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalText;
        }, 8000);
      }
    });
  });

  // ── 8. Table Client-Side Quick Search ─────────────────────────────────
  const tableQuickFilters = document.querySelectorAll('[data-table-filter]');
  tableQuickFilters.forEach(function (input) {
    const tableId = input.getAttribute('data-table-filter');
    if (tableId === 'dailyAttendanceTable') return; // Handled coordinately in Section 11
    const table = document.getElementById(tableId);
    if (!table) return;

    input.addEventListener('keyup', function () {
      const query = input.value.toLowerCase().trim();
      const rows = table.querySelectorAll('tbody tr');
      rows.forEach(function (row) {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(query) ? '' : 'none';
      });
    });
  });

  // ── 9. Confirmation Action Guard ──────────────────────────────────────
  document.addEventListener('click', function (e) {
    const btn = e.target.closest('[data-confirm]');
    if (btn && btn.tagName !== 'FORM') {
      const message = btn.getAttribute('data-confirm') || 'Are you sure you want to proceed with this action?';
      if (!window.confirm(message)) {
        e.preventDefault();
        e.stopPropagation();
      }
    }
  });

  document.addEventListener('submit', function (e) {
    const form = e.target.closest('form[data-confirm]');
    if (form) {
      const message = form.getAttribute('data-confirm') || 'Are you sure you want to proceed?';
      if (!window.confirm(message)) {
        e.preventDefault();
        e.stopPropagation();
      }
    }
  });

  // ── 10. Unobtrusive Action Handlers (Print, History-Back, Auto-Submit) ─
  document.addEventListener('click', function (e) {
    const printBtn = e.target.closest('[data-action="print"]');
    if (printBtn) {
      e.preventDefault();
      window.print();
    }
    const backBtn = e.target.closest('[data-action="history-back"]');
    if (backBtn) {
      e.preventDefault();
      history.back();
    }
  });

  document.addEventListener('change', function (e) {
    const autoSubmit = e.target.closest('[data-auto-submit="true"]');
    if (autoSubmit && autoSubmit.form) {
      autoSubmit.form.submit();
    }
  });

  // ── 11. Daily Attendance Tracker Filter (Pending/Unmarked, Present, Absent, etc.) ─
  const dailyTable = document.getElementById('dailyAttendanceTable');
  const statusFilterTriggers = document.querySelectorAll('[data-status-filter]');
  const statCards = document.querySelectorAll('.stat-card[data-status-filter]');
  const filterCountEl = document.getElementById('visibleRowCount');
  const noMatchRow = document.getElementById('noFilterMatchRow');
  const noMatchMsg = document.getElementById('noFilterMatchMessage');
  const dailySearchInput = document.querySelector('[data-table-filter="dailyAttendanceTable"]');
  const dailyDeptSelect = document.getElementById('dailyDeptFilter');

  if (dailyTable && statusFilterTriggers.length > 0) {
    let currentFilter = 'all';
    let currentDept = 'all';

    // Read initial filters from URL params if present
    try {
      const initialUrl = new URL(window.location.href);
      const urlStatus = initialUrl.searchParams.get('status');
      if (urlStatus) {
        currentFilter = urlStatus.toLowerCase();
      }
      const urlDept = initialUrl.searchParams.get('department');
      if (urlDept && dailyDeptSelect) {
        currentDept = urlDept;
        dailyDeptSelect.value = urlDept;
      }
    } catch (err) {}

    function updateAttendanceFilter() {
      const rows = dailyTable.querySelectorAll('tbody tr:not(#noFilterMatchRow)');
      const searchQuery = dailySearchInput ? dailySearchInput.value.toLowerCase().trim() : '';
      if (dailyDeptSelect) {
        currentDept = dailyDeptSelect.value;
      }
      let visibleCount = 0;

      // Status counters within the active department
      let deptTotal = 0;
      let deptUnmarked = 0;
      let deptPresent = 0;
      let deptAbsent = 0;
      let deptHalfDay = 0;
      let deptIncomplete = 0;
      let deptLate = 0;

      rows.forEach(function (row) {
        const rowStatus = (row.getAttribute('data-status') || '').toLowerCase();
        const rowDept = row.getAttribute('data-department') || '';
        const isLate = row.getAttribute('data-late') === 'true';
        const rowText = row.textContent.toLowerCase();

        // 1. Department matching
        let matchesDept = true;
        if (currentDept && currentDept !== 'all') {
          matchesDept = (rowDept === currentDept);
        }

        if (matchesDept) {
          deptTotal++;
          if (rowStatus === 'unmarked') deptUnmarked++;
          else if (rowStatus === 'present') deptPresent++;
          else if (rowStatus === 'absent') deptAbsent++;
          else if (rowStatus === 'half_day') deptHalfDay++;
          else if (rowStatus === 'incomplete') deptIncomplete++;
          if (isLate) deptLate++;
        }

        // 2. Status matching
        let matchesStatus = false;
        if (currentFilter === 'all') {
          matchesStatus = true;
        } else if (currentFilter === 'unmarked') {
          matchesStatus = (rowStatus === 'unmarked');
        } else if (currentFilter === 'present') {
          matchesStatus = (rowStatus === 'present');
        } else if (currentFilter === 'absent') {
          matchesStatus = (rowStatus === 'absent');
        } else if (currentFilter === 'half_day') {
          matchesStatus = (rowStatus === 'half_day');
        } else if (currentFilter === 'incomplete') {
          matchesStatus = (rowStatus === 'incomplete');
        } else if (currentFilter === 'late') {
          matchesStatus = isLate;
        } else {
          matchesStatus = (rowStatus === currentFilter);
        }

        // 3. Search query matching
        const matchesSearch = !searchQuery || rowText.includes(searchQuery);

        if (matchesStatus && matchesDept && matchesSearch) {
          row.style.display = '';
          visibleCount++;
        } else {
          row.style.display = 'none';
        }
      });

      // Update badge counts to match department
      const badgeAll = document.querySelector('[data-filter-badge="all"]');
      if (badgeAll) badgeAll.textContent = deptTotal;
      const badgeUnmarked = document.querySelector('[data-filter-badge="unmarked"]');
      if (badgeUnmarked) badgeUnmarked.textContent = deptUnmarked;
      const badgePresent = document.querySelector('[data-filter-badge="present"]');
      if (badgePresent) badgePresent.textContent = deptPresent;
      const badgeAbsent = document.querySelector('[data-filter-badge="absent"]');
      if (badgeAbsent) badgeAbsent.textContent = deptAbsent;
      const badgeHalfDay = document.querySelector('[data-filter-badge="half_day"]');
      if (badgeHalfDay) badgeHalfDay.textContent = deptHalfDay;
      const badgeIncomplete = document.querySelector('[data-filter-badge="incomplete"]');
      if (badgeIncomplete) badgeIncomplete.textContent = deptIncomplete;
      const badgeLate = document.querySelector('[data-filter-badge="late"]');
      if (badgeLate) badgeLate.textContent = deptLate;

      // Update stat-card numbers
      const cardPresent = document.querySelector('[data-card-value="present"]');
      if (cardPresent) cardPresent.textContent = deptPresent;
      const cardUnmarked = document.querySelector('[data-card-value="unmarked"]');
      if (cardUnmarked) cardUnmarked.textContent = deptUnmarked;
      const cardHalfDay = document.querySelector('[data-card-value="half_day"]');
      if (cardHalfDay) cardHalfDay.textContent = deptHalfDay;
      const cardAbsent = document.querySelector('[data-card-value="absent"]');
      if (cardAbsent) cardAbsent.textContent = deptAbsent;
      const cardIncomplete = document.querySelector('[data-card-value="incomplete"]');
      if (cardIncomplete) cardIncomplete.textContent = deptIncomplete;
      const cardLate = document.querySelector('[data-card-value="late"]');
      if (cardLate) cardLate.textContent = deptLate;

      if (filterCountEl) {
        filterCountEl.textContent = visibleCount;
      }

      if (noMatchRow) {
        if (visibleCount === 0 && rows.length > 0) {
          noMatchRow.style.display = '';
          if (noMatchMsg) {
            let label = currentFilter;
            if (currentFilter === 'unmarked') label = 'Pending / Unmarked';
            else if (currentFilter === 'present') label = 'Present';
            else if (currentFilter === 'absent') label = 'Absent';
            else if (currentFilter === 'half_day') label = 'Half Day';
            else if (currentFilter === 'incomplete') label = 'Incomplete';
            else if (currentFilter === 'late') label = 'Late Arrivals';
            else if (currentFilter === 'all') label = 'All';
            noMatchMsg.textContent = `No staff records found for status "${label}"${searchQuery ? ` matching "${searchQuery}"` : ''}.`;
          }
        } else {
          noMatchRow.style.display = 'none';
        }
      }

      // Update active visual state on filter buttons
      document.querySelectorAll('.filter-pill-btn').forEach(function (btn) {
        const btnFilter = btn.getAttribute('data-status-filter');
        if (btnFilter === currentFilter) {
          btn.classList.add('active');
          btn.classList.remove('btn-outline-secondary', 'btn-outline-warning', 'btn-outline-success', 'btn-outline-danger');
          if (btnFilter === 'unmarked') {
            btn.classList.add('btn-warning', 'text-dark');
          } else if (btnFilter === 'present') {
            btn.classList.add('btn-success', 'text-white');
          } else if (btnFilter === 'absent') {
            btn.classList.add('btn-danger', 'text-white');
          } else if (btnFilter === 'all') {
            btn.classList.add('btn-secondary', 'text-white');
          } else {
            btn.classList.add('btn-teal', 'text-white');
          }
        } else {
          btn.classList.remove('active', 'btn-warning', 'btn-success', 'btn-danger', 'btn-teal', 'btn-secondary', 'text-dark', 'text-white');
          if (btnFilter === 'unmarked') {
            btn.classList.add('btn-outline-warning');
          } else if (btnFilter === 'present') {
            btn.classList.add('btn-outline-success');
          } else if (btnFilter === 'absent') {
            btn.classList.add('btn-outline-danger');
          } else {
            btn.classList.add('btn-outline-secondary');
          }
        }
      });

      // Update active visual state on stat cards
      statCards.forEach(function (card) {
        const cardFilter = card.getAttribute('data-status-filter');
        if (cardFilter === currentFilter) {
          card.classList.add('active-stat-card');
        } else {
          card.classList.remove('active-stat-card');
        }
      });

      // Synchronize URL query parameters and form next targets
      try {
        const url = new URL(window.location.href);
        if (currentFilter === 'all') {
          url.searchParams.delete('status');
        } else {
          url.searchParams.set('status', currentFilter);
        }

        if (!currentDept || currentDept === 'all') {
          url.searchParams.delete('department');
        } else {
          url.searchParams.set('department', currentDept);
        }

        window.history.replaceState({}, '', url.toString());

        // Update hidden "next" inputs in attendance quick-mark forms so actions return to current filter
        const fullPath = url.pathname + url.search;
        document.querySelectorAll('input[name="next"]').forEach(function (nextInput) {
          nextInput.value = fullPath;
        });

        // Update date picker hidden inputs
        const datePickerStatus = document.getElementById('datePickerStatus');
        if (datePickerStatus) {
          datePickerStatus.value = currentFilter;
        }
        const datePickerDept = document.getElementById('datePickerDept');
        if (datePickerDept) {
          datePickerDept.value = currentDept;
        }
      } catch (err) {}
    }

    // Click handler for status filter triggers (pills and stat cards)
    document.addEventListener('click', function (e) {
      const trigger = e.target.closest('[data-status-filter]');
      if (!trigger) return;

      const requestedFilter = trigger.getAttribute('data-status-filter');
      if (!requestedFilter) return;

      e.preventDefault();
      // Clicking an already active stat-card resets back to 'all'
      if (trigger.classList.contains('stat-card') && currentFilter === requestedFilter) {
        currentFilter = 'all';
      } else {
        currentFilter = requestedFilter;
      }

      updateAttendanceFilter();
    });

    // Department dropdown change handler
    if (dailyDeptSelect) {
      dailyDeptSelect.addEventListener('change', function () {
        currentDept = dailyDeptSelect.value;
        updateAttendanceFilter();
      });
    }

    // Keyboard accessibility for stat cards (Enter or Space triggers filter)
    statCards.forEach(function (card) {
      card.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          card.click();
        }
      });
    });

    // Search input coordinates with status filter
    if (dailySearchInput) {
      dailySearchInput.addEventListener('input', updateAttendanceFilter);
      dailySearchInput.addEventListener('keyup', updateAttendanceFilter);
    }

    updateAttendanceFilter();
  }

  // ── 12. Generate Payroll Cycle Date Helpers (6-Day Mon-Sat / 7-Day / etc.) ─
  const payrollForm = document.getElementById('payrollGenerateForm');
  if (payrollForm) {
    const cycleSelect = payrollForm.querySelector('#id_cycle_type');
    const startInput = payrollForm.querySelector('#id_start_date');
    const endInput = payrollForm.querySelector('#id_end_date');

    function formatUTCDate(dateObj) {
      const y = dateObj.getUTCFullYear();
      const m = String(dateObj.getUTCMonth() + 1).padStart(2, '0');
      const d = String(dateObj.getUTCDate()).padStart(2, '0');
      return `${y}-${m}-${d}`;
    }

    function parseISOToUTC(isoStr) {
      if (!isoStr || !/^\d{4}-\d{2}-\d{2}$/.test(isoStr)) return null;
      const parts = isoStr.split('-').map(Number);
      return new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
    }

    function computeEndDateForCycle(cycle, startUTC) {
      if (!startUTC) return '';
      const y = startUTC.getUTCFullYear();
      const m = startUTC.getUTCMonth();
      const d = startUTC.getUTCDate();

      if (cycle === 'WEEKLY_6DAY') {
        return formatUTCDate(new Date(Date.UTC(y, m, d + 5)));
      } else if (cycle === 'WEEKLY') {
        return formatUTCDate(new Date(Date.UTC(y, m, d + 6)));
      } else if (cycle === 'BIWEEKLY') {
        return formatUTCDate(new Date(Date.UTC(y, m, d + 13)));
      } else if (cycle === 'THREE_WEEKLY') {
        return formatUTCDate(new Date(Date.UTC(y, m, d + 20)));
      } else if (cycle === 'MONTHLY') {
        if (d === 1) {
          return formatUTCDate(new Date(Date.UTC(y, m + 1, 0)));
        }
        return formatUTCDate(new Date(Date.UTC(y, m + 1, d - 1)));
      }
      return '';
    }

    function syncEndDateFromStart() {
      if (!cycleSelect || !startInput || !endInput) return;
      const startUTC = parseISOToUTC(startInput.value);
      if (!startUTC) return;
      const computedEnd = computeEndDateForCycle(cycleSelect.value, startUTC);
      if (computedEnd) {
        endInput.value = computedEnd;
      }
    }

    if (cycleSelect) {
      cycleSelect.addEventListener('change', syncEndDateFromStart);
    }
    if (startInput) {
      startInput.addEventListener('change', syncEndDateFromStart);
    }

    payrollForm.querySelectorAll('[data-cycle-preset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const preset = btn.getAttribute('data-cycle-preset');
        const now = new Date();
        const todayUTC = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
        const dow = todayUTC.getUTCDay(); // 0=Sun, 1=Mon, ..., 6=Sat
        const diffToMon = dow === 0 ? -6 : 1 - dow;
        const thisMon = new Date(Date.UTC(
          todayUTC.getUTCFullYear(),
          todayUTC.getUTCMonth(),
          todayUTC.getUTCDate() + diffToMon
        ));

        let startUTC;
        let endUTC;
        let targetCycle;

        if (preset === 'this_6d') {
          targetCycle = 'WEEKLY_6DAY';
          startUTC = thisMon;
          endUTC = new Date(Date.UTC(thisMon.getUTCFullYear(), thisMon.getUTCMonth(), thisMon.getUTCDate() + 5));
        } else if (preset === 'last_6d') {
          targetCycle = 'WEEKLY_6DAY';
          startUTC = new Date(Date.UTC(thisMon.getUTCFullYear(), thisMon.getUTCMonth(), thisMon.getUTCDate() - 7));
          endUTC = new Date(Date.UTC(thisMon.getUTCFullYear(), thisMon.getUTCMonth(), thisMon.getUTCDate() - 2));
        } else if (preset === 'this_7d') {
          targetCycle = 'WEEKLY';
          startUTC = thisMon;
          endUTC = new Date(Date.UTC(thisMon.getUTCFullYear(), thisMon.getUTCMonth(), thisMon.getUTCDate() + 6));
        } else if (preset === 'last_7d') {
          targetCycle = 'WEEKLY';
          startUTC = new Date(Date.UTC(thisMon.getUTCFullYear(), thisMon.getUTCMonth(), thisMon.getUTCDate() - 7));
          endUTC = new Date(Date.UTC(thisMon.getUTCFullYear(), thisMon.getUTCMonth(), thisMon.getUTCDate() - 1));
        }

        if (targetCycle && startUTC && endUTC) {
          if (cycleSelect) cycleSelect.value = targetCycle;
          if (startInput) startInput.value = formatUTCDate(startUTC);
          if (endInput) endInput.value = formatUTCDate(endUTC);
        }
      });
    });
  }
}

// ── Initialize Portal Execution (Safe DOM ready guard) ──────────────────
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initPortal);
} else {
  initPortal();
}
