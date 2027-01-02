// ==========================================
// FILESURE - COMPANY INTELLIGENCE
// ==========================================


// 1. LOAD AND VALIDATE COMPANY DATA

async function loadCompanyData() {
    try {
        const response = await fetch("data/filings.json");

        if (!response.ok) {
            throw new Error(
                "Unable to retrieve company data. Please check the JSON file."
            );
        }

        const data = await response.json();

        validateData(data);

        document.getElementById("companyName").textContent =
            data.company;

        document.getElementById("companyNote").textContent =
            data.note || "Company filing information.";

        if (data.filings.length === 0) {
            showEmptyState();
            return;
        }

        showFinancials(data.filings);
        showTimeline(data.filings);
        showIssues(data.filings);

    } catch (error) {
        console.error("FileSure loading error:", error);

        showError(error.message);
    }
}


// 2. VALIDATE JSON STRUCTURE

function validateData(data) {

    if (!data || typeof data !== "object" || Array.isArray(data)) {
        throw new Error("Invalid JSON structure.");
    }

    if (
        typeof data.company !== "string" ||
        !data.company.trim()
    ) {
        throw new Error("Company name is missing or invalid.");
    }

    if (!Array.isArray(data.filings)) {
        throw new Error("The filings field must be an array.");
    }

    data.filings.forEach((item, index) => {

        if (!item || typeof item !== "object" || Array.isArray(item)) {
            throw new Error(
                `Invalid filing record at position ${index + 1}.`
            );
        }

        if (
            typeof item.form !== "string" ||
            typeof item.id !== "string"
        ) {
            throw new Error(
                `Filing ${index + 1} has an invalid ID or form.`
            );
        }

        if (typeof item.filed !== "string" || !parseFilingDate(item.filed)) {
            throw new Error(
                `Filing ${item.id} has an invalid filing date.`
            );
        }
    });
}


// 3. DISPLAY ERROR MESSAGE

function showError(message) {

    document.getElementById("companyName").textContent =
        "Unable to load company data";

    document.getElementById("companyNote").textContent =
        message;

    const sections = [
        "financialsChart",
        "timelineContent",
        "issues"
    ];

    sections.forEach(id => {

        const element = document.getElementById(id);

        element.replaceChildren();

        const messageElement = document.createElement("div");

        messageElement.className = "message error-message";

        messageElement.textContent = message;

        element.appendChild(messageElement);
    });

    document.getElementById("latestRevenue").textContent = "--";
    document.getElementById("latestProfit").textContent = "--";
    document.getElementById("recordCount").textContent = "--";
}


// 4. HANDLE EMPTY DATA

function showEmptyState() {

    document.getElementById("companyName").textContent =
        "No company filings available";

    document.getElementById("companyNote").textContent =
        "The supplied dataset does not contain any filing records.";

    document.getElementById("latestRevenue").textContent = "--";
    document.getElementById("latestProfit").textContent = "--";
    document.getElementById("recordCount").textContent = "0";

    [
        "financialsChart",
        "timelineContent",
        "issues"
    ].forEach(id => {

        const element = document.getElementById(id);

        element.replaceChildren();

        const message = document.createElement("div");

        message.className = "message";

        message.textContent = "No records are available.";

        element.appendChild(message);
    });
}


// 5. CONVERT FINANCIAL VALUES INTO LAKHS

function convertToLakhs(value, unit) {

    if (typeof value !== "number" || !Number.isFinite(value)) {
        return null;
    }

    if (unit === "rupees") {
        return value / 100000;
    }

    if (unit === "crores") {
        return value * 100;
    }

    if (unit === "lakhs") {
        return value;
    }

    return null;
}


// 6. GET FINANCIAL RECORDS

function getFinancialRecords(filings) {

    const accounts = filings.filter(item =>
        item.form === "Accounts" && item.financial_year
    );

    const yearRecords = {};

    accounts.forEach(item => {

        const year = item.financial_year;

        if (
            !yearRecords[year] ||
            item.note === "Revised"
        ) {
            yearRecords[year] = item;
        }
    });

    return Object.values(yearRecords)
        .map(item => ({

            year: item.financial_year,

            revenue: convertToLakhs(
                item.revenue,
                item.unit
            ),

            profit: convertToLakhs(
                item.profit,
                item.unit
            ),

            revised: item.note === "Revised"

        }))
        .sort((a, b) => a.year.localeCompare(b.year));
}


// 7. DISPLAY FINANCIAL INFORMATION

