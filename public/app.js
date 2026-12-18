// public/app.js — LeadPulse CRM workspace controller
// Preserves all backend contracts (/api/scrape, /api/supabase/*, /api/leads/*, /api/aeo/*, /api/ai-visibility/*)
// Adds: collapsible CRM shell, Light/Dark theme switcher, Table/Kanban/Cards views,
// slide-over Lead Inspector with radial SVG gauges, live scrape telemetry, and seamless auto-upsert sync.

document.addEventListener("DOMContentLoaded", () => {
  // ---------- Inline SVG Icons (1.75px stroke, currentColor, zero raw emoji chrome) ----------
  const ICONS = {
    folder: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2Z"/></svg>`,
    trash: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>`,
    mail: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><polyline points="3 7 12 13 21 7"/></svg>`,
    phone: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92Z"/></svg>`,
    globe: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10Z"/></svg>`,
    pin: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21c-4.2-3.8-6.5-6.9-6.5-9.8a6.5 6.5 0 1 1 13 0c0 2.9-2.3 6-6.5 9.8Z"/><circle cx="12" cy="11.2" r="2.4"/></svg>`,
    spark: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l2.2 6.2L20.5 11.5l-6.3 2.3L12 20l-2.2-6.2L3.5 11.5l6.3-2.3L12 3Z"/></svg>`,
    shield: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><polyline points="9 12 11 14 15 10"/></svg>`,
    panel: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><line x1="15" y1="4" x2="15" y2="20"/></svg>`,
    star: `<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
    message: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z"/></svg>`,
    x: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
    check: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>`,
    alert: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`,
  };

  const STAGES = ["New", "Reviewed", "Contacted", "Qualified", "Rejected", "Do not contact"];
  const STATUS_CYCLE = ["New", "Reviewed", "Contacted", "Qualified", "Rejected"];
  const TRAI_TIP = "Only call or WhatsApp people who gave you their number for this. Cold calls and WhatsApp to scraped numbers break TRAI rules in India.";
  const GAUGE_CIRCUMFERENCE = 2 * Math.PI * 21; // 131.94689...

  // ---------- DOM References ----------
  const crmShell = document.getElementById("crm-shell");
  const crmSidebar = document.getElementById("crm-sidebar");
  const sidebarBackdrop = document.getElementById("sidebar-backdrop");
  const sidebarCollapseBtn = document.getElementById("sidebar-collapse-btn");
  const sidebarExpandBtn = document.getElementById("sidebar-expand-btn");
  const sidebarMobileCloseBtn = document.getElementById("sidebar-mobile-close-btn");
  const mobileMenuBtn = document.getElementById("mobile-menu-btn");
  const brandHomeLink = document.getElementById("brand-home-link");

  const navDiscoverBtn = document.getElementById("nav-discover-btn");
  const navAllLeadsBtn = document.getElementById("nav-all-leads-btn");
  const navAddLeadBtn = document.getElementById("nav-add-lead-btn");
  const sidebarAllCount = document.getElementById("sidebar-all-count");
  const sidebarListsEl = document.getElementById("sidebar-lists");
  const savedTablesCount = document.getElementById("saved-tables-count");
  const createNewTableBtn = document.getElementById("create-new-table-btn");

  const themeToggleBtn = document.getElementById("theme-toggle-btn");
  const themeToggleLabel = document.getElementById("theme-toggle-label");

  const topbarCrumb = document.getElementById("topbar-crumb");
  const topbarTitle = document.getElementById("topbar-title");
  const topbarCountPill = document.getElementById("topbar-count-pill");
  const syncPillBtn = document.getElementById("sync-pill-btn");
  const syncPillText = document.getElementById("sync-pill-text");
  const topbarDiscoverBtn = document.getElementById("topbar-discover-btn");
  const topbarAddLeadBtn = document.getElementById("topbar-add-lead-btn");

  const discoverView = document.getElementById("discover-view");
  const resultsPanel = document.getElementById("results-panel");
  const emptyState = document.getElementById("empty-state");
  const envNoticeSlot = document.getElementById("env-notice-slot");

  // Search Form & Telemetry
  const searchForm = document.getElementById("search-form");
  const queryInput = document.getElementById("search-query-input");
  const clearBtn = document.getElementById("clear-search-btn");
  const submitBtn = document.getElementById("submit-btn");
  const btnSpinner = document.getElementById("btn-spinner");
  const btnText = document.getElementById("btn-text");
  const sourceSelect = document.getElementById("source-select");
  const limitSelect = document.getElementById("limit-select");
  const customLimitWrap = document.getElementById("custom-limit-wrap");
  const customCountInput = document.getElementById("custom-count-input");
  const ratingSelect = document.getElementById("rating-select");
  const customRatingWrap = document.getElementById("custom-rating-wrap");
  const ratingCustomInput = document.getElementById("rating-custom-input");
  const filterOpenNow = document.getElementById("filter-open-now");
  const autoSyncSupabaseInput = document.getElementById("auto-sync-supabase");
  const discoverConfigSummary = document.getElementById("discover-config-summary");
  const mobileDiscoverFiltersToggle = document.getElementById("mobile-discover-filters-toggle");
  const mobileDiscoverSummary = document.getElementById("mobile-discover-summary");
  const discoverFiltersBody = document.getElementById("discover-filters-body");

  const statusBar = document.getElementById("status-bar");
  const statusMessage = document.getElementById("status-message");
  const statusSub = document.getElementById("status-sub");
  const statusCount = document.getElementById("status-count");
  const statusTimer = document.getElementById("status-timer");

  // Showcase Motion Controls & Empty Actions
  const toggleMotionBtn = document.getElementById("toggle-motion-btn");
  const toggleMotionLabel = document.getElementById("toggle-motion-label");
  const pipelineDiagramWrap = document.getElementById("pipeline-diagram-wrap");
  const emptyLoadTablesBtn = document.getElementById("empty-load-tables-btn");
  const emptyAddLeadBtn = document.getElementById("empty-add-lead-btn");
  const emptyCreateTableBtn = document.getElementById("empty-create-table-btn");

  // KPI & Pipeline Bar
  const statTotalLeads = document.getElementById("stat-total-leads");
  const statLeadsSub = document.getElementById("stat-leads-sub");
  const statTotalEmails = document.getElementById("stat-total-emails");
  const statEmailsPct = document.getElementById("stat-emails-pct");
  const statTotalPhones = document.getElementById("stat-total-phones");
  const statPhonesPct = document.getElementById("stat-phones-pct");
  const statAvgRating = document.getElementById("stat-avg-rating");
  const statAvgAeo = document.getElementById("stat-avg-aeo");

  const pipelineTrack = document.getElementById("pipeline-track");
  const pipelineSlider = document.getElementById("pipeline-slider");
  const countStatusMap = {
    all: document.getElementById("count-status-all"),
    New: document.getElementById("count-status-new"),
    Reviewed: document.getElementById("count-status-reviewed"),
    Contacted: document.getElementById("count-status-contacted"),
    Qualified: document.getElementById("count-status-qualified"),
    Rejected: document.getElementById("count-status-rejected"),
    "Do not contact": document.getElementById("count-status-dnc"),
  };

  // Toolbar, Views & Popover
  const filterResultsInput = document.getElementById("filter-results-input");
  const leadQualityFilter = document.getElementById("lead-quality-filter");
  const leadSortSelect = document.getElementById("lead-sort-select");
  const viewSwitcher = document.getElementById("view-switcher");
  const viewSwitcherSlider = document.getElementById("view-switcher-slider");
  const viewTableBtn = document.getElementById("view-table-btn");
  const viewBoardBtn = document.getElementById("view-board-btn");
  const viewCardsBtn = document.getElementById("view-cards-btn");
  const checkAeoBtn = document.getElementById("check-aeo-btn");
  const aiAnswersBtn = document.getElementById("ai-answers-btn");

  const toolsMenuBtn = document.getElementById("tools-menu-btn");
  const toolsMenu = document.getElementById("tools-menu");
  const downloadCsvBtn = document.getElementById("download-csv-btn");
  const downloadCsvText = document.getElementById("download-csv-text");
  const copyEmailsBtn = document.getElementById("copy-emails-btn");
  const toggleAllColsBtn = document.getElementById("toggle-all-cols-btn");
  const toggleAllColsLabel = document.getElementById("toggle-all-cols-label");
  const toggleExpandAllBtn = document.getElementById("toggle-expand-all-btn");
  const expandAllText = document.getElementById("expand-all-text");
  const menuSaveDbBtn = document.getElementById("menu-save-db-btn");
  const loadSupabaseBtn = document.getElementById("load-supabase-btn");

  const activeFilterBanner = document.getElementById("active-filter-banner");
  const filterBannerMsg = document.getElementById("filter-banner-msg");
  const resetFilterBtn = document.getElementById("reset-filter-btn");

  const crmDataTable = document.getElementById("crm-data-table");
  const tableWrapper = document.getElementById("table-wrapper");
  const tableBody = document.getElementById("table-body");
  const selectAllLeadsCb = document.getElementById("select-all-leads-cb");
  const boardContainer = document.getElementById("board-container");
  const cardsContainer = document.getElementById("cards-container");

  // Bulk Action Bar
  const bulkActionBar = document.getElementById("bulk-action-bar");
  const bulkCountNum = document.getElementById("bulk-count-num");
  const addToTableBtn = document.getElementById("add-to-table-btn");
  const bulkAeoBtn = document.getElementById("bulk-aeo-btn");
  const bulkExportBtn = document.getElementById("bulk-export-btn");
  const deleteSelectedBtn = document.getElementById("delete-selected-btn");
  const bulkClearBtn = document.getElementById("bulk-clear-btn");

  // Mobile Bottom Nav & Native Action Sheets
  const mobNavDiscover = document.getElementById("mob-nav-discover");
  const mobNavLeads = document.getElementById("mob-nav-leads");
  const mobNavLists = document.getElementById("mob-nav-lists");
  const mobNavAdd = document.getElementById("mob-nav-add");
  const mobLeadsBadge = document.getElementById("mob-leads-badge");
  const mobListsBadge = document.getElementById("mob-lists-badge");

  const mobileFiltersSheetBtn = document.getElementById("mobile-filters-sheet-btn");
  const mobileFilterDot = document.getElementById("mobile-filter-dot");
  const mobileControlsSheet = document.getElementById("mobile-controls-sheet");
  const closeMobControlsBtn = document.getElementById("close-mob-controls-btn");
  const mobApplyControlsBtn = document.getElementById("mob-apply-controls-btn");
  const mobResetFiltersBtn = document.getElementById("mob-reset-filters-btn");
  const mobQualitySelect = document.getElementById("mob-quality-select");
  const mobSortSelect = document.getElementById("mob-sort-select");
  const mobCheckAeoBtn = document.getElementById("mob-check-aeo-btn");
  const mobAiAnswersBtn = document.getElementById("mob-ai-answers-btn");
  const mobCopyEmailsBtn = document.getElementById("mob-copy-emails-btn");
  const mobExportCsvBtn = document.getElementById("mob-export-csv-btn");

  const mobileStageSheet = document.getElementById("mobile-stage-sheet");
  const closeMobStageBtn = document.getElementById("close-mob-stage-btn");
  const mobStageSubtitle = document.getElementById("mob-stage-subtitle");
  const mobStageOptions = document.getElementById("mob-stage-options");

  // Right Inspector Drawer
  const leadWorkspaceModal = document.getElementById("lead-workspace-modal");
  const closeWorkspaceModalBtn = document.getElementById("close-workspace-modal-btn");
  const workspaceLeadRank = document.getElementById("workspace-lead-rank");
  const workspaceLeadTitle = document.getElementById("workspace-modal-title");
  const workspaceLeadSubtitle = document.getElementById("workspace-lead-subtitle");
  const gaugeProspectRing = document.getElementById("gauge-prospect-ring");
  const gaugeProspectVal = document.getElementById("gauge-prospect-val");
  const gaugeAeoRing = document.getElementById("gauge-aeo-ring");
  const gaugeAeoVal = document.getElementById("gauge-aeo-val");
  const gaugeContactRing = document.getElementById("gauge-contact-ring");
  const gaugeContactVal = document.getElementById("gauge-contact-val");
  const inspectorSignals = document.getElementById("inspector-signals");
  const workspaceQuickActions = document.getElementById("workspace-quick-actions");
  const inspectorContactMeta = document.getElementById("inspector-contact-meta");
  const workspaceOwnerInput = document.getElementById("workspace-owner-input");
  const workspaceTagsInput = document.getElementById("workspace-tags-input");
  const workspaceLinkedinInput = document.getElementById("workspace-linkedin-input");
  const workspaceLinkedinLink = document.getElementById("workspace-linkedin-link");
  const workspaceNotesInput = document.getElementById("workspace-notes-input");
  const workspaceDeleteBtn = document.getElementById("workspace-delete-btn");
  const workspaceSaveStatus = document.getElementById("workspace-save-status");
  const workspaceSaveBtn = document.getElementById("workspace-save-btn");

  // Modals: New List, Assign List, Add Custom Lead, Supabase, Confirm
  const newTableModal = document.getElementById("new-table-modal");
  const newTableForm = document.getElementById("new-table-form");
  const newTableNameInput = document.getElementById("new-table-name-input");
  const closeNewTableModalBtn = document.getElementById("close-new-table-modal-btn");
  const cancelNewTableBtn = document.getElementById("cancel-new-table-btn");

  const addToTableModal = document.getElementById("add-to-table-modal");
  const addToTableForm = document.getElementById("add-to-table-form");
  const closeAddToTableModalBtn = document.getElementById("close-add-to-table-modal-btn");
  const cancelAddToTableBtn = document.getElementById("cancel-add-to-table-btn");
  const addToTableLeadSummary = document.getElementById("add-to-table-lead-summary");
  const addToTablePreview = document.getElementById("add-to-table-preview");
  const tabChooseExistingTable = document.getElementById("tab-choose-existing-table");
  const tabMakeNewTable = document.getElementById("tab-make-new-table");
  const sectionExistingTable = document.getElementById("section-existing-table");
  const sectionNewTable = document.getElementById("section-new-table");
  const selectExistingTable = document.getElementById("select-existing-table");
  const inputMakeNewTable = document.getElementById("input-make-new-table");
  const switchToDestinationTable = document.getElementById("switch-to-destination-table");

  const addLeadModal = document.getElementById("add-lead-modal");
  const addLeadForm = document.getElementById("add-lead-form");
  const closeAddLeadModalBtn = document.getElementById("close-add-lead-modal-btn");
  const cancelAddLeadBtn = document.getElementById("cancel-add-lead-btn");
  const addLeadTableSelect = document.getElementById("add-lead-table-select");
  const addLeadNewTableContainer = document.getElementById("add-lead-new-table-container");
  const addLeadCustomTableInput = document.getElementById("add-lead-custom-table-input");
  const btnToggleNewTable = document.getElementById("btn-toggle-new-table");
  const btnCancelCustomTable = document.getElementById("btn-cancel-custom-table");
  const addLeadTableInput = document.getElementById("add-lead-table-input");
  const addLeadNameInput = document.getElementById("add-lead-name-input");
  const addLeadCategoryInput = document.getElementById("add-lead-category-input");
  const addLeadPhoneInput = document.getElementById("add-lead-phone-input");
  const addLeadEmailInput = document.getElementById("add-lead-email-input");
  const addLeadWebsiteInput = document.getElementById("add-lead-website-input");
  const addLeadLinkedinInput = document.getElementById("add-lead-linkedin-input");
  const addLeadAddressInput = document.getElementById("add-lead-address-input");
  const addLeadOwnerInput = document.getElementById("add-lead-owner-input");
  const addLeadTagsInput = document.getElementById("add-lead-tags-input");
  const addLeadRatingInput = document.getElementById("add-lead-rating-input");
  const addLeadReviewsInput = document.getElementById("add-lead-reviews-input");
  const addLeadNotesInput = document.getElementById("add-lead-notes-input");
  const addLeadSyncSupabase = document.getElementById("add-lead-sync-supabase");
  const addLeadSwitchTableCb = document.getElementById("add-lead-switch-table");

  const supabaseStatusBtn = document.getElementById("supabase-status-btn");
  const supabaseStatusLabel = document.getElementById("supabase-status-label");
  const sidebarDbDot = document.getElementById("sidebar-db-dot");
  const sidebarDbSub = document.getElementById("sidebar-db-sub");
  const supabaseModal = document.getElementById("supabase-modal");
  const closeSupabaseModalBtn = document.getElementById("close-supabase-modal-btn");
  const supabaseModalBanner = document.getElementById("supabase-modal-banner");
  const supabaseModalBannerText = document.getElementById("supabase-modal-banner-text");
  const supabaseConnectedInfo = document.getElementById("supabase-connected-info");
  const supabaseInfoUrl = document.getElementById("supabase-info-url");
  const supabaseInfoTable = document.getElementById("supabase-info-table");
  const supabaseInfoEnv = document.getElementById("supabase-info-env");
  const supabaseInfoCount = document.getElementById("supabase-info-count");
  const modalTestBtn = document.getElementById("modal-test-btn");
  const modalLoadLeadsBtn = document.getElementById("modal-load-leads-btn");
  const modalRecheckBtn = document.getElementById("modal-recheck-btn");
  const copyEnvBtn = document.getElementById("copy-env-btn");
  const copySqlBtn = document.getElementById("copy-sql-btn");

  const confirmModal = document.getElementById("confirm-modal");
  const confirmModalTitle = document.getElementById("confirm-modal-title");
  const confirmModalDesc = document.getElementById("confirm-modal-desc");
  const confirmProceedBtn = document.getElementById("confirm-proceed-btn");
  const confirmCancelBtn = document.getElementById("confirm-cancel-btn");
  const toastEl = document.getElementById("toast");

  // ---------- Application State ----------
  let currentLeads = [];
  let currentQuery = "";
  let activeScreen = "discover"; // "discover" | "leads"
  let activeNavKey = "discover"; // "discover" | "all-leads" | "list:<keyword>"
  let activeDisplayView = window.innerWidth <= 768 ? "cards" : "table"; // "table" | "board" | "cards"
  let selectedMode = "places";
  let selectedCount = 30;
  let selectedRatingMode = "any";
  let selectedRatingThreshold = 0.0;
  let selectedStatusFilter = "all";
  let showAllColumns = false;
  let isGlobalExpanded = false;

  let currentSupabaseTable = "";
  let dbOnline = null;
  let hasUnsavedBatch = false;
  let savedSearchesList = [];
  let selectedLeadKeys = new Set();

  let activeWorkspaceLead = null;
  let activeModalStatus = "New";
  let activeNewLeadStatus = "New";
  let leadsToAddToTable = [];
  let isAddingToNewTable = false;
  let isSubmittingLead = false;
  let lastFocusedBeforeModal = null;
  let toastTimer = null;
  let telemetryTimerId = null;
  let telemetryStageId = null;

  // ---------- Utilities ----------
  function escapeHtml(str) {
    if (str === null || str === undefined) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showToast(msg, duration = 3600) {
    if (!toastEl) return;
    clearTimeout(toastTimer);
    toastEl.textContent = msg;
    toastEl.classList.remove("hidden");
    toastTimer = setTimeout(() => {
      toastEl.classList.add("hidden");
    }, duration);
  }

  function statusSlug(status) {
    return String(status || "New").toLowerCase().replace(/\s+/g, "-");
  }

  function ensureWorkspaceFields(lead) {
    if (!lead.lead_status) lead.lead_status = "New";
    if (lead.notes === undefined || lead.notes === null) lead.notes = "";
    if (lead.tags === undefined || lead.tags === null) lead.tags = "";
    if (lead.owner === undefined || lead.owner === null) lead.owner = "";
    if (!lead.identity_key) {
      if (lead.website) {
        try {
          const u = new URL(lead.website.startsWith("http") ? lead.website : "http://" + lead.website);
          lead.identity_key = "domain:" + u.hostname.replace(/^www\./, "").toLowerCase();
        } catch {
          lead.identity_key = "lead:" + (lead.business_name || "unknown").toLowerCase().replace(/\W+/g, "");
        }
      } else if (lead.phone) {
        lead.identity_key = "phone:" + lead.phone.replace(/\D/g, "");
      } else {
        lead.identity_key = "name:" + (lead.business_name || "unknown").toLowerCase().replace(/\W+/g, "");
      }
    }
  }

  function formatWaDigits(rawPhone) {
    const digits = String(rawPhone || "").replace(/\D/g, "");
    if (digits.length === 10) return "91" + digits;
    if (digits.length === 11 && digits.startsWith("0")) return "91" + digits.slice(1);
    return digits;
  }

  // ---------- File:// Notice ----------
  if (window.location.protocol === "file:" && envNoticeSlot) {
    envNoticeSlot.innerHTML = `
      <div class="env-warning-banner" role="alert">
        <strong>Local server required:</strong> Browsers block API requests on <code>file://</code> URLs.
        Run <code>python server.py</code> in this project folder and open
        <a href="http://localhost:5050">http://localhost:5050</a>.
      </div>`;
  }

  // ---------- Theme Switcher (better-motion transition suppression) ----------
  function syncThemeLabel() {
    const theme = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
    if (themeToggleLabel) {
      themeToggleLabel.textContent = theme === "dark" ? "Light mode" : "Dark mode";
    }
    if (themeToggleBtn) {
      themeToggleBtn.setAttribute("aria-label", theme === "dark" ? "Switch to light theme" : "Switch to dark theme");
    }
  }

  function toggleTheme() {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.classList.add("theme-switching");
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("lp_theme", next); } catch (_) {}
    syncThemeLabel();
    void document.documentElement.offsetHeight;
    requestAnimationFrame(() => {
      document.documentElement.classList.remove("theme-switching");
    });
  }

  syncThemeLabel();
  if (themeToggleBtn) themeToggleBtn.addEventListener("click", toggleTheme);

  // ---------- Sidebar Collapse (Desktop) & Mobile Drawer ----------
  function openMobileSidebar() {
    if (!crmSidebar) return;
    crmSidebar.classList.add("mobile-open");
    if (sidebarBackdrop) sidebarBackdrop.classList.remove("hidden");
    if (mobileMenuBtn) mobileMenuBtn.setAttribute("aria-expanded", "true");
    setTimeout(() => sidebarMobileCloseBtn?.focus(), 60);
  }

  function closeMobileSidebar() {
    if (!crmSidebar) return;
    crmSidebar.classList.remove("mobile-open");
    if (sidebarBackdrop) sidebarBackdrop.classList.add("hidden");
    if (mobileMenuBtn) mobileMenuBtn.setAttribute("aria-expanded", "false");
  }

  if (mobileMenuBtn) mobileMenuBtn.addEventListener("click", openMobileSidebar);
  if (sidebarMobileCloseBtn) sidebarMobileCloseBtn.addEventListener("click", closeMobileSidebar);
  if (sidebarBackdrop) sidebarBackdrop.addEventListener("click", closeMobileSidebar);

  if (sidebarCollapseBtn) {
    sidebarCollapseBtn.addEventListener("click", () => {
      crmShell?.classList.add("sidebar-collapsed");
      sidebarExpandBtn?.classList.remove("hidden");
      try { localStorage.setItem("lp_sidebar_collapsed", "1"); } catch (_) {}
    });
  }
  if (sidebarExpandBtn) {
    sidebarExpandBtn.addEventListener("click", () => {
      crmShell?.classList.remove("sidebar-collapsed");
      sidebarExpandBtn.classList.add("hidden");
      try { localStorage.removeItem("lp_sidebar_collapsed"); } catch (_) {}
    });
  }
  try {
    if (localStorage.getItem("lp_sidebar_collapsed") === "1" && window.innerWidth > 860) {
      crmShell?.classList.add("sidebar-collapsed");
      sidebarExpandBtn?.classList.remove("hidden");
    }
  } catch (_) {}

  // ---------- Workflow Diagram Motion Pause Toggle (WCAG 2.2.2) ----------
  if (toggleMotionBtn && pipelineDiagramWrap) {
    toggleMotionBtn.addEventListener("click", () => {
      const paused = pipelineDiagramWrap.dataset.motion === "paused";
      if (paused) {
        delete pipelineDiagramWrap.dataset.motion;
        toggleMotionBtn.setAttribute("aria-pressed", "false");
        toggleMotionBtn.querySelector(".icon-pause")?.classList.remove("hidden");
        toggleMotionBtn.querySelector(".icon-play")?.classList.add("hidden");
        if (toggleMotionLabel) toggleMotionLabel.textContent = "Pause";
      } else {
        pipelineDiagramWrap.dataset.motion = "paused";
        toggleMotionBtn.setAttribute("aria-pressed", "true");
        toggleMotionBtn.querySelector(".icon-pause")?.classList.add("hidden");
        toggleMotionBtn.querySelector(".icon-play")?.classList.remove("hidden");
        if (toggleMotionLabel) toggleMotionLabel.textContent = "Play";
      }
    });
  }

  // ---------- Navigation & Screen Switching ----------
  function updateNavHighlights() {
    navDiscoverBtn?.classList.toggle("active", activeNavKey === "discover");
    navAllLeadsBtn?.classList.toggle("active", activeNavKey === "all-leads");

    sidebarListsEl?.querySelectorAll(".sidebar-list-row").forEach((row) => {
      row.classList.toggle("active", activeNavKey === `list:${row.dataset.keyword}`);
    });

    mobNavDiscover?.classList.toggle("active", activeScreen === "discover");
    mobNavLeads?.classList.toggle("active", activeScreen === "leads");
    mobNavLists?.classList.remove("active");
  }

  function showScreen(screen, { crumb = "Workspace", title = "Discover Leads", navKey = null } = {}) {
    activeScreen = screen;
    if (navKey) activeNavKey = navKey;

    if (screen === "discover") {
      discoverView?.classList.remove("hidden");
      resultsPanel?.classList.add("hidden");
      topbarCountPill?.classList.add("hidden");
      topbarDiscoverBtn?.classList.add("hidden");
      topbarAddLeadBtn?.classList.add("hidden");
      if (topbarCrumb) topbarCrumb.textContent = crumb;
      if (topbarTitle) topbarTitle.textContent = title;
      document.title = "LeadPulse CRM — Discover Leads";
    } else {
      discoverView?.classList.add("hidden");
      resultsPanel?.classList.remove("hidden");
      topbarCountPill?.classList.remove("hidden");
      topbarDiscoverBtn?.classList.remove("hidden");
      topbarAddLeadBtn?.classList.remove("hidden");
      if (topbarCrumb) topbarCrumb.textContent = crumb;
      if (topbarTitle) topbarTitle.textContent = title;
      document.title = `${title} — LeadPulse CRM`;
      requestAnimationFrame(() => {
        positionPipelineSlider();
        positionViewSlider();
      });
    }
    updateNavHighlights();
    closeMobileSidebar();
  }

  function openDiscoverView() {
    showScreen("discover", { crumb: "Workspace", title: "Discover Leads", navKey: "discover" });
    setTimeout(() => queryInput?.focus(), 60);
  }

  brandHomeLink?.addEventListener("click", (e) => {
    e.preventDefault();
    openDiscoverView();
  });
  navDiscoverBtn?.addEventListener("click", openDiscoverView);
  topbarDiscoverBtn?.addEventListener("click", openDiscoverView);
  navAllLeadsBtn?.addEventListener("click", () => loadLeadsFromSupabase(null));

  // Mobile Bottom Nav
  mobNavDiscover?.addEventListener("click", openDiscoverView);
  mobNavLeads?.addEventListener("click", () => {
    if (currentLeads.length > 0) {
      const label = currentQuery || "Leads";
      showScreen("leads", { crumb: "CRM", title: label, navKey: activeNavKey === "discover" ? "all-leads" : activeNavKey });
    } else {
      loadLeadsFromSupabase(null);
    }
  });
  mobNavLists?.addEventListener("click", openMobileSidebar);
  mobNavAdd?.addEventListener("click", () => openAddLeadModal());

  // ---------- Sliding Tab Indicators (better-motion spring glide) ----------
  function positionSlider(container, slider, activeEl) {
    if (!container || !slider || !activeEl) return;
    const x = activeEl.offsetLeft;
    const w = activeEl.offsetWidth;
    if (w <= 0) return;
    slider.style.width = `${w}px`;
    slider.style.transform = `translateX(${x}px)`;
  }

  function positionPipelineSlider() {
    const activeTab = pipelineTrack?.querySelector(".pipeline-tab.active");
    positionSlider(pipelineTrack, pipelineSlider, activeTab);
  }

  function positionViewSlider() {
    const activeBtn = viewSwitcher?.querySelector(".view-btn.active");
    positionSlider(viewSwitcher, viewSwitcherSlider, activeBtn);
  }

  window.addEventListener("resize", () => {
    positionPipelineSlider();
    positionViewSlider();
  });

  // ---------- Unified Sync Pill ----------
  const SYNC_STATES = {
    checking:  ["checking", "Checking DB…", "Checking database connection"],
    connected: ["connected", "Synced", "Connected to Supabase"],
    saving:    ["saving", "Saving…", "Syncing changes to database"],
    synced:    ["saved", "Synced", "All changes saved to database"],
    unsaved:   ["warn", "Unsaved · Save", "Changes are local. Click to save to Supabase."],
    error:     ["error", "Sync error · Retry", "Last save failed. Click to retry."],
    offline:   ["error", "DB offline", "Database unreachable. Click to check settings."],
  };

  function setRealtimeSyncStatus(status) {
    if (!syncPillBtn || !syncPillText) return;
    if (dbOnline === false && ["synced", "connected", "unsaved"].includes(status)) {
      status = "offline";
    }
    const [cls, text, title] = SYNC_STATES[status] || SYNC_STATES.connected;
    syncPillBtn.className = `sync-pill ${cls}`;
    syncPillText.textContent = text;
    syncPillBtn.title = title;
    syncPillBtn.dataset.state = status;
  }

  syncPillBtn?.addEventListener("click", () => {
    const st = syncPillBtn.dataset.state;
    if (st === "offline") {
      openSupabaseModal();
      return;
    }
    if (currentLeads.length > 0 && (st === "unsaved" || st === "error" || hasUnsavedBatch)) {
      saveCurrentLeadsToSupabase();
    } else {
      openSupabaseModal();
    }
  });

  // ---------- Confirm Destructive Dialog ----------
  function showConfirmDialog({ title, message, confirmText = "Delete" }) {
    return new Promise((resolve) => {
      if (!confirmModal) {
        resolve(window.confirm(message));
        return;
      }
      lastFocusedBeforeModal = document.activeElement;
      confirmModalTitle.textContent = title || "Delete item";
      confirmModalDesc.textContent = message || "This action cannot be undone.";
      confirmProceedBtn.textContent = confirmText;
      confirmModal.classList.remove("hidden");
      setTimeout(() => confirmCancelBtn?.focus(), 40);

      const cleanup = (answer) => {
        confirmModal.classList.add("hidden");
        confirmProceedBtn.removeEventListener("click", onProceed);
        confirmCancelBtn.removeEventListener("click", onCancel);
        confirmModal.removeEventListener("click", onBackdrop);
        document.removeEventListener("keydown", onKey);
        lastFocusedBeforeModal?.focus?.();
        resolve(answer);
      };
      const onProceed = () => cleanup(true);
      const onCancel = () => cleanup(false);
      const onBackdrop = (e) => { if (e.target === confirmModal) cleanup(false); };
      const onKey = (e) => { if (e.key === "Escape") cleanup(false); };

      confirmProceedBtn.addEventListener("click", onProceed);
      confirmCancelBtn.addEventListener("click", onCancel);
      confirmModal.addEventListener("click", onBackdrop);
      document.addEventListener("keydown", onKey);
    });
  }

  // ---------- LocalStorage Persistence (Fixed sync hygiene) ----------
  function saveActiveStateToStorage() {
    try {
      if (currentLeads && currentLeads.length > 0) {
        localStorage.setItem("places_cached_leads", JSON.stringify(currentLeads));
        localStorage.setItem("places_active_query", currentQuery || "");
        localStorage.setItem("places_active_table", currentSupabaseTable || "");
        localStorage.setItem("places_active_view", activeDisplayView);
        localStorage.setItem("places_active_filter", selectedStatusFilter || "all");
        localStorage.setItem("places_active_nav", activeNavKey || "all-leads");
        localStorage.setItem("places_unsaved_batch", hasUnsavedBatch ? "1" : "0");
      } else {
        localStorage.removeItem("places_cached_leads");
      }
    } catch (e) {
      console.warn("Could not persist state:", e);
    }
  }

  function clearActiveStateFromStorage() {
    try {
      ["places_cached_leads", "places_active_query", "places_active_filter", "places_unsaved_batch"].forEach((k) =>
        localStorage.removeItem(k)
      );
    } catch (_) {}
  }

  // ---------- Save Batch to Supabase ----------
  async function saveCurrentLeadsToSupabase(overrideLeads = null) {
    const leadsToSave = overrideLeads || getSelectedOrFilteredLeads();
    if (!leadsToSave || leadsToSave.length === 0) {
      showToast("No leads available to save.");
      return false;
    }

    const targetQuery = currentQuery && !currentQuery.startsWith("All Leads") ? currentQuery : "General Leads";
    const targetTable = currentSupabaseTable || "leads_local";

    setRealtimeSyncStatus("saving");
    try {
      const res = await fetch("/api/supabase/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ leads: leadsToSave, query: targetQuery, table: targetTable }),
      });
      const result = await res.json();
      if (res.ok && result.success) {
        hasUnsavedBatch = false;
        setRealtimeSyncStatus("synced");
        showToast(`Saved ${result.count} leads to ${result.table}`);
        saveActiveStateToStorage();
        checkSupabaseStatus(false, currentSupabaseTable);
        fetchSavedSearches();
        return true;
      }
      if (result.needs_schema) {
        setRealtimeSyncStatus("error");
        showToast(`Table '${targetTable}' is missing in Supabase. Run the SQL schema.`);
        openSupabaseModal();
      } else if (!result.configured) {
        setRealtimeSyncStatus("offline");
        showToast("Supabase is not configured. Open Database settings to connect.");
        openSupabaseModal();
      } else {
        setRealtimeSyncStatus("error");
        showToast(`Save failed: ${result.error || "Unknown error"}`);
      }
      return false;
    } catch (err) {
      setRealtimeSyncStatus("error");
      showToast(`Unable to save: ${err.message}`);
      return false;
    }
  }

  // ---------- Search Form & Live Telemetry ----------
  queryInput?.addEventListener("input", () => {
    clearBtn?.classList.toggle("hidden", !queryInput.value.trim());
  });
  clearBtn?.addEventListener("click", () => {
    queryInput.value = "";
    clearBtn.classList.add("hidden");
    queryInput.focus();
  });
  queryInput?.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      queryInput.value = "";
      clearBtn?.classList.add("hidden");
    }
  });

  document.querySelectorAll(".preset-chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      queryInput.value = btn.dataset.query || "";
      clearBtn?.classList.remove("hidden");
      queryInput.focus();
    });
  });

  function updateDiscoverSummary() {
    const src = selectedMode === "places" ? "Places" : "Web";
    const lim = `Top ${selectedCount}`;
    let rat = "Any rating";
    if (selectedRatingMode === "over") rat = `≥ ${selectedRatingThreshold.toFixed(1)}★`;
    else if (selectedRatingMode === "under") rat = `< ${selectedRatingThreshold.toFixed(1)}★`;
    const extras = filterOpenNow?.checked ? " · Open now" : "";
    const text = `${src} · ${lim} · ${rat}${extras}`;
    if (discoverConfigSummary) discoverConfigSummary.textContent = text;
    if (mobileDiscoverSummary) mobileDiscoverSummary.textContent = selectedRatingMode === "any" && !filterOpenNow?.checked ? `${src} · ${lim}` : text;
  }

  mobileDiscoverFiltersToggle?.addEventListener("click", () => {
    const isOpen = discoverFiltersBody?.classList.toggle("mob-open");
    mobileDiscoverFiltersToggle.setAttribute("aria-expanded", String(Boolean(isOpen)));
  });

  sourceSelect?.addEventListener("change", () => {
    selectedMode = sourceSelect.value || "places";
    updateDiscoverSummary();
  });

  limitSelect?.addEventListener("change", () => {
    if (limitSelect.value === "custom") {
      customLimitWrap?.classList.remove("hidden");
      const v = parseInt(customCountInput?.value || "40", 10);
      selectedCount = Math.max(1, Math.min(200, isNaN(v) ? 40 : v));
      setTimeout(() => customCountInput?.focus(), 40);
    } else {
      customLimitWrap?.classList.add("hidden");
      selectedCount = parseInt(limitSelect.value, 10) || 30;
    }
    updateDiscoverSummary();
  });

  customCountInput?.addEventListener("input", () => {
    const val = parseInt(customCountInput.value, 10);
    if (!isNaN(val) && val > 0) {
      selectedCount = Math.max(1, Math.min(200, val));
      updateDiscoverSummary();
    }
  });

  ratingSelect?.addEventListener("change", () => {
    const val = ratingSelect.value || "any";
    if (val === "any") {
      selectedRatingMode = "any";
      selectedRatingThreshold = 0.0;
      customRatingWrap?.classList.add("hidden");
    } else if (val.startsWith("over:")) {
      selectedRatingMode = "over";
      selectedRatingThreshold = parseFloat(val.split(":")[1]) || 4.5;
      customRatingWrap?.classList.add("hidden");
    } else if (val.startsWith("under:")) {
      selectedRatingMode = "under";
      selectedRatingThreshold = parseFloat(val.split(":")[1]) || 4.0;
      customRatingWrap?.classList.add("hidden");
    } else if (val === "custom-over" || val === "custom-under") {
      selectedRatingMode = val === "custom-over" ? "over" : "under";
      customRatingWrap?.classList.remove("hidden");
      if (ratingCustomInput) {
        if (!ratingCustomInput.value) ratingCustomInput.value = selectedRatingMode === "over" ? "4.5" : "4.0";
        selectedRatingThreshold = parseFloat(ratingCustomInput.value) || (selectedRatingMode === "over" ? 4.5 : 4.0);
        setTimeout(() => ratingCustomInput.focus(), 40);
      }
    }
    updateDiscoverSummary();
  });

  ratingCustomInput?.addEventListener("input", () => {
    const v = parseFloat(ratingCustomInput.value);
    if (!isNaN(v) && v >= 1 && v <= 5) {
      selectedRatingThreshold = v;
      updateDiscoverSummary();
    }
  });

  filterOpenNow?.addEventListener("change", updateDiscoverSummary);
  updateDiscoverSummary();

  function startTelemetry(query, targetCount) {
    statusBar?.classList.remove("hidden");
    const started = performance.now();
    const stages = statusBar?.querySelectorAll(".telemetry-stage") || [];
    const subLines = [
      "Querying official Google Places listings…",
      "Crawling business websites in parallel for contacts…",
      "Cleaning & deduplicating phones, emails, and owner names…",
      "Auditing AI bot access, llms.txt, and Schema.org markup…",
    ];
    let stageIdx = 0;

    const paintStage = (idx) => {
      stages.forEach((el, i) => {
        el.classList.toggle("done", i < idx);
        el.classList.toggle("active", i === idx);
      });
      if (statusSub) statusSub.textContent = subLines[Math.min(idx, subLines.length - 1)];
    };

    if (statusMessage) statusMessage.textContent = `Scanning "${query}"`;
    if (statusCount) statusCount.textContent = `Target ${targetCount}`;
    paintStage(0);

    clearInterval(telemetryTimerId);
    clearInterval(telemetryStageId);
    telemetryTimerId = setInterval(() => {
      if (statusTimer) statusTimer.textContent = `${((performance.now() - started) / 1000).toFixed(1)}s`;
    }, 100);
    telemetryStageId = setInterval(() => {
      if (stageIdx < stages.length - 1) {
        stageIdx += 1;
        paintStage(stageIdx);
      }
    }, 3200);
  }

  function stopTelemetry() {
    clearInterval(telemetryTimerId);
    clearInterval(telemetryStageId);
    statusBar?.classList.add("hidden");
  }

  searchForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const query = queryInput.value.trim();
    if (!query) return;

    if (window.location.protocol === "file:") {
      showToast("Run `python server.py` and open http://localhost:5050 to extract leads.");
      return;
    }

    currentQuery = query;
    let minRating = 0.0;
    let maxRating = 0.0;
    if (selectedRatingMode === "under") maxRating = selectedRatingThreshold > 0 ? selectedRatingThreshold : 4.0;
    else if (selectedRatingMode === "over") minRating = selectedRatingThreshold > 0 ? selectedRatingThreshold : 4.5;

    submitBtn.disabled = true;
    btnSpinner.style.display = "inline-block";
    btnText.textContent = "Scanning…";
    startTelemetry(query, selectedCount);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 120000);

    try {
      const autoSave = autoSyncSupabaseInput ? autoSyncSupabaseInput.checked : false;
      const openNow = filterOpenNow ? filterOpenNow.checked : false;
      const getUrl = `/api/scrape?q=${encodeURIComponent(query)}&n=${selectedCount}&mode=${selectedMode}&min_rating=${minRating}&max_rating=${maxRating}&open_now=${openNow}&auto_save_supabase=${autoSave}`;
      let response;
      try {
        response = await fetch("/api/scrape", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            query,
            count: selectedCount,
            mode: selectedMode,
            min_rating: minRating,
            max_rating: maxRating,
            open_now: openNow,
            auto_save_supabase: autoSave,
          }),
          signal: controller.signal,
        });
      } catch (postErr) {
        if (postErr.name === "AbortError") throw new Error("Request timed out after 120 seconds.");
        response = await fetch(getUrl, { signal: controller.signal });
      }
      if ([404, 405, 501].includes(response.status)) {
        response = await fetch(getUrl, { signal: controller.signal });
      }

      const isJson = (response.headers.get("content-type") || "").includes("application/json");
      if (!response.ok || !isJson) {
        throw new Error(isJson ? `Server returned HTTP ${response.status}` : "Local backend not running. Start `python server.py` on port 5050.");
      }

      const data = await response.json();
      currentLeads = data.leads || [];
      selectedLeadKeys.clear();
      selectedStatusFilter = "all";
      resetPipelineTabUI("all");

      if (currentLeads.length === 0) {
        showToast(`No businesses matched "${query}". Try a broader query or remove rating filters.`);
        return;
      }

      hasUnsavedBatch = !data.supabase_synced;
      showScreen("leads", { crumb: "Search", title: query, navKey: `list:${query}` });
      renderResults(currentLeads);
      saveActiveStateToStorage();

      if (data.supabase_synced) {
        setRealtimeSyncStatus("synced");
        showToast(`Extracted ${currentLeads.length} leads and synced to Supabase`);
        checkSupabaseStatus(false, currentSupabaseTable);
        fetchSavedSearches();
      } else {
        setRealtimeSyncStatus("unsaved");
        showToast(`Extracted ${currentLeads.length} leads. Click "Unsaved · Save" to persist to DB.`);
      }
    } catch (err) {
      const msg = err.name === "AbortError"
        ? "Search timed out. Try a smaller limit."
        : (err instanceof TypeError ? "Could not reach server. Start `python server.py`." : err.message);
      showToast(msg, 4800);
    } finally {
      clearTimeout(timeoutId);
      stopTelemetry();
      submitBtn.disabled = false;
      btnSpinner.style.display = "none";
      btnText.textContent = "Extract Leads";
    }
  });

  // ---------- View Switcher (Table / Board / Cards) ----------
  function setView(view) {
    activeDisplayView = view;
    [
      [viewTableBtn, "table"],
      [viewBoardBtn, "board"],
      [viewCardsBtn, "cards"],
    ].forEach(([btn, key]) => {
      if (!btn) return;
      const on = key === view;
      btn.classList.toggle("active", on);
      btn.setAttribute("aria-pressed", String(on));
    });

    tableWrapper?.classList.toggle("hidden", view !== "table");
    boardContainer?.classList.toggle("hidden", view !== "board");
    cardsContainer?.classList.toggle("hidden", view !== "cards");

    positionViewSlider();
    saveActiveStateToStorage();
    if (currentLeads.length > 0) renderLeadView();
  }

  viewTableBtn?.addEventListener("click", () => setView("table"));
  viewBoardBtn?.addEventListener("click", () => setView("board"));
  viewCardsBtn?.addEventListener("click", () => setView("cards"));

  // ---------- Tools Overflow Popover Menu ----------
  function closeToolsMenu() {
    toolsMenu?.classList.add("hidden");
    toolsMenuBtn?.setAttribute("aria-expanded", "false");
  }

  toolsMenuBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    const open = toolsMenu?.classList.contains("hidden");
    if (open) {
      toolsMenu.classList.remove("hidden");
      toolsMenuBtn.setAttribute("aria-expanded", "true");
    } else {
      closeToolsMenu();
    }
  });

  document.addEventListener("click", (e) => {
    if (toolsMenu && !toolsMenu.classList.contains("hidden") && !toolsMenu.contains(e.target) && !toolsMenuBtn?.contains(e.target)) {
      closeToolsMenu();
    }
  });

  toggleAllColsBtn?.addEventListener("click", () => {
    showAllColumns = !showAllColumns;
    crmDataTable?.classList.toggle("show-all-cols", showAllColumns);
    toggleAllColsBtn.setAttribute("aria-checked", String(showAllColumns));
    if (toggleAllColsLabel) toggleAllColsLabel.textContent = showAllColumns ? "Compact Columns" : "Show All Columns";
    closeToolsMenu();
  });

  toggleExpandAllBtn?.addEventListener("click", () => {
    isGlobalExpanded = !isGlobalExpanded;
    toggleExpandAllBtn.setAttribute("aria-checked", String(isGlobalExpanded));
    if (expandAllText) expandAllText.textContent = isGlobalExpanded ? "Collapse Long Fields" : "Expand Long Fields";
    renderLeadView();
    closeToolsMenu();
  });

  menuSaveDbBtn?.addEventListener("click", () => {
    closeToolsMenu();
    saveCurrentLeadsToSupabase();
  });

  loadSupabaseBtn?.addEventListener("click", () => {
    closeToolsMenu();
    const kw = currentQuery && !currentQuery.startsWith("All Leads") && !currentQuery.startsWith("Supabase") ? currentQuery : null;
    loadLeadsFromSupabase(kw);
  });

  // ---------- Pipeline Stage Filtering ----------
  function resetPipelineTabUI(status) {
    pipelineTrack?.querySelectorAll(".pipeline-tab").forEach((b) => {
      const active = b.dataset.status === status;
      b.classList.toggle("active", active);
      b.setAttribute("aria-selected", String(active));
    });
    positionPipelineSlider();
  }

  pipelineTrack?.querySelectorAll(".pipeline-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedStatusFilter = btn.dataset.status;
      resetPipelineTabUI(selectedStatusFilter);
      saveActiveStateToStorage();
      renderLeadView();
    });
  });

  function updatePipelineCounters() {
    const counts = { all: currentLeads.length, New: 0, Reviewed: 0, Contacted: 0, Qualified: 0, Rejected: 0, "Do not contact": 0 };
    currentLeads.forEach((lead) => {
      ensureWorkspaceFields(lead);
      const s = lead.lead_status || "New";
      if (counts[s] !== undefined) counts[s]++;
      else counts.New++;
    });
    Object.entries(counts).forEach(([key, val]) => {
      if (countStatusMap[key]) countStatusMap[key].textContent = String(val);
    });
    positionPipelineSlider();
  }

  // ---------- Live Workspace Field Updater (Auto-Upsert Sync Fix!) ----------
  async function updateLeadWorkspaceField(lead, updates, skipReRender = false) {
    Object.assign(lead, updates);
    updatePipelineCounters();
    saveActiveStateToStorage();
    if (!skipReRender) renderLeadView();

    setRealtimeSyncStatus("saving");
    try {
      const res = await fetch("/api/leads/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identity_key: lead.identity_key,
          table: currentSupabaseTable || undefined,
          ...updates,
        }),
      });
      const result = await res.json().catch(() => ({}));
      if (res.ok && result.success) {
        setRealtimeSyncStatus(hasUnsavedBatch ? "unsaved" : "synced");
        fetchSavedSearches();
        return true;
      }

      // Auto-upsert seamlessly if lead was freshly scraped and isn't in DB yet
      if (result.not_saved && dbOnline !== false) {
        const upsertRes = await fetch("/api/supabase/save", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            leads: [lead],
            query: lead.keyword || (currentQuery && !currentQuery.startsWith("All Leads") ? currentQuery : "General Leads"),
            table: currentSupabaseTable || "leads_local",
          }),
        });
        const upsertData = await upsertRes.json().catch(() => ({}));
        if (upsertRes.ok && upsertData.success) {
          setRealtimeSyncStatus(hasUnsavedBatch ? "unsaved" : "synced");
          fetchSavedSearches();
          return true;
        }
      }

      setRealtimeSyncStatus(result.not_saved ? "unsaved" : "error");
      showToast(result.not_saved ? "Saved locally. Click Unsaved · Save to persist to DB." : `Could not save: ${result.error || `HTTP ${res.status}`}`);
      return false;
    } catch (e) {
      setRealtimeSyncStatus("error");
      showToast("Saved locally. Check your connection to sync to DB.");
      return false;
    }
  }

  function cycleNextStatus(lead) {
    const idx = STATUS_CYCLE.indexOf(lead.lead_status || "New");
    const next = STATUS_CYCLE[(idx + 1) % STATUS_CYCLE.length];
    updateLeadWorkspaceField(lead, { lead_status: next });
  }

  // ---------- AEO Scoring, AI Visibility & Email Outreach Logic ----------
  const ENGINE_BY_BOT = {
    "OAI-SearchBot": "ChatGPT", "ChatGPT-User": "ChatGPT", "PerplexityBot": "Perplexity", "Perplexity-User": "Perplexity",
    "Claude-SearchBot": "Claude", "Claude-User": "Claude", "Googlebot": "Google's AI answers", "Bingbot": "Microsoft Copilot",
  };
  const EMAIL_BANNED = ["hope this finds you", "just following up", "checking in", "reaching out", "touching base",
    "i'd love to", "picture this", "imagine if", "what if i told you", "in today's", "game-changer", "game changer",
    "revolutionary", "cutting-edge", "quick question", "no pressure", "let me know if you're interested",
    "right person", "worth a quick", "just wanted to"];
  const AI_ENGINES = [["chatgpt", "ChatGPT"], ["claude", "Claude"], ["gemini", "Gemini"], ["perplexity", "Perplexity"]];
  const AI_RUNS_KEY = "aeo_ai_runs_v1";
  const AI_RUN_FRESH_MS = 24 * 3600 * 1000;
  let aiEnginesCache = null;

  const splitList = (s, sep = /\s*[;,]\s*/) => String(s || "").split(sep).map((x) => x.trim()).filter(Boolean);
  const normPhrase = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const hasVal = (v) => v !== undefined && v !== null && v !== "";

  function aiQuestion(phrase) {
    let p = String(phrase || "").trim().replace(/\s+/g, " ").replace(/[?.!\s]+$/, "");
    p = p.replace(/^(what are |who are |which are )?(the )?(best|top)\s+/i, "");
    return p ? `What are the best ${p}? I want specific places I can go to, with a short reason for each.` : "";
  }

  function aiShortDate(iso) {
    const d = iso ? new Date(iso) : null;
    return d && !isNaN(d) ? d.toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : "";
  }

  function loadAiRuns() {
    try { return JSON.parse(localStorage.getItem(AI_RUNS_KEY) || "{}") || {}; } catch (_) { return {}; }
  }

  function saveAiRun(question, run) {
    try {
      const runs = loadAiRuns();
      runs[normPhrase(question)] = run;
      const keys = Object.keys(runs).sort((a, b) => (runs[b].at || 0) - (runs[a].at || 0));
      keys.slice(10).forEach((k) => delete runs[k]);
      localStorage.setItem(AI_RUNS_KEY, JSON.stringify(runs));
    } catch (_) {}
  }

  function prospectMeta(lead) {
    const aeo = lead.aeo_score;
    const checked = hasVal(aeo) || !!lead.aeo_checked_at || !!(lead.aeo_top_issue || "").trim();
    const p = checked ? lead.prospect_score : undefined;
    const tier = !hasVal(p) ? "none" : p >= 60 ? "hot" : p >= 40 ? "warm" : "cold";
    const tip = [
      lead.prospect_reason ? `Why: ${lead.prospect_reason}` : "",
      hasVal(aeo) ? `AEO site score: ${aeo}/100 (${lead.aeo_grade || "-"})` : "",
      lead.aeo_top_issue ? `Top issue: ${lead.aeo_top_issue}` : "",
    ].filter(Boolean).join("\n") || "Not audited yet";
    return { p, aeo, checked, tier, tip };
  }

  function scoresCellHtml(lead) {
    const { p, aeo, tier, tip } = prospectMeta(lead);
    const pLabel = hasVal(p) ? `P ${p}` : "P —";
    const aLabel = hasVal(aeo) ? `AEO ${aeo}` : (lead.aeo_top_issue ? "AEO n/a" : "AEO —");
    const cVal = lead.lead_score ?? 0;
    return `
      <div class="scores-stack" title="${escapeHtml(tip)}">
        <span class="score-pill ${tier}">${escapeHtml(pLabel)}</span>
        <span class="score-mini">${escapeHtml(aLabel)} · C ${escapeHtml(String(cVal))}</span>
      </div>`;
  }

  function aeoIssueHtml(lead) {
    const issue = (lead.aeo_top_issue || "").trim();
    if (!issue) return "";
    return `<div class="aeo-issue-pill" title="${escapeHtml(lead.aeo_issues || issue)}">AEO: ${escapeHtml(issue)}</div>`;
  }

  function aiAnswerChipHtml(lead) {
    const named = splitList(lead.ai_named_by);
    const possible = splitList(lead.ai_possible_by);
    const missed = splitList(lead.ai_missed_by);
    if (!lead.ai_checked_at) {
      return `<button type="button" class="ai-answer-chip unchecked" title="Ask ChatGPT, Claude, Gemini, and Perplexity who they recommend">${ICONS.spark}<span>Check AI answers</span></button>`;
    }
    const total = named.length + possible.length + missed.length;
    let cls = "missed";
    let text = `Not named (0/${total})`;
    if (named.length && !missed.length && !possible.length) {
      cls = "named";
      text = `Named in ${total}/${total} AI`;
    } else if (named.length) {
      cls = "partial";
      text = `Named by ${named.join(", ")} (${named.length}/${total})`;
    } else if (possible.length) {
      cls = "possible";
      text = `Possible: ${possible.join(", ")}`;
    }
    const tip = [
      named.length ? `Named by: ${named.join(", ")}` : "",
      possible.length ? `Possible: ${possible.join(", ")}` : "",
      missed.length ? `Not named by: ${missed.join(", ")}` : "",
      lead.ai_competitors ? `Competitors named: ${lead.ai_competitors}` : "",
    ].filter(Boolean).join("\n");
    return `<button type="button" class="ai-answer-chip ${cls}" title="${escapeHtml(tip)}">${ICONS.spark}<span>${escapeHtml(text)} · ${escapeHtml(aiShortDate(lead.ai_checked_at))}</span></button>`;
  }

  function shortBizName(lead) {
    const raw = (lead.business_name || "your business").split(/\s+[|–—:-]\s+|\s*\|\s*|\s[-–—](?=\S)|\s*\(|\/|,/)[0].trim();
    const words = raw.split(/\s+/).filter(Boolean);
    if (words.length <= 4) return raw || "your business";
    const picked = [];
    for (const w of words) {
      if (picked.length >= 4) break;
      if (picked.length && !/^[A-Z0-9&]/.test(w)) break;
      picked.push(w);
    }
    while (picked.length > 1 && /^(and|&|of|the|in|for|at)$/i.test(picked[picked.length - 1])) picked.pop();
    return picked.join(" ") || words.slice(0, 3).join(" ");
  }

  function searchPhrase(lead) {
    const kw = (lead.keyword || currentQuery || "").trim().replace(/^(the\s+)?(best|top)\s+/i, "").toLowerCase();
    return kw && !kw.startsWith("all leads") && kw !== "saved places" ? kw : (lead.category || "businesses like yours").toLowerCase();
  }

  function listingLabel(host) {
    const known = { facebook: "Facebook", instagram: "Instagram", linkedin: "LinkedIn", youtube: "YouTube", justdial: "Justdial",
      practo: "Practo", lybrate: "Lybrate", sulekha: "Sulekha", indiamart: "IndiaMART", zomato: "Zomato", swiggy: "Swiggy",
      google: "Google", business: "Google Business Profile", linktr: "Linktree", x: "X", twitter: "X" };
    const key = String(host).toLowerCase().replace(/^www\./, "").replace(/\.(com|in|me|ee|site)$/, "");
    const name = known[key] || key.charAt(0).toUpperCase() + key.slice(1);
    return (/^[AEIOU]/i.test(name) ? "an " : "a ") + name;
  }

  function joinList(items) {
    return items.length <= 1 ? (items[0] || "") : items.slice(0, -1).join(", ") + " and " + items[items.length - 1];
  }

  function senderInfo() {
    let name = "", company = "";
    try { name = localStorage.getItem("aeo_sender_name") || ""; company = localStorage.getItem("aeo_sender_company") || ""; } catch (_) {}
    return { name, company };
  }

  function buildEmailDraft(lead) {
    const issues = `${lead.aeo_top_issue || ""}; ${lead.aeo_issues || ""}`;
    const biz = shortBizName(lead);
    const kw = searchPhrase(lead);
    const checked = !!lead.aeo_checked_at || hasVal(lead.aeo_score);
    const reviews = parseInt(String(lead.review_count || "").replace(/\D/g, ""), 10) || 0;
    const rating = parseFloat(lead.review_rating || "0") || 0;
    const shortName = biz.toLowerCase().split(/\s+/).slice(0, 2).join(" ");
    let type, subject, body, note = "";

    const aiNamed = splitList(lead.ai_named_by), aiMaybe = splitList(lead.ai_possible_by), aiMissed = splitList(lead.ai_missed_by);
    const aiComp = splitList(lead.ai_competitors, /\s*;\s*/);
    const aiDate = aiShortDate(lead.ai_checked_at);
    const aiSamePhrase = !!lead.ai_checked_at && normPhrase(lead.ai_query).includes(normPhrase(kw));
    const aiNote = `From the AI answer check on ${aiDate}. Answers change, so re-run "AI Answers" if this is more than a few days old.`;

    if (aiSamePhrase && aiMissed.length && !aiNamed.length && !aiMaybe.length && aiComp.length) {
      const who = aiMissed.length > 2 ? `${aiMissed[0]} and ${aiMissed.length - 1} other AI tools` : joinList(aiMissed);
      return {
        type: "ai_answer",
        subject: `${shortName} and ${aiMissed[0].toLowerCase()}`,
        body: `When I asked ${who} for the best ${kw} on ${aiDate}, ${biz} wasn't in the answer, but ${joinList(aiComp.slice(0, 2))} ${aiComp.length > 1 ? "were" : "was"}. Want to see what the check found on your site that could explain it?`,
        note: aiNote,
      };
    }
    if (aiSamePhrase && aiNamed.length && aiMissed.length && !aiMaybe.length) {
      return {
        type: "ai_partial",
        subject: `${shortName} in ${aiMissed[0].toLowerCase()}`,
        body: `When I asked AI tools for the best ${kw} on ${aiDate}, ${aiNamed[0]} recommended ${biz}, but ${joinList(aiMissed.slice(0, 2))} ${aiComp.length ? `named ${aiComp[0]} instead` : "left it out"}. Want to see what could explain the gap?`,
        note: aiNote,
      };
    }
    if (aiSamePhrase && aiNamed.length && !aiMissed.length && !aiMaybe.length) {
      return {
        type: "ai_tracking",
        subject: `${shortName} in ai answers`,
        body: `${biz} comes up when ${joinList(aiNamed.slice(0, 2))} ${aiNamed.length > 1 ? "are" : "is"} asked for the best ${kw}. Those answers change from week to week as competitors work on their sites. Want a monthly check of where you stand in each AI?`,
        note: `${aiNote} Every AI checked already names them, so this pitches monthly tracking.`,
      };
    }

    const bots = (issues.match(/robots\.txt blocks AI search bots: ([^;]+)/i) || [])[1];
    if (bots) {
      const names = bots.split(/,\s*/).map((b) => b.trim()).filter(Boolean);
      const shown = names.filter((n) => /SearchBot|PerplexityBot|Googlebot/.test(n)).slice(0, 2);
      const botList = shown.length ? shown : names.slice(0, 2);
      const engines = [...new Set(botList.map((b) => ENGINE_BY_BOT[b] || b))];
      type = "bots";
      subject = `${shortName} and chatgpt`;
      body = `${biz}'s robots.txt blocks ${joinList(botList)}, the crawler${botList.length > 1 ? "s" : ""} ${joinList(engines)} ${engines.length > 1 ? "use" : "uses"} to read pages before citing them. So when someone asks for the best ${kw}, your own site can't be one of the sources. Want the one page summary of what else the check found?`;
    } else if (/^No (own )?website/i.test(lead.aeo_top_issue || "")) {
      const listing = ((lead.aeo_top_issue || "").match(/on ([a-z0-9.-]+)\)/i) || [])[1];
      type = "no_website";
      subject = `${shortName} website`;
      body = `${biz} has ${reviews >= 50 && rating >= 4.3 ? "strong reviews but " : ""}no website of its own${listing ? `, only ${listingLabel(listing)} page` : ""}. When someone asks ChatGPT for the best ${kw}, AI tools build the answer from pages they can read. Want a quick look at what that means for ${biz}?`;
    } else if (/nearly empty without JavaScript|Only \d+ words visible without JavaScript/i.test(issues)) {
      type = "javascript";
      subject = `${shortName} without javascript`;
      body = `With JavaScript turned off, ${biz}'s homepage shows almost no text. Many AI crawlers don't run JavaScript, so when ChatGPT or Perplexity look for the best ${kw}, they see a nearly empty page. Want the one page summary of what the check found?`;
    } else if (/No Schema\.org structured data|No business identity markup/i.test(issues)) {
      type = "schema";
      subject = `${shortName} schema`;
      body = `${biz}'s homepage has no business markup, so nothing in the code tells AI tools who you are, where you are or what you offer. They work from page text alone when they pick the best ${kw}. Want the one page summary of what else the check found?`;
    } else if (/form fields have no label/i.test(issues)) {
      type = "forms";
      subject = `${shortName} enquiry form`;
      body = `The form fields on ${biz}'s homepage have no labels. AI browser agents that enquire or book for a customer rely on those labels to know which box is which. Want the one page summary of what else the check found?`;
    } else {
      type = "ai_answer";
      subject = "chatgpt shortlist";
      body = `When I asked ChatGPT for the best ${kw}, ${biz} wasn't in the answer, but [VERIFY: competitor 1] and [VERIFY: competitor 2] were. Want to see what the check found on your site that could explain it?`;
      note = checked
        ? 'The site is technically solid, so this draft uses AI answers. Run "Check AI answers" first to populate real competitors.'
        : 'Run "Check AEO" first for a site-specific opening line, or verify this draft before sending.';
    }
    return { type, subject, body, note };
  }

  function lintEmailBody(text) {
    const issues = [];
    const words = (text.match(/\b[\w'’]+\b/g) || []).length;
    if (words > 60) issues.push(`too long: ${words} words (max 60)`);
    if (/[–—]| - /.test(text)) issues.push("dash between words");
    if (text.includes("!")) issues.push("exclamation mark");
    const q = (text.match(/\?/g) || []).length;
    if (q > 1) issues.push(`${q} questions (max 1)`);
    if (/^\s*(i|we)\b/i.test(text)) issues.push("starts with I/We");
    const low = text.toLowerCase();
    EMAIL_BANNED.forEach((b) => { if (low.includes(b)) issues.push(`banned phrase: "${b}"`); });
    return { words, issues };
  }

  function closeEmailDraft() {
    document.getElementById("draft-backdrop")?.remove();
    lastFocusedBeforeModal?.focus?.();
  }

  function openEmailDraft(lead) {
    if ((lead.lead_status || "") === "Do not contact") {
      showToast(`${lead.business_name || "This lead"} is marked Do not contact.`);
      return;
    }
    document.getElementById("draft-backdrop")?.remove();
    lastFocusedBeforeModal = document.activeElement;
    const draft = buildEmailDraft(lead);
    const sender = senderInfo();
    const to = (lead.email || "").split(";")[0].trim();
    const full = `Hi [First name],\n\n${draft.body}\n\n${sender.name || "[Your name]"}\n${sender.company || "[Your company]"}`;

    const wrap = document.createElement("div");
    wrap.id = "draft-backdrop";
    wrap.className = "draft-backdrop";
    wrap.innerHTML = `
      <div class="draft-card" role="dialog" aria-modal="true" aria-labelledby="draft-title">
        <div class="draft-head">
          <h3 id="draft-title">Draft Email · ${escapeHtml(lead.business_name || "")}</h3>
          <button type="button" class="draft-close" aria-label="Close email draft">${ICONS.x}</button>
        </div>
        ${draft.note ? `<div class="draft-note">${escapeHtml(draft.note)}</div>` : ""}
        <div class="draft-row"><span class="draft-label">To</span>${to
          ? `<span class="draft-to">${escapeHtml(to)}</span>`
          : `<span class="draft-to muted">No email found${lead.contact_page ? ` · <a href="${escapeHtml(lead.contact_page)}" target="_blank" rel="noopener">contact page ↗</a>` : ""}. Copy text for their contact form.</span>`}</div>
        <div class="draft-grid">
          <label>Your name<input type="text" id="draft-sender-name" value="${escapeHtml(sender.name)}" placeholder="Your name" autocomplete="name"></label>
          <label>Your company<input type="text" id="draft-sender-company" value="${escapeHtml(sender.company)}" placeholder="Your company" autocomplete="organization"></label>
        </div>
        <label class="draft-block">Subject<input type="text" id="draft-subject" value="${escapeHtml(draft.subject)}"></label>
        <label class="draft-block">Email<textarea id="draft-body" rows="9">${escapeHtml(full)}</textarea></label>
        <div class="draft-lint" id="draft-lint" aria-live="polite"></div>
        <div class="draft-actions">
          <button type="button" class="btn btn-secondary btn-sm" id="draft-copy">Copy Email</button>
          <button type="button" class="btn btn-secondary btn-sm" id="draft-mailto" ${to ? "" : "disabled"}>Open in Mail App</button>
          <button type="button" class="btn btn-primary btn-sm" id="draft-mark">Mark Contacted</button>
        </div>
        <p class="draft-foot">Nothing sends automatically. Replace [brackets] and send from your own email client.</p>
      </div>`;
    document.body.appendChild(wrap);

    const $ = (sel) => wrap.querySelector(sel);
    const bodyEl = $("#draft-body"), subjEl = $("#draft-subject"), lintEl = $("#draft-lint");
    const nameEl = $("#draft-sender-name"), compEl = $("#draft-sender-company");

    const coreText = () => {
      const lines = bodyEl.value.split("\n");
      return lines.slice(1, Math.max(1, lines.length - 2)).join("\n").trim();
    };
    const refreshLint = () => {
      const { words, issues } = lintEmailBody(coreText());
      const placeholders = (bodyEl.value + " " + subjEl.value).match(/\[[^\]]+\]/g) || [];
      const parts = [
        issues.length ? `<span class="lint-bad">${escapeHtml(issues.join(" · "))}</span>` : `<span class="lint-ok">Passes outreach rules</span>`,
        `<span class="muted">${words} words</span>`,
      ];
      if (placeholders.length) parts.push(`<span class="lint-warn">Replace: ${escapeHtml([...new Set(placeholders)].join(", "))}</span>`);
      lintEl.innerHTML = parts.join(" · ");
    };
    const applySender = () => {
      try { localStorage.setItem("aeo_sender_name", nameEl.value.trim()); localStorage.setItem("aeo_sender_company", compEl.value.trim()); } catch (_) {}
      const lines = bodyEl.value.split("\n");
      if (lines.length >= 2) {
        lines[lines.length - 2] = nameEl.value.trim() || "[Your name]";
        lines[lines.length - 1] = compEl.value.trim() || "[Your company]";
        bodyEl.value = lines.join("\n");
      }
      refreshLint();
    };

    bodyEl.addEventListener("input", refreshLint);
    subjEl.addEventListener("input", refreshLint);
    nameEl.addEventListener("input", applySender);
    compEl.addEventListener("input", applySender);
    refreshLint();

    $(".draft-close").addEventListener("click", closeEmailDraft);
    wrap.addEventListener("click", (e) => { if (e.target === wrap) closeEmailDraft(); });
    wrap.addEventListener("keydown", (e) => { if (e.key === "Escape") closeEmailDraft(); });
    $("#draft-copy").addEventListener("click", () => {
      navigator.clipboard.writeText(`Subject: ${subjEl.value}\n\n${bodyEl.value}`).then(() => showToast("Email copied to clipboard"));
    });
    $("#draft-mailto").addEventListener("click", () => {
      if (!to) return;
      if (/\[[^\]]+\]/.test(bodyEl.value + subjEl.value)) {
        showToast("Replace [bracketed] placeholders first.");
        return;
      }
      window.location.href = `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subjEl.value)}&body=${encodeURIComponent(bodyEl.value)}`;
    });
    $("#draft-mark").addEventListener("click", async () => {
      const stamp = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
      const note = `Emailed ${stamp}: "${subjEl.value}"`;
      const notes = lead.notes ? `${lead.notes} | ${note}` : note;
      closeEmailDraft();
      await updateLeadWorkspaceField(lead, { lead_status: "Contacted", notes });
    });
    setTimeout(() => (to ? subjEl : bodyEl).focus(), 40);
  }

  async function openAeoReport(lead) {
    if (!lead.website) {
      showToast("This lead has no website to audit.");
      return;
    }
    const win = window.open("", "_blank");
    if (win) win.document.write("<p style='font-family:system-ui;padding:30px'>Building AEO report…</p>");
    showToast(`Building AEO report for ${lead.business_name || lead.website}…`);
    try {
      const res = await fetch("/api/aeo/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lead }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || `HTTP ${res.status}`);
      const blobUrl = URL.createObjectURL(new Blob([data.html], { type: "text/html" }));
      if (win) win.location.href = blobUrl; else window.open(blobUrl, "_blank");
      const changed = String(lead.aeo_score ?? "") !== String(data.fields.aeo_score ?? "");
      Object.assign(lead, data.fields);
      saveActiveStateToStorage();
      renderLeadView();
      if (activeWorkspaceLead === lead) populateInspector(lead);
      if (changed) {
        hasUnsavedBatch = true;
        setRealtimeSyncStatus("unsaved");
        showToast("AEO score updated. Click Unsaved · Save to persist.");
      }
    } catch (e) {
      if (win) win.close();
      showToast(`Could not build report: ${e.message}`);
    }
  }

  async function checkAeoForLeads() {
    const pool = getSelectedOrFilteredLeads();
    const explicit = selectedLeadKeys.size > 0;
    const todo = pool.filter((l) => l.website && (explicit || !l.aeo_checked_at)).slice(0, 20);
    if (!todo.length) {
      showToast(explicit ? "Selected leads have no websites." : "Every visible lead already has an AEO score. Select rows to re-check.");
      return;
    }
    const origText = checkAeoBtn?.innerHTML;
    if (checkAeoBtn) { checkAeoBtn.disabled = true; checkAeoBtn.textContent = `Checking ${todo.length}…`; }
    try {
      const res = await fetch("/api/aeo/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ leads: todo }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || `HTTP ${res.status}`);
      const byKey = new Map(data.leads.map((l) => [l.identity_key || l.website, l]));
      todo.forEach((lead) => {
        const r = byKey.get(lead.identity_key || lead.website);
        if (r) {
          const fields = { ...r };
          delete fields.identity_key;
          delete fields.website;
          Object.assign(lead, fields);
        }
      });
      saveActiveStateToStorage();
      renderResults(currentLeads);
      if (dbOnline) {
        await saveCurrentLeadsToSupabase(todo);
      } else {
        hasUnsavedBatch = true;
        setRealtimeSyncStatus("unsaved");
        showToast(`Audited ${todo.length} lead(s). Save to DB to persist.`);
      }
    } catch (e) {
      showToast(`AEO check failed: ${e.message}`);
    } finally {
      if (checkAeoBtn && origText) { checkAeoBtn.disabled = false; checkAeoBtn.innerHTML = origText; }
    }
  }

  async function getAiEngines() {
    if (aiEnginesCache) return aiEnginesCache;
    try {
      const res = await fetch("/api/ai-visibility/engines");
      const data = await res.json();
      if (res.ok && data.success) aiEnginesCache = data.engines;
    } catch (_) {}
    return aiEnginesCache || AI_ENGINES.map(([engine, label]) => ({ engine, label, configured: true, model: "" }));
  }

  function aiLeadsFor(focusLead) {
    let pool = currentLeads;
    if (focusLead) {
      const kw = normPhrase(focusLead.keyword);
      pool = kw ? currentLeads.filter((l) => normPhrase(l.keyword) === kw) : [focusLead];
      if (!pool.includes(focusLead)) pool = [focusLead, ...pool];
    } else {
      pool = getSelectedOrFilteredLeads();
    }
    return pool.slice(0, 150);
  }

  function aiEscClose(e) { if (e.key === "Escape") closeAiAnswers(); }
  function closeAiAnswers() {
    document.getElementById("ai-backdrop")?.remove();
    document.removeEventListener("keydown", aiEscClose);
    lastFocusedBeforeModal?.focus?.();
  }

  const AI_STATUS_TEXT = { named: "Named", possible: "Maybe named — check answer", not_named: "Not named" };

  function renderAiEngine(r, focusKey) {
    if (!r) return `<div class="ai-engine pending"><div class="ai-engine-head"><b>…</b></div></div>`;
    const head = `<div class="ai-engine-head"><b>${escapeHtml(r.label || r.engine)}</b><span class="muted">${escapeHtml(r.model || "")}${r.ms ? ` · ${(r.ms / 1000).toFixed(1)}s` : ""}</span></div>`;
    if (r.running) return `<div class="ai-engine pending">${head}<div class="muted">Querying ${escapeHtml(r.label)}…</div></div>`;
    if (!r.ok) {
      return `<div class="ai-engine ${r.not_configured ? "off" : "error"}">${head}<div class="${r.not_configured ? "muted" : "lint-bad"}">${escapeHtml(r.error || "Failed")}</div></div>`;
    }
    const mine = focusKey ? (r.leads || []).find((l) => l.identity_key === focusKey) : null;
    const status = mine ? `<div class="ai-verdict ${mine.status}">${AI_STATUS_TEXT[mine.status]}${mine.position ? ` · #${mine.position}` : ""}${mine.evidence ? ` <span class="muted">(${escapeHtml(mine.evidence)})</span>` : ""}</div>` : "";
    const names = (r.names || []).map((n, i) => `<li class="${mine && mine.position === i + 1 ? "me" : ""}">${escapeHtml(n)}</li>`).join("");
    const others = !focusKey ? (() => {
      const hits = (r.leads || []).filter((l) => l.status !== "not_named");
      return hits.length
        ? `<div class="ai-sub">Matched from list: ${hits.map((l) => `${escapeHtml(l.business_name)} (${l.status === "named" ? "Named" : "Maybe"})`).join(", ")}</div>`
        : `<div class="ai-sub muted">None of the leads in this view were named.</div>`;
    })() : "";
    const cited = (r.sources || []).filter((s) => !s.searched);
    const sources = (cited.length ? cited : r.sources || []).filter((s) => /^https?:\/\//i.test(s.url)).slice(0, 8).map((s) => {
      let host = s.title || s.url;
      try { host = s.title || new URL(s.url).hostname; } catch (_) {}
      return `<a href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer nofollow">${escapeHtml(host.slice(0, 60))}</a>`;
    }).join(" · ");
    return `<div class="ai-engine ok">${head}${status}
      ${names ? `<div class="ai-sub">Businesses named in order:</div><ol class="ai-names">${names}</ol>` : `<div class="ai-sub muted">No business names extracted.</div>`}
      ${others}
      ${sources ? `<div class="ai-sources"><span class="muted">Sources:</span> ${sources}</div>` : ""}
      <details class="ai-answer"><summary>Full answer</summary><div class="ai-answer-text">${escapeHtml(r.answer || "")}</div></details>
    </div>`;
  }

  function applyAiResults(results, leads, question, phrase, focusLead) {
    const ok = results.filter((r) => r && r.ok);
    if (!ok.length) return 0;
    const at = ok.map((r) => r.checked_at).sort().pop() || new Date().toISOString();
    let changed = 0;
    const asked = normPhrase(phrase);
    leads.forEach((lead) => {
      if (lead !== focusLead && asked && normPhrase(lead.keyword) && normPhrase(lead.keyword) !== asked) return;
      const named = [], possible = [], missed = [];
      const counts = new Map();
      ok.forEach((r) => {
        const m = (r.leads || []).find((l) => l.identity_key === lead.identity_key);
        if (!m) return;
        (m.status === "named" ? named : m.status === "possible" ? possible : missed).push(r.label);
        (r.names || []).forEach((n, i) => {
          if (m.position === i + 1) return;
          const k = normPhrase(n);
          const c = counts.get(k) || { name: n, n: 0, best: 99, model: false };
          c.n += 1; c.best = Math.min(c.best, i); c.model = c.model || r.names_method === "model";
          counts.set(k, c);
        });
      });
      if (!named.length && !possible.length && !missed.length) return;
      const competitors = [...counts.values()].filter((c) => c.model || c.n >= 2)
        .sort((a, b) => b.n - a.n || a.best - b.best).slice(0, 5).map((c) => c.name);
      Object.assign(lead, {
        ai_query: question, ai_checked_at: at,
        ai_named_by: named.join(", "), ai_possible_by: possible.join(", "), ai_missed_by: missed.join(", "),
        ai_competitors: competitors.join("; "),
      });
      changed += 1;
    });
    return changed;
  }

  async function openAiAnswers(focusLead) {
    document.getElementById("ai-backdrop")?.remove();
    lastFocusedBeforeModal = document.activeElement;
    const phrase0 = focusLead ? (focusLead.keyword || currentQuery || "") : (currentQuery || (currentLeads[0] && currentLeads[0].keyword) || "");
    const wrap = document.createElement("div");
    wrap.id = "ai-backdrop";
    wrap.className = "draft-backdrop";
    wrap.innerHTML = `
      <div class="draft-card ai-card" role="dialog" aria-modal="true" aria-labelledby="ai-title">
        <div class="draft-head">
          <h3 id="ai-title">AI Visibility Check${focusLead ? ` · ${escapeHtml(focusLead.business_name || "")}` : ""}</h3>
          <button type="button" class="draft-close" aria-label="Close AI answers dialog">${ICONS.x}</button>
        </div>
        <label class="draft-block">Search phrase<input type="text" id="ai-phrase" value="${escapeHtml(phrase0)}" placeholder="dentists in vashi"></label>
        <label class="draft-block">Question asked to every AI<input type="text" id="ai-question" value="${escapeHtml(aiQuestion(phrase0))}"></label>
        <div class="draft-actions">
          <button type="button" class="btn btn-primary btn-sm" id="ai-run">Query All AI Engines</button>
          <span class="muted" id="ai-meta"></span>
        </div>
        <div class="ai-summary" id="ai-summary" aria-live="polite"></div>
        <div class="ai-engines" id="ai-engines"></div>
        <p class="draft-foot">Queries ChatGPT, Claude, Gemini, and Perplexity via their official APIs with web search enabled. Treat results as dated snapshots.</p>
      </div>`;
    document.body.appendChild(wrap);

    const $ = (sel) => wrap.querySelector(sel);
    const phraseEl = $("#ai-phrase"), qEl = $("#ai-question"), runBtn = $("#ai-run"), enginesEl = $("#ai-engines");
    const summaryEl = $("#ai-summary"), metaEl = $("#ai-meta");
    let questionEdited = false;
    phraseEl.addEventListener("input", () => { if (!questionEdited) qEl.value = aiQuestion(phraseEl.value); });
    qEl.addEventListener("input", () => { questionEdited = true; });
    $(".draft-close").addEventListener("click", closeAiAnswers);
    wrap.addEventListener("click", (e) => { if (e.target === wrap) closeAiAnswers(); });
    document.addEventListener("keydown", aiEscClose);

    const focusKey = focusLead ? focusLead.identity_key : "";
    const leads = aiLeadsFor(focusLead);
    let shownLeads = leads;
    let results = [];

    const paint = () => {
      enginesEl.innerHTML = results.map((r) => renderAiEngine(r, focusKey)).join("");
      const ok = results.filter((r) => r && !r.running && r.ok);
      if (!ok.length) { summaryEl.innerHTML = ""; return; }
      if (focusKey) {
        const st = ok.map((r) => ((r.leads || []).find((l) => l.identity_key === focusKey) || {}).status);
        const n = st.filter((s) => s === "named").length;
        const p = st.filter((s) => s === "possible").length;
        summaryEl.innerHTML = `<strong>Named in ${n} of ${ok.length} AI answers</strong>${p ? ` · ${p} possible` : ""}`;
      } else {
        const anyNamed = shownLeads.filter((l) => ok.some((r) => ((r.leads || []).find((m) => m.identity_key === l.identity_key) || {}).status === "named")).length;
        summaryEl.innerHTML = `<strong>${anyNamed} of ${shownLeads.length} leads named by at least one AI</strong>`;
      }
    };

    const showCached = () => {
      const run = loadAiRuns()[normPhrase(qEl.value)];
      if (!run || !run.results) return false;
      results = run.results;
      metaEl.textContent = `Last run ${new Date(run.at).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}${Date.now() - run.at < AI_RUN_FRESH_MS ? "" : " (older than 24h)"}`;
      runBtn.textContent = "Run Again";
      paint();
      return true;
    };

    runBtn.addEventListener("click", async () => {
      const question = qEl.value.trim(), phrase = phraseEl.value.trim();
      if (!question) { showToast("Enter a search phrase first."); return; }
      runBtn.disabled = true;
      metaEl.textContent = `Checking ${leads.length} lead${leads.length === 1 ? "" : "s"}…`;
      const engines = await getAiEngines();
      results = engines.map((e) => (e.configured
        ? { engine: e.engine, label: e.label, model: e.model, running: true }
        : { engine: e.engine, label: e.label, model: e.model, ok: false, not_configured: true, error: `Not set up: add ${e.key_env} to .env.` }));
      paint();
      const askedPhrase = normPhrase(phrase);
      const matchLeads = leads.filter((l) => l === focusLead || !askedPhrase || !normPhrase(l.keyword) || normPhrase(l.keyword) === askedPhrase);
      shownLeads = matchLeads;
      const payloadLeads = matchLeads.map((l) => ({ identity_key: l.identity_key, business_name: l.business_name, website: l.website }));
      await Promise.all(engines.map(async (e, i) => {
        if (!e.configured) return;
        try {
          const res = await fetch("/api/ai-visibility/check", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ engine: e.engine, phrase, question, leads: payloadLeads }),
          });
          const data = await res.json().catch(() => ({}));
          results[i] = res.ok ? data : { ...results[i], running: false, ok: false, error: data.error || `HTTP ${res.status}` };
        } catch (err) {
          results[i] = { ...results[i], running: false, ok: false, error: err.message };
        }
        paint();
      }));
      runBtn.disabled = false;
      runBtn.textContent = "Run Again";
      if (!results.some((r) => r.ok)) {
        metaEl.textContent = "No AI engines returned a result.";
        return;
      }
      saveAiRun(question, { at: Date.now(), results });
      const changed = applyAiResults(results, leads, question, phrase, focusLead);
      metaEl.textContent = `Updated ${changed} lead${changed === 1 ? "" : "s"}.`;
      saveActiveStateToStorage();
      renderLeadView();
      if (focusLead && activeWorkspaceLead === focusLead) populateInspector(focusLead);
      if (dbOnline && changed > 0) {
        await saveCurrentLeadsToSupabase(matchLeads);
      } else {
        hasUnsavedBatch = true;
        setRealtimeSyncStatus("unsaved");
      }
    });

    if (!showCached()) {
      const engines = await getAiEngines();
      const off = engines.filter((e) => !e.configured);
      metaEl.textContent = off.length === engines.length
        ? "Add AI API keys in .env to run live checks."
        : `Ready to query ${engines.filter((e) => e.configured).map((e) => e.label).join(", ")}.`;
    }
    setTimeout(() => runBtn.focus(), 40);
  }

  checkAeoBtn?.addEventListener("click", checkAeoForLeads);
  aiAnswersBtn?.addEventListener("click", () => {
    if (!currentLeads.length) { showToast("Load or search leads first."); return; }
    openAiAnswers(null);
  });

  // ---------- Filtering, Sorting & Selection ----------
  function getDisplayedLeads() {
    const term = (filterResultsInput?.value || "").toLowerCase().trim();
    const quality = leadQualityFilter?.value || "all";
    const sortBy = leadSortSelect?.value || "rank";
    const filtered = currentLeads.filter((lead) => {
      ensureWorkspaceFields(lead);
      if (selectedStatusFilter !== "all" && (lead.lead_status || "New").toLowerCase() !== selectedStatusFilter.toLowerCase()) {
        return false;
      }
      const matchesText = !term || [
        lead.business_name, lead.category, lead.address, lead.phone, lead.email,
        lead.owner_name_candidates, lead.lead_status, lead.notes, lead.tags, lead.owner,
      ].some((v) => String(v || "").toLowerCase().includes(term));
      if (!matchesText) return false;
      if (quality === "email") return Boolean(lead.email);
      if (quality === "phone") return Boolean(lead.phone);
      if (quality === "high") return lead.data_confidence === "High";
      if (quality === "duplicates") return Number(lead.duplicate_count || 1) > 1;
      return true;
    });

    return filtered.sort((a, b) => {
      if (sortBy === "score") return Number(b.lead_score || 0) - Number(a.lead_score || 0);
      if (sortBy === "prospect") return Number(b.prospect_score || 0) - Number(a.prospect_score || 0);
      if (sortBy === "rating") return Number(b.review_rating || 0) - Number(a.review_rating || 0);
      return Number(String(a.search_rank || "9999").replace(/\D/g, "") || 9999) -
             Number(String(b.search_rank || "9999").replace(/\D/g, "") || 9999);
    });
  }

  function getSelectedLeads() {
    if (!selectedLeadKeys.size) return [];
    return currentLeads.filter((l) => selectedLeadKeys.has(l.identity_key));
  }

  function getSelectedOrFilteredLeads() {
    return selectedLeadKeys.size ? getSelectedLeads() : getDisplayedLeads();
  }

  function updateSelectionAndFilterUI() {
    const displayed = getDisplayedLeads();
    const selCount = selectedLeadKeys.size;
    const isFiltered = displayed.length !== currentLeads.length;

    if (topbarCountPill) {
      topbarCountPill.textContent = isFiltered ? `${displayed.length}/${currentLeads.length}` : `${currentLeads.length}`;
    }
    if (mobLeadsBadge) {
      mobLeadsBadge.textContent = String(currentLeads.length);
      mobLeadsBadge.classList.toggle("hidden", currentLeads.length === 0);
    }
    if (mobileFilterDot) {
      const hasControlsFilter = (leadQualityFilter?.value && leadQualityFilter.value !== "all") ||
        (leadSortSelect?.value && leadSortSelect.value !== "rank");
      mobileFilterDot.classList.toggle("hidden", !hasControlsFilter);
    }

    if (statTotalLeads) statTotalLeads.textContent = String(displayed.length);
    if (statLeadsSub) statLeadsSub.textContent = isFiltered ? `of ${currentLeads.length} total` : "in list";

    if (activeFilterBanner && filterBannerMsg) {
      if (isFiltered) {
        activeFilterBanner.classList.remove("hidden");
        const reasons = [];
        if (selectedStatusFilter !== "all") reasons.push(`Stage: ${selectedStatusFilter}`);
        if (filterResultsInput?.value.trim()) reasons.push(`Query: "${filterResultsInput.value.trim()}"`);
        if (leadQualityFilter?.value !== "all") reasons.push(`Filter: ${leadQualityFilter.options[leadQualityFilter.selectedIndex]?.text}`);
        filterBannerMsg.textContent = `Showing ${displayed.length} of ${currentLeads.length} leads (${reasons.join(" · ")})`;
      } else {
        activeFilterBanner.classList.add("hidden");
      }
    }

    if (downloadCsvText) {
      downloadCsvText.textContent = selCount > 0 ? `Export Selected (${selCount})` : isFiltered ? `Export Filtered (${displayed.length})` : "Export CSV";
    }

    if (selectAllLeadsCb) {
      selectAllLeadsCb.checked = displayed.length > 0 && displayed.every((l) => selectedLeadKeys.has(l.identity_key));
      selectAllLeadsCb.indeterminate = selCount > 0 && selCount < displayed.length;
    }

    if (bulkActionBar && bulkCountNum) {
      if (selCount > 0) {
        bulkCountNum.textContent = String(selCount);
        bulkActionBar.classList.remove("hidden");
      } else {
        bulkActionBar.classList.add("hidden");
      }
    }
  }

  // ---------- Render KPI Metrics & Views ----------
  function renderResults(leads) {
    if (!leads || leads.length === 0) {
      if (activeScreen === "leads") {
        openDiscoverView();
      }
      return;
    }

    leads.forEach(ensureWorkspaceFields);

    let emailCount = 0, phoneCount = 0, ratingSum = 0, ratingN = 0, aeoSum = 0, aeoN = 0;
    leads.forEach((l) => {
      if (l.email) emailCount++;
      if (l.phone) phoneCount++;
      const r = parseFloat(l.review_rating);
      if (!isNaN(r) && r > 0) { ratingSum += r; ratingN++; }
      const a = parseFloat(l.aeo_score);
      if (!isNaN(a)) { aeoSum += a; aeoN++; }
    });

    const total = leads.length;
    if (statTotalEmails) statTotalEmails.textContent = String(emailCount);
    if (statEmailsPct) statEmailsPct.textContent = `${Math.round((emailCount / total) * 100)}%`;
    if (statTotalPhones) statTotalPhones.textContent = String(phoneCount);
    if (statPhonesPct) statPhonesPct.textContent = `${Math.round((phoneCount / total) * 100)}%`;
    if (statAvgRating) statAvgRating.textContent = ratingN ? (ratingSum / ratingN).toFixed(1) : "—";
    if (statAvgAeo) statAvgAeo.textContent = aeoN ? `AEO avg ${Math.round(aeoSum / aeoN)}` : "AEO unchecked";

    updatePipelineCounters();
    renderLeadView();
  }

  function renderLeadView() {
    const displayed = getDisplayedLeads();
    if (activeDisplayView === "table") renderTable(displayed);
    else if (activeDisplayView === "board") renderKanban(displayed);
    else renderCards(displayed);
    updateSelectionAndFilterUI();
  }

  // ---------- 1. Render Table View ----------
  function renderTable(leads) {
    if (!tableBody) return;
    tableBody.innerHTML = "";

    if (!leads.length) {
      tableBody.innerHTML = `<tr><td colspan="12" style="text-align:center;padding:2.25rem;color:var(--color-text-muted);">No leads match your current filter.</td></tr>`;
      return;
    }

    const frag = document.createDocumentFragment();
    leads.forEach((lead) => {
      ensureWorkspaceFields(lead);
      const tr = document.createElement("tr");
      const currentStatus = lead.lead_status || "New";
      const sSlug = statusSlug(currentStatus);
      const isSelected = selectedLeadKeys.has(lead.identity_key);
      if (isSelected) tr.classList.add("is-selected");
      if (currentStatus === "Do not contact") tr.classList.add("is-dnc");

      const rankNum = String(lead.search_rank || "").replace("#", "").padStart(2, "0") || "—";
      const primaryEmail = (lead.email || "").split(";")[0].trim();
      const primaryPhone = (lead.phone || "").split(";")[0].trim();
      const tagsList = (lead.tags || "").split(",").map((t) => t.trim()).filter(Boolean);
      const expCls = isGlobalExpanded ? "expanded" : "";

      tr.innerHTML = `
        <td class="col-check">
          <input type="checkbox" class="row-select-cb" data-key="${escapeHtml(lead.identity_key)}" aria-label="Select ${escapeHtml(lead.business_name || 'lead')}" ${isSelected ? "checked" : ""}>
        </td>
        <td class="col-rank"><span class="rank-num">#${escapeHtml(rankNum)}</span></td>
        <td class="col-business">
          <div class="business-cell">
            <button type="button" class="business-name-btn" title="Open lead inspector">${escapeHtml(lead.business_name || "Untitled Business")}</button>
            <div class="business-sub-row">
              ${lead.category ? `<span class="category-pill">${escapeHtml(lead.category)}</span>` : ""}
              ${aiAnswerChipHtml(lead)}
            </div>
            ${aeoIssueHtml(lead)}
          </div>
        </td>
        <td class="col-status">
          <select class="status-select ${sSlug}" aria-label="Stage for ${escapeHtml(lead.business_name || 'lead')}">
            ${STAGES.map((st) => `<option value="${st}" ${currentStatus === st ? "selected" : ""}>${st}</option>`).join("")}
          </select>
        </td>
        <td class="col-scores">${scoresCellHtml(lead)}</td>
        <td class="col-contact">
          <div class="contact-stack">
            ${primaryEmail ? `<button type="button" class="contact-copy-btn" data-copy="${escapeHtml(lead.email)}" title="Copy email">${ICONS.mail}<span class="contact-copy-text ${expCls}">${escapeHtml(isGlobalExpanded ? lead.email : primaryEmail)}</span></button>` : ""}
            ${primaryPhone ? `<button type="button" class="contact-copy-btn" data-copy="${escapeHtml(lead.phone)}" title="Copy phone">${ICONS.phone}<span class="contact-copy-text ${expCls}">${escapeHtml(isGlobalExpanded ? lead.phone : primaryPhone)}</span></button>` : ""}
            ${!primaryEmail && !primaryPhone ? `<span class="muted">No contact found</span>` : ""}
          </div>
        </td>
        <td class="col-rating">
          <div class="rating-cell">
            ${lead.review_rating ? `<span class="rating-val">${ICONS.star}${escapeHtml(lead.review_rating)}</span>` : `<span class="muted">—</span>`}
            ${lead.review_count ? `<span class="rating-count">${escapeHtml(lead.review_count)} rev</span>` : ""}
          </div>
        </td>
        <td class="col-notes">
          <div class="table-notes-wrap">
            <input type="text" class="table-notes-input" aria-label="Notes for ${escapeHtml(lead.business_name || 'lead')}" value="${escapeHtml(lead.notes || "")}" title="${escapeHtml(lead.notes || "Click to add a note (auto-saves)")}" placeholder="Add note…">
            <span class="note-saved-tick" aria-hidden="true">${ICONS.check}</span>
          </div>
        </td>
        <td class="col-extra col-owner">
          <div class="contact-stack">
            <span>${escapeHtml(lead.owner || "Unassigned")}</span>
            ${tagsList.length ? `<div class="business-sub-row">${tagsList.map((t) => `<span class="tag-chip">${escapeHtml(t)}</span>`).join("")}</div>` : ""}
          </div>
        </td>
        <td class="col-extra col-address"><span>${escapeHtml(lead.address || "—")}</span></td>
        <td class="col-extra col-hours"><span>${escapeHtml(lead.hours_status || "—")}</span></td>
        <td class="col-actions">
          <div class="row-actions">
            <button type="button" class="icon-btn icon-btn-sm row-draft-btn" title="Draft outreach email" aria-label="Draft email for ${escapeHtml(lead.business_name || 'lead')}" ${currentStatus === "Do not contact" ? "disabled" : ""}>${ICONS.mail}</button>
            <button type="button" class="icon-btn icon-btn-sm row-report-btn" title="Open AEO report &amp; fix files" aria-label="AEO report for ${escapeHtml(lead.business_name || 'lead')}" ${lead.website ? "" : "disabled"}>${ICONS.shield}</button>
            <button type="button" class="icon-btn icon-btn-sm row-inspect-btn" title="Open lead inspector" aria-label="Inspect ${escapeHtml(lead.business_name || 'lead')}">${ICONS.panel}</button>
          </div>
        </td>
      `;

      // Bindings
      tr.querySelector(".row-select-cb")?.addEventListener("change", (e) => {
        if (e.target.checked) selectedLeadKeys.add(lead.identity_key);
        else selectedLeadKeys.delete(lead.identity_key);
        tr.classList.toggle("is-selected", e.target.checked);
        updateSelectionAndFilterUI();
      });

      tr.querySelector(".business-name-btn")?.addEventListener("click", () => openWorkspaceModal(lead));
      tr.querySelector(".row-inspect-btn")?.addEventListener("click", () => openWorkspaceModal(lead));
      tr.querySelector(".row-draft-btn")?.addEventListener("click", () => openEmailDraft(lead));
      tr.querySelector(".row-report-btn")?.addEventListener("click", () => openAeoReport(lead));
      tr.querySelector(".ai-answer-chip")?.addEventListener("click", (e) => { e.stopPropagation(); openAiAnswers(lead); });

      tr.querySelector(".status-select")?.addEventListener("change", (e) => {
        updateLeadWorkspaceField(lead, { lead_status: e.target.value });
      });

      tr.querySelectorAll(".contact-copy-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const val = btn.dataset.copy;
          if (val) navigator.clipboard.writeText(val).then(() => showToast(`Copied: ${val}`));
        });
      });

      const noteInput = tr.querySelector(".table-notes-input");
      const tick = tr.querySelector(".note-saved-tick");
      if (noteInput) {
        let timer = null;
        const saveNote = () => {
          clearTimeout(timer);
          const val = noteInput.value.trim();
          if (val !== (lead.notes || "")) {
            updateLeadWorkspaceField(lead, { notes: val }, true).then((ok) => {
              if (ok && tick) {
                tick.classList.add("visible");
                setTimeout(() => tick.classList.remove("visible"), 1800);
              }
            });
          }
        };
        noteInput.addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(saveNote, 650); });
        noteInput.addEventListener("blur", saveNote);
        noteInput.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); noteInput.blur(); } });
      }

      frag.appendChild(tr);
    });
    tableBody.appendChild(frag);
  }

  // ---------- 2. Render Kanban Pipeline Board View (Drag + Single-Pointer Stage Select) ----------
  function renderKanban(leads) {
    if (!boardContainer) return;
    boardContainer.innerHTML = "";
    const byStage = Object.fromEntries(STAGES.map((s) => [s, []]));
    leads.forEach((l) => {
      ensureWorkspaceFields(l);
      const st = byStage[l.lead_status] ? l.lead_status : "New";
      byStage[st].push(l);
    });

    const frag = document.createDocumentFragment();
    STAGES.forEach((stage) => {
      const col = document.createElement("section");
      col.className = "kanban-col";
      col.dataset.stage = stage;
      col.setAttribute("aria-label", `${stage} stage column`);

      const colLeads = byStage[stage];
      col.innerHTML = `
        <div class="kanban-col-head">
          <span class="kanban-col-title">
            <span class="stage-dot ${statusSlug(stage)}" aria-hidden="true"></span>
            <span>${escapeHtml(stage)}</span>
          </span>
          <span class="tab-count">${colLeads.length}</span>
        </div>
        <div class="kanban-cards"></div>`;

      const listEl = col.querySelector(".kanban-cards");
      if (!colLeads.length) {
        listEl.innerHTML = `<div class="kanban-empty">No leads in ${escapeHtml(stage)}</div>`;
      } else {
        colLeads.forEach((lead) => {
          const card = document.createElement("article");
          card.className = "kanban-card";
          card.draggable = true;
          card.dataset.key = lead.identity_key;
          const { p, tier } = prospectMeta(lead);
          card.innerHTML = `
            <div class="kanban-card-head">
              <button type="button" class="kanban-card-title">${escapeHtml(lead.business_name || "Untitled")}</button>
              <span class="score-pill ${tier}">${hasVal(p) ? `P ${p}` : "P —"}</span>
            </div>
            <div class="kanban-card-meta">
              ${lead.category ? `<span class="category-pill">${escapeHtml(lead.category)}</span>` : ""}
              ${lead.review_rating ? `<span class="rating-val">${ICONS.star}${escapeHtml(lead.review_rating)}</span>` : ""}
            </div>
            ${aeoIssueHtml(lead)}
            <div class="kanban-card-footer">
              <button type="button" class="card-stage-pill ${statusSlug(stage)} kb-stage-btn" aria-label="Move ${escapeHtml(lead.business_name || 'lead')} from ${escapeHtml(stage)}">
                <span class="stage-dot ${statusSlug(stage)}" aria-hidden="true"></span>
                <span>${escapeHtml(stage)}</span>
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>
              </button>
              <div class="row-actions">
                <button type="button" class="icon-btn icon-btn-sm kb-mail" title="Draft email" aria-label="Draft email" ${stage === "Do not contact" ? "disabled" : ""}>${ICONS.mail}</button>
                <button type="button" class="icon-btn icon-btn-sm kb-open" title="Inspect lead" aria-label="Inspect lead">${ICONS.panel}</button>
              </div>
            </div>`;

          card.addEventListener("dragstart", (e) => {
            card.classList.add("dragging");
            e.dataTransfer.setData("text/plain", lead.identity_key);
            e.dataTransfer.effectAllowed = "move";
          });
          card.addEventListener("dragend", () => card.classList.remove("dragging"));
          card.querySelector(".kanban-card-title")?.addEventListener("click", () => openWorkspaceModal(lead));
          card.querySelector(".kb-open")?.addEventListener("click", () => openWorkspaceModal(lead));
          card.querySelector(".kb-mail")?.addEventListener("click", () => openEmailDraft(lead));
          card.querySelector(".kb-stage-btn")?.addEventListener("click", (e) => {
            e.stopPropagation();
            openMobileStageSheet(lead);
          });

          listEl.appendChild(card);
        });
      }

      col.addEventListener("dragover", (e) => {
        e.preventDefault();
        col.classList.add("drag-over");
      });
      col.addEventListener("dragleave", () => col.classList.remove("drag-over"));
      col.addEventListener("drop", (e) => {
        e.preventDefault();
        col.classList.remove("drag-over");
        const key = e.dataTransfer.getData("text/plain");
        const lead = currentLeads.find((l) => l.identity_key === key);
        if (lead && lead.lead_status !== stage) {
          updateLeadWorkspaceField(lead, { lead_status: stage });
        }
      });

      frag.appendChild(col);
    });
    boardContainer.appendChild(frag);
  }

  // ---------- 3. Render Cards View (Mobile & Touch Optimized) ----------
  function renderCards(leads) {
    if (!cardsContainer) return;
    cardsContainer.innerHTML = "";

    if (!leads.length) {
      cardsContainer.innerHTML = `<div class="kanban-empty" style="grid-column:1/-1;padding:2rem;">No leads match your current filter.</div>`;
      return;
    }

    const frag = document.createDocumentFragment();
    leads.forEach((lead) => {
      ensureWorkspaceFields(lead);
      const card = document.createElement("article");
      const currentStatus = lead.lead_status || "New";
      const sSlug = statusSlug(currentStatus);
      const isSelected = selectedLeadKeys.has(lead.identity_key);
      const isDnc = currentStatus === "Do not contact";
      const rankNum = String(lead.search_rank || "").replace("#", "").padStart(2, "0") || "—";
      const firstPhone = (lead.phone || "").split(";")[0].trim();
      const firstEmail = (lead.email || "").split(";")[0].trim();
      const waDigits = formatWaDigits(firstPhone);
      const { p, tier } = prospectMeta(lead);

      card.className = `lead-card${isSelected ? " is-selected" : ""}`;
      card.innerHTML = `
        <div class="lead-card-top">
          <div class="lead-card-top-left">
            <input type="checkbox" class="row-select-cb" data-key="${escapeHtml(lead.identity_key)}" aria-label="Select ${escapeHtml(lead.business_name || 'lead')}" ${isSelected ? "checked" : ""}>
            <span class="rank-num">#${escapeHtml(rankNum)}</span>
            <span class="score-pill ${tier}">${hasVal(p) ? `P ${p}` : "P —"}</span>
            ${lead.review_rating ? `<span class="rating-val">${ICONS.star}${escapeHtml(lead.review_rating)}</span>` : ""}
          </div>
          <button type="button" class="card-stage-pill ${sSlug}" aria-label="Change stage for ${escapeHtml(lead.business_name || 'lead')} (currently ${escapeHtml(currentStatus)})">
            <span class="stage-dot ${sSlug}" aria-hidden="true"></span>
            <span>${escapeHtml(currentStatus)}</span>
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>
          </button>
        </div>

        <div class="business-cell">
          <button type="button" class="lead-card-title">${escapeHtml(lead.business_name || "Untitled Business")}</button>
          <div class="business-sub-row">
            ${lead.category ? `<span class="category-pill">${escapeHtml(lead.category)}</span>` : ""}
            ${aiAnswerChipHtml(lead)}
          </div>
          ${aeoIssueHtml(lead)}
        </div>

        <div class="lead-card-details">
          ${firstEmail ? `<button type="button" class="contact-copy-btn" data-copy="${escapeHtml(lead.email)}">${ICONS.mail}<span class="contact-copy-text">${escapeHtml(firstEmail)}</span></button>` : ""}
          ${firstPhone ? `<button type="button" class="contact-copy-btn" data-copy="${escapeHtml(lead.phone)}">${ICONS.phone}<span class="contact-copy-text">${escapeHtml(firstPhone)}</span></button>` : ""}
          ${lead.address ? `<span class="muted">${escapeHtml(lead.address)}</span>` : ""}
        </div>

        <div class="lead-card-footer-row">
          <button type="button" class="btn btn-secondary btn-sm card-primary-act card-draft-btn" ${isDnc ? "disabled" : ""}>${ICONS.mail}<span>Draft Email</span></button>
          ${lead.website ? `<button type="button" class="btn btn-ghost btn-sm card-sec-act card-report-btn" aria-label="Open AEO report">${ICONS.shield}<span>AEO</span></button>` : ""}
          ${!isDnc && waDigits.length >= 7 ? `<a href="https://wa.me/${escapeHtml(waDigits)}" target="_blank" rel="noopener" class="btn btn-ghost btn-sm card-sec-act" aria-label="Message on WhatsApp" title="${TRAI_TIP}">${ICONS.message}</a>` : ""}
          <button type="button" class="btn btn-ghost btn-sm card-sec-act card-inspect-btn" aria-label="Inspect ${escapeHtml(lead.business_name || 'lead')}">${ICONS.panel}</button>
        </div>`;

      card.querySelector(".row-select-cb")?.addEventListener("change", (e) => {
        if (e.target.checked) selectedLeadKeys.add(lead.identity_key);
        else selectedLeadKeys.delete(lead.identity_key);
        card.classList.toggle("is-selected", e.target.checked);
        updateSelectionAndFilterUI();
      });
      card.querySelector(".card-stage-pill")?.addEventListener("click", (e) => {
        e.stopPropagation();
        openMobileStageSheet(lead);
      });
      card.querySelector(".lead-card-title")?.addEventListener("click", () => openWorkspaceModal(lead));
      card.querySelector(".card-inspect-btn")?.addEventListener("click", () => openWorkspaceModal(lead));
      card.querySelector(".card-draft-btn")?.addEventListener("click", () => openEmailDraft(lead));
      card.querySelector(".card-report-btn")?.addEventListener("click", () => openAeoReport(lead));
      card.querySelector(".ai-answer-chip")?.addEventListener("click", (e) => { e.stopPropagation(); openAiAnswers(lead); });
      card.querySelectorAll(".contact-copy-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const val = btn.dataset.copy;
          if (val) navigator.clipboard.writeText(val).then(() => showToast(`Copied: ${val}`));
        });
      });

      frag.appendChild(card);
    });
    cardsContainer.appendChild(frag);
  }

  // ---------- Right Slide-Over Lead Inspector Drawer ----------
  function setGauge(ringEl, valEl, num) {
    if (!ringEl || !valEl) return;
    ringEl.classList.remove("tier-high", "tier-mid", "tier-low");
    if (!hasVal(num) || isNaN(Number(num))) {
      valEl.textContent = "—";
      ringEl.style.strokeDashoffset = String(GAUGE_CIRCUMFERENCE);
      return;
    }
    const clamped = Math.max(0, Math.min(100, Number(num)));
    valEl.textContent = String(Math.round(clamped));
    ringEl.classList.add(clamped >= 65 ? "tier-high" : clamped >= 40 ? "tier-mid" : "tier-low");
    ringEl.style.strokeDashoffset = String(GAUGE_CIRCUMFERENCE);
    requestAnimationFrame(() => {
      ringEl.style.strokeDashoffset = String(GAUGE_CIRCUMFERENCE * (1 - clamped / 100));
    });
  }

  function populateInspector(lead) {
    ensureWorkspaceFields(lead);
    const { p, aeo } = prospectMeta(lead);
    const rankNum = String(lead.search_rank || "").replace("#", "").padStart(2, "0") || "—";
    if (workspaceLeadRank) workspaceLeadRank.textContent = `#${rankNum}`;
    if (workspaceLeadTitle) workspaceLeadTitle.textContent = lead.business_name || "Lead Details";
    if (workspaceLeadSubtitle) {
      workspaceLeadSubtitle.textContent = [lead.category, lead.review_rating ? `${lead.review_rating}★ (${lead.review_count || 0})` : ""].filter(Boolean).join(" · ") || "Local Business";
    }

    setGauge(gaugeProspectRing, gaugeProspectVal, p);
    setGauge(gaugeAeoRing, gaugeAeoVal, aeo);
    setGauge(gaugeContactRing, gaugeContactVal, lead.lead_score ?? 0);

    // Signals box
    if (inspectorSignals) {
      const parts = [];
      if (lead.aeo_top_issue) {
        parts.push(`<div class="signal-box warn"><strong>Top AEO Gap:</strong> ${escapeHtml(lead.aeo_top_issue)}</div>`);
      }
      if (lead.prospect_reason) {
        parts.push(`<div class="signal-box"><strong>Prospect Signal:</strong> ${escapeHtml(lead.prospect_reason)}</div>`);
      }
      if (lead.ai_checked_at) {
        const named = splitList(lead.ai_named_by);
        const missed = splitList(lead.ai_missed_by);
        parts.push(`<div class="signal-box"><strong>AI Answers (${escapeHtml(aiShortDate(lead.ai_checked_at))}):</strong> ${
          named.length ? `Named by ${escapeHtml(named.join(", "))}` : "Not named"
        }${missed.length ? ` · Missed by ${escapeHtml(missed.join(", "))}` : ""}${lead.ai_competitors ? `<br><span class="muted">Recommended instead: ${escapeHtml(lead.ai_competitors)}</span>` : ""}</div>`);
      }
      inspectorSignals.innerHTML = parts.join("");
    }

    // Quick action bar
    if (workspaceQuickActions) {
      const isDnc = (lead.lead_status || "") === "Do not contact";
      const firstPhone = (lead.phone || "").split(";")[0].trim();
      const waDigits = formatWaDigits(firstPhone);
      const mapsUrl = lead.google_maps_directions || (lead.address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent((lead.business_name || "") + " " + lead.address)}` : "");

      workspaceQuickActions.innerHTML = `
        <button type="button" class="btn btn-primary btn-sm" id="insp-draft-btn" ${isDnc ? "disabled" : ""}>${ICONS.mail}<span>Draft Email</span></button>
        <button type="button" class="btn btn-secondary btn-sm" id="insp-report-btn" ${lead.website ? "" : "disabled"}>${ICONS.shield}<span>AEO Report</span></button>
        <button type="button" class="btn btn-secondary btn-sm" id="insp-ai-btn">${ICONS.spark}<span>AI Answers</span></button>
        ${lead.website ? `<a href="${escapeHtml(lead.website)}" target="_blank" rel="noopener" class="btn btn-ghost btn-sm">${ICONS.globe}<span>Website</span></a>` : ""}
        ${mapsUrl ? `<a href="${escapeHtml(mapsUrl)}" target="_blank" rel="noopener" class="btn btn-ghost btn-sm">${ICONS.pin}<span>Maps</span></a>` : ""}
        ${!isDnc && waDigits.length >= 7 ? `<a href="tel:${escapeHtml(firstPhone)}" class="btn btn-ghost btn-sm" title="${TRAI_TIP}">${ICONS.phone}<span>Call</span></a>` : ""}
        ${!isDnc && waDigits.length >= 7 ? `<a href="https://wa.me/${escapeHtml(waDigits)}" target="_blank" rel="noopener" class="btn btn-ghost btn-sm" title="${TRAI_TIP}">${ICONS.message}<span>WhatsApp</span></a>` : ""}
      `;
      workspaceQuickActions.querySelector("#insp-draft-btn")?.addEventListener("click", () => openEmailDraft(lead));
      workspaceQuickActions.querySelector("#insp-report-btn")?.addEventListener("click", () => openAeoReport(lead));
      workspaceQuickActions.querySelector("#insp-ai-btn")?.addEventListener("click", () => openAiAnswers(lead));
    }

    // Contact meta snapshot
    if (inspectorContactMeta) {
      const rows = [
        ["Email", lead.email],
        ["Phone", lead.phone],
        ["Address", lead.address],
        ["Hours", lead.hours_status],
        ["Contacts found", lead.owner_name_candidates],
      ].filter(([, v]) => v);
      inspectorContactMeta.innerHTML = rows.length
        ? rows.map(([k, v]) => `<div class="meta-line"><span class="meta-key">${k}</span><span class="meta-val">${escapeHtml(v)}</span></div>`).join("")
        : `<div class="meta-line"><span class="muted">No contact metadata recorded yet.</span></div>`;
    }

    activeModalStatus = lead.lead_status || "New";
    document.querySelectorAll("#workspace-status-selector .stage-pick-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.status === activeModalStatus);
    });

    if (workspaceOwnerInput) workspaceOwnerInput.value = lead.owner || "";
    if (workspaceTagsInput) workspaceTagsInput.value = lead.tags || "";
    if (workspaceNotesInput) workspaceNotesInput.value = lead.notes || "";
    if (workspaceLinkedinInput) workspaceLinkedinInput.value = lead.linkedin || "";
    if (workspaceLinkedinLink) {
      workspaceLinkedinLink.classList.toggle("hidden", !lead.linkedin);
      if (lead.linkedin) workspaceLinkedinLink.href = lead.linkedin;
    }
    if (workspaceSaveStatus) workspaceSaveStatus.textContent = "";
  }

  function openWorkspaceModal(lead) {
    if (!lead || !leadWorkspaceModal) return;
    lastFocusedBeforeModal = document.activeElement;
    activeWorkspaceLead = lead;
    leadWorkspaceModal.classList.remove("hidden");
    populateInspector(lead);
    setTimeout(() => closeWorkspaceModalBtn?.focus(), 60);
  }

  function closeWorkspaceModal() {
    leadWorkspaceModal?.classList.add("hidden");
    activeWorkspaceLead = null;
    lastFocusedBeforeModal?.focus?.();
  }

  closeWorkspaceModalBtn?.addEventListener("click", closeWorkspaceModal);
  leadWorkspaceModal?.addEventListener("click", (e) => { if (e.target === leadWorkspaceModal) closeWorkspaceModal(); });

  document.querySelectorAll("#workspace-status-selector .stage-pick-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#workspace-status-selector .stage-pick-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeModalStatus = btn.dataset.status;
    });
  });

  document.querySelectorAll(".tag-suggest-btn").forEach((chip) => {
    chip.addEventListener("click", () => {
      const tag = chip.dataset.tag;
      const cur = (workspaceTagsInput.value || "").trim();
      if (!cur) workspaceTagsInput.value = tag;
      else if (!cur.toLowerCase().includes(tag.toLowerCase())) workspaceTagsInput.value = `${cur}, ${tag}`;
      workspaceTagsInput.focus();
    });
  });

  workspaceSaveBtn?.addEventListener("click", async () => {
    if (!activeWorkspaceLead) return;
    workspaceSaveBtn.disabled = true;
    if (workspaceSaveStatus) workspaceSaveStatus.textContent = "Saving…";
    await updateLeadWorkspaceField(activeWorkspaceLead, {
      lead_status: activeModalStatus,
      owner: workspaceOwnerInput.value.trim(),
      tags: workspaceTagsInput.value.trim(),
      notes: workspaceNotesInput.value.trim(),
      linkedin: workspaceLinkedinInput.value.trim(),
    });
    if (workspaceSaveStatus) workspaceSaveStatus.textContent = "Saved";
    setTimeout(() => {
      workspaceSaveBtn.disabled = false;
      closeWorkspaceModal();
    }, 280);
  });

  workspaceDeleteBtn?.addEventListener("click", () => {
    if (activeWorkspaceLead) deleteLead(activeWorkspaceLead);
  });

  // ---------- Filter, Sort, Select All & Bulk Actions ----------
  filterResultsInput?.addEventListener("input", renderLeadView);
  leadQualityFilter?.addEventListener("change", renderLeadView);
  leadSortSelect?.addEventListener("change", renderLeadView);

  selectAllLeadsCb?.addEventListener("change", () => {
    const displayed = getDisplayedLeads();
    if (selectAllLeadsCb.checked) displayed.forEach((l) => selectedLeadKeys.add(l.identity_key));
    else displayed.forEach((l) => selectedLeadKeys.delete(l.identity_key));
    renderLeadView();
  });

  resetFilterBtn?.addEventListener("click", () => {
    selectedLeadKeys.clear();
    if (filterResultsInput) filterResultsInput.value = "";
    if (leadQualityFilter) leadQualityFilter.value = "all";
    selectedStatusFilter = "all";
    resetPipelineTabUI("all");
    renderLeadView();
    showToast("Cleared all filters");
  });

  bulkClearBtn?.addEventListener("click", () => {
    selectedLeadKeys.clear();
    renderLeadView();
  });
  bulkAeoBtn?.addEventListener("click", checkAeoForLeads);
  bulkExportBtn?.addEventListener("click", () => downloadCsv());
  deleteSelectedBtn?.addEventListener("click", deleteSelectedLeads);
  addToTableBtn?.addEventListener("click", () => openAddToTableModal(getSelectedLeads()));

  copyEmailsBtn?.addEventListener("click", () => {
    closeToolsMenu();
    const emails = [];
    getSelectedOrFilteredLeads().forEach((l) => {
      if (l.email) {
        l.email.split(";").forEach((e) => {
          const em = e.trim();
          if (em && !emails.includes(em)) emails.push(em);
        });
      }
    });
    if (!emails.length) { showToast("No emails available in this view."); return; }
    navigator.clipboard.writeText(emails.join(", ")).then(() => showToast(`Copied ${emails.length} email(s)`));
  });

  function downloadCsv() {
    closeToolsMenu();
    const leadsToExport = getSelectedOrFilteredLeads();
    if (!leadsToExport.length) { showToast("No leads to export."); return; }
    const fields = [
      "search_rank", "lead_status", "notes", "tags", "owner", "business_name", "category",
      "review_rating", "review_count", "phone", "address", "hours_status", "website", "linkedin",
      "email", "keyword", "contact_page", "about_page", "team_page", "owner_name_candidates",
      "google_maps_directions", "lead_score", "prospect_score", "prospect_reason", "aeo_score",
      "aeo_grade", "aeo_top_issue", "aeo_issues", "ai_named_by", "ai_missed_by", "ai_competitors",
      "data_confidence", "data_sources",
    ];
    const rows = [fields.join(",")];
    leadsToExport.forEach((lead) => {
      ensureWorkspaceFields(lead);
      rows.push(fields.map((h) => `"${String(lead[h] ?? "").replace(/"/g, '""')}"`).join(","));
    });
    const url = URL.createObjectURL(new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8;" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(currentQuery || "leads").replace(/[^\w\s-]/g, "").replace(/\s+/g, "_").toLowerCase()}_crm.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast(`Exported ${leadsToExport.length} leads to CSV`);
  }

  downloadCsvBtn?.addEventListener("click", downloadCsv);

  // ---------- Delete Lead & Bulk Delete ----------
  async function deleteLead(lead, confirmed = false) {
    if (!lead) return;
    const name = lead.business_name || "this lead";
    if (!confirmed) {
      const ok = await showConfirmDialog({
        title: `Delete "${name}"`,
        message: "This permanently deletes the lead from this workspace and your Supabase database.",
        confirmText: "Delete Lead",
      });
      if (!ok) return;
    }

    const key = lead.identity_key;
    currentLeads = currentLeads.filter((l) => l.identity_key !== key);
    selectedLeadKeys.delete(key);
    saveActiveStateToStorage();
    if (activeWorkspaceLead?.identity_key === key) closeWorkspaceModal();

    if (!currentLeads.length) {
      clearActiveStateFromStorage();
      openDiscoverView();
    } else {
      renderResults(currentLeads);
    }
    showToast(`Deleted "${name}"`);

    try {
      await fetch("/api/leads/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identity_key: key, table: currentSupabaseTable || undefined }),
      });
      fetchSavedSearches();
    } catch (err) {
      console.warn("Delete sync error:", err);
    }
  }

  async function deleteSelectedLeads() {
    const selKeys = Array.from(selectedLeadKeys);
    if (!selKeys.length) return;
    const ok = await showConfirmDialog({
      title: `Delete ${selKeys.length} leads`,
      message: `Permanently delete ${selKeys.length} selected lead(s) from this workspace and Supabase?`,
      confirmText: `Delete ${selKeys.length} Leads`,
    });
    if (!ok) return;

    const keySet = new Set(selKeys);
    currentLeads = currentLeads.filter((l) => !keySet.has(l.identity_key));
    selectedLeadKeys.clear();
    saveActiveStateToStorage();

    if (!currentLeads.length) {
      clearActiveStateFromStorage();
      openDiscoverView();
    } else {
      renderResults(currentLeads);
    }
    showToast(`Deleted ${selKeys.length} lead(s)`);

    try {
      await fetch("/api/leads/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identity_keys: selKeys, table: currentSupabaseTable || undefined }),
      });
      fetchSavedSearches();
    } catch (err) {
      console.warn("Bulk delete error:", err);
    }
  }

  // ---------- Create New List Modal ----------
  function openNewTableModal() {
    lastFocusedBeforeModal = document.activeElement;
    newTableModal?.classList.remove("hidden");
    if (newTableNameInput) { newTableNameInput.value = ""; setTimeout(() => newTableNameInput.focus(), 50); }
  }
  function closeNewTableModal() {
    newTableModal?.classList.add("hidden");
    lastFocusedBeforeModal?.focus?.();
  }

  createNewTableBtn?.addEventListener("click", openNewTableModal);
  emptyCreateTableBtn?.addEventListener("click", openNewTableModal);
  closeNewTableModalBtn?.addEventListener("click", closeNewTableModal);
  cancelNewTableBtn?.addEventListener("click", closeNewTableModal);
  newTableModal?.addEventListener("click", (e) => { if (e.target === newTableModal) closeNewTableModal(); });

  newTableForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const tableName = newTableNameInput?.value.trim();
    if (!tableName) return;
    closeNewTableModal();
    currentQuery = tableName;
    showToast(`List "${tableName}" ready — add your first lead`);
    openAddLeadModal(tableName);
  });

  // ---------- Add Custom Lead Modal ----------
  function populateSavedTablesDropdowns(preferred = "") {
    const target = preferred || (currentQuery && !currentQuery.startsWith("All Leads") ? currentQuery : "General Leads");

    if (selectExistingTable) {
      selectExistingTable.innerHTML = `<option value="">Choose a saved list…</option>`;
      savedSearchesList.forEach((s) => {
        const opt = document.createElement("option");
        opt.value = s.keyword;
        opt.textContent = `${s.keyword} (${s.count})`;
        if (s.keyword === target) opt.selected = true;
        selectExistingTable.appendChild(opt);
      });
    }

    if (addLeadTableSelect) {
      addLeadTableSelect.innerHTML = "";
      let matched = false;
      savedSearchesList.forEach((s) => {
        const opt = document.createElement("option");
        opt.value = s.keyword;
        opt.textContent = `${s.keyword} (${s.count})`;
        if (s.keyword === target) { opt.selected = true; matched = true; }
        addLeadTableSelect.appendChild(opt);
      });
      if (!savedSearchesList.some((s) => s.keyword.toLowerCase() === "general leads")) {
        const opt = document.createElement("option");
        opt.value = "General Leads";
        opt.textContent = "General Leads";
        if (!matched) opt.selected = true;
        addLeadTableSelect.appendChild(opt);
      }
      if (preferred && !savedSearchesList.some((s) => s.keyword === preferred) && preferred !== "General Leads") {
        const opt = document.createElement("option");
        opt.value = preferred;
        opt.textContent = `${preferred} (New)`;
        opt.selected = true;
        addLeadTableSelect.prepend(opt);
      }
      const newOpt = document.createElement("option");
      newOpt.value = "__create_new__";
      newOpt.textContent = "+ Create new list…";
      addLeadTableSelect.appendChild(newOpt);
    }
  }

  function openAddLeadModal(defaultTable = "") {
    if (!addLeadModal) return;
    lastFocusedBeforeModal = document.activeElement;
    addLeadModal.classList.remove("hidden");
    addLeadForm?.reset();
    const chosen = defaultTable || (currentQuery && !currentQuery.startsWith("All Leads") ? currentQuery : "General Leads");
    populateSavedTablesDropdowns(chosen);
    addLeadNewTableContainer?.classList.add("hidden");
    if (addLeadCustomTableInput) addLeadCustomTableInput.value = "";
    if (addLeadTableInput) addLeadTableInput.value = chosen;

    activeNewLeadStatus = "New";
    document.querySelectorAll("#add-lead-status-selector .stage-pick-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.status === "New");
    });
    setTimeout(() => addLeadNameInput?.focus(), 50);
    fetchSavedSearches();
  }

  function closeAddLeadModal() {
    addLeadModal?.classList.add("hidden");
    lastFocusedBeforeModal?.focus?.();
  }

  navAddLeadBtn?.addEventListener("click", () => { closeMobileSidebar(); openAddLeadModal(); });
  topbarAddLeadBtn?.addEventListener("click", () => openAddLeadModal());
  emptyAddLeadBtn?.addEventListener("click", () => openAddLeadModal());
  closeAddLeadModalBtn?.addEventListener("click", closeAddLeadModal);
  cancelAddLeadBtn?.addEventListener("click", closeAddLeadModal);
  addLeadModal?.addEventListener("click", (e) => { if (e.target === addLeadModal) closeAddLeadModal(); });

  addLeadTableSelect?.addEventListener("change", () => {
    if (addLeadTableSelect.value === "__create_new__") {
      addLeadNewTableContainer?.classList.remove("hidden");
      setTimeout(() => addLeadCustomTableInput?.focus(), 40);
    } else {
      addLeadNewTableContainer?.classList.add("hidden");
      if (addLeadTableInput) addLeadTableInput.value = addLeadTableSelect.value;
    }
  });

  btnToggleNewTable?.addEventListener("click", () => {
    addLeadNewTableContainer?.classList.remove("hidden");
    if (addLeadTableSelect) addLeadTableSelect.value = "__create_new__";
    setTimeout(() => addLeadCustomTableInput?.focus(), 40);
  });

  btnCancelCustomTable?.addEventListener("click", () => {
    addLeadNewTableContainer?.classList.add("hidden");
    const fallback = (currentQuery && !currentQuery.startsWith("All Leads")) ? currentQuery : "General Leads";
    if (addLeadTableSelect) addLeadTableSelect.value = fallback;
    if (addLeadTableInput) addLeadTableInput.value = fallback;
  });

  document.querySelectorAll("#add-lead-status-selector .stage-pick-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#add-lead-status-selector .stage-pick-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeNewLeadStatus = btn.dataset.status;
    });
  });

  addLeadForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (isSubmittingLead) return;
    const bName = addLeadNameInput?.value.trim();
    if (!bName) { addLeadNameInput?.focus(); return; }

    let targetTable = "General Leads";
    if (addLeadTableSelect?.value === "__create_new__") {
      targetTable = addLeadCustomTableInput?.value.trim() || "";
      if (!targetTable) { showToast("Enter a name for the new list."); addLeadCustomTableInput?.focus(); return; }
    } else if (addLeadTableSelect?.value) {
      targetTable = addLeadTableSelect.value.trim();
    }

    const leadData = {
      business_name: bName,
      category: addLeadCategoryInput?.value.trim() || "",
      phone: addLeadPhoneInput?.value.trim() || "",
      email: addLeadEmailInput?.value.trim() || "",
      website: addLeadWebsiteInput?.value.trim() || "",
      linkedin: addLeadLinkedinInput?.value.trim() || "",
      address: addLeadAddressInput?.value.trim() || "",
      lead_status: activeNewLeadStatus || "New",
      owner: addLeadOwnerInput?.value.trim() || "",
      tags: addLeadTagsInput?.value.trim() || "",
      review_rating: addLeadRatingInput?.value.trim() || "",
      review_count: addLeadReviewsInput?.value.trim() || "",
      notes: addLeadNotesInput?.value.trim() || "",
    };

    const submitAddBtn = document.getElementById("submit-add-lead-btn");
    if (submitAddBtn) { submitAddBtn.disabled = true; submitAddBtn.textContent = "Saving…"; }
    isSubmittingLead = true;

    try {
      const resp = await fetch("/api/leads/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lead: leadData, query: targetTable, table: currentSupabaseTable || undefined }),
      });
      const res = await resp.json().catch(() => ({}));
      if (!resp.ok || !res.success) {
        showToast(`Could not add lead: ${res.error || `HTTP ${resp.status}`}`);
        return;
      }

      const created = res.lead || { ...leadData, identity_key: "lead:" + Date.now(), search_rank: "#Custom" };
      const shouldSwitch = !currentQuery || currentQuery.toLowerCase() === targetTable.toLowerCase() || (addLeadSwitchTableCb?.checked ?? true);

      closeAddLeadModal();
      await fetchSavedSearches();

      if (shouldSwitch) {
        if (currentQuery.toLowerCase() === targetTable.toLowerCase() && currentLeads.length) {
          currentLeads.unshift(created);
          showScreen("leads", { crumb: "List", title: targetTable, navKey: `list:${targetTable}` });
          renderResults(currentLeads);
          saveActiveStateToStorage();
        } else {
          await loadLeadsFromSupabase(targetTable);
        }
      }
      setRealtimeSyncStatus("synced");
      showToast(`Added "${bName}" to ${targetTable}`);
    } catch (err) {
      showToast(`Network error: ${err.message}`);
    } finally {
      isSubmittingLead = false;
      if (submitAddBtn) { submitAddBtn.disabled = false; submitAddBtn.textContent = "Add Lead"; }
    }
  });

  // ---------- Assign Selected Leads to List Modal ----------
  function openAddToTableModal(places) {
    leadsToAddToTable = places?.length ? places : getSelectedLeads();
    if (!leadsToAddToTable.length) { showToast("Select at least one lead first."); return; }
    lastFocusedBeforeModal = document.activeElement;
    addToTableModal?.classList.remove("hidden");

    if (addToTableLeadSummary) {
      addToTableLeadSummary.textContent = leadsToAddToTable.length === 1
        ? `Assigning "${leadsToAddToTable[0].business_name || "Selected lead"}"`
        : `Assigning ${leadsToAddToTable.length} selected leads`;
    }
    if (addToTablePreview) {
      addToTablePreview.innerHTML = leadsToAddToTable.slice(0, 10)
        .map((p) => `<span class="tag-chip">${escapeHtml(p.business_name || "Lead")}</span>`)
        .join("") + (leadsToAddToTable.length > 10 ? `<span class="muted">+${leadsToAddToTable.length - 10} more</span>` : "");
    }
    populateSavedTablesDropdowns();
    isAddingToNewTable = false;
    tabChooseExistingTable?.classList.add("active");
    tabMakeNewTable?.classList.remove("active");
    sectionExistingTable?.classList.remove("hidden");
    sectionNewTable?.classList.add("hidden");
    if (inputMakeNewTable) inputMakeNewTable.value = "";
  }

  function closeAddToTableModal() {
    addToTableModal?.classList.add("hidden");
    leadsToAddToTable = [];
    lastFocusedBeforeModal?.focus?.();
  }

  tabChooseExistingTable?.addEventListener("click", () => {
    isAddingToNewTable = false;
    tabChooseExistingTable.classList.add("active");
    tabMakeNewTable?.classList.remove("active");
    sectionExistingTable?.classList.remove("hidden");
    sectionNewTable?.classList.add("hidden");
  });
  tabMakeNewTable?.addEventListener("click", () => {
    isAddingToNewTable = true;
    tabMakeNewTable.classList.add("active");
    tabChooseExistingTable?.classList.remove("active");
    sectionNewTable?.classList.remove("hidden");
    sectionExistingTable?.classList.add("hidden");
    setTimeout(() => inputMakeNewTable?.focus(), 40);
  });
  closeAddToTableModalBtn?.addEventListener("click", closeAddToTableModal);
  cancelAddToTableBtn?.addEventListener("click", closeAddToTableModal);
  addToTableModal?.addEventListener("click", (e) => { if (e.target === addToTableModal) closeAddToTableModal(); });

  addToTableForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const targetTable = isAddingToNewTable ? inputMakeNewTable?.value.trim() : selectExistingTable?.value.trim();
    if (!targetTable) {
      showToast(isAddingToNewTable ? "Enter a new list name." : "Choose an existing list.");
      return;
    }
    const btn = document.getElementById("submit-add-to-table-btn");
    if (btn) btn.disabled = true;
    try {
      const resp = await fetch("/api/leads/assign-table", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ leads: leadsToAddToTable, target_table: targetTable, table: currentSupabaseTable || undefined }),
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const count = leadsToAddToTable.length;
      const shouldSwitch = switchToDestinationTable?.checked ?? true;
      closeAddToTableModal();
      selectedLeadKeys.clear();
      await fetchSavedSearches();
      if (shouldSwitch) {
        await loadLeadsFromSupabase(targetTable);
      } else {
        renderLeadView();
      }
      showToast(`Assigned ${count} lead(s) to ${targetTable}`);
    } catch (err) {
      showToast(`Could not assign leads: ${err.message}`);
    } finally {
      if (btn) btn.disabled = false;
    }
  });

  // ---------- Supabase Status, Settings Modal & Sidebar Saved Lists ----------
  async function checkSupabaseStatus(showFeedback = false, tableOverride = null) {
    const url = tableOverride ? `/api/supabase/status?table=${encodeURIComponent(tableOverride)}` : "/api/supabase/status";
    try {
      const res = await fetch(url);
      const data = await res.json();
      if (data.table) currentSupabaseTable = data.table;
      dbOnline = Boolean(data.connected);

      if (data.connected) {
        if (sidebarDbDot) sidebarDbDot.className = "status-dot connected";
        if (supabaseStatusLabel) supabaseStatusLabel.textContent = currentSupabaseTable === "leads" ? "Production DB" : "Local DB";
        if (sidebarDbSub) sidebarDbSub.textContent = `${currentSupabaseTable} · ${data.total_leads ?? 0} leads`;
        if (sidebarAllCount) sidebarAllCount.textContent = String(data.total_leads ?? "0");

        if (supabaseModalBanner) supabaseModalBanner.className = "status-banner connected";
        if (supabaseModalBannerText) supabaseModalBannerText.textContent = `Connected to '${currentSupabaseTable}' (${data.env || "local"})`;
        supabaseConnectedInfo?.classList.remove("hidden");
        if (supabaseInfoUrl) supabaseInfoUrl.textContent = data.url || "—";
        if (supabaseInfoTable) supabaseInfoTable.textContent = currentSupabaseTable;
        if (supabaseInfoEnv) supabaseInfoEnv.textContent = data.env || "local";
        if (supabaseInfoCount) supabaseInfoCount.textContent = String(data.total_leads ?? 0);

        document.querySelectorAll("#supabase-table-picker .seg-btn").forEach((b) => {
          b.classList.toggle("active", b.dataset.table === currentSupabaseTable);
        });

        if (!hasUnsavedBatch) setRealtimeSyncStatus("connected");
        if (showFeedback) showToast(`Connected to '${currentSupabaseTable}'`);
      } else {
        if (sidebarDbDot) sidebarDbDot.className = "status-dot offline";
        if (supabaseStatusLabel) supabaseStatusLabel.textContent = "Database offline";
        if (sidebarDbSub) sidebarDbSub.textContent = data.error || "Check .env credentials";
        if (supabaseModalBanner) supabaseModalBanner.className = "status-banner not-configured";
        if (supabaseModalBannerText) supabaseModalBannerText.textContent = data.error || "Supabase not configured";
        supabaseConnectedInfo?.classList.add("hidden");
        setRealtimeSyncStatus("offline");
        if (showFeedback) showToast(data.error || "Could not connect to Supabase.");
      }
      return data;
    } catch (err) {
      dbOnline = false;
      if (sidebarDbDot) sidebarDbDot.className = "status-dot offline";
      if (sidebarDbSub) sidebarDbSub.textContent = "Server unreachable";
      setRealtimeSyncStatus("offline");
      return null;
    }
  }

  function openSupabaseModal() {
    lastFocusedBeforeModal = document.activeElement;
    supabaseModal?.classList.remove("hidden");
    checkSupabaseStatus(false, currentSupabaseTable || null);
    setTimeout(() => closeSupabaseModalBtn?.focus(), 40);
  }
  function closeSupabaseModal() {
    supabaseModal?.classList.add("hidden");
    lastFocusedBeforeModal?.focus?.();
  }

  supabaseStatusBtn?.addEventListener("click", () => { closeMobileSidebar(); openSupabaseModal(); });
  closeSupabaseModalBtn?.addEventListener("click", closeSupabaseModal);
  supabaseModal?.addEventListener("click", (e) => { if (e.target === supabaseModal) closeSupabaseModal(); });
  modalTestBtn?.addEventListener("click", () => checkSupabaseStatus(true, currentSupabaseTable || null));
  modalRecheckBtn?.addEventListener("click", () => checkSupabaseStatus(true, currentSupabaseTable || null));
  modalLoadLeadsBtn?.addEventListener("click", () => loadLeadsFromSupabase(null));

  document.querySelectorAll("#supabase-table-picker .seg-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      currentSupabaseTable = btn.dataset.table;
      checkSupabaseStatus(true, currentSupabaseTable).then(() => fetchSavedSearches());
    });
  });

  copyEnvBtn?.addEventListener("click", () => {
    const code = document.getElementById("env-sample-code")?.innerText || "";
    navigator.clipboard.writeText(code).then(() => showToast("Copied .env template"));
  });
  copySqlBtn?.addEventListener("click", async () => {
    try {
      const res = await fetch("/api/supabase/schema");
      const sql = await res.text();
      await navigator.clipboard.writeText(sql);
      showToast("Copied SQL schema to clipboard");
    } catch (_) {
      showToast("Could not load SQL schema.");
    }
  });

  async function fetchSavedSearches() {
    try {
      const url = currentSupabaseTable
        ? `/api/supabase/searches?table=${encodeURIComponent(currentSupabaseTable)}`
        : "/api/supabase/searches";
      const res = await fetch(url);
      const data = await res.json();
      if (res.ok && Array.isArray(data.searches)) {
        savedSearchesList = data.searches;
        renderSidebarLists();
        populateSavedTablesDropdowns();
      }
    } catch (err) {
      console.warn("Could not load saved lists:", err);
    }
  }

  function renderSidebarLists() {
    if (!sidebarListsEl) return;
    if (savedTablesCount) savedTablesCount.textContent = String(savedSearchesList.length);
    if (mobListsBadge) {
      mobListsBadge.textContent = String(savedSearchesList.length);
      mobListsBadge.classList.toggle("hidden", savedSearchesList.length === 0);
    }

    if (!savedSearchesList.length) {
      sidebarListsEl.innerHTML = `<div class="sidebar-lists-empty">No saved lists yet. Run a search or create one above.</div>`;
      return;
    }

    sidebarListsEl.innerHTML = "";
    const frag = document.createDocumentFragment();
    savedSearchesList.forEach((search) => {
      const row = document.createElement("div");
      row.className = `sidebar-list-row${activeNavKey === `list:${search.keyword}` ? " active" : ""}`;
      row.dataset.keyword = search.keyword;
      row.setAttribute("role", "listitem");
      row.innerHTML = `
        <button type="button" class="sidebar-list-btn" title="${escapeHtml(search.keyword)} (${search.count} leads)">
          ${ICONS.folder}
          <span class="sidebar-list-name">${escapeHtml(search.keyword)}</span>
          <span class="sidebar-count">${search.count}</span>
        </button>
        <button type="button" class="sidebar-list-del" aria-label="Delete list ${escapeHtml(search.keyword)}" title="Delete list">
          ${ICONS.trash}
        </button>`;

      row.querySelector(".sidebar-list-btn")?.addEventListener("click", () => {
        loadLeadsFromSupabase(search.keyword, search.table);
      });

      row.querySelector(".sidebar-list-del")?.addEventListener("click", async (e) => {
        e.stopPropagation();
        const ok = await showConfirmDialog({
          title: `Delete list "${search.keyword}"`,
          message: `Permanently delete this list and all ${search.count} lead(s) inside it from Supabase?`,
          confirmText: "Delete List",
        });
        if (!ok) return;
        try {
          const resp = await fetch("/api/tables/delete", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ keyword: search.keyword, table: currentSupabaseTable || undefined }),
          });
          const res = await resp.json();
          if (res.success) {
            showToast(`Deleted list "${search.keyword}"`);
            if (currentQuery === search.keyword) {
              currentLeads = [];
              clearActiveStateFromStorage();
              openDiscoverView();
            }
            checkSupabaseStatus(false, currentSupabaseTable);
            fetchSavedSearches();
          } else {
            showToast(`Could not delete list: ${res.error || "Unknown error"}`);
          }
        } catch (_) {
          showToast("Network error deleting list.");
        }
      });

      frag.appendChild(row);
    });
    sidebarListsEl.appendChild(frag);
  }

  async function loadLeadsFromSupabase(keyword = null, tableOverride = null) {
    closeSupabaseModal();
    closeMobileSidebar();
    const effectiveTable = tableOverride || currentSupabaseTable || "";
    try {
      let url = `/api/supabase/leads?limit=500`;
      if (effectiveTable) url += `&table=${encodeURIComponent(effectiveTable)}`;
      if (keyword) url += `&keyword=${encodeURIComponent(keyword)}`;
      const res = await fetch(url);
      const data = await res.json();
      if (res.ok && Array.isArray(data.leads) && data.leads.length > 0) {
        currentLeads = data.leads;
        currentQuery = keyword || `All Leads (${effectiveTable || currentSupabaseTable || "DB"})`;
        hasUnsavedBatch = false;
        selectedLeadKeys.clear();
        selectedStatusFilter = "all";
        resetPipelineTabUI("all");
        setRealtimeSyncStatus("synced");
        showScreen("leads", {
          crumb: keyword ? "List" : "Database",
          title: keyword || "All Leads",
          navKey: keyword ? `list:${keyword}` : "all-leads",
        });
        renderResults(currentLeads);
        saveActiveStateToStorage();
        showToast(`Loaded ${data.leads.length} lead${data.leads.length === 1 ? "" : "s"}`);
      } else if (res.ok && Array.isArray(data.leads)) {
        showToast(keyword ? `No leads in "${keyword}".` : "No saved leads in database yet.");
      } else {
        showToast("Could not load leads. Check Database settings.");
        openSupabaseModal();
      }
    } catch (err) {
      showToast(`Error loading leads: ${err.message}`);
    }
  }

  emptyLoadTablesBtn?.addEventListener("click", () => loadLeadsFromSupabase(null));

  // ---------- Mobile Controls Sheet & Stage Picker Sheet ----------
  function openMobileControlsSheet() {
    if (!mobileControlsSheet) return;
    lastFocusedBeforeModal = document.activeElement;
    if (mobQualitySelect && leadQualityFilter) mobQualitySelect.value = leadQualityFilter.value;
    if (mobSortSelect && leadSortSelect) mobSortSelect.value = leadSortSelect.value;
    document.querySelectorAll("#mob-view-switcher .seg-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.mobView === activeDisplayView);
    });
    mobileControlsSheet.classList.remove("hidden");
    setTimeout(() => closeMobControlsBtn?.focus(), 50);
  }

  function closeMobileControlsSheet() {
    mobileControlsSheet?.classList.add("hidden");
    lastFocusedBeforeModal?.focus?.();
  }

  mobileFiltersSheetBtn?.addEventListener("click", openMobileControlsSheet);
  closeMobControlsBtn?.addEventListener("click", closeMobileControlsSheet);
  mobApplyControlsBtn?.addEventListener("click", closeMobileControlsSheet);
  mobileControlsSheet?.addEventListener("click", (e) => { if (e.target === mobileControlsSheet) closeMobileControlsSheet(); });

  document.querySelectorAll("#mob-view-switcher .seg-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#mob-view-switcher .seg-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      setView(btn.dataset.mobView);
    });
  });

  mobQualitySelect?.addEventListener("change", () => {
    if (leadQualityFilter) leadQualityFilter.value = mobQualitySelect.value;
    renderLeadView();
  });

  mobSortSelect?.addEventListener("change", () => {
    if (leadSortSelect) leadSortSelect.value = mobSortSelect.value;
    renderLeadView();
  });

  mobResetFiltersBtn?.addEventListener("click", () => {
    resetFilterBtn?.click();
    if (mobQualitySelect) mobQualitySelect.value = "all";
    if (mobSortSelect) mobSortSelect.value = "rank";
    closeMobileControlsSheet();
  });

  mobCheckAeoBtn?.addEventListener("click", () => { closeMobileControlsSheet(); checkAeoForLeads(); });
  mobAiAnswersBtn?.addEventListener("click", () => {
    closeMobileControlsSheet();
    if (!currentLeads.length) { showToast("Load or search leads first."); return; }
    openAiAnswers(null);
  });
  mobCopyEmailsBtn?.addEventListener("click", () => { closeMobileControlsSheet(); copyEmailsBtn?.click(); });
  mobExportCsvBtn?.addEventListener("click", () => { closeMobileControlsSheet(); downloadCsv(); });

  function openMobileStageSheet(lead) {
    if (!mobileStageSheet || !mobStageOptions) return;
    lastFocusedBeforeModal = document.activeElement;
    if (mobStageSubtitle) mobStageSubtitle.textContent = lead.business_name || "Lead";
    const cur = lead.lead_status || "New";
    mobStageOptions.innerHTML = STAGES.map((st) => `
      <button type="button" class="mob-stage-option${st === cur ? " active" : ""}" role="radio" aria-checked="${st === cur}" data-stage="${escapeHtml(st)}">
        <span class="mob-stage-opt-left">
          <span class="stage-dot ${statusSlug(st)}" aria-hidden="true"></span>
          <span>${escapeHtml(st)}</span>
        </span>
        ${st === cur ? ICONS.check : ""}
      </button>`).join("");

    mobStageOptions.querySelectorAll(".mob-stage-option").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextStage = btn.dataset.stage;
        closeMobileStageSheet();
        if (nextStage && nextStage !== cur) {
          updateLeadWorkspaceField(lead, { lead_status: nextStage });
        }
      });
    });

    mobileStageSheet.classList.remove("hidden");
    setTimeout(() => closeMobStageBtn?.focus(), 50);
  }

  function closeMobileStageSheet() {
    mobileStageSheet?.classList.add("hidden");
    lastFocusedBeforeModal?.focus?.();
  }

  closeMobStageBtn?.addEventListener("click", closeMobileStageSheet);
  mobileStageSheet?.addEventListener("click", (e) => { if (e.target === mobileStageSheet) closeMobileStageSheet(); });

  // ---------- Global Escape Handler ----------
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (toolsMenu && !toolsMenu.classList.contains("hidden")) { closeToolsMenu(); return; }
    if (mobileStageSheet && !mobileStageSheet.classList.contains("hidden")) { closeMobileStageSheet(); return; }
    if (mobileControlsSheet && !mobileControlsSheet.classList.contains("hidden")) { closeMobileControlsSheet(); return; }
    if (leadWorkspaceModal && !leadWorkspaceModal.classList.contains("hidden")) { closeWorkspaceModal(); return; }
    if (addToTableModal && !addToTableModal.classList.contains("hidden")) { closeAddToTableModal(); return; }
    if (supabaseModal && !supabaseModal.classList.contains("hidden")) { closeSupabaseModal(); return; }
    if (newTableModal && !newTableModal.classList.contains("hidden")) { closeNewTableModal(); return; }
    if (addLeadModal && !addLeadModal.classList.contains("hidden")) { closeAddLeadModal(); return; }
    if (crmSidebar?.classList.contains("mobile-open")) { closeMobileSidebar(); }
  });

  // ---------- Initial Hydration & Background Revalidation (Fixed Sync Hygiene) ----------
  function restoreStateFromStorage() {
    try {
      const cachedStr = localStorage.getItem("places_cached_leads");
      const cachedQuery = localStorage.getItem("places_active_query") || "";
      const cachedTable = localStorage.getItem("places_active_table") || "";
      const cachedView = localStorage.getItem("places_active_view");
      const cachedFilter = localStorage.getItem("places_active_filter") || "all";
      const cachedNav = localStorage.getItem("places_active_nav") || "";
      hasUnsavedBatch = localStorage.getItem("places_unsaved_batch") === "1";

      if (cachedTable) currentSupabaseTable = cachedTable;

      if (cachedStr) {
        const parsed = JSON.parse(cachedStr);
        if (Array.isArray(parsed) && parsed.length > 0) {
          currentLeads = parsed;
          currentQuery = cachedQuery || "Saved Leads";
          selectedStatusFilter = cachedFilter;
          const isAll = cachedNav === "all-leads" || currentQuery.startsWith("All Leads") || currentQuery.startsWith("Supabase");

          setView(window.innerWidth <= 768 ? "cards" : (cachedView || "table"));
          showScreen("leads", {
            crumb: isAll ? "Database" : "List",
            title: isAll ? "All Leads" : currentQuery,
            navKey: isAll ? "all-leads" : `list:${currentQuery}`,
          });
          resetPipelineTabUI(selectedStatusFilter);
          renderResults(currentLeads);
          if (hasUnsavedBatch) setRealtimeSyncStatus("unsaved");
          return { restored: true, isAll, cachedQuery };
        }
      }
    } catch (err) {
      console.warn("Could not restore cached leads:", err);
    }
    showScreen("discover", { crumb: "Workspace", title: "Discover Leads", navKey: "discover" });
    return { restored: false };
  }

  const bootState = restoreStateFromStorage();

  checkSupabaseStatus(false, currentSupabaseTable || null).then(async (statusData) => {
    await fetchSavedSearches();
    // Safely revalidate restored DB views ONLY if no unsaved batch is pending
    if (bootState.restored && !hasUnsavedBatch && statusData?.connected) {
      const tbl = currentSupabaseTable;
      const url = bootState.isAll
        ? `/api/supabase/leads?limit=500&table=${encodeURIComponent(tbl)}`
        : `/api/supabase/leads?limit=500&table=${encodeURIComponent(tbl)}&keyword=${encodeURIComponent(bootState.cachedQuery)}`;
      try {
        const r = await fetch(url);
        const d = await r.json();
        if (r.ok && Array.isArray(d.leads) && d.leads.length > 0 && !hasUnsavedBatch) {
          currentLeads = d.leads;
          saveActiveStateToStorage();
          renderResults(currentLeads);
        }
      } catch (_) {}
    }
  });
});
