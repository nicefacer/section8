import { useState, useMemo, useEffect, useRef } from "react";

const ACADEMY_URL = "https://section8landlordcourse.online/funnel/sales";

const STATES_DATA = [
  {
    state: "California",
    abbr: "CA",
    authorities: [
      {
        name: "Los Angeles County Housing Authority (HACLA)",
        city: "Los Angeles",
        area: "Los Angeles County",
        familyFriendly: true,
        bedroomSizes: [1, 2, 3, 4],
        website: "https://www.hacla.org",
        applyUrl: "https://www.hacla.org/en/section-8",
        phone: "(213) 252-2500",
        email: "section8@hacla.org",
        waitlistOpen: false,
        notes: "One of the largest PHAs in the US. Waitlist opens periodically.",
      },
      {
        name: "San Diego Housing Commission (SDHC)",
        city: "San Diego",
        area: "San Diego County",
        familyFriendly: true,
        bedroomSizes: [1, 2, 3],
        website: "https://www.sdhc.org",
        applyUrl: "https://www.sdhc.org/rental-assistance/housing-choice-voucher",
        phone: "(619) 578-7580",
        email: "vouchers@sdhc.org",
        waitlistOpen: true,
        notes: "Strong family preference programs. Good school districts nearby.",
      },
      {
        name: "Oakland Housing Authority (OHA)",
        city: "Oakland",
        area: "Alameda County",
        familyFriendly: true,
        bedroomSizes: [2, 3, 4],
        website: "https://www.oakha.org",
        applyUrl: "https://www.oakha.org/section-8",
        phone: "(510) 874-1500",
        email: "info@oakha.org",
        waitlistOpen: false,
        notes: "Priority for families with children and disabled individuals.",
      },
    ],
  },
  {
    state: "Texas",
    abbr: "TX",
    authorities: [
      {
        name: "Dallas Housing Authority (DHA)",
        city: "Dallas",
        area: "Dallas County",
        familyFriendly: true,
        bedroomSizes: [1, 2, 3, 4, 5],
        website: "https://www.dhadal.com",
        applyUrl: "https://www.dhadal.com/housing-choice-voucher",
        phone: "(214) 819-6060",
        email: "hcv@dhadal.com",
        waitlistOpen: true,
        notes: "Large inventory. Multiple family-oriented neighborhoods covered.",
      },
      {
        name: "Houston Housing Authority (HHA)",
        city: "Houston",
        area: "Harris County",
        familyFriendly: true,
        bedroomSizes: [1, 2, 3, 4],
        website: "https://www.housingforhouston.com",
        applyUrl: "https://www.housingforhouston.com/housing-choice-voucher",
        phone: "(713) 260-0500",
        email: "hcv@housingforhouston.com",
        waitlistOpen: true,
        notes: "Portability allowed. Strong family unification programs.",
      },
      {
        name: "San Antonio Housing Authority (SAHA)",
        city: "San Antonio",
        area: "Bexar County",
        familyFriendly: true,
        bedroomSizes: [1, 2, 3, 4],
        website: "https://www.saha.org",
        applyUrl: "https://www.saha.org/section-8-housing",
        phone: "(210) 477-6000",
        email: "hcv@saha.org",
        waitlistOpen: false,
        notes: "Bilingual support available. Family self-sufficiency program offered.",
      },
    ],
  },
  {
    state: "New York",
    abbr: "NY",
    authorities: [
      {
        name: "NYC Housing Authority (NYCHA)",
        city: "New York City",
        area: "NYC Metro Area",
        familyFriendly: true,
        bedroomSizes: [1, 2, 3, 4, 5, 6],
        website: "https://www.nyc.gov/nycha",
        applyUrl: "https://www.nyc.gov/site/nycha/section-8/apply.page",
        phone: "(718) 707-7771",
        email: "section8@nycha.nyc.gov",
        waitlistOpen: false,
        notes: "Largest PHA in the US. Priority for veterans and disabled families.",
      },
      {
        name: "Buffalo Municipal Housing Authority (BMHA)",
        city: "Buffalo",
        area: "Erie County",
        familyFriendly: true,
        bedroomSizes: [1, 2, 3, 4],
        website: "https://www.buffalomha.com",
        applyUrl: "https://www.buffalomha.com/section-8",
        phone: "(716) 855-0511",
        email: "info@buffalomha.com",
        waitlistOpen: true,
        notes: "Faster processing times. Family preference in suburban areas.",
      },
      {
        name: "Albany Housing Authority (AHA)",
        city: "Albany",
        area: "Albany County",
        familyFriendly: true,
        bedroomSizes: [1, 2, 3],
        website: "https://www.albanyhousing.org",
        applyUrl: "https://www.albanyhousing.org/section-8",
        phone: "(518) 641-7500",
        email: "section8@albanyhousing.org",
        waitlistOpen: true,
        notes: "Smaller city with quicker waitlist times. Good for families relocating.",
      },
    ],
  },
  {
    state: "Florida",
    abbr: "FL",
    authorities: [
      {
        name: "Miami-Dade Public Housing (MDPHA)",
        city: "Miami",
        area: "Miami-Dade County",
        familyFriendly: true,
        bedroomSizes: [1, 2, 3, 4],
        website: "https://www.miamidade.gov/housing",
        applyUrl: "https://www.miamidade.gov/housing/section-8.asp",
        phone: "(786) 469-4100",
        email: "publichousing@miamidade.gov",
        waitlistOpen: false,
        notes: "Multilingual staff. Strong community resources for families.",
      },
      {
        name: "Orlando Housing Authority (OHA)",
        city: "Orlando",
        area: "Orange County",
        familyFriendly: true,
        bedroomSizes: [1, 2, 3, 4],
        website: "https://www.orlandohousing.org",
        applyUrl: "https://www.orlandohousing.org/section-8",
        phone: "(407) 895-3300",
        email: "hcv@orlandohousing.org",
        waitlistOpen: true,
        notes: "Growing metro area. Family self-sufficiency programs available.",
      },
      {
        name: "Tampa Housing Authority (THA)",
        city: "Tampa",
        area: "Hillsborough County",
        familyFriendly: true,
        bedroomSizes: [1, 2, 3, 4],
        website: "https://www.thafl.com",
        applyUrl: "https://www.thafl.com/housing-choice-voucher",
        phone: "(813) 341-9101",
        email: "section8@thafl.com",
        waitlistOpen: true,
        notes: "Good suburban options. Active family resource partnerships.",
      },
    ],
  },
  {
    state: "Illinois",
    abbr: "IL",
    authorities: [
      {
        name: "Chicago Housing Authority (CHA)",
        city: "Chicago",
        area: "Cook County",
        familyFriendly: true,
        bedroomSizes: [1, 2, 3, 4, 5],
        website: "https://www.thecha.org",
        applyUrl: "https://www.thecha.org/residents/housing-choice-voucher-program",
        phone: "(312) 935-2600",
        email: "hcv@thecha.org",
        waitlistOpen: false,
        notes: "Mobility counseling available. Huge metro coverage for families.",
      },
      {
        name: "Housing Authority of Cook County (HACC)",
        city: "Schaumburg",
        area: "Suburban Cook County",
        familyFriendly: true,
        bedroomSizes: [1, 2, 3, 4],
        website: "https://www.thehacc.org",
        applyUrl: "https://www.thehacc.org/section-8",
        phone: "(847) 230-8000",
        email: "info@thehacc.org",
        waitlistOpen: true,
        notes: "Covers suburban areas outside Chicago. Good school districts.",
      },
      {
        name: "Springfield Housing Authority (SHA)",
        city: "Springfield",
        area: "Sangamon County",
        familyFriendly: true,
        bedroomSizes: [1, 2, 3],
        website: "https://www.springfieldha.org",
        applyUrl: "https://www.springfieldha.org/section-8",
        phone: "(217) 753-5757",
        email: "section8@springfieldha.org",
        waitlistOpen: true,
        notes: "Smaller waitlist. Family-friendly neighborhoods near state capital.",
      },
    ],
  },
  {
    state: "Georgia",
    abbr: "GA",
    authorities: [
      {
        name: "Atlanta Housing (AH)",
        city: "Atlanta",
        area: "Fulton County",
        familyFriendly: true,
        bedroomSizes: [1, 2, 3, 4],
        website: "https://www.atlantahousing.org",
        applyUrl: "https://www.atlantahousing.org/housing-choice-voucher",
        phone: "(404) 892-4700",
        email: "hcv@atlantahousing.org",
        waitlistOpen: true,
        notes: "Opportunity areas program helps families move to better neighborhoods.",
      },
    ],
  },
  {
    state: "North Carolina",
    abbr: "NC",
    authorities: [
      {
        name: "Charlotte Housing Authority (CHA)",
        city: "Charlotte",
        area: "Mecklenburg County",
        familyFriendly: true,
        bedroomSizes: [1, 2, 3, 4],
        website: "https://www.inlivian.com",
        applyUrl: "https://www.inlivian.com/section-8-housing",
        phone: "(704) 336-5183",
        email: "hcv@inlivian.com",
        waitlistOpen: false,
        notes: "Strong family support programs. Mobility counseling offered.",
      },
    ],
  },
  {
    state: "Arizona",
    abbr: "AZ",
    authorities: [
      {
        name: "Phoenix Housing Department (PHD)",
        city: "Phoenix",
        area: "Maricopa County",
        familyFriendly: true,
        bedroomSizes: [1, 2, 3, 4],
        website: "https://www.phoenix.gov/housing",
        applyUrl: "https://www.phoenix.gov/housing/section-8",
        phone: "(602) 262-6794",
        email: "housing@phoenix.gov",
        waitlistOpen: true,
        notes: "Large metro coverage. Bilingual assistance available.",
      },
    ],
  },
  {
    state: "Pennsylvania",
    abbr: "PA",
    authorities: [
      {
        name: "Philadelphia Housing Authority (PHA)",
        city: "Philadelphia",
        area: "Philadelphia County",
        familyFriendly: true,
        bedroomSizes: [1, 2, 3, 4, 5],
        website: "https://www.pha.phila.gov",
        applyUrl: "https://www.pha.phila.gov/housing/section-8",
        phone: "(215) 684-4000",
        email: "section8@pha.phila.gov",
        waitlistOpen: false,
        notes: "Large inventory. Family self-sufficiency programs offered.",
      },
    ],
  },
  {
    state: "Ohio",
    abbr: "OH",
    authorities: [
      {
        name: "Columbus Metropolitan Housing Authority (CMHA)",
        city: "Columbus",
        area: "Franklin County",
        familyFriendly: true,
        bedroomSizes: [1, 2, 3, 4],
        website: "https://www.cmhanet.com",
        applyUrl: "https://www.cmhanet.com/section-8",
        phone: "(614) 421-6000",
        email: "hcv@cmhanet.com",
        waitlistOpen: true,
        notes: "Growing metro. Good suburban family neighborhoods available.",
      },
    ],
  },
  {
    state: "Michigan",
    abbr: "MI",
    authorities: [
      {
        name: "Detroit Housing Commission (DHC)",
        city: "Detroit",
        area: "Wayne County",
        familyFriendly: true,
        bedroomSizes: [1, 2, 3, 4],
        website: "https://www.detroithousingcomm.com",
        applyUrl: "https://www.detroithousingcomm.com/section-8",
        phone: "(313) 877-8000",
        email: "hcv@detroithousingcomm.com",
        waitlistOpen: true,
        notes: "Revitalized neighborhoods. Strong community support resources.",
      },
    ],
  },
  {
    state: "Washington",
    abbr: "WA",
    authorities: [
      {
        name: "King County Housing Authority (KCHA)",
        city: "Seattle",
        area: "King County",
        familyFriendly: true,
        bedroomSizes: [1, 2, 3, 4],
        website: "https://www.kcha.org",
        applyUrl: "https://www.kcha.org/housing/section-8",
        phone: "(206) 214-1300",
        email: "section8@kcha.org",
        waitlistOpen: false,
        notes: "Strong mobility programs. Family support services partnerships.",
      },
    ],
  },
  {
    state: "Virginia",
    abbr: "VA",
    authorities: [
      {
        name: "Alexandria Redevelopment and Housing Authority (ARHA)",
        city: "Alexandria",
        area: "Alexandria City",
        familyFriendly: true,
        bedroomSizes: [1, 2, 3, 4],
        website: "https://www.arha.us",
        applyUrl: "https://www.arha.us/section-8",
        phone: "(703) 549-7115",
        email: "hcv@arha.us",
        waitlistOpen: true,
        notes: "DC metro access. Family preference in applications.",
      },
    ],
  },
  {
    state: "Colorado",
    abbr: "CO",
    authorities: [
      {
        name: "Denver Housing Authority (DHA)",
        city: "Denver",
        area: "Denver County",
        familyFriendly: true,
        bedroomSizes: [1, 2, 3, 4],
        website: "https://www.denverhousing.org",
        applyUrl: "https://www.denverhousing.org/section-8",
        phone: "(720) 932-3000",
        email: "hcv@denverhousing.org",
        waitlistOpen: true,
        notes: "Growing city. Strong community for families. Multiple school districts.",
      },
    ],
  },
  {
    state: "Nevada",
    abbr: "NV",
    authorities: [
      {
        name: "Southern Nevada Regional Housing Authority (SNRHA)",
        city: "Las Vegas",
        area: "Clark County",
        familyFriendly: true,
        bedroomSizes: [1, 2, 3, 4],
        website: "https://www.snrha.org",
        applyUrl: "https://www.snrha.org/section-8",
        phone: "(702) 922-6900",
        email: "section8@snrha.org",
        waitlistOpen: true,
        notes: "Affordable metro. Family-friendly suburban communities available.",
      },
    ],
  },
];