function showFinancials(filings) {

    const container =
        document.getElementById("financialsChart");

    container.replaceChildren();

    const records = getFinancialRecords(filings);

    const validRecords = records.filter(item =>
        item.revenue !== null &&
        item.profit !== null
    );

    if (records.length === 0) {

        container.textContent =
            "No financial records are available.";

        return;
    }

    if (validRecords.length === 0) {

        container.textContent =
            "Financial records were found, but their values or units are invalid.";

        return;
    }

    const latest = validRecords[validRecords.length - 1];

    document.getElementById("latestRevenue").textContent =
        "₹" + latest.revenue.toFixed(1) + " L";

    document.getElementById("latestProfit").textContent =
        "₹" + latest.profit.toFixed(1) + " L";

    document.getElementById("recordCount").textContent =
        validRecords.length;

    const maxRevenue = Math.max(
        ...validRecords.map(item => Math.max(0, item.revenue))
    );

    validRecords.forEach(item => {

        const row = document.createElement("article");

        row.className = "financial-row";

        const top = document.createElement("div");

        top.className = "financial-top";

        const year = document.createElement("strong");

        year.textContent = item.year;

        top.appendChild(year);

        if (item.revised) {

            const badge = document.createElement("span");

            badge.className = "status-label";

            badge.textContent = "Revised filing";

            top.appendChild(badge);
        }

        const values = document.createElement("div");

        values.className = "financial-values";

        // Revenue section

        const revenueSection = document.createElement("div");

        const revenueLabel = document.createElement("p");

        revenueLabel.className = "metric-label";

        revenueLabel.textContent = "Revenue";

        const revenueValue = document.createElement("p");

        revenueValue.className = "metric-value";

        revenueValue.textContent =
            "₹" + item.revenue.toFixed(2) + " lakh";

        const bar = document.createElement("div");

        bar.className = "bar";

        const fill = document.createElement("span");

        const width = maxRevenue > 0
            ? Math.max(1, (item.revenue / maxRevenue) * 100)
            : 0;

        fill.style.width = width + "%";

        bar.appendChild(fill);

        revenueSection.append(
            revenueLabel,
            revenueValue,
            bar
        );

        // Profit section

        const profitSection = document.createElement("div");

        const profitLabel = document.createElement("p");

        profitLabel.className = "metric-label";

        profitLabel.textContent = "Profit / Loss";

        const profitValue = document.createElement("p");

        profitValue.className =
            "metric-value " +
            (item.profit >= 0 ? "profit" : "loss");

        profitValue.textContent =
            "₹" + item.profit.toFixed(2) + " lakh";

        profitSection.append(
            profitLabel,
            profitValue
        );

        values.append(
            revenueSection,
            profitSection
        );

        row.append(top, values);

        container.appendChild(row);
    });
}


// 8. VALIDATE AND SORT FILING DATES

function parseFilingDate(dateString) {

    if (typeof dateString !== "string") {
        return null;
    }

    let date;

    if (/^\d{2}\/\d{2}\/\d{4}$/.test(dateString)) {

        const [day, month, year] = dateString.split("/");

        date = new Date(
            Number(year),
            Number(month) - 1,
            Number(day)
        );

        if (
            date.getFullYear() !== Number(year) ||
            date.getMonth() !== Number(month) - 1 ||
            date.getDate() !== Number(day)
        ) {
            return null;
        }

    } else if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {

        const [year, month, day] = dateString.split("-");

        date = new Date(
            Number(year),
            Number(month) - 1,
            Number(day)
        );

        if (
            date.getFullYear() !== Number(year) ||
            date.getMonth() !== Number(month) - 1 ||
            date.getDate() !== Number(day)
        ) {
            return null;
        }

    } else {
        return null;
    }

    return date;
}


// 9. DISPLAY COMPANY TIMELINE

function showTimeline(filings) {

    const container =
        document.getElementById("timelineContent");

    container.replaceChildren();

    const sorted = [...filings].sort((a, b) =>
        parseFilingDate(a.filed) -
        parseFilingDate(b.filed)
    );

    sorted.forEach(item => {

        const article = document.createElement("article");

        article.className = "timeline-item";

        const dot = document.createElement("span");

        dot.className = "timeline-dot";

        const date = document.createElement("p");

        date.className = "timeline-date";

        date.textContent = item.filed;

        const heading = document.createElement("h3");

        heading.textContent = item.form;

        const id = document.createElement("p");

        id.textContent = "Filing ID: " + item.id;

        article.append(dot, date, heading, id);

        const details = [];

        if (item.financial_year) {
            details.push("Financial year: " + item.financial_year);
        }

        if (item.directors) {
            details.push("Directors: " + item.directors.join(", "));
        }

        if (item.name) {
            details.push("Name: " + item.name);
        }

        if (item.revenue !== undefined) {
            details.push("Revenue: " + item.revenue + " " + item.unit);
        }

        if (item.profit !== undefined) {
            details.push("Profit: " + item.profit + " " + item.unit);
        }

        if (item.capital_inr !== undefined) {
            details.push(
                "Share capital: ₹" +
                item.capital_inr.toLocaleString("en-IN")
            );
        }

        if (item.raised_inr !== undefined) {
            details.push(
                "Amount raised: ₹" +
                item.raised_inr.toLocaleString("en-IN")
            );
        }

        if (item.shares !== undefined) {
            details.push("Shares allotted: " + item.shares);
        }

        if (item.lender) {
            details.push("Lender: " + item.lender);
        }

        if (item.amount_inr !== undefined) {
            details.push(
                "Loan amount: ₹" +
                item.amount_inr.toLocaleString("en-IN")
            );
        }

        if (item.shareholders !== undefined) {
            details.push("Shareholders: " + item.shareholders);
        }

        details.forEach(detail => {

            const paragraph = document.createElement("p");

            paragraph.textContent = detail;

            article.appendChild(paragraph);
        });

        if (item.note === "Revised") {

            const badge = document.createElement("span");

            badge.className = "status-label";

            badge.textContent = "Revised filing";

            article.appendChild(badge);
        }

        container.appendChild(article);
    });
}


