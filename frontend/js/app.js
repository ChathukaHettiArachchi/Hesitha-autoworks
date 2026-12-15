(() => {
    const auth = window.AuthService.requireAuth();
    if (!auth) return;

    // Header elements
    document.getElementById("current-username").textContent = auth.username || "User";
    document.getElementById("logout-btn").addEventListener("click", () => {
        window.AuthService.logout();
    });

    // Navigation & Pages
    const navTabs = document.querySelectorAll(".nav-tab");
    const pageRecords = document.getElementById("page-records");
    const pageAdd = document.getElementById("page-add");

    // Records page elements
    const searchForm = document.getElementById("search-form");
    const searchInput = document.getElementById("search-input");
    const dateFilterInput = document.getElementById("date-filter");
    const clearFiltersBtn = document.getElementById("clear-filters-btn");
    const refreshBtn = document.getElementById("refresh-btn");
    const recordsTbody = document.getElementById("records-tbody");
    const recordsEmpty = document.getElementById("records-empty");
    const recordsEmptyText = document.getElementById("records-empty-text");
    const recordsError = document.getElementById("records-error");
    const paginationBar = document.getElementById("pagination-bar");
    const paginationInfo = document.getElementById("pagination-info");
    const pageIndicator = document.getElementById("page-indicator");
    const prevPageBtn = document.getElementById("prev-page-btn");
    const nextPageBtn = document.getElementById("next-page-btn");

    // Add page elements
    const addForm = document.getElementById("add-form");
    const vehicleNumberInput = document.getElementById("vehicle-number");
    const customerNameInput = document.getElementById("customer-name");
    const odometerReadingInput = document.getElementById("odometer-reading");
    const maintenanceDateInput = document.getElementById("maintenance-date");
    const maintenanceDescriptionInput = document.getElementById("maintenance-description");
    const redirectAfterSaveCheckbox = document.getElementById("redirect-after-save");
    const addSubmitBtn = document.getElementById("add-submit-btn");
    const addClearBtn = document.getElementById("add-clear-btn");
    const addSuccess = document.getElementById("add-success");
    const addError = document.getElementById("add-error");

    // Detail modal elements
    const detailModal = document.getElementById("detail-modal");
    const detailBackdrop = document.getElementById("detail-backdrop");
    const detailBackBtn = document.getElementById("detail-back-btn");
    const detailLoading = document.getElementById("detail-loading");
    const detailError = document.getElementById("detail-error");
    const detailContent = document.getElementById("detail-content");
    const detailRecordId = document.getElementById("detail-record-id");
    const detailVehicle = document.getElementById("detail-vehicle");
    const detailCustomer = document.getElementById("detail-customer");
    const detailOdometer = document.getElementById("detail-odometer");
    const detailDate = document.getElementById("detail-date");
    const detailCreated = document.getElementById("detail-created");
    const detailDescription = document.getElementById("detail-description");
    const historyCount = document.getElementById("history-count");
    const historyList = document.getElementById("history-list");

    const state = {
        currentPage: 1,
        pageSize: 15,
        totalPages: 0,
        searchQuery: "",
        dateFilter: ""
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
        pageRecords.classList.toggle("hidden", !isRecords);
        pageAdd.classList.toggle("hidden", isRecords);

        navTabs.forEach((tab) => {
            const active = tab.dataset.page === pageName;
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
        }
    }

    navTabs.forEach((tab) => {
        tab.addEventListener("click", () => switchPage(tab.dataset.page));
    });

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

            tr.append(tdVehicle, tdCustomer, tdOdometer, tdDate);

            tr.addEventListener("click", () => openDetailModal(item.id));
            tr.addEventListener("keydown", (e) => {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    openDetailModal(item.id);
                }
            });

            recordsTbody.appendChild(tr);
        });

        // Pagination
        const startItem = (pagedData.page - 1) * pagedData.pageSize + 1;
        const endItem = Math.min(pagedData.page * pagedData.pageSize, pagedData.totalCount);
        paginationInfo.textContent = `Showing ${startItem}-${endItem} of ${pagedData.totalCount} records`;
        pageIndicator.textContent = `Page ${pagedData.page} of ${Math.max(1, state.totalPages)}`;
        prevPageBtn.disabled = pagedData.page <= 1;
        nextPageBtn.disabled = pagedData.page >= state.totalPages;
        paginationBar.classList.remove("hidden");
    }

    searchForm.addEventListener("submit", (e) => {
        e.preventDefault();
        state.searchQuery = searchInput.value.trim();
        state.dateFilter = dateFilterInput.value;
        state.currentPage = 1;
        loadRecords();
    });

    clearFiltersBtn.addEventListener("click", () => {
        searchInput.value = "";
        dateFilterInput.value = "";
        state.searchQuery = "";
        state.dateFilter = "";
        state.currentPage = 1;
        loadRecords();
    });

    refreshBtn.addEventListener("click", () => {
        loadRecords();
    });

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

    // Detail Modal & Vehicle History
    async function openDetailModal(recordId) {
        detailModal.classList.remove("hidden");
        detailLoading.classList.remove("hidden");
        detailError.classList.add("hidden");
        detailContent.classList.add("hidden");
        detailRecordId.textContent = `Record #${recordId}`;

        try {
            const response = await window.AuthService.authFetch(`/api/maintenance/${recordId}`);
            const record = await response.json();
            if (!response.ok) {
                throw new Error(record.message || record.detail || "Failed to load maintenance record.");
            }

            detailVehicle.textContent = record.vehicleNumber;
            detailCustomer.textContent = record.customerName;
            detailOdometer.textContent = formatOdometer(record.odometerReading);
            detailDate.textContent = formatDate(record.maintenanceDate);
            detailCreated.textContent = formatDateTime(record.createdAt);
            detailDescription.textContent = record.maintenanceDescription;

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
                badge.className = isCurrent ? "text-blue-700 font-medium" : "text-gray-500";
                badge.textContent = isCurrent ? "Current Record" : visit.customerName;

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

    detailBackBtn.addEventListener("click", closeDetailModal);
    detailBackdrop.addEventListener("click", closeDetailModal);
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && !detailModal.classList.contains("hidden")) {
            closeDetailModal();
        }
    });

    // Add Maintenance Form
    function resetAddForm() {
        addForm.reset();
        maintenanceDateInput.value = getTodayDateString();
        clearFieldErrors();
    }

    function clearFieldErrors() {
        ["vehicle-number", "customer-name", "odometer-reading", "maintenance-date", "maintenance-description"].forEach((id) => {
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

    addClearBtn.addEventListener("click", () => {
        addSuccess.classList.add("hidden");
        addError.classList.add("hidden");
        resetAddForm();
    });

    addForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        clearFieldErrors();
        addSuccess.classList.add("hidden");
        addError.classList.add("hidden");

        const vehicleNumber = vehicleNumberInput.value.trim();
        const customerName = customerNameInput.value.trim();
        const odometerRaw = odometerReadingInput.value.trim();
        const odometerReading = odometerRaw === "" ? NaN : Number(odometerRaw);
        const maintenanceDate = maintenanceDateInput.value;
        const maintenanceDescription = maintenanceDescriptionInput.value.trim();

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
        if (maintenanceDescription.length < 3) {
            showFieldError("maintenance-description", "Maintenance description is required (at least 3 characters).");
            hasError = true;
        }

        if (hasError) return;

        addSubmitBtn.disabled = true;
        addSubmitBtn.textContent = "Saving...";

        try {
            const response = await window.AuthService.authFetch("/api/maintenance", {
                method: "POST",
                body: JSON.stringify({
                    vehicleNumber,
                    customerName,
                    odometerReading,
                    maintenanceDate,
                    maintenanceDescription
                })
            });

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(data.detail || data.message || "Failed to save maintenance record.");
            }

            resetAddForm();
            addSuccess.textContent = `Maintenance record for ${data.vehicleNumber} saved successfully.`;
            addSuccess.classList.remove("hidden");

            if (redirectAfterSaveCheckbox.checked) {
                state.currentPage = 1;
                switchPage("records");
            }
        } catch (err) {
            addError.textContent = err.message || "An error occurred while saving the maintenance record.";
            addError.classList.remove("hidden");
        } finally {
            addSubmitBtn.disabled = false;
            addSubmitBtn.textContent = "Submit Record";
        }
    });

    // Initialize default date and load records
    maintenanceDateInput.value = getTodayDateString();
    loadRecords();
})();