const DOCS_CHECKLIST = [
  { id: 1, category: "Identity", item: "Government-issued photo ID (Driver's license or Passport)" },
  { id: 2, category: "Identity", item: "Social Security Cards for all household members" },
  { id: 3, category: "Identity", item: "Birth Certificates for all children" },
  { id: 4, category: "Income", item: "Last 3 months pay stubs (all employed adults)" },
  { id: 5, category: "Income", item: "Most recent federal tax return (Form 1040)" },
  { id: 6, category: "Income", item: "Proof of other income (SSI, child support, disability)" },
  { id: 7, category: "Income", item: "Bank statements (last 3 months)" },
  { id: 8, category: "Residency", item: "Current lease or proof of address" },
  { id: 9, category: "Residency", item: "Landlord contact information" },
  { id: 10, category: "Family", item: "Marriage certificate (if applicable)" },
  { id: 11, category: "Family", item: "Divorce decree or custody agreements (if applicable)" },
  { id: 12, category: "Family", item: "Proof of pregnancy (if applicable)" },
  { id: 13, category: "Other", item: "Proof of disability (if applicable)" },
  { id: 14, category: "Other", item: "Veteran status documentation (if applicable)" },
  { id: 15, category: "Other", item: "Immigration status documents (if applicable)" },
];