// 10. DETECT DATA QUALITY ISSUES

function showIssues(filings) {

    const container = document.getElementById("issues");

    container.replaceChildren();

    const issues = [];

    // Duplicate filing IDs

    const idCounts = {};

    filings.forEach(item => {

        idCounts[item.id] = (idCounts[item.id] || 0) + 1;
    });

    Object.entries(idCounts).forEach(([id, count]) => {

        if (count > 1) {

            issues.push({
                title: "Duplicate filing ID",
                description:
                    `Filing ID ${id} appears ${count} times. ` +
                    "The original records are preserved.",
                status: "Duplicate detected"
            });
        }
    });

    // Missing financial years

    const records = getFinancialRecords(filings);

    const years = records
        .map(item => Number(item.year.slice(0, 4)))
        .filter(Number.isInteger);

    if (years.length > 1) {

        const firstYear = Math.min(...years);

        const lastYear = Math.max(...years);

        const availableYears = new Set(years);

        for (let year = firstYear; year < lastYear; year++) {

            const label =
                year + "-" + String((year + 1) % 100).padStart(2, "0");

            if (!availableYears.has(year)) {

                issues.push({
                    title: "Missing financial year",
                    description:
                        `No accounts filing for FY ${label} ` +
                        "was included in the supplied dataset. " +
                        "Missing information is not treated as zero.",
                    status: "Missing record"
                });
            }
        }
    }

    // Revised accounts

    const revisedRecords = filings.filter(item =>
        item.form === "Accounts" &&
        item.note === "Revised"
    );

    revisedRecords.forEach(item => {

        issues.push({
            title: "Revised accounts",
            description:
                `A revised accounts filing is available for FY ${item.financial_year}. ` +
                "The revised record is preferred in the financial summary.",
            status: "Revised filing"
        });
    });

    // Mixed financial units

    const units = new Set(
        filings
            .filter(item => item.form === "Accounts")
            .map(item => item.unit)
            .filter(Boolean)
    );

    if (units.size > 1) {

        issues.push({
            title: "Mixed financial units",
            description:
                "Financial figures are supplied in multiple units. " +
                "Valid figures are converted into lakhs for comparison.",
            status: "Normalized"
        });
    }

    // Missing or invalid financial values

    filings
        .filter(item => item.form === "Accounts")
        .forEach(item => {

            const revenue = convertToLakhs(item.revenue, item.unit);

            const profit = convertToLakhs(item.profit, item.unit);

            if (revenue === null || profit === null) {

                issues.push({
                    title: "Invalid financial values",
                    description:
                        `Filing ${item.id} contains missing or invalid financial figures or units.`,
                    status: "Needs review"
                });
            }
        });

    // Loan chronology

    const registrations = filings.filter(item =>
        item.form === "Loan registered"
    );

    const repayments = filings.filter(item =>
        item.form === "Loan repaid"
    );

    registrations.forEach(registration => {

        repayments
            .filter(repayment =>
                repayment.lender === registration.lender
            )
            .forEach(repayment => {

                if (
                    parseFilingDate(repayment.filed) <
                    parseFilingDate(registration.filed)
                ) {

                    issues.push({
                        title: "Loan chronology inconsistency",
                        description:
                            `The repayment filing dated ${repayment.filed} ` +
                            `precedes the registration dated ${registration.filed}. ` +
                            "The source dates are preserved and require verification.",
                        status: "Needs verification"
                    });
                }
            });
    });

    // Unusual revenue movement

    const validRecords = records.filter(item =>
        item.revenue !== null
    );

    for (let i = 1; i < validRecords.length; i++) {

        const previous = validRecords[i - 1];

        const current = validRecords[i];

        if (previous.revenue > 0) {

            const change =
                ((current.revenue - previous.revenue) /
                previous.revenue) * 100;

            if (change <= -50) {

                issues.push({
                    title: "Unusual revenue movement",
                    description:
                        `Revenue declined by ${Math.abs(change).toFixed(1)}% ` +
                        `between ${previous.year} and ${current.year}. ` +
                        "This significant movement is flagged for review, not automatically corrected.",
                    status: "Needs review"
                });
            }
        }
    }

    // Display all observations

    if (issues.length === 0) {

        const message = document.createElement("div");

        message.className = "message";

        message.textContent =
            "No data quality issues were detected by the current checks.";

        container.appendChild(message);

        return;
    }

    issues.forEach(issue => {

        const card = document.createElement("article");

        card.className = "issue";

        const status = document.createElement("span");

        status.className = "status-label";

        status.textContent = issue.status;

        const heading = document.createElement("h3");

        heading.textContent = issue.title;

        const description = document.createElement("p");

        description.textContent = issue.description;

        card.append(status, heading, description);

        container.appendChild(card);
    });
}


// 11. START THE WEBSITE

loadCompanyData();
