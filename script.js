async function loadCompanyData() {
    try {
        const response = await fetch("data/filings.json");

        if (!response.ok) {
            throw new Error("Could not find data/filings.json. Check the filename and folder.");
        }

        const data = await response.json();

        // Display company information
        document.getElementById("companyName").textContent = data.company;
        document.getElementById("companyNote").textContent = data.note;

        // Display the different sections
        showFinancials(data.filings);
        showTimeline(data.filings);
        showIssues();

    } catch (error) {
        console.error("Website loading error:", error);

        document.getElementById("companyName").textContent =
            "Unable to load company data";

        document.getElementById("companyNote").textContent =
            error.message;

        document.getElementById("financialsChart").textContent =
            "Financial information could not be loaded.";

        document.getElementById("timelineContent").textContent =
            "Company history could not be loaded.";

        document.getElementById("issues").textContent =
            "Data quality information could not be loaded.";
    }
}


// Convert all financial figures into lakhs
function convertToLakhs(value, unit) {
    if (unit === "rupees") {
        return value / 100000;
    }

    if (unit === "crores") {
        return value * 100;
    }

    return value;
}


// Display financial information
function showFinancials(filings) {
    const container = document.getElementById("financialsChart");

    const accounts = filings.filter(item =>
        item.form === "Accounts" && item.financial_year
    );

    // Select the revised filing when a revised version exists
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

    const records = Object.values(yearRecords).map(item => ({
        year: item.financial_year,
        revenue: convertToLakhs(item.revenue, item.unit),
        profit: convertToLakhs(item.profit, item.unit),
        revised: item.note === "Revised"
    }));

    records.sort((a, b) => a.year.localeCompare(b.year));

    if (records.length === 0) {
        container.textContent = "No financial records are available.";
        return;
    }

    // Latest financial year
    const latest = records[records.length - 1];

    document.getElementById("latestRevenue").textContent =
        "₹" + latest.revenue.toFixed(1) + " L";

    document.getElementById("latestProfit").textContent =
        "₹" + latest.profit.toFixed(1) + " L";

    document.getElementById("recordCount").textContent =
        records.length;

    // Revenue bar scaling
    const maxRevenue = Math.max(
        ...records.map(item => item.revenue)
    );

    // Display each financial year
    container.innerHTML = records.map(item => {
        const barWidth = Math.max(
            1,
            (item.revenue / maxRevenue) * 100
        );

        const profitClass = item.profit >= 0 ? "profit" : "loss";

        return `
            <article class="financial-row">

                <div class="financial-top">
                    <strong>${item.year}</strong>
                    ${item.revised ? '<span class="status-label">Revised filing</span>' : ""}
                </div>

                <div class="financial-values">

                    <div>
                        <p class="metric-label">Revenue</p>
                        <p class="metric-value">
                            ₹${item.revenue.toFixed(2)} lakh
                        </p>

                        <div class="bar">
                            <span style="width: ${barWidth}%"></span>
                        </div>
                    </div>

                    <div>
                        <p class="metric-label">Profit / Loss</p>
                        <p class="metric-value ${profitClass}">
                            ₹${item.profit.toFixed(2)} lakh
                        </p>
                    </div>

                </div>

            </article>
        `;
    }).join("");

    // Explicitly show the missing financial year
    const missingYear = document.createElement("div");
    missingYear.className = "issue";
    missingYear.innerHTML = `
        <h3>FY 2020–21</h3>
        <p>No accounts filing for this financial year was included in the supplied dataset. It is shown as missing, not as zero.</p>
    `;

    container.appendChild(missingYear);
}


// Convert filing dates into sortable dates
function parseFilingDate(dateString) {
    if (dateString.includes("/")) {
        const [day, month, year] = dateString.split("/");
        return new Date(`${year}-${month}-${day}T00:00:00`);
    }

    return new Date(`${dateString}T00:00:00`);
}


// Display company history
function showTimeline(filings) {
    const container = document.getElementById("timelineContent");

    const sorted = [...filings].sort((a, b) =>
        parseFilingDate(a.filed) - parseFilingDate(b.filed)
    );

    container.innerHTML = sorted.map(item => {
        let details = [];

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
            details.push("Share capital: ₹" + item.capital_inr.toLocaleString("en-IN"));
        }

        if (item.raised_inr !== undefined) {
            details.push("Amount raised: ₹" + item.raised_inr.toLocaleString("en-IN"));
        }

        if (item.shares !== undefined) {
            details.push("Shares allotted: " + item.shares);
        }

        if (item.lender) {
            details.push("Lender: " + item.lender);
        }

        if (item.amount_inr !== undefined) {
            details.push("Loan amount: ₹" + item.amount_inr.toLocaleString("en-IN"));
        }

        if (item.shareholders !== undefined) {
            details.push("Shareholders: " + item.shareholders);
        }

        return `
            <article class="timeline-item">

                <span class="timeline-dot"></span>

                <p class="timeline-date">${item.filed}</p>

                <h3>${item.form}</h3>

                <p>Filing ID: ${item.id}</p>

                ${details.map(detail => `<p>${detail}</p>`).join("")}

                ${item.note === "Revised" ? '<span class="status-label">Revised filing</span>' : ""}

            </article>
        `;
    }).join("");
}


// Display identified data quality observations
function showIssues() {
    const container = document.getElementById("issues");

    const issues = [
        {
            title: "Duplicate filing ID",
            description: "Filing ID S1081 appears twice with the same financial year and figures. The dates use different formats. Both original source records are retained in the timeline, while the financial summary uses one record per year.",
            status: "Duplicate detected"
        },
        {
            title: "Loan chronology inconsistency",
            description: "The loan repayment filing is dated 30 June 2019, while the loan registration is dated 20 January 2020. The dates are preserved as supplied and require verification.",
            status: "Needs verification"
        },
        {
            title: "Missing financial year",
            description: "No accounts filing for FY 2020–21 is included in the supplied dataset. Missing information is not treated as zero.",
            status: "Missing record"
        },
        {
            title: "Revised accounts",
            description: "FY 2021–22 contains an original filing and a revised filing. The revised figures are used in the main financial summary, while both filings remain visible in the timeline.",
            status: "Revised filing"
        },
        {
            title: "Mixed financial units",
            description: "Financial figures are provided in rupees, lakhs and crores. All financial comparisons are converted into lakhs.",
            status: "Normalized"
        },
        {
            title: "Unusual revenue movement",
            description: "Revenue changes from ₹638 lakh in FY 2022–23 to ₹8.91 lakh in FY 2023–24. This unusually large decline is flagged for review and is not automatically corrected.",
            status: "Needs review"
        }
    ];

    container.innerHTML = issues.map(issue => `
        <article class="issue">
            <span class="status-label">${issue.status}</span>
            <h3>${issue.title}</h3>
            <p>${issue.description}</p>
        </article>
    `).join("");
}


// Start the website
loadCompanyData();