(() => {
    const auth = window.AuthService.requireAuth();
    if (!auth) return;

    const CATEGORY_LABELS = {
        Labour: "Labour",
        Material: "Materials",
        ExternalService: "External Service"
    };

    // Header elements
    document.getElementById("current-username").textContent = auth.username || "User";
    document.getElementById("logout-btn").addEventListener("click", () => {
        window.AuthService.logout();
    });

    // Navigation & Pages
    const navTabs = document.querySelectorAll(".nav-tab");
    const pageRecords = document.getElementById("page-records");
    const pageAdd = document.getElementById("page-add");
    const pageReports = document.getElementById("page-reports");

    // Records page elements
    const searchForm = document.getElementById("search-form");
    const searchInput = document.getElementById("search-input");
    const dateFilterInput = document.getElementById("date-filter");
    const resetDateBtn = document.getElementById("reset-date-btn");
    const clearFiltersBtn = document.getElementById("clear-filters-btn");
    const refreshBtn = document.getElementById("refresh-btn");
    const openReportsBtn = document.getElementById("open-reports-btn");
    const recordsTbody = document.getElementById("records-tbody");
    const recordsEmpty = document.getElementById("records-empty");
    const recordsEmptyText = document.getElementById("records-empty-text");
    const recordsError = document.getElementById("records-error");
    const paginationBar = document.getElementById("pagination-bar");
    const paginationInfo = document.getElementById("pagination-info");
    const pageIndicator = document.getElementById("page-indicator");
    const prevPageBtn = document.getElementById("prev-page-btn");
    const nextPageBtn = document.getElementById("next-page-btn");

    // Add page (Step 1 & Step 2) elements
    const step1Form = document.getElementById("step1-form");
    const step2Form = document.getElementById("step2-form");
    const addStepSubtitle = document.getElementById("add-step-subtitle");
    const stepBadge1 = document.getElementById("step-badge-1");
    const stepBadge2 = document.getElementById("step-badge-2");

    const vehicleNumberInput = document.getElementById("vehicle-number");
    const customerNameInput = document.getElementById("customer-name");
    const odometerReadingInput = document.getElementById("odometer-reading");
    const maintenanceDateInput = document.getElementById("maintenance-date");
    const addClearBtn = document.getElementById("add-clear-btn");

    const summaryVehicle = document.getElementById("summary-vehicle");
    const summaryCustomer = document.getElementById("summary-customer");
    const summaryOdometer = document.getElementById("summary-odometer");
    const summaryDate = document.getElementById("summary-date");
    const backToStep1Btn = document.getElementById("back-to-step1-btn");
    const step2ResetBtn = document.getElementById("step2-reset-btn");
    const maintenanceNotesInput = document.getElementById("maintenance-notes");
    const addSubmitBtn = document.getElementById("add-submit-btn");

    const addSuccess = document.getElementById("add-success");
    const addError = document.getElementById("add-error");

    // Detail modal elements
    const detailModal = document.getElementById("detail-modal");
    const detailBackdrop = document.getElementById("detail-backdrop");
    const detailBackBtn = document.getElementById("detail-back-btn");
    const detailPrintBtn = document.getElementById("detail-print-btn");
    const detailLoading = document.getElementById("detail-loading");
    const detailError = document.getElementById("detail-error");
    const detailContent = document.getElementById("detail-content");
    const detailRecordId = document.getElementById("detail-record-id");
    const detailVehicle = document.getElementById("detail-vehicle");
    const detailCustomer = document.getElementById("detail-customer");
    const detailOdometer = document.getElementById("detail-odometer");
    const detailDate = document.getElementById("detail-date");
    const detailCreated = document.getElementById("detail-created");
    const detailTotal = document.getElementById("detail-total");
    const detailBillSection = document.getElementById("detail-bill-section");
    const detailBillItems = document.getElementById("detail-bill-items");
    const detailDescription = document.getElementById("detail-description");
    const historyCount = document.getElementById("history-count");
    const historyList = document.getElementById("history-list");

    // Print Bill modal elements
    const billModal = document.getElementById("bill-modal");
    const billModalBackdrop = document.getElementById("bill-modal-backdrop");
    const billPrintBtn = document.getElementById("bill-print-btn");
    const billCloseBtn = document.getElementById("bill-close-btn");
    const billInvoiceNo = document.getElementById("bill-invoice-no");
    const billDateLabel = document.getElementById("bill-date-label");
    const billVehicle = document.getElementById("bill-vehicle");
    const billCustomer = document.getElementById("bill-customer");
    const billOdometer = document.getElementById("bill-odometer");
    const billServiceDate = document.getElementById("bill-service-date");
    const billItemsTbody = document.getElementById("bill-items-tbody");
    const billSubLabour = document.getElementById("bill-sub-labour");
    const billSubMaterial = document.getElementById("bill-sub-material");
    const billSubExternal = document.getElementById("bill-sub-external");
    const billGrandTotal = document.getElementById("bill-modal-grand-total");
    const billNotesWrap = document.getElementById("bill-notes-wrap");
    const billNotesText = document.getElementById("bill-notes-text");

    // Reports page elements
    const reportsListView = document.getElementById("reports-list-view");
    const reportsDetailView = document.getElementById("reports-detail-view");
    const reportsBackRecordsBtn = document.getElementById("reports-back-records-btn");
    const reportsSearchInput = document.getElementById("reports-search-input");
    const reportsRefreshBtn = document.getElementById("reports-refresh-btn");
    const reportsError = document.getElementById("reports-error");
    const reportsTbody = document.getElementById("reports-tbody");
    const reportsEmpty = document.getElementById("reports-empty");
    const reportsEmptyText = document.getElementById("reports-empty-text");

    const reportBackListBtn = document.getElementById("report-back-list-btn");
    const reportPrintBtn = document.getElementById("report-print-btn");
    const reportDetailLoading = document.getElementById("report-detail-loading");
    const reportDetailError = document.getElementById("report-detail-error");
    const reportPrintable = document.getElementById("report-printable");
    const reportGeneratedDate = document.getElementById("report-generated-date");
    const reportTotalVisits = document.getElementById("report-total-visits");
    const reportVehicle = document.getElementById("report-vehicle");
    const reportCustomer = document.getElementById("report-customer");
    const reportVisitsCount = document.getElementById("report-visits-count");
    const reportGrandTotal = document.getElementById("report-grand-total");
    const reportVisitsContainer = document.getElementById("report-visits-container");

    const state = {
        currentPage: 1,
        pageSize: 15,
        totalPages: 0,
        searchQuery: "",
        dateFilter: "",
        activeDetailRecord: null,
        draftStep1: null
    };

    function getTodayDateString() {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, "0");
        const day = String(now.getDate()).padStart(2, "0");
        return `${year}-${month}-${day}`;
    }

    function formatOdometer(value) {
        if (value === null || value === undefined || value === "") return "-";
        const num = Number(value);
        if (Number.isNaN(num)) return "-";
        return `${num.toLocaleString()} km`;
    }

    function formatCurrency(amount) {
        const num = Number(amount || 0);
        return `LKR ${num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }

    function formatNumber(amount) {
        const num = Number(amount || 0);
        return num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }

    const BILL_GROUPS = [
        { key: "Labour", heading: "For Labour" },
        { key: "Material", heading: "For Materials" },
        { key: "ExternalService", heading: "For External Services" }
    ];

    function renderGroupedBillRows(tbodyEl, items, fallbackText) {
        const subtotals = { Labour: 0, Material: 0, ExternalService: 0 };
        tbodyEl.innerHTML = "";

        if (items.length === 0) {
            const tr = document.createElement("tr");
            const td = document.createElement("td");
            td.colSpan = 3;
            td.className = "py-3 px-3 text-gray-600";
            td.textContent = fallbackText || "Service Maintenance";
            tr.appendChild(td);
            tbodyEl.appendChild(tr);
            return subtotals;
        }

        BILL_GROUPS.forEach((group) => {
            const groupItems = items.filter((item) => item.category === group.key);
            if (groupItems.length === 0) return;

            const headerTr = document.createElement("tr");
            headerTr.className = "bg-gray-50";
            const headerTd = document.createElement("td");
            headerTd.colSpan = 3;
            headerTd.className = "py-2 px-3 font-semibold text-gray-800 uppercase tracking-wide text-[11px]";
            headerTd.textContent = group.heading;
            headerTr.appendChild(headerTd);
            tbodyEl.appendChild(headerTr);

            groupItems.forEach((item, idx) => {
                const amount = Number(item.amount || 0);
                subtotals[group.key] += amount;

                const tr = document.createElement("tr");

                const tdIdx = document.createElement("td");
                tdIdx.className = "py-2 px-3 text-gray-500";
                tdIdx.textContent = String(idx + 1);

                const tdDesc = document.createElement("td");
                tdDesc.className = "py-2 px-3 text-gray-900";
                tdDesc.textContent = item.description;

                const tdAmt = document.createElement("td");
                tdAmt.className = "py-2 px-3 text-right font-medium text-gray-900 whitespace-nowrap";
                tdAmt.textContent = formatNumber(amount);

                tr.append(tdIdx, tdDesc, tdAmt);
                tbodyEl.appendChild(tr);
            });
        });

        return subtotals;
    }

    function formatDate(dateValue) {
        if (!dateValue) return "-";
        const d = new Date(dateValue);
        if (Number.isNaN(d.getTime())) return String(dateValue).slice(0, 10);
        return d.toLocaleDateString(undefined, {
            year: "numeric",
            month: "short",
            day: "2-digit"
        });
    }

    function formatDateTime(dateValue) {
        if (!dateValue) return "-";
        const d = new Date(dateValue);
        if (Number.isNaN(d.getTime())) return String(dateValue);
        return d.toLocaleString(undefined, {
            year: "numeric",
            month: "short",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit"
        });
    }

    function switchPage(pageName) {
        const isRecords = pageName === "records";
        const isAdd = pageName === "add";
        const isReports = pageName === "reports";

        pageRecords.classList.toggle("hidden", !isRecords);
        pageAdd.classList.toggle("hidden", !isAdd);
        pageReports.classList.toggle("hidden", !isReports);

        navTabs.forEach((tab) => {
            const active = tab.dataset.page === pageName || (isReports && tab.dataset.page === "records");
            const titleEl = tab.querySelector("span:first-child");
            const badgeEl = tab.querySelector("span:last-child");

            if (active) {
                tab.classList.remove("border-gray-200", "bg-gray-50", "hover:bg-gray-100");
                tab.classList.add("border-blue-600", "bg-blue-50/50");
                titleEl.classList.remove("text-gray-900");
                titleEl.classList.add("text-blue-700");
                badgeEl.classList.remove("text-gray-500");
                badgeEl.classList.add("text-blue-600");
            } else {
                tab.classList.remove("border-blue-600", "bg-blue-50/50");
                tab.classList.add("border-gray-200", "bg-gray-50", "hover:bg-gray-100");
                titleEl.classList.remove("text-blue-700");
                titleEl.classList.add("text-gray-900");
                badgeEl.classList.remove("text-blue-600");
                badgeEl.classList.add("text-gray-500");
            }
        });

        if (isRecords) {
            loadRecords();
        } else if (isReports) {
            showReportsList();
            loadReportVehicles();
        }
    }

    navTabs.forEach((tab) => {
        tab.addEventListener("click", () => switchPage(tab.dataset.page));
    });

    // ---------------- PAGE 1: RECORDS ----------------
    async function loadRecords() {
        recordsError.classList.add("hidden");
        recordsTbody.innerHTML = "";
        recordsEmpty.classList.remove("hidden");
        recordsEmptyText.textContent = "Loading maintenance records...";
        paginationBar.classList.add("hidden");

        const params = new URLSearchParams({
            page: String(state.currentPage),
            pageSize: String(state.pageSize)
        });

        if (state.dateFilter) {
            params.set("date", state.dateFilter);
        }

        let endpoint = `/api/maintenance?${params.toString()}`;
        if (state.searchQuery) {
            params.set("query", state.searchQuery);
            endpoint = `/api/maintenance/search?${params.toString()}`;
        }

        try {
            const response = await window.AuthService.authFetch(endpoint);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.detail || data.message || "Failed to load maintenance records.");
            }

            renderRecordsTable(data);
        } catch (err) {
            recordsEmpty.classList.add("hidden");
            recordsError.textContent = err.message || "Unable to load maintenance records.";
            recordsError.classList.remove("hidden");
        }
    }

    function renderRecordsTable(pagedData) {
        const items = pagedData.items || [];
        state.totalPages = pagedData.totalPages || 0;

        if (items.length === 0) {
            recordsTbody.innerHTML = "";
            recordsEmpty.classList.remove("hidden");
            recordsEmptyText.textContent = state.searchQuery || state.dateFilter
                ? "No maintenance records match your search or date filter."
                : "No maintenance records available yet. Add a record to get started.";
            paginationBar.classList.add("hidden");
            return;
        }

        recordsEmpty.classList.add("hidden");
        recordsTbody.innerHTML = "";

        items.forEach((item) => {
            const tr = document.createElement("tr");
            tr.className = "hover:bg-blue-50/40 cursor-pointer transition-colors";
            tr.tabIndex = 0;

            const tdVehicle = document.createElement("td");
            tdVehicle.className = "px-4 py-3 font-medium text-blue-700 whitespace-nowrap";
            tdVehicle.textContent = item.vehicleNumber;

            const tdCustomer = document.createElement("td");
            tdCustomer.className = "px-4 py-3 text-gray-900";
            tdCustomer.textContent = item.customerName;

            const tdOdometer = document.createElement("td");
            tdOdometer.className = "px-4 py-3 text-gray-700 whitespace-nowrap";
            tdOdometer.textContent = formatOdometer(item.odometerReading);

            const tdDate = document.createElement("td");
            tdDate.className = "px-4 py-3 text-gray-600 whitespace-nowrap";
            tdDate.textContent = formatDate(item.maintenanceDate);

            const tdTotal = document.createElement("td");
            tdTotal.className = "px-4 py-3 text-right font-medium text-gray-900 whitespace-nowrap";
            tdTotal.textContent = formatCurrency(item.totalAmount);

            tr.append(tdVehicle, tdCustomer, tdOdometer, tdDate, tdTotal);

            tr.addEventListener("click", () => openDetailModal(item.id));
            tr.addEventListener("keydown", (e) => {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    openDetailModal(item.id);
                }
            });

            recordsTbody.appendChild(tr);
        });

        const startItem = (pagedData.page - 1) * pagedData.pageSize + 1;
        const endItem = Math.min(pagedData.page * pagedData.pageSize, pagedData.totalCount);
        paginationInfo.textContent = `Showing ${startItem}-${endItem} of ${pagedData.totalCount} records`;
        pageIndicator.textContent = `Page ${pagedData.page} of ${Math.max(1, state.totalPages)}`;
        prevPageBtn.disabled = pagedData.page <= 1;
        nextPageBtn.disabled = pagedData.page >= state.totalPages;
        paginationBar.classList.remove("hidden");
    }

    let searchDebounceTimer = null;

    function updateResetDateButton() {
        resetDateBtn.disabled = !dateFilterInput.value;
    }

    function applyFiltersAndLoad() {
        state.searchQuery = searchInput.value.trim();
        state.dateFilter = dateFilterInput.value;
        state.currentPage = 1;
        updateResetDateButton();
        loadRecords();
    }

    searchForm.addEventListener("submit", (e) => {
        e.preventDefault();
        clearTimeout(searchDebounceTimer);
        applyFiltersAndLoad();
    });

    searchInput.addEventListener("input", () => {
        clearTimeout(searchDebounceTimer);
        searchDebounceTimer = setTimeout(() => {
            applyFiltersAndLoad();
        }, 300);
    });

    dateFilterInput.addEventListener("change", () => {
        clearTimeout(searchDebounceTimer);
        applyFiltersAndLoad();
    });

    resetDateBtn.addEventListener("click", () => {
        if (!dateFilterInput.value) return;
        dateFilterInput.value = "";
        applyFiltersAndLoad();
    });

    clearFiltersBtn.addEventListener("click", () => {
        clearTimeout(searchDebounceTimer);
        searchInput.value = "";
        dateFilterInput.value = "";
        applyFiltersAndLoad();
    });

    refreshBtn.addEventListener("click", () => loadRecords());

    prevPageBtn.addEventListener("click", () => {
        if (state.currentPage > 1) {
            state.currentPage -= 1;
            loadRecords();
        }
    });

    nextPageBtn.addEventListener("click", () => {
        if (state.currentPage < state.totalPages) {
            state.currentPage += 1;
            loadRecords();
        }
    });

    // ---------------- DETAIL MODAL ----------------
    async function openDetailModal(recordId) {
        detailModal.classList.remove("hidden");
        detailLoading.classList.remove("hidden");
        detailError.classList.add("hidden");
        detailContent.classList.add("hidden");
        detailPrintBtn.classList.add("hidden");
        detailRecordId.textContent = `Record #${recordId}`;
        state.activeDetailRecord = null;

        try {
            const response = await window.AuthService.authFetch(`/api/maintenance/${recordId}`);
            const record = await response.json();
            if (!response.ok) {
                throw new Error(record.message || record.detail || "Failed to load maintenance record.");
            }

            state.activeDetailRecord = record;
            detailVehicle.textContent = record.vehicleNumber;
            detailCustomer.textContent = record.customerName;
            detailOdometer.textContent = formatOdometer(record.odometerReading);
            detailDate.textContent = formatDate(record.maintenanceDate);
            detailCreated.textContent = formatDateTime(record.createdAt);
            detailTotal.textContent = formatCurrency(record.totalAmount);
            detailDescription.textContent = record.maintenanceDescription;

            const billItems = record.billItems || [];
            if (billItems.length > 0) {
                renderGroupedBillRows(detailBillItems, billItems, record.maintenanceDescription);
                detailBillSection.classList.remove("hidden");
            } else {
                detailBillSection.classList.add("hidden");
            }

            detailPrintBtn.classList.remove("hidden");
            detailLoading.classList.add("hidden");
            detailContent.classList.remove("hidden");

            await loadVehicleHistory(record.vehicleNumber, record.id);
        } catch (err) {
            detailLoading.classList.add("hidden");
            detailError.textContent = err.message || "Unable to load maintenance details.";
            detailError.classList.remove("hidden");
        }
    }

    async function loadVehicleHistory(vehicleNumber, activeRecordId) {
        historyList.innerHTML = `<p class="text-xs text-gray-500">Loading vehicle history...</p>`;
        historyCount.textContent = "";

        try {
            const encoded = encodeURIComponent(vehicleNumber);
            const response = await window.AuthService.authFetch(`/api/maintenance/vehicle/${encoded}`);
            const history = await response.json();

            if (!response.ok) {
                throw new Error("Unable to load vehicle history.");
            }

            historyCount.textContent = `${history.length} ${history.length === 1 ? "visit" : "visits"}`;
            historyList.innerHTML = "";

            history.forEach((visit) => {
                const isCurrent = visit.id === activeRecordId;
                const row = document.createElement("button");
                row.type = "button";
                row.className = isCurrent
                    ? "w-full text-left rounded-md border border-blue-600 bg-blue-50/50 p-3"
                    : "w-full text-left rounded-md border border-gray-200 bg-white p-3 hover:bg-gray-50";

                const top = document.createElement("div");
                top.className = "flex items-center justify-between text-xs mb-1";

                const dateSpan = document.createElement("span");
                dateSpan.className = "font-semibold text-gray-900";
                dateSpan.textContent = `${formatDate(visit.maintenanceDate)} • ${formatOdometer(visit.odometerReading)}`;

                const badge = document.createElement("span");
                badge.className = isCurrent ? "text-blue-700 font-medium" : "text-gray-600 font-medium";
                badge.textContent = isCurrent
                    ? `Current • ${formatCurrency(visit.totalAmount)}`
                    : `${visit.customerName} • ${formatCurrency(visit.totalAmount)}`;

                top.append(dateSpan, badge);

                const desc = document.createElement("p");
                desc.className = "text-xs text-gray-600 line-clamp-2 whitespace-pre-wrap";
                desc.textContent = visit.maintenanceDescription;

                row.append(top, desc);

                if (!isCurrent) {
                    row.addEventListener("click", () => openDetailModal(visit.id));
                }

                historyList.appendChild(row);
            });
        } catch {
            historyList.innerHTML = `<p class="text-xs text-red-600">Could not load vehicle history.</p>`;
        }
    }

    function closeDetailModal() {
        detailModal.classList.add("hidden");
    }

    detailPrintBtn.addEventListener("click", () => {
        if (state.activeDetailRecord) {
            openBillModal(state.activeDetailRecord);
        }
    });
    detailBackBtn.addEventListener("click", closeDetailModal);
    detailBackdrop.addEventListener("click", closeDetailModal);

    // ---------------- PAGE 2: TWO-STEP ADD & BILL BUILDER ----------------
    function clearFieldErrors() {
        ["vehicle-number", "customer-name", "odometer-reading", "maintenance-date"].forEach((id) => {
            const errEl = document.getElementById(`err-${id}`);
            if (errEl) {
                errEl.textContent = "";
                errEl.classList.add("hidden");
            }
        });
    }

    function showFieldError(fieldId, message) {
        const errEl = document.getElementById(`err-${fieldId}`);
        if (errEl) {
            errEl.textContent = message;
            errEl.classList.remove("hidden");
        }
    }

    function setAddStep(step) {
        const isStep1 = step === 1;
        step1Form.classList.toggle("hidden", !isStep1);
        step2Form.classList.toggle("hidden", isStep1);

        addStepSubtitle.textContent = isStep1
            ? "Step 1 of 2: Enter vehicle and visit details, then click Create Bill."
            : "Step 2 of 2: Add labour, materials, and external service charges, then submit.";

        if (isStep1) {
            stepBadge1.className = "rounded-full bg-blue-600 text-white px-3 py-1";
            stepBadge2.className = "rounded-full bg-gray-100 text-gray-600 border border-gray-200 px-3 py-1";
        } else {
            stepBadge1.className = "rounded-full bg-blue-50 text-blue-700 border border-blue-200 px-3 py-1";
            stepBadge2.className = "rounded-full bg-blue-600 text-white px-3 py-1";
        }
    }

    function createBillRow(category, placeholder) {
        const container = document.getElementById(`items-${category}`);
        const row = document.createElement("div");
        row.className = "bill-item-row grid grid-cols-1 sm:grid-cols-12 gap-2 items-center";
        row.dataset.category = category;

        const descInput = document.createElement("input");
        descInput.type = "text";
        descInput.maxLength = 300;
        descInput.placeholder = placeholder;
        descInput.className = "bill-desc sm:col-span-8 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600";

        const amountInput = document.createElement("input");
        amountInput.type = "number";
        amountInput.min = "0";
        amountInput.step = "0.01";
        amountInput.placeholder = "0.00";
        amountInput.className = "bill-amount sm:col-span-3 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-right text-gray-900 placeholder-gray-400 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600";

        const removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.title = "Remove item";
        removeBtn.textContent = "Remove";
        removeBtn.className = "sm:col-span-1 rounded-md border border-gray-200 bg-gray-50 px-2.5 py-2 text-xs font-medium text-gray-600 hover:bg-red-50 hover:text-red-600 hover:border-red-200";

        amountInput.addEventListener("input", recalculateTotals);
        removeBtn.addEventListener("click", () => {
            row.remove();
            recalculateTotals();
        });

        row.append(descInput, amountInput, removeBtn);
        container.appendChild(row);
    }

    function getCategoryPlaceholder(category) {
        if (category === "Labour") return "e.g. Engine oil & filter service";
        if (category === "Material") return "e.g. Engine oil 4L / Oil filter";
        return "e.g. Radiator cleaning / Lathe workshop charges";
    }

    function seedDefaultBillRows() {
        ["Labour", "Material", "ExternalService"].forEach((cat) => {
            document.getElementById(`items-${cat}`).innerHTML = "";
            createBillRow(cat, getCategoryPlaceholder(cat));
        });
        recalculateTotals();
    }

    function recalculateTotals() {
        const subtotals = { Labour: 0, Material: 0, ExternalService: 0 };

        document.querySelectorAll(".bill-item-row").forEach((row) => {
            const cat = row.dataset.category;
            const val = parseFloat(row.querySelector(".bill-amount").value);
            if (!Number.isNaN(val) && val >= 0) {
                subtotals[cat] += val;
            }
        });

        document.getElementById("subtotal-Labour").textContent = formatCurrency(subtotals.Labour);
        document.getElementById("subtotal-Material").textContent = formatCurrency(subtotals.Material);
        document.getElementById("subtotal-ExternalService").textContent = formatCurrency(subtotals.ExternalService);

        const grandTotal = subtotals.Labour + subtotals.Material + subtotals.ExternalService;
        document.getElementById("bill-grand-total").textContent = formatCurrency(grandTotal);
    }

    document.querySelectorAll(".add-item-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            const cat = btn.dataset.addCategory;
            createBillRow(cat, getCategoryPlaceholder(cat));
        });
    });

    function resetAllAddForms() {
        step1Form.reset();
        step2Form.reset();
        maintenanceDateInput.value = getTodayDateString();
        state.draftStep1 = null;
        clearFieldErrors();
        seedDefaultBillRows();
        setAddStep(1);
    }

    addClearBtn.addEventListener("click", () => {
        addSuccess.classList.add("hidden");
        addError.classList.add("hidden");
        resetAllAddForms();
    });

    step2ResetBtn.addEventListener("click", () => {
        addSuccess.classList.add("hidden");
        addError.classList.add("hidden");
        resetAllAddForms();
    });

    backToStep1Btn.addEventListener("click", () => {
        addError.classList.add("hidden");
        setAddStep(1);
    });

    step1Form.addEventListener("submit", (e) => {
        e.preventDefault();
        clearFieldErrors();
        addSuccess.classList.add("hidden");
        addError.classList.add("hidden");

        const vehicleNumber = vehicleNumberInput.value.trim();
        const customerName = customerNameInput.value.trim();
        const odometerRaw = odometerReadingInput.value.trim();
        const odometerReading = odometerRaw === "" ? NaN : Number(odometerRaw);
        const maintenanceDate = maintenanceDateInput.value;

        let hasError = false;
        if (vehicleNumber.length < 2) {
            showFieldError("vehicle-number", "Vehicle number is required (at least 2 characters).");
            hasError = true;
        }
        if (customerName.length < 2) {
            showFieldError("customer-name", "Customer name is required (at least 2 characters).");
            hasError = true;
        }
        if (odometerRaw === "" || !Number.isInteger(odometerReading) || odometerReading < 0) {
            showFieldError("odometer-reading", "Odometer reading is required and must be a whole number (0 or greater).");
            hasError = true;
        }
        if (!maintenanceDate) {
            showFieldError("maintenance-date", "Maintenance date is required.");
            hasError = true;
        }

        if (hasError) return;

        state.draftStep1 = {
            vehicleNumber,
            customerName,
            odometerReading,
            maintenanceDate
        };

        summaryVehicle.textContent = vehicleNumber.toUpperCase();
        summaryCustomer.textContent = customerName;
        summaryOdometer.textContent = formatOdometer(odometerReading);
        summaryDate.textContent = formatDate(maintenanceDate);

        setAddStep(2);
    });

    step2Form.addEventListener("submit", async (e) => {
        e.preventDefault();
        addSuccess.classList.add("hidden");
        addError.classList.add("hidden");

        if (!state.draftStep1) {
            setAddStep(1);
            return;
        }

        const billItems = [];
        let validationError = "";

        document.querySelectorAll(".bill-item-row").forEach((row) => {
            const category = row.dataset.category;
            const description = row.querySelector(".bill-desc").value.trim();
            const amountRaw = row.querySelector(".bill-amount").value.trim();

            if (!description && !amountRaw) {
                return; // ignore completely blank rows
            }
            if (!description) {
                validationError = "Please enter a description for every bill item with an amount.";
                return;
            }
            const amount = amountRaw === "" ? 0 : Number(amountRaw);
            if (Number.isNaN(amount) || amount < 0) {
                validationError = "All bill item amounts must be 0 or greater.";
                return;
            }

            billItems.push({ category, description, amount });
        });

        if (validationError) {
            addError.textContent = validationError;
            addError.classList.remove("hidden");
            return;
        }

        if (billItems.length === 0) {
            addError.textContent = "Please add at least one labour, material, or external service item.";
            addError.classList.remove("hidden");
            return;
        }

        addSubmitBtn.disabled = true;
        addSubmitBtn.textContent = "Saving Record...";

        try {
            const response = await window.AuthService.authFetch("/api/maintenance", {
                method: "POST",
                body: JSON.stringify({
                    ...state.draftStep1,
                    maintenanceDescription: maintenanceNotesInput.value.trim(),
                    billItems
                })
            });

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(data.detail || data.message || "Failed to save maintenance record.");
            }

            resetAllAddForms();
            addSuccess.textContent = `Maintenance record & bill for ${data.vehicleNumber} saved successfully.`;
            addSuccess.classList.remove("hidden");

            openBillModal(data);
        } catch (err) {
            addError.textContent = err.message || "An error occurred while saving the maintenance record.";
            addError.classList.remove("hidden");
        } finally {
            addSubmitBtn.disabled = false;
            addSubmitBtn.textContent = "Submit & Save Record";
        }
    });

    // ---------------- PRINT BILL MODAL ----------------
    function openBillModal(record) {
        const billNo = `HAW-${String(record.id).padStart(5, "0")}`;
        billInvoiceNo.textContent = `Bill #${billNo}`;
        billDateLabel.textContent = `Issued: ${formatDateTime(record.createdAt)}`;
        billVehicle.textContent = record.vehicleNumber;
        billCustomer.textContent = record.customerName;
        billOdometer.textContent = formatOdometer(record.odometerReading);
        billServiceDate.textContent = formatDate(record.maintenanceDate);

        const items = record.billItems || [];
        const subtotals = renderGroupedBillRows(billItemsTbody, items, record.maintenanceDescription);

        const computedTotal = subtotals.Labour + subtotals.Material + subtotals.ExternalService;
        const grandTotal = items.length > 0 ? computedTotal : Number(record.totalAmount || 0);

        billSubLabour.textContent = formatNumber(subtotals.Labour);
        billSubMaterial.textContent = formatNumber(subtotals.Material);
        billSubExternal.textContent = formatNumber(subtotals.ExternalService);
        billGrandTotal.textContent = formatCurrency(grandTotal);

        const notesMatch = (record.maintenanceDescription || "").match(/Notes:\s*([\s\S]*)$/i);
        if (notesMatch && notesMatch[1].trim()) {
            billNotesText.textContent = notesMatch[1].trim();
            billNotesWrap.classList.remove("hidden");
        } else {
            billNotesWrap.classList.add("hidden");
        }

        billModal.classList.remove("hidden");
    }

    function closeBillModal() {
        billModal.classList.add("hidden");
    }

    billPrintBtn.addEventListener("click", () => {
        document.body.classList.remove("printing-report");
        window.print();
    });
    billCloseBtn.addEventListener("click", closeBillModal);
    billModalBackdrop.addEventListener("click", closeBillModal);

    // ---------------- PAGE 3: REPORTS ----------------
    let reportsSearchTimer = null;

    function showReportsList() {
        reportsListView.classList.remove("hidden");
        reportsDetailView.classList.add("hidden");
    }

    function showReportsDetail() {
        reportsListView.classList.add("hidden");
        reportsDetailView.classList.remove("hidden");
    }

    async function loadReportVehicles() {
        reportsError.classList.add("hidden");
        reportsTbody.innerHTML = "";
        reportsEmpty.classList.remove("hidden");
        reportsEmptyText.textContent = "Loading vehicles...";

        const q = reportsSearchInput.value.trim();
        const url = q
            ? `/api/maintenance/vehicles?query=${encodeURIComponent(q)}`
            : "/api/maintenance/vehicles";

        try {
            const response = await window.AuthService.authFetch(url);
            const vehicles = await response.json();
            if (!response.ok) {
                throw new Error(vehicles.detail || vehicles.message || "Failed to load vehicle list.");
            }

            if (!vehicles || vehicles.length === 0) {
                reportsEmpty.classList.remove("hidden");
                reportsEmptyText.textContent = q
                    ? "No vehicles match your search."
                    : "No maintenance records available yet.";
                return;
            }

            reportsEmpty.classList.add("hidden");
            reportsTbody.innerHTML = "";

            vehicles.forEach((v) => {
                const tr = document.createElement("tr");
                tr.className = "hover:bg-blue-50/40 cursor-pointer transition-colors";
                tr.tabIndex = 0;

                const tdVeh = document.createElement("td");
                tdVeh.className = "px-4 py-3 font-medium text-blue-700 whitespace-nowrap";
                tdVeh.textContent = v.vehicleNumber;

                const tdCust = document.createElement("td");
                tdCust.className = "px-4 py-3 text-gray-900";
                tdCust.textContent = v.customerName;

                const tdDate = document.createElement("td");
                tdDate.className = "px-4 py-3 text-gray-600 whitespace-nowrap";
                tdDate.textContent = formatDate(v.lastMaintenanceDate);

                const tdCount = document.createElement("td");
                tdCount.className = "px-4 py-3 text-center text-gray-700 font-medium";
                tdCount.textContent = String(v.totalVisits);

                const tdTotal = document.createElement("td");
                tdTotal.className = "px-4 py-3 text-right font-medium text-gray-900 whitespace-nowrap";
                tdTotal.textContent = formatCurrency(v.totalSpent);

                tr.append(tdVeh, tdCust, tdDate, tdCount, tdTotal);
                tr.addEventListener("click", () => openVehicleReport(v.vehicleNumber));
                tr.addEventListener("keydown", (e) => {
                    if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        openVehicleReport(v.vehicleNumber);
                    }
                });

                reportsTbody.appendChild(tr);
            });
        } catch (err) {
            reportsEmpty.classList.add("hidden");
            reportsError.textContent = err.message || "Unable to load vehicles.";
            reportsError.classList.remove("hidden");
        }
    }

    async function openVehicleReport(vehicleNumber) {
        showReportsDetail();
        reportDetailLoading.classList.remove("hidden");
        reportDetailError.classList.add("hidden");
        reportPrintable.classList.add("hidden");
        reportVisitsContainer.innerHTML = "";

        try {
            const response = await window.AuthService.authFetch(
                `/api/maintenance/vehicle/${encodeURIComponent(vehicleNumber)}`
            );
            const visits = await response.json();
            if (!response.ok) {
                throw new Error(visits.detail || visits.message || "Failed to load vehicle report.");
            }

            if (!visits || visits.length === 0) {
                throw new Error("No maintenance records found for this vehicle.");
            }

            const latest = visits[0];
            const cumulativeTotal = visits.reduce((sum, v) => sum + Number(v.totalAmount || 0), 0);

            reportGeneratedDate.textContent = `Generated: ${formatDateTime(new Date().toISOString())}`;
            reportTotalVisits.textContent = `Total Visits: ${visits.length}`;
            reportVehicle.textContent = latest.vehicleNumber;
            reportCustomer.textContent = latest.customerName;
            reportVisitsCount.textContent = String(visits.length);
            reportGrandTotal.textContent = formatCurrency(cumulativeTotal);

            visits.forEach((visit, index) => {
                const visitNumber = visits.length - index;
                const card = document.createElement("div");
                card.className = "report-visit-card border border-gray-300 rounded-lg overflow-hidden bg-white";

                // Visit Header
                const header = document.createElement("div");
                header.className = "bg-gray-50 border-b border-gray-200 px-5 py-3.5 flex flex-wrap items-center justify-between gap-2";

                const left = document.createElement("div");
                left.className = "flex flex-wrap items-center gap-3 text-sm";

                const title = document.createElement("span");
                title.className = "font-semibold text-gray-900";
                title.textContent = `Visit #${visitNumber} — ${formatDate(visit.maintenanceDate)}`;

                const billRef = document.createElement("span");
                billRef.className = "text-xs text-gray-500";
                billRef.textContent = `Bill #HAW-${String(visit.id).padStart(5, "0")}`;

                const odo = document.createElement("span");
                odo.className = "text-xs font-medium text-gray-700 bg-white border border-gray-200 rounded px-2 py-0.5";
                odo.textContent = `Odometer: ${formatOdometer(visit.odometerReading)}`;

                left.append(title, billRef, odo);

                const right = document.createElement("span");
                right.className = "text-sm font-semibold text-blue-700";
                right.textContent = formatCurrency(visit.totalAmount);

                header.append(left, right);
                card.appendChild(header);

                // Visit Body
                const body = document.createElement("div");
                body.className = "p-5 space-y-4";

                const items = visit.billItems || [];
                const table = document.createElement("table");
                table.className = "w-full border-collapse text-xs";
                table.innerHTML = `
                    <thead>
                        <tr class="border-b border-gray-300 text-left text-gray-600">
                            <th class="py-2 px-3 font-semibold w-10">#</th>
                            <th class="py-2 px-3 font-semibold">Description</th>
                            <th class="py-2 px-3 font-semibold text-right w-32">Amount (LKR)</th>
                        </tr>
                    </thead>
                `;
                const tbody = document.createElement("tbody");
                tbody.className = "divide-y divide-gray-200";
                const subtotals = renderGroupedBillRows(tbody, items, visit.maintenanceDescription);
                table.appendChild(tbody);
                body.appendChild(table);

                // Visit Subtotals & Notes
                const footer = document.createElement("div");
                footer.className = "pt-3 border-t border-gray-200 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 text-xs";

                const notesDiv = document.createElement("div");
                notesDiv.className = "text-gray-600 flex-1";
                const notesMatch = (visit.maintenanceDescription || "").match(/Notes:\s*([\s\S]*)$/i);
                if (notesMatch && notesMatch[1].trim()) {
                    const label = document.createElement("strong");
                    label.className = "text-gray-800 block mb-0.5";
                    label.textContent = "Notes / Remarks:";
                    const text = document.createElement("span");
                    text.className = "whitespace-pre-wrap";
                    text.textContent = notesMatch[1].trim();
                    notesDiv.append(label, text);
                } else {
                    notesDiv.textContent = `Customer: ${visit.customerName}`;
                }

                const totalsDiv = document.createElement("div");
                totalsDiv.className = "sm:w-56 space-y-1";
                const visitTotal = items.length > 0
                    ? subtotals.Labour + subtotals.Material + subtotals.ExternalService
                    : Number(visit.totalAmount || 0);

                totalsDiv.innerHTML = `
                    <div class="flex justify-between text-gray-600"><span>Labour</span><span>${formatNumber(subtotals.Labour)}</span></div>
                    <div class="flex justify-between text-gray-600"><span>Materials</span><span>${formatNumber(subtotals.Material)}</span></div>
                    <div class="flex justify-between text-gray-600"><span>External Services</span><span>${formatNumber(subtotals.ExternalService)}</span></div>
                    <div class="flex justify-between border-t border-gray-300 pt-1.5 font-semibold text-gray-900"><span>Visit Total</span><span>${formatCurrency(visitTotal)}</span></div>
                `;

                footer.append(notesDiv, totalsDiv);
                body.appendChild(footer);
                card.appendChild(body);
                reportVisitsContainer.appendChild(card);
            });

            reportDetailLoading.classList.add("hidden");
            reportPrintable.classList.remove("hidden");
        } catch (err) {
            reportDetailLoading.classList.add("hidden");
            reportDetailError.textContent = err.message || "Unable to load vehicle report.";
            reportDetailError.classList.remove("hidden");
        }
    }

    openReportsBtn.addEventListener("click", () => switchPage("reports"));
    reportsBackRecordsBtn.addEventListener("click", () => switchPage("records"));
    reportBackListBtn.addEventListener("click", () => showReportsList());
    reportsRefreshBtn.addEventListener("click", () => loadReportVehicles());

    reportsSearchInput.addEventListener("input", () => {
        clearTimeout(reportsSearchTimer);
        reportsSearchTimer = setTimeout(() => {
            loadReportVehicles();
        }, 300);
    });

    reportPrintBtn.addEventListener("click", () => {
        document.body.classList.add("printing-report");
        window.print();
    });

    window.addEventListener("afterprint", () => {
        document.body.classList.remove("printing-report");
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
            if (!billModal.classList.contains("hidden")) {
                closeBillModal();
            } else if (!detailModal.classList.contains("hidden")) {
                closeDetailModal();
            }
        }
    });

    // Initialize defaults
    updateResetDateButton();
    resetAllAddForms();
    loadRecords();
})();