const COLORS = {
  navy: "#1B2B4B",
  blue: "#2563EB",
  lightBlue: "#EFF6FF",
  teal: "#0D9488",
  tealLight: "#F0FDFA",
  amber: "#D97706",
  amberLight: "#FFFBEB",
  green: "#16A34A",
  greenLight: "#F0FDF4",
  red: "#DC2626",
  redLight: "#FEF2F2",
  gray100: "#F3F4F6",
  gray200: "#E5E7EB",
  gray400: "#9CA3AF",
  gray600: "#4B5563",
  gray800: "#1F2937",
  white: "#FFFFFF",
  gold: "#B8860B",
  goldLight: "#FEF9E7",
  goldDark: "#7C5E0A",
};

export default function Section8Tracker() {
  const [activeTab, setActiveTab] = useState("tracker");
  const [selectedState, setSelectedState] = useState("All");
  const [waitlistFilter, setWaitlistFilter] = useState("All");
  const [bedroomFilter, setBedroomFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [checkedDocs, setCheckedDocs] = useState({});
  const [expandedCards, setExpandedCards] = useState({});
  const [showStickyBanner, setShowStickyBanner] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const scrollContainerRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 480 && !bannerDismissed) {
        setShowStickyBanner(true);
      } else if (window.scrollY <= 480) {
        setShowStickyBanner(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [bannerDismissed]);


  const allStates = ["All", ...STATES_DATA.map((s) => s.state).sort()];

  const allAuthorities = useMemo(() => {
    return STATES_DATA.flatMap((s) =>
      s.authorities.map((a) => ({ ...a, stateName: s.state, stateAbbr: s.abbr }))
    );
  }, []);

  const filtered = useMemo(() => {
    return allAuthorities.filter((a) => {
      if (selectedState !== "All" && a.stateName !== selectedState) return false;
      if (waitlistFilter === "Open" && !a.waitlistOpen) return false;
      if (waitlistFilter === "Closed" && a.waitlistOpen) return false;
      if (bedroomFilter !== "All" && !a.bedroomSizes.includes(Number(bedroomFilter))) return false;
      if (
        search &&
        !a.name.toLowerCase().includes(search.toLowerCase()) &&
        !a.city.toLowerCase().includes(search.toLowerCase()) &&
        !a.stateName.toLowerCase().includes(search.toLowerCase())
      )
        return false;
      return true;
    });
  }, [allAuthorities, selectedState, waitlistFilter, bedroomFilter, search]);

  const openCount = filtered.filter((a) => a.waitlistOpen).length;
  const docProgress = Math.round((Object.values(checkedDocs).filter(Boolean).length / DOCS_CHECKLIST.length) * 100);
  const docCategories = [...new Set(DOCS_CHECKLIST.map((d) => d.category))];

  const toggleCard = (name) => setExpandedCards((prev) => ({ ...prev, [name]: !prev[name] }));

  const AcademyBanner = ({ variant = "inline" }) => {
    if (variant === "compact") {
      return (
        <div
          style={{
            background: `linear-gradient(135deg, ${COLORS.navy} 0%, #2D1B4E 100%)`,
            borderRadius: 12,
            padding: "18px 22px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
            flexWrap: "wrap",
            border: `1px solid ${COLORS.gold}`,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <span style={{ fontSize: 26 }}>🎓</span>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: COLORS.white }}>
                Are you a landlord? Learn to earn $10K–$25K/mo with Section 8 tenants.
              </div>
              <div style={{ fontSize: 12, color: "#F0D386", marginTop: 2 }}>
                Section 8 Landlord Cashflow Academy™ — July cohort, $997 (save $782)
              </div>
            </div>
          </div>
          <a
            href={ACADEMY_URL}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              background: COLORS.gold,
              color: COLORS.navy,
              fontSize: 12,
              fontWeight: 800,
              padding: "9px 18px",
              borderRadius: 8,
              textDecoration: "none",
              whiteSpace: "nowrap",
            }}
          >
            See the Program →
          </a>
        </div>
      );
    }
    return (
      <div
        style={{
          background: `linear-gradient(120deg, ${COLORS.navy} 0%, #3B1F66 100%)`,
          borderRadius: 14,
          padding: "22px 26px",
          position: "relative",
          overflow: "hidden",
          border: `1px solid #4C2E7A`,
        }}
      >
        <div
          style={{
            position: "absolute",
            top: -40,
            right: -40,
            width: 160,
            height: 160,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(184,134,11,0.25) 0%, transparent 70%)",
          }}
        />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 20, flexWrap: "wrap", position: "relative" }}>
          <div style={{ flex: "1 1 320px" }}>
            <span
              style={{
                background: COLORS.gold,
                color: COLORS.navy,
                fontSize: 10,
                fontWeight: 800,
                padding: "3px 10px",
                borderRadius: 20,
                letterSpacing: "0.5px",
              }}
            >
              FOR LANDLORDS & INVESTORS
            </span>
            <h3 style={{ margin: "10px 0 6px", fontSize: 18, fontWeight: 800, color: COLORS.white }}>
              Turn Section 8 Into $10K–$25K/Month Cash Flow
            </h3>
            <p style={{ margin: 0, fontSize: 13, color: "#C9B8E8", lineHeight: 1.5, maxWidth: 480 }}>
              Join the Section 8 Landlord Cashflow Academy™ — a certification program with deal calculators, HUD compliance checklists, lease templates, and live deal reviews from an investor with 50+ units and a $17M+ portfolio.
            </p>
            <div style={{ display: "flex", gap: 16, marginTop: 12, flexWrap: "wrap" }}>
              <div>
                <div style={{ fontSize: 16, fontWeight: 800, color: COLORS.gold }}>$997</div>
                <div style={{ fontSize: 10, color: "#94A3B8" }}>July cohort price</div>
              </div>
              <div>
                <div style={{ fontSize: 16, fontWeight: 800, color: COLORS.gold }}>35 left</div>
                <div style={{ fontSize: 10, color: "#94A3B8" }}>of 50 spots</div>
              </div>
              <div>
                <div style={{ fontSize: 16, fontWeight: 800, color: COLORS.gold }}>90-day</div>
                <div style={{ fontSize: 10, color: "#94A3B8" }}>refund guarantee</div>
              </div>
            </div>
          </div>
          <a
            href={ACADEMY_URL}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              background: COLORS.gold,
              color: COLORS.navy,
              fontSize: 13,
              fontWeight: 800,
              padding: "12px 24px",
              borderRadius: 10,
              textDecoration: "none",
              whiteSpace: "nowrap",
            }}
          >
            Join July Cohort →
          </a>
        </div>
      </div>
    );
  };

  return (
    <div style={{ fontFamily: "'Inter', system-ui, sans-serif", background: "#F8FAFC", minHeight: "100vh", color: COLORS.gray800, paddingBottom: showStickyBanner ? 76 : 0, transition: "padding-bottom 0.2s" }}>

      {/* Sticky scroll-triggered funnel banner */}
      {showStickyBanner && (
        <div
          style={{
            position: "fixed",
            bottom: 0,
            left: 0,
            right: 0,
            zIndex: 999,
            background: `linear-gradient(90deg, ${COLORS.navy} 0%, #3B1F66 100%)`,
            borderTop: `2px solid ${COLORS.gold}`,
            padding: "12px 20px",
            boxShadow: "0 -4px 20px rgba(0,0,0,0.25)",
          }}
        >
          <div
            style={{
              maxWidth: 1100,
              margin: "0 auto",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 16,
              flexWrap: "wrap",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12, flex: "1 1 260px" }}>
              <span style={{ fontSize: 22 }}>🎓</span>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: COLORS.white }}>
                  Section 8 Landlords: Build $10K–$25K/mo cash flow
                </div>
                <div style={{ fontSize: 11, color: "#C9B8E8" }}>
                  July cohort — $997 · 35 spots left · 90-day refund guarantee
                </div>
              </div>
            </div>
            <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <a
                href={ACADEMY_URL}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  background: COLORS.gold,
                  color: COLORS.navy,
                  fontSize: 12,
                  fontWeight: 800,
                  padding: "9px 18px",
                  borderRadius: 8,
                  textDecoration: "none",
                  whiteSpace: "nowrap",
                }}
              >
                Join the Academy →
              </a>
              <button
                onClick={() => {
                  setBannerDismissed(true);
                  setShowStickyBanner(false);
                }}
                aria-label="Dismiss banner"
                style={{
                  background: "none",
                  border: "none",
                  color: "#94A3B8",
                  fontSize: 18,
                  cursor: "pointer",
                  padding: "0 4px",
                  lineHeight: 1,
                }}
              >
                ✕
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Header */}
      <div style={{ background: COLORS.navy, color: COLORS.white, padding: "0" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "28px 24px 0" }}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: 16, marginBottom: 24 }}>
            <div style={{ background: COLORS.blue, borderRadius: 12, padding: "10px 14px", fontSize: 24 }}>🏠</div>
            <div>
              <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, letterSpacing: "-0.3px" }}>
                Section 8 Housing Tracker
              </h1>
              <p style={{ margin: "4px 0 0", fontSize: 13, color: "#94A3B8" }}>
                Top 15 states · {allAuthorities.length} housing authorities · Real application links
              </p>
            </div>
          </div>
          {/* Stat Bar */}
          <div style={{ display: "flex", gap: 0, borderTop: "1px solid #2D3F5E", marginTop: 4 }}>
            {[
              { label: "Total Authorities", value: allAuthorities.length },
              { label: "Open Waitlists", value: allAuthorities.filter((a) => a.waitlistOpen).length },
              { label: "States Covered", value: 15 },
              { label: "Doc Checklist", value: `${docProgress}%` },
            ].map((s, i) => (
              <div
                key={i}
                style={{
                  flex: 1,
                  padding: "14px 16px",
                  borderRight: i < 3 ? "1px solid #2D3F5E" : "none",
                  textAlign: "center",
                }}
              >
                <div style={{ fontSize: 22, fontWeight: 800, color: COLORS.white }}>{s.value}</div>
                <div style={{ fontSize: 11, color: "#94A3B8", marginTop: 2 }}>{s.label}</div>
              </div>
            ))}
          </div>
          {/* Tabs */}
          <div style={{ display: "flex", gap: 0, marginTop: 4 }}>
            {["tracker", "checklist", "resources", "academy"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  padding: "12px 20px",
                  fontSize: 13,
                  fontWeight: 600,
                  color: activeTab === tab ? COLORS.white : tab === "academy" ? "#F0D386" : "#94A3B8",
                  borderBottom: activeTab === tab ? `2px solid ${tab === "academy" ? COLORS.gold : COLORS.blue}` : "2px solid transparent",
                  textTransform: "capitalize",
                  letterSpacing: "0.3px",
                  whiteSpace: "nowrap",
                }}
              >
                {tab === "tracker"
                  ? "🗺 Authority Tracker"
                  : tab === "checklist"
                  ? "📋 Document Checklist"
                  : tab === "resources"
                  ? "📞 Resources"
                  : "🎓 Join the Academy"}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "24px" }}>

        {/* TRACKER TAB */}
        {activeTab === "tracker" && (
          <>
            {/* Filters */}
            <div
              style={{
                background: COLORS.white,
                borderRadius: 12,
                padding: "16px 20px",
                marginBottom: 20,
                display: "flex",
                flexWrap: "wrap",
                gap: 12,
                alignItems: "center",
                boxShadow: "0 1px 3px rgba(0,0,0,0.07)",
                border: `1px solid ${COLORS.gray200}`,
              }}
            >
              <input
                type="text"
                placeholder="Search by city, name, or state..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{
                  border: `1px solid ${COLORS.gray200}`,
                  borderRadius: 8,
                  padding: "8px 14px",
                  fontSize: 13,
                  flex: "1 1 200px",
                  outline: "none",
                  color: COLORS.gray800,
                }}
              />
              <select
                value={selectedState}
                onChange={(e) => setSelectedState(e.target.value)}
                style={{
                  border: `1px solid ${COLORS.gray200}`,
                  borderRadius: 8,
                  padding: "8px 14px",
                  fontSize: 13,
                  background: COLORS.white,
                  color: COLORS.gray800,
                  cursor: "pointer",
                  minWidth: 160,
                }}
              >
                {allStates.map((s) => (
                  <option key={s}>{s === "All" ? "All States" : s}</option>
                ))}
              </select>
              <select
                value={waitlistFilter}
                onChange={(e) => setWaitlistFilter(e.target.value)}
                style={{
                  border: `1px solid ${COLORS.gray200}`,
                  borderRadius: 8,
                  padding: "8px 14px",
                  fontSize: 13,
                  background: COLORS.white,
                  color: COLORS.gray800,
                  cursor: "pointer",
                  minWidth: 140,
                }}
              >
                <option value="All">All Waitlists</option>
                <option value="Open">Open Only</option>
                <option value="Closed">Closed Only</option>
              </select>
              <select
                value={bedroomFilter}
                onChange={(e) => setBedroomFilter(e.target.value)}
                style={{
                  border: `1px solid ${COLORS.gray200}`,
                  borderRadius: 8,
                  padding: "8px 14px",
                  fontSize: 13,
                  background: COLORS.white,
                  color: COLORS.gray800,
                  cursor: "pointer",
                  minWidth: 140,
                }}
              >
                <option value="All">All Bedroom Sizes</option>
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>{n} Bedroom{n > 1 ? "s" : ""}</option>
                ))}
              </select>
              <div style={{ fontSize: 12, color: COLORS.gray400, marginLeft: "auto" }}>
                {filtered.length} results · <span style={{ color: COLORS.green, fontWeight: 600 }}>{openCount} open</span>
              </div>
            </div>

            {/* Cards */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 16 }}>
              {filtered.map((auth) => {
                const isExpanded = expandedCards[auth.name];
                return (
                  <div
                    key={auth.name}
                    style={{
                      background: COLORS.white,
                      borderRadius: 12,
                      border: `1px solid ${COLORS.gray200}`,
                      overflow: "hidden",
                      boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
                      transition: "box-shadow 0.2s",
                    }}
                  >
                    {/* Card Header */}
                    <div style={{ padding: "16px 18px 12px", borderBottom: `1px solid ${COLORS.gray100}` }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
                        <div style={{ flex: 1 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                            <span
                              style={{
                                background: COLORS.lightBlue,
                                color: COLORS.blue,
                                fontSize: 11,
                                fontWeight: 700,
                                padding: "2px 8px",
                                borderRadius: 20,
                              }}
                            >
                              {auth.stateAbbr}
                            </span>
                            <span
                              style={{
                                background: auth.waitlistOpen ? COLORS.greenLight : COLORS.redLight,
                                color: auth.waitlistOpen ? COLORS.green : COLORS.red,
                                fontSize: 11,
                                fontWeight: 700,
                                padding: "2px 8px",
                                borderRadius: 20,
                              }}
                            >
                              {auth.waitlistOpen ? "● Open" : "● Closed"}
                            </span>
                          </div>
                          <h3 style={{ margin: 0, fontSize: 14, fontWeight: 700, lineHeight: 1.3, color: COLORS.navy }}>
                            {auth.name}
                          </h3>
                          <p style={{ margin: "4px 0 0", fontSize: 12, color: COLORS.gray400 }}>
                            📍 {auth.city} · {auth.area}
                          </p>
                        </div>
                        {auth.familyFriendly && (
                          <span title="Family-Friendly Area" style={{ fontSize: 20 }}>👨‍👩‍👧‍👦</span>
                        )}
                      </div>
                    </div>

                    {/* Bedroom Sizes */}
                    <div style={{ padding: "10px 18px", display: "flex", gap: 6, flexWrap: "wrap", borderBottom: `1px solid ${COLORS.gray100}` }}>
                      <span style={{ fontSize: 11, color: COLORS.gray400, marginRight: 2, alignSelf: "center" }}>Bedrooms:</span>
                      {auth.bedroomSizes.map((b) => (
                        <span
                          key={b}
                          style={{
                            background: COLORS.tealLight,
                            color: COLORS.teal,
                            fontSize: 11,
                            fontWeight: 700,
                            padding: "2px 8px",
                            borderRadius: 6,
                          }}
                        >
                          {b}BR
                        </span>
                      ))}
                    </div>

                    {/* Notes (collapsed) */}
                    {isExpanded && (
                      <div style={{ padding: "10px 18px", background: COLORS.gray100, borderBottom: `1px solid ${COLORS.gray200}` }}>
                        <p style={{ margin: 0, fontSize: 12, color: COLORS.gray600, lineHeight: 1.5 }}>
                          💡 {auth.notes}
                        </p>
                        <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 4 }}>
                          <p style={{ margin: 0, fontSize: 12, color: COLORS.gray600 }}>📞 {auth.phone}</p>
                          <p style={{ margin: 0, fontSize: 12, color: COLORS.gray600 }}>✉️ {auth.email}</p>
                        </div>
                      </div>
                    )}

                    {/* Actions */}
                    <div style={{ padding: "12px 18px", display: "flex", gap: 8, alignItems: "center" }}>
                      <a
                        href={auth.applyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          background: COLORS.blue,
                          color: COLORS.white,
                          fontSize: 12,
                          fontWeight: 700,
                          padding: "7px 14px",
                          borderRadius: 8,
                          textDecoration: "none",
                          flex: 1,
                          textAlign: "center",
                        }}
                      >
                        Apply Now →
                      </a>
                      <a
                        href={auth.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          border: `1px solid ${COLORS.gray200}`,
                          color: COLORS.gray600,
                          fontSize: 12,
                          fontWeight: 600,
                          padding: "7px 12px",
                          borderRadius: 8,
                          textDecoration: "none",
                          textAlign: "center",
                        }}
                      >
                        Website
                      </a>
                      <button
                        onClick={() => toggleCard(auth.name)}
                        style={{
                          border: `1px solid ${COLORS.gray200}`,
                          background: "none",
                          color: COLORS.gray600,
                          fontSize: 12,
                          fontWeight: 600,
                          padding: "7px 10px",
                          borderRadius: 8,
                          cursor: "pointer",
                        }}
                      >
                        {isExpanded ? "▲" : "▼"}
                      </button>
                    </div>
                  </div>
                );
              })}
              {filtered.length === 0 && (
                <div
                  style={{
                    gridColumn: "1 / -1",
                    textAlign: "center",
                    padding: "60px 20px",
                    color: COLORS.gray400,
                    background: COLORS.white,
                    borderRadius: 12,
                    border: `1px solid ${COLORS.gray200}`,
                  }}
                >
                  <div style={{ fontSize: 40, marginBottom: 12 }}>🔍</div>
                  <p style={{ margin: 0, fontWeight: 600 }}>No authorities match your filters</p>
                  <p style={{ margin: "6px 0 0", fontSize: 13 }}>Try adjusting your search or filters above</p>
                </div>
              )}
            </div>
          </>
        )}

        {/* CHECKLIST TAB */}
        {activeTab === "checklist" && (
          <div style={{ maxWidth: 700, margin: "0 auto" }}>
            <div style={{ background: COLORS.white, borderRadius: 12, border: `1px solid ${COLORS.gray200}`, overflow: "hidden", boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}>
              <div style={{ padding: "20px 24px", background: COLORS.navy, color: COLORS.white }}>
                <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>📋 Application Document Checklist</h2>
                <p style={{ margin: "6px 0 0", fontSize: 13, color: "#94A3B8" }}>
                  Gather these documents before applying to any housing authority
                </p>
                {/* Progress Bar */}
                <div style={{ marginTop: 14 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#94A3B8", marginBottom: 6 }}>
                    <span>{Object.values(checkedDocs).filter(Boolean).length} of {DOCS_CHECKLIST.length} documents ready</span>
                    <span style={{ fontWeight: 700, color: docProgress === 100 ? "#4ADE80" : COLORS.white }}>{docProgress}%</span>
                  </div>
                  <div style={{ background: "#2D3F5E", borderRadius: 20, height: 8, overflow: "hidden" }}>
                    <div
                      style={{
                        width: `${docProgress}%`,
                        height: "100%",
                        background: docProgress === 100 ? "#4ADE80" : COLORS.blue,
                        borderRadius: 20,
                        transition: "width 0.3s ease",
                      }}
                    />
                  </div>
                </div>
              </div>
              <div style={{ padding: "8px 0" }}>
                {docCategories.map((cat) => (
                  <div key={cat}>
                    <div style={{ padding: "12px 24px 6px", fontSize: 11, fontWeight: 700, color: COLORS.gray400, letterSpacing: "0.8px", textTransform: "uppercase" }}>
                      {cat}
                    </div>
                    {DOCS_CHECKLIST.filter((d) => d.category === cat).map((doc) => (
                      <label
                        key={doc.id}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 14,
                          padding: "11px 24px",
                          cursor: "pointer",
                          background: checkedDocs[doc.id] ? COLORS.greenLight : "transparent",
                          borderLeft: `3px solid ${checkedDocs[doc.id] ? COLORS.green : "transparent"}`,
                          transition: "background 0.15s",
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={!!checkedDocs[doc.id]}
                          onChange={(e) => setCheckedDocs((prev) => ({ ...prev, [doc.id]: e.target.checked }))}
                          style={{ width: 16, height: 16, accentColor: COLORS.green, cursor: "pointer" }}
                        />
                        <span style={{ fontSize: 13, color: checkedDocs[doc.id] ? COLORS.green : COLORS.gray800, textDecoration: checkedDocs[doc.id] ? "line-through" : "none" }}>
                          {doc.item}
                        </span>
                      </label>
                    ))}
                  </div>
                ))}
              </div>
              {docProgress === 100 && (
                <div style={{ padding: "16px 24px", background: COLORS.greenLight, borderTop: `1px solid ${COLORS.gray200}`, textAlign: "center" }}>
                  <span style={{ fontSize: 14, fontWeight: 700, color: COLORS.green }}>✅ You're ready to apply! Head to the tracker to find open waitlists.</span>
                </div>
              )}
            </div>
            <div style={{ marginTop: 20 }}>
              <AcademyBanner variant="compact" />
            </div>
          </div>
        )}

        {/* RESOURCES TAB */}
        {activeTab === "resources" && (
          <div style={{ maxWidth: 800, margin: "0 auto", display: "flex", flexDirection: "column", gap: 16 }}>
            {/* National Resources */}
            <div style={{ background: COLORS.white, borderRadius: 12, border: `1px solid ${COLORS.gray200}`, overflow: "hidden", boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}>
              <div style={{ padding: "16px 24px", background: COLORS.navy, color: COLORS.white }}>
                <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>🇺🇸 National Housing Resources</h2>
              </div>
              <div style={{ padding: "8px 0" }}>
                {[
                  { name: "HUD Official Website", desc: "Apply for housing assistance, find local PHAs", url: "https://www.hud.gov", phone: "1-800-569-4287", icon: "🏛️" },
                  { name: "HUD Housing Counseling Locator", desc: "Find HUD-approved housing counselors near you", url: "https://apps.hud.gov/offices/hsg/sfh/hcc/hcs.cfm", phone: "1-800-569-4287", icon: "🔍" },
                  { name: "USA.gov Section 8 Guide", desc: "Step-by-step government guide to applying for Section 8", url: "https://www.usa.gov/section-8-housing", phone: "1-844-872-4681", icon: "📘" },
                  { name: "National Low Income Housing Coalition", desc: "Advocacy, data, and resources for affordable housing", url: "https://nlihc.org", phone: "202-662-1530", icon: "🤝" },
                  { name: "Affordable Housing Online", desc: "Search apartments, waitlists, and housing programs by zip", url: "https://affordablehousingonline.com", phone: "N/A", icon: "🏠" },
                  { name: "GoSection8 (Voucher Listings)", desc: "Browse Section 8 accepted rental listings nationwide", url: "https://www.gosection8.com", phone: "N/A", icon: "📋" },
                ].map((r, i) => (
                  <div key={i} style={{ padding: "14px 24px", borderBottom: `1px solid ${COLORS.gray100}`, display: "flex", gap: 14, alignItems: "flex-start" }}>
                    <span style={{ fontSize: 22, marginTop: 2 }}>{r.icon}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                        <span style={{ fontSize: 14, fontWeight: 700, color: COLORS.navy }}>{r.name}</span>
                        <a href={r.url} target="_blank" rel="noopener noreferrer" style={{ fontSize: 12, color: COLORS.blue, fontWeight: 600, textDecoration: "none" }}>Visit Site →</a>
                      </div>
                      <p style={{ margin: "3px 0 0", fontSize: 12, color: COLORS.gray600 }}>{r.desc}</p>
                      {r.phone !== "N/A" && (
                        <p style={{ margin: "3px 0 0", fontSize: 12, color: COLORS.gray400 }}>📞 {r.phone}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <AcademyBanner variant="full" />

            {/* Tips Card */}
            <div style={{ background: COLORS.amberLight, borderRadius: 12, border: `1px solid #FDE68A`, padding: "20px 24px" }}>
              <h3 style={{ margin: "0 0 12px", fontSize: 15, fontWeight: 700, color: COLORS.amber }}>💡 Tips for a Stronger Application</h3>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                {[
                  "Apply to multiple housing authorities at once — there's no limit",
                  "Keep copies of all submitted documents in a folder",
                  "Update your contact info immediately if it changes",
                  "Respond quickly to any letters or calls from the PHA",
                  "Some PHAs offer emergency preference for families with children",
                  "Ask about portability — you may be able to use a voucher in another city",
                  "Track your waitlist position by saving confirmation numbers",
                  "Look for smaller cities/counties — shorter waitlists than big cities",
                ].map((tip, i) => (
                  <div key={i} style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                    <span style={{ color: COLORS.amber, fontWeight: 800, fontSize: 13, marginTop: 1 }}>→</span>
                    <span style={{ fontSize: 12, color: COLORS.gray800, lineHeight: 1.5 }}>{tip}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Emergency Resources */}
            <div style={{ background: COLORS.white, borderRadius: 12, border: `1px solid ${COLORS.gray200}`, overflow: "hidden", boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}>
              <div style={{ padding: "16px 24px", background: "#7C3AED", color: COLORS.white }}>
                <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>🚨 Emergency Housing Contacts</h2>
              </div>
              <div style={{ padding: "8px 0" }}>
                {[
                  { name: "National Call Center for Homeless Veterans", phone: "1-877-424-3838", available: "24/7" },
                  { name: "HUD Emergency Housing Line", phone: "1-800-569-4287", available: "Mon–Fri 9am–5pm ET" },
                  { name: "Domestic Violence Hotline (housing help)", phone: "1-800-799-7233", available: "24/7" },
                  { name: "211 Helpline (local housing resources)", phone: "Dial 211", available: "24/7 in most states" },
                  { name: "USDA Rural Housing Assistance", phone: "1-800-292-8293", available: "Mon–Fri" },
                ].map((c, i) => (
                  <div key={i} style={{ padding: "12px 24px", borderBottom: `1px solid ${COLORS.gray100}`, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: COLORS.gray800 }}>{c.name}</div>
                      <div style={{ fontSize: 12, color: COLORS.gray400, marginTop: 2 }}>{c.available}</div>
                    </div>
                    <span style={{ fontSize: 13, fontWeight: 700, color: "#7C3AED", background: "#F3E8FF", padding: "4px 12px", borderRadius: 8 }}>{c.phone}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ACADEMY TAB */}
        {activeTab === "academy" && (
          <div style={{ maxWidth: 820, margin: "0 auto" }}>
            {/* Hero */}
            <div
              style={{
                background: `linear-gradient(135deg, ${COLORS.navy} 0%, #3B1F66 100%)`,
                borderRadius: 14,
                padding: "32px 28px",
                position: "relative",
                overflow: "hidden",
                marginBottom: 20,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: -60,
                  right: -60,
                  width: 220,
                  height: 220,
                  borderRadius: "50%",
                  background: "radial-gradient(circle, rgba(184,134,11,0.3) 0%, transparent 70%)",
                }}
              />
              <span
                style={{
                  background: COLORS.gold,
                  color: COLORS.navy,
                  fontSize: 11,
                  fontWeight: 800,
                  padding: "4px 12px",
                  borderRadius: 20,
                  letterSpacing: "0.5px",
                }}
              >
                🏆 PROFESSIONAL CERTIFICATION PROGRAM
              </span>
              <h2 style={{ margin: "14px 0 8px", fontSize: 24, fontWeight: 800, color: COLORS.white, lineHeight: 1.25, position: "relative" }}>
                Become a Section 8 Landlord — Build $10K–$25K/Month in Government-Backed Cash Flow
              </h2>
              <p style={{ margin: 0, fontSize: 14, color: "#C9B8E8", lineHeight: 1.6, maxWidth: 600, position: "relative" }}>
                The Section 8 Landlord Cashflow Academy™ is a recession-proof, step-by-step certification system used by 800+ students to acquire and scale Section 8 rental portfolios — taught by an investor who owns 50+ units worth $17M+.
              </p>
              <div style={{ display: "flex", gap: 22, marginTop: 18, flexWrap: "wrap", position: "relative" }}>
                {[
                  ["50+", "Units owned by instructor"],
                  ["$17M+", "Instructor portfolio value"],
                  ["800+", "Students trained"],
                  ["92%", "Occupancy rate"],
                ].map(([num, label], i) => (
                  <div key={i}>
                    <div style={{ fontSize: 20, fontWeight: 800, color: COLORS.gold }}>{num}</div>
                    <div style={{ fontSize: 11, color: "#94A3B8" }}>{label}</div>
                  </div>
                ))}
              </div>
              <a
                href={ACADEMY_URL}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "inline-block",
                  marginTop: 22,
                  background: COLORS.gold,
                  color: COLORS.navy,
                  fontSize: 14,
                  fontWeight: 800,
                  padding: "13px 26px",
                  borderRadius: 10,
                  textDecoration: "none",
                  position: "relative",
                }}
              >
                Join July Cohort — $997 →
              </a>
              <p style={{ margin: "10px 0 0", fontSize: 11, color: "#94A3B8", position: "relative" }}>
                🔒 Secure checkout · Save $782 vs. September cohort · 35 of 50 spots remaining
              </p>
            </div>

            {/* What you get */}
            <div style={{ background: COLORS.white, borderRadius: 12, border: `1px solid ${COLORS.gray200}`, overflow: "hidden", boxShadow: "0 1px 4px rgba(0,0,0,0.06)", marginBottom: 16 }}>
              <div style={{ padding: "16px 24px", borderBottom: `1px solid ${COLORS.gray100}` }}>
                <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: COLORS.navy }}>📚 The 12-Module Certification System</h3>
              </div>
              <div style={{ padding: "8px 0" }}>
                {[
                  { mod: "1", title: "Section 8 Fundamentals", items: "How HUD vouchers work, state-by-state differences, property eligibility" },
                  { mod: "2", title: "Market Selection Mastery", items: "5-factor market analysis, population growth, voucher wait-list data" },
                  { mod: "3", title: "Deal Analysis & Acquisition", items: "Deal Calculator Tool, negotiation strategy, financing options" },
                  { mod: "4", title: "Tenant Screening & Placement", items: "Tenant Scorecard, HUD inspection prep, lease templates" },
                  { mod: "5", title: "Property Management & Scale", items: "Maintenance systems, PHA relationships, scaling to 10 properties" },
                  { mod: "6", title: "Compliance & Risk Management", items: "Fair Housing law, inspection readiness, exit strategies" },
                ].map((m) => (
                  <div key={m.mod} style={{ display: "flex", gap: 14, padding: "12px 24px", borderBottom: `1px solid ${COLORS.gray100}` }}>
                    <div
                      style={{
                        width: 28,
                        height: 28,
                        flexShrink: 0,
                        borderRadius: 8,
                        background: COLORS.goldLight,
                        color: COLORS.goldDark,
                        fontSize: 12,
                        fontWeight: 800,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {m.mod}
                    </div>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: COLORS.gray800 }}>{m.title}</div>
                      <div style={{ fontSize: 12, color: COLORS.gray600, marginTop: 2 }}>{m.items}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Toolkit + bonuses */}
            <div style={{ background: COLORS.white, borderRadius: 12, border: `1px solid ${COLORS.gray200}`, overflow: "hidden", boxShadow: "0 1px 4px rgba(0,0,0,0.06)", marginBottom: 16 }}>
              <div style={{ padding: "16px 24px", borderBottom: `1px solid ${COLORS.gray100}` }}>
                <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: COLORS.navy }}>🛠️ Plug-and-Play Toolkit Included</h3>
                <p style={{ margin: "4px 0 0", fontSize: 12, color: COLORS.gray400 }}>Every tool and template you need — no building from scratch</p>
              </div>
              <div style={{ padding: "14px 24px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px 20px" }}>
                {[
                  ["Deal Calculator Tool", "$497"],
                  ["Market Selection Spreadsheet", "$597"],
                  ["Property Compliance Checklist", "$297"],
                  ["Tenant Screening Framework", "$397"],
                  ["Lease Agreement Templates", "$497"],
                  ["Entity Structure Diagram", "$297"],
                  ["Insider Investor Interviews", "$997"],
                  ["Inspection Readiness Checklist", "$297"],
                  ["PHA Vetting Checklist", "$297"],
                  ["Risk Mitigation Framework", "$397"],
                  ["Seller Call Scripts", "$197"],
                  ["Negotiation Templates", "$297"],
                  ["Offer Framing Language", "$197"],
                  ["Follow-Up Email Templates", "$197"],
                  ["Lifetime Community Access", "$1,597"],
                  ["Full 12-Module System", "$2,997"],
                ].map(([name, val], i) => (
                  <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 12.5, padding: "6px 0", borderBottom: `1px dashed ${COLORS.gray200}` }}>
                    <span style={{ color: COLORS.gray800 }}>✓ {name}</span>
                    <span style={{ color: COLORS.gray400, fontWeight: 600 }}>{val}</span>
                  </div>
                ))}
              </div>
              <div
                style={{
                  margin: "0 24px 20px",
                  padding: "14px 18px",
                  background: COLORS.goldLight,
                  borderRadius: 10,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 8,
                }}
              >
                <div>
                  <div style={{ fontSize: 12, color: COLORS.goldDark, fontWeight: 600 }}>Total Value</div>
                  <div style={{ fontSize: 20, fontWeight: 800, color: COLORS.goldDark, textDecoration: "line-through", opacity: 0.6 }}>$10,455</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 12, color: COLORS.goldDark, fontWeight: 600 }}>You Pay (July Cohort)</div>
                  <div style={{ fontSize: 26, fontWeight: 800, color: COLORS.goldDark }}>$997</div>
                </div>
              </div>
            </div>

            {/* Live cohort support */}
            <div style={{ background: COLORS.white, borderRadius: 12, border: `1px solid ${COLORS.gray200}`, overflow: "hidden", boxShadow: "0 1px 4px rgba(0,0,0,0.06)", marginBottom: 16 }}>
              <div style={{ padding: "16px 24px", borderBottom: `1px solid ${COLORS.gray100}` }}>
                <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: COLORS.navy }}>👥 Live Cohort Support — Not Just Pre-Recorded Videos</h3>
              </div>
              <div style={{ padding: "14px 24px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                {[
                  ["🔥", "Live Cohort Kickoff", "2-hour orientation to map your first 90 days. Recording provided if you can't attend live."],
                  ["💬", "Monthly Live Q&A Calls", "Direct access to the instructor every month to get your questions answered in real time."],
                  ["📊", "Personal Deal Reviews", "Submit any property you're considering and get expert eyes on the numbers within 48 hours."],
                  ["👥", "Private Student Community", "Capped at 50 students per cohort — a tight-knit mastermind, not a noisy group of thousands."],
                ].map(([icon, title, desc], i) => (
                  <div key={i}>
                    <div style={{ fontSize: 20, marginBottom: 6 }}>{icon}</div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: COLORS.gray800 }}>{title}</div>
                    <div style={{ fontSize: 12, color: COLORS.gray600, marginTop: 3, lineHeight: 1.5 }}>{desc}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Guarantee */}
            <div style={{ background: COLORS.greenLight, borderRadius: 12, border: `1px solid #BBF7D0`, padding: "20px 24px", marginBottom: 16 }}>
              <h3 style={{ margin: "0 0 8px", fontSize: 15, fontWeight: 700, color: COLORS.green }}>🛡️ 90-Day "First Deal or Refund" Guarantee</h3>
              <p style={{ margin: 0, fontSize: 12.5, color: COLORS.gray600, lineHeight: 1.6 }}>
                Complete 80%+ of the modules, analyze 25+ properties, submit 5+ for instructor review, and attend 3+ live Q&A calls. If you've done the work and haven't had at least one property marked "approved to pursue," you get a 100% refund. No work, no refund — but if you follow the system, the instructor's track record across 800+ students shows everyone who does the work finds a viable deal.
              </p>
            </div>

            {/* Final CTA */}
            <div
              style={{
                background: `linear-gradient(135deg, ${COLORS.navy} 0%, #3B1F66 100%)`,
                borderRadius: 14,
                padding: "26px 28px",
                textAlign: "center",
              }}
            >
              <h3 style={{ margin: "0 0 6px", fontSize: 18, fontWeight: 800, color: COLORS.white }}>
                Ready to turn vouchers into reliable cash flow?
              </h3>
              <p style={{ margin: "0 0 18px", fontSize: 13, color: "#C9B8E8" }}>
                35 spots remaining in the July cohort · Next cohort starts 60+ days later at $1,779
              </p>
              <a
                href={ACADEMY_URL}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "inline-block",
                  background: COLORS.gold,
                  color: COLORS.navy,
                  fontSize: 14,
                  fontWeight: 800,
                  padding: "13px 28px",
                  borderRadius: 10,
                  textDecoration: "none",
                }}
              >
                Join July Cohort — $997 →
              </a>
              <p style={{ margin: "12px 0 0", fontSize: 10.5, color: "#94A3B8" }}>
                Educational purposes only — not financial, legal, or investment advice. Individual results vary.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div style={{ textAlign: "center", padding: "24px", fontSize: 12, color: COLORS.gray400, borderTop: `1px solid ${COLORS.gray200}`, marginTop: 8, background: COLORS.white }}>
        Information is provided for guidance only. Always verify waitlist status and application details directly with each housing authority. Waitlist status changes frequently.
      </div>
    </div>
  );
}