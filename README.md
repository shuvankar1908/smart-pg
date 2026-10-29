# Smart PG — Electricity Management & Bill Prediction System
**College Semester Mini Project • Department of Computer Science & Engineering**

[![React](https://img.shields.io/badge/React-18.3-61dafb?logo=react&logoColor=white)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-5.4-646cff?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38bdf8?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL%20%2B%20RLS-3ecf8e?logo=supabase&logoColor=white)](https://supabase.com/)
[![Tests](https://img.shields.io/badge/Tests-24%2F24%20Passing-emerald)](http://localhost:3000)

---

## 1. Project Overview & Problem Statement
In shared student accommodations such as **PGs (Paying Guest accommodations), hostels, and shared flats**, electricity bills are a frequent source of roommate conflicts. 
Differences in appliance ownership (e.g. gaming PCs, desert coolers, immersion water heaters, kettles) make flat division unfair. Landlords frequently issue lump-sum submeter charges without transparent itemization.

**Smart PG** is a modern, responsive web application engineered to:
1. Audit and log electrical appliance runtimes and wattages.
2. Predict monthly electricity bills using flat and tiered tariff slabs.
3. Eliminate conflicts with 4 flexible roommate bill-splitting methods (Equal, Usage-Based, Custom Percentage, and Custom Amount).
4. Monitor budget limits with real-time threshold warnings (75%, 90%, 100%).
5. Calculate potential monetary savings by switching to energy-efficient appliances (LEDs, BLDC fans).
6. Cross-verify physical submeter readings with estimated appliance models to identify unaccounted loads.
7. Generate downloadable CSV audits and clean printable project evaluation sheets.

---

## 2. Technology Stack
- **Frontend Framework**: React 18 with Vite
- **Programming Language**: Modern JavaScript (ES Modules)
- **Styling & Design System**: Tailwind CSS (with Light/Dark theme switching, responsive desktop sidebar & mobile navigation)
- **Charts & Data Visualization**: Recharts (Area curves, Bar charts, Donut breakdown)
- **Iconography**: Lucide React
- **Backend & Database**: Supabase PostgreSQL with Row Level Security (RLS) policies
- **Offline / Standalone Fallback**: Local Demo Mode using browser `localStorage` (ideal for college viva presentations)
- **Automated Testing**: Node.js test runner covering 24 unit tests across all 8 calculation engines

---

## 3. Mathematical Calculations & Formulas

### A. Energy Consumption Formula
$$\text{Daily Energy (kWh)} = \frac{\text{Power (Watts)} \times \text{Quantity} \times \text{Daily Hours}}{1000} + \frac{\text{Standby Power (Watts)} \times \text{Standby Hours}}{1000}$$

$$\text{Monthly Energy (kWh)} = \text{Daily Energy (kWh)} \times \text{Billing Days in Period}$$

> **Note**: $1\text{ kWh} = 1\text{ Electricity Unit}$ on standard Indian submeters.

### B. Energy Cost Calculation
- **Flat Tariff**:
  $$\text{Energy Charges} = \text{Total Units (kWh)} \times \text{Rate per Unit (₹)}$$
  $$\text{Total Bill} = \text{Energy Charges} + \text{Fixed Meter Charge} + \left(\text{Subtotal} \times \frac{\text{Tax \%}}{100}\right)$$
- **Tiered Slab Tariff**:
  Calculates units within each slab (e.g. 0–100 units @ ₹5.50, 101–200 units @ ₹7.50, >200 units @ ₹9.50).

### C. Usage-Based Roommate Splitting
$$\text{Shared Units per Person} = \frac{\sum \text{Shared Appliance Units}}{N}$$
$$\text{Roommate Units} = \text{Shared Units per Person} + \text{Personal Assigned Units}$$
$$\text{Roommate Share (₹)} = (\text{Roommate Units} \times \text{Tariff Rate}) + \frac{\text{Fixed Charges}}{N}$$

### D. Appliance Replacement Savings
$$\text{Power Saved (W)} = \text{Current Watts} - \text{Efficient Watts}$$
$$\text{Monthly Savings (₹)} = \frac{\text{Power Saved} \times \text{Hours/Day} \times \text{Days}}{1000} \times \text{Tariff Rate}$$

---

## 4. How to Run the Project

### Option A: 1-Click Launch (Recommended on Windows)
Simply double-click the included batch script in the project root:
- **`start-dev.bat`**: Automatically starts the development server on `http://localhost:3000`.
- **`run-tests.bat`**: Runs the 24 automated calculation unit tests.
- **`build-app.bat`**: Creates the production build.

### Option B: Command Line (PowerShell / Terminal)
```bash
# 1. Run development server
npm run dev

# 2. Run unit tests
npm test

# 3. Build for production
npm run build
```

Open your browser at: **`http://localhost:3000`**

### Deploy to GitHub Pages

The GitHub Actions workflow builds and deploys the site whenever changes are pushed to `main`. In the repository, open **Settings → Pages** and set the source to **GitHub Actions**. After the first successful workflow run, the site is available at:

**https://shuvankar1908.github.io/smart-pg/**

The application uses browser-local demo data; each visitor has separate data in their browser.

---

## 5. Key Features Walkthrough

1. **Dashboard (`/`)**:
   - Live metrics: Daily kWh, Monthly units, Predicted bill (₹), Budget progress bar.
   - Interactive 30-day daily consumption chart and appliance breakdown pie chart.
   - Roommate payment tracking and system activity audit feed.

2. **Appliance Management**:
   - 14+ standard PG presets (Ceiling Fan, AC, Cooler, Laptops, Fridge, Geyser, Induction, Chargers).
   - Add, edit, duplicate, and delete appliances.
   - Search by name, filter by category, and sort by power, units, or cost.
   - Assign appliance to "Room Common" or a specific roommate.

3. **Interactive Electricity Calculator**:
   - Live sliders for wattage, hours, quantity, days, and tariff rate.
   - Multi-period breakdown: Daily, weekly, monthly, hourly cost.
   - 1-click button to add calculated appliance to your room.

4. **Monthly Bill Predictor & Submeter Comparison**:
   - Enter opening and closing meter readings to calculate actual units.
   - Automated variance analysis comparing model estimates against utility bills.
   - Diagnostics flagging phantom loads, unmetered heating, or air cooler surges.

5. **Roommate Management & Bill Splitting**:
   - 4 Splitting methods: Equal, Usage-Based, Custom Percentage (with 100% check), Custom Amount.
   - Mark individual dues as Paid or Pending.
   - **Direct WhatsApp Share Button**: Pre-fills a formatted WhatsApp notice with the roommate's bill share.

6. **Budget & Savings Recommendations**:
   - Configurable budget limit with multi-tier alerts (75% notice, 90% warning, 100%+ limit).
   - Appliance replacement savings calculator (e.g. 60W bulb to 9W LED).
   - Practical, safe hostel electricity conservation tips.

7. **Reports & Printable Sheet**:
   - Export 3 CSV formats: Appliances, Bill History, and Roommate Splits.
   - Print-friendly audit report with university evaluation signature blocks.

8. **Settings & Themes**:
   - Dark mode and light mode toggle.
   - PG profile customization, demo data reset, and JSON backup/restore.

---

## 6. Supabase PostgreSQL Schema & Security

The complete relational schema is located in **`supabase_schema.sql`**:
- Tables: `profiles`, `pg_rooms`, `roommates`, `appliances`, `bill_records`, `activity_logs`.
- **Row Level Security (RLS)**: Enforced via PostgreSQL policies ensuring tenants can only view and mutate their own authorized PG room data.
- **Cloud persistence**: Signed-in users get an owner-scoped room; settings, appliances, roommates, bills, and activity logs are stored in that room.
- **Local Fallback**: If Supabase credentials are not configured in `.env`, Smart PG seamlessly runs in **Local Demo Mode** via browser LocalStorage.

To connect Supabase:
1. Create a project at [supabase.com](https://supabase.com).
2. Run the latest SQL script from `supabase_schema.sql` in the Supabase SQL Editor. It also adds the required columns to existing projects.
3. Add your credentials to `.env`:
   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-public-key
   ```

---

## 7. College Presentation & Viva Guide

### Frequently Asked Viva Questions:
1. **Q: Why separate calculations from UI components?**
   - *A*: To adhere to clean architectural separation of concerns. Pure calculation functions in `src/utils/` are deterministic and can be tested with unit tests (`test-runner.mjs`) independently of React rendering.

2. **Q: How does the usage-based splitting prevent double counting?**
   - *A*: Common room appliances (fans, lights, shared mini-fridge) are aggregated once and divided evenly among all room occupants ($1/N$). Personal appliances (e.g. high-wattage gaming PC or dedicated AC) are directly attributed solely to their respective owner.

3. **Q: How does the application handle data persistence without a server?**
   - *A*: Signed-in Supabase users use owner-scoped PostgreSQL tables through `storageService.js`; Local Demo Mode uses browser `localStorage` with JSON serialization.

---

## 8. License & Authors
- Developed as a College Semester Mini Project.
- Open source for educational and student hostel management use.
