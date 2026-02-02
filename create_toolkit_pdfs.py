"""
Generate all PDF toolkits for Section 8 Landlord Course
"""
import os
from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, ListFlowable, ListItem

# Output directory
OUTPUT_DIR = os.path.join(os.path.dirname(__file__), 'section8landlord', 'nextjs_space', 'public', 'toolkit')
os.makedirs(OUTPUT_DIR, exist_ok=True)

# Custom styles
styles = getSampleStyleSheet()
styles.add(ParagraphStyle(
    name='Title1',
    fontSize=18,
    spaceAfter=6,
    textColor=colors.HexColor('#2C3E50'),
    fontName='Helvetica-Bold'
))
styles.add(ParagraphStyle(
    name='Title2',
    fontSize=14,
    spaceAfter=12,
    textColor=colors.HexColor('#3498DB'),
    fontName='Helvetica-Bold'
))
styles.add(ParagraphStyle(
    name='SectionHeader',
    fontSize=12,
    spaceBefore=16,
    spaceAfter=8,
    textColor=colors.white,
    backColor=colors.HexColor('#2C3E50'),
    fontName='Helvetica-Bold',
    leftIndent=6,
    rightIndent=6,
    leading=18
))
styles.add(ParagraphStyle(
    name='SubHeader',
    fontSize=11,
    spaceBefore=12,
    spaceAfter=6,
    textColor=colors.HexColor('#2C3E50'),
    fontName='Helvetica-Bold'
))
styles.add(ParagraphStyle(
    name='CustomBody',
    fontSize=10,
    spaceAfter=6,
    textColor=colors.HexColor('#2C3E50'),
    leading=14
))
styles.add(ParagraphStyle(
    name='BulletText',
    fontSize=10,
    leftIndent=20,
    spaceAfter=4,
    textColor=colors.HexColor('#2C3E50'),
    bulletIndent=10,
    leading=14
))

def create_header(story, title, subtitle=None):
    story.append(Paragraph("THE SECTION 8 CASHFLOW SYSTEM™", styles['Title1']))
    story.append(Paragraph(title, styles['Title2']))
    if subtitle:
        story.append(Paragraph(f"<i>{subtitle}</i>", styles['CustomBody']))
    story.append(Spacer(1, 12))

def create_section(story, title):
    story.append(Paragraph(title, styles['SectionHeader']))
    story.append(Spacer(1, 6))

def add_bullets(story, items):
    for item in items:
        story.append(Paragraph(f"• {item}", styles['BulletText']))
    story.append(Spacer(1, 8))

def create_pha_vetting_checklist():
    """Create PHA Vetting Checklist PDF"""
    doc = SimpleDocTemplate(
        os.path.join(OUTPUT_DIR, "PHA_Vetting_Checklist.pdf"),
        pagesize=letter,
        rightMargin=0.75*inch,
        leftMargin=0.75*inch,
        topMargin=0.75*inch,
        bottomMargin=0.75*inch
    )
    story = []
    
    create_header(story, "PHA Vetting Checklist", '"Avoid Slow, Broken PHAs"')
    
    story.append(Paragraph("<b>Purpose:</b> Evaluate Public Housing Authority performance BEFORE investing in any market. Complete this checklist for every PHA in your target areas.", styles['CustomBody']))
    story.append(Spacer(1, 12))
    
    create_section(story, "CORE PHA PERFORMANCE METRICS")
    add_bullets(story, [
        "SEMAP Score (Target: 90+) - Available at HUD.gov",
        "HCV Utilization Rate (Target: 95%+) - Higher = more vouchers in use",
        "Payment Timeliness (Target: 100% on-time) - Ask landlords directly",
        "Inspection Turnaround (Target: <30 days) - Critical for cash flow",
        "Voucher Processing Time (Target: <60 days) - New tenant approval speed"
    ])
    
    create_section(story, "OPERATIONAL EFFICIENCY ASSESSMENT")
    add_bullets(story, [
        "Online landlord portal available (Yes/No)",
        "Direct deposit payments offered (Yes/No)",
        "Responsive to phone calls (<24 hours callback)",
        "Dedicated landlord liaison or contact",
        "Clear inspection standards communicated"
    ])
    
    create_section(story, "PROGRAM CAPACITY & STABILITY")
    add_bullets(story, [
        "Wait list status (Open/Closed) - Open lists = more demand",
        "Number of vouchers administered (larger = more stable)",
        "Funding status (check for budget issues)",
        "Staff turnover rate (high turnover = problems)",
        "Recent program changes or policy updates"
    ])
    
    create_section(story, "RED FLAGS - AUTOMATIC DISQUALIFIERS")
    add_bullets(story, [
        "SEMAP score below 80",
        "Payment delays over 30 days common",
        "Inspection wait times over 60 days",
        "Budget freeze or funding cuts announced",
        "High landlord complaints in online forums",
        "Recent HUD sanctions or investigations",
        "Staff unable to answer basic questions",
        "No online payment system",
        "Inconsistent policy application",
        "Poor communication/unresponsive"
    ])
    
    create_section(story, "RESOURCES FOR PHA RESEARCH")
    add_bullets(story, [
        "HUD.gov - Official SEMAP scores and PHA data",
        "BiggerPockets Forums - Landlord experiences",
        "Local real estate investor groups",
        "Direct calls to PHA offices",
        "Current Section 8 landlords in the market"
    ])
    
    create_section(story, "FINAL ASSESSMENT")
    story.append(Paragraph("<b>APPROVED:</b> All metrics pass, no red flags", styles['CustomBody']))
    story.append(Paragraph("<b>CONDITIONAL:</b> Minor concerns, proceed with caution", styles['CustomBody']))
    story.append(Paragraph("<b>REJECTED:</b> 2+ red flags or critical metric failures", styles['CustomBody']))
    
    story.append(Spacer(1, 20))
    story.append(Paragraph("© 2025 The Section 8 Cashflow System™. All Rights Reserved.", styles['CustomBody']))
    
    doc.build(story)
    print("✓ Created PHA_Vetting_Checklist.pdf")

def create_inspection_readiness_checklist():
    """Create Inspection Readiness Checklist PDF"""
    doc = SimpleDocTemplate(
        os.path.join(OUTPUT_DIR, "Inspection_Readiness_Checklist.pdf"),
        pagesize=letter,
        rightMargin=0.75*inch,
        leftMargin=0.75*inch,
        topMargin=0.75*inch,
        bottomMargin=0.75*inch
    )
    story = []
    
    create_header(story, "Inspection Readiness Checklist", '"Prevent $10,000 Surprises"')
    
    story.append(Paragraph("<b>Purpose:</b> Ensure your property passes HQS/NSPIRE inspection on the first attempt. Use this checklist 30 days before scheduled PHA inspection.", styles['CustomBody']))
    story.append(Spacer(1, 12))
    
    create_section(story, "PRE-INSPECTION TIMELINE")
    add_bullets(story, [
        "30 Days Out: Complete full internal inspection using this checklist",
        "20 Days Out: Order materials and schedule contractor repairs",
        "10 Days Out: Complete all repairs and replacements",
        "7 Days Out: Final walkthrough and quality check",
        "2 Days Out: Deep clean, test all systems again",
        "Day of Inspection: Turn on all lights, heat/AC, unlock all doors/windows"
    ])
    
    create_section(story, "CRITICAL REQUIREMENTS (Most Common Failures)")
    add_bullets(story, [
        "Smoke Detectors: Every level, inside every bedroom, outside sleeping areas",
        "  - Hardwired OR 10-year sealed battery (no replaceable 9V batteries)",
        "  - Test buttons must work, no expired units",
        "Carbon Monoxide Detectors: Required if gas appliances or attached garage",
        "  - Install outside each sleeping area",
        "GFI Outlets: Kitchen, bathrooms, exterior, garage, within 6ft of water",
        "  - Must trip and reset properly",
        "Water Heater: Temperature 120°F max, TPR valve with discharge pipe",
        "All Windows: Must open, close, and lock; screens intact; no broken glass"
    ])
    
    create_section(story, "ROOM-BY-ROOM CHECKLIST")
    add_bullets(story, [
        "LIVING ROOM: Smoke detector, working outlets, windows operational",
        "KITCHEN: GFI outlets, functional appliances, no leaks, proper ventilation",
        "BEDROOMS: Smoke detector in each, closet door, window egress, outlets work",
        "BATHROOMS: GFI outlets, exhaust fan, no leaks, toilet secured, hot water",
        "BASEMENT: Smoke detector, CO detector if applicable, proper egress"
    ])
    
    create_section(story, "SYSTEMS CHECKS")
    add_bullets(story, [
        "HVAC: Heating reaches 68°F, cooling functional (if applicable)",
        "Plumbing: No leaks, proper drainage, hot water 100-120°F",
        "Electrical: All outlets work, no exposed wiring, panel accessible",
        "Exterior: Steps/railings secure, siding intact, no trip hazards"
    ])
    
    create_section(story, "DAY-OF-INSPECTION CHECKLIST")
    add_bullets(story, [
        "Turn on all lights in every room",
        "Set thermostat to demonstrate heating/cooling",
        "Unlock all doors and windows for inspector access",
        "Provide keys to all locks",
        "Have contractor on standby for minor fixes"
    ])
    
    story.append(Spacer(1, 20))
    story.append(Paragraph("© 2025 The Section 8 Cashflow System™. All Rights Reserved.", styles['CustomBody']))
    
    doc.build(story)
    print("✓ Created Inspection_Readiness_Checklist.pdf")

def create_entity_structure_diagram():
    """Create Entity Structure Diagram PDF"""
    doc = SimpleDocTemplate(
        os.path.join(OUTPUT_DIR, "Entity_Structure_Diagram.pdf"),
        pagesize=letter,
        rightMargin=0.75*inch,
        leftMargin=0.75*inch,
        topMargin=0.75*inch,
        bottomMargin=0.75*inch
    )
    story = []
    
    create_header(story, "Entity Structure Diagram", '"Protect Assets the Right Way"')
    
    story.append(Paragraph("<b>Purpose:</b> Visual guide to recommended LLC structure for maximum asset protection and tax optimization.", styles['CustomBody']))
    story.append(Spacer(1, 12))
    
    create_section(story, "RECOMMENDED STRUCTURE OVERVIEW")
    add_bullets(story, [
        "LEVEL 1: Wyoming Holding Company LLC (parent entity)",
        "  - Holds ownership of all subsidiary LLCs",
        "  - No state income tax, strong privacy protection",
        "  - Asset protection from subsidiary liability",
        "",
        "LEVEL 2: State Subsidiary LLCs (one per state you invest in)",
        "  - Formed in each state where you own property",
        "  - Holds properties in that specific state",
        "  - Provides liability firewall between states",
        "",
        "LEVEL 3: Individual Properties",
        "  - Owned by respective state LLC",
        "  - Insurance at property level"
    ])
    
    create_section(story, "BANKING STRUCTURE")
    add_bullets(story, [
        "Master Operating Account: Wyoming Holding Company",
        "State Operating Accounts: One per state LLC",
        "Property Reserve Accounts: Reserves for each property",
        "CRITICAL: Keep all accounts completely separate"
    ])
    
    create_section(story, "STRUCTURE BY PORTFOLIO SIZE")
    add_bullets(story, [
        "1-3 Properties: Single LLC in property state may suffice",
        "4-20 Properties: Wyoming Holding + State LLCs recommended",
        "20+ Properties: Consider series LLC or separate LLCs per property"
    ])
    
    create_section(story, "SETUP COSTS (APPROXIMATE)")
    add_bullets(story, [
        "Wyoming Holding LLC Formation: $200-500",
        "State LLC Formation: $100-800 (varies by state)",
        "Registered Agent (per LLC): $100-200/year",
        "Operating Agreement: $500-1500 (attorney drafted)"
    ])
    
    create_section(story, "COMPLIANCE REQUIREMENTS")
    add_bullets(story, [
        "Annual reports filed for each LLC",
        "Maintain registered agent in each state",
        "Keep minutes of annual meetings",
        "Never commingle personal and business funds",
        "Maintain adequate insurance coverage"
    ])
    
    create_section(story, "BENEFITS")
    add_bullets(story, [
        "Asset Protection: Liability limited to each LLC",
        "Tax Optimization: Pass-through taxation options",
        "Privacy: Wyoming provides anonymity",
        "Scalability: Easy to add new states/properties",
        "Financing: LLCs can obtain commercial loans"
    ])
    
    story.append(Spacer(1, 12))
    story.append(Paragraph("<b>IMPORTANT:</b> Consult with a real estate attorney and CPA before implementing. State laws vary.", styles['CustomBody']))
    
    story.append(Spacer(1, 20))
    story.append(Paragraph("© 2025 The Section 8 Cashflow System™. All Rights Reserved.", styles['CustomBody']))
    
    doc.build(story)
    print("✓ Created Entity_Structure_Diagram.pdf")

def create_risk_mitigation_framework():
    """Create Risk Mitigation Framework PDF"""
    doc = SimpleDocTemplate(
        os.path.join(OUTPUT_DIR, "Risk_Mitigation_Framework.pdf"),
        pagesize=letter,
        rightMargin=0.75*inch,
        leftMargin=0.75*inch,
        topMargin=0.75*inch,
        bottomMargin=0.75*inch
    )
    story = []
    
    create_header(story, "Risk Mitigation Framework", '"Sleep-at-Night Investing"')
    
    story.append(Paragraph("<b>Purpose:</b> Comprehensive framework covering 6 major risk categories with specific mitigation strategies for Section 8 investing.", styles['CustomBody']))
    story.append(Spacer(1, 12))
    
    create_section(story, "1. REGULATORY RISKS")
    add_bullets(story, [
        "Risk: HUD policy changes, payment standard reductions",
        "Mitigation: Diversify across multiple PHAs",
        "Mitigation: Build reserves for payment fluctuations",
        "Mitigation: Stay updated on HUD announcements"
    ])
    
    create_section(story, "2. OPERATIONAL RISKS")
    add_bullets(story, [
        "Risk: Inspection failures, payment delays",
        "Mitigation: Use inspection checklist religiously",
        "Mitigation: Build relationships with PHA staff",
        "Mitigation: Maintain 3-month operating reserves"
    ])
    
    create_section(story, "3. FINANCIAL RISKS")
    add_bullets(story, [
        "Risk: Interest rate increases, unexpected repairs",
        "Mitigation: Lock in fixed-rate financing when possible",
        "Mitigation: Maintain $5,000+ per property in reserves",
        "Mitigation: Conduct thorough inspections before purchase"
    ])
    
    create_section(story, "4. MARKET RISKS")
    add_bullets(story, [
        "Risk: Neighborhood decline, market concentration",
        "Mitigation: Diversify across 2+ markets minimum",
        "Mitigation: Research neighborhood trends before buying",
        "Mitigation: No more than 30% of portfolio in one market"
    ])
    
    create_section(story, "5. TENANT RISKS")
    add_bullets(story, [
        "Risk: Property damage, lease violations",
        "Mitigation: Screen tenants thoroughly (credit, background, references)",
        "Mitigation: Conduct regular property inspections",
        "Mitigation: Build relationships with tenants",
        "Mitigation: Document everything in writing"
    ])
    
    create_section(story, "6. PHA-SPECIFIC RISKS")
    add_bullets(story, [
        "Risk: Budget freezes, program reductions",
        "Mitigation: Work with multiple PHAs",
        "Mitigation: Monitor PHA financial health",
        "Mitigation: Have backup plans for tenant placement"
    ])
    
    create_section(story, "RESERVE FORMULA")
    add_bullets(story, [
        "Minimum Reserve = (Monthly PITI x 3) + ($5,000 per property)",
        "Example: $1,500 PITI x 3 = $4,500 + $5,000 = $9,500 minimum",
        "Target Reserve: 6 months operating expenses per property"
    ])
    
    create_section(story, "QUARTERLY RISK REVIEW")
    add_bullets(story, [
        "Review PHA payment timeliness",
        "Check insurance coverage adequacy",
        "Verify reserve fund levels",
        "Assess portfolio concentration",
        "Update emergency contacts and procedures"
    ])
    
    story.append(Spacer(1, 20))
    story.append(Paragraph("© 2025 The Section 8 Cashflow System™. All Rights Reserved.", styles['CustomBody']))
    
    doc.build(story)
    print("✓ Created Risk_Mitigation_Framework.pdf")

def create_seller_call_scripts():
    """Create Seller Call Scripts PDF"""
    doc = SimpleDocTemplate(
        os.path.join(OUTPUT_DIR, "Seller_Call_Scripts.pdf"),
        pagesize=letter,
        rightMargin=0.75*inch,
        leftMargin=0.75*inch,
        topMargin=0.75*inch,
        bottomMargin=0.75*inch
    )
    story = []
    
    create_header(story, "Seller Call Scripts", '"Professional Conversations That Close Deals"')
    
    story.append(Paragraph("<b>Purpose:</b> Proven scripts for calling property sellers with effective objection responses.", styles['CustomBody']))
    story.append(Spacer(1, 12))
    
    create_section(story, "SCRIPT 1: INITIAL COLD CALL (LISTED PROPERTY)")
    story.append(Paragraph("<i>\"Hi [Name], my name is [Your Name] and I'm a real estate investor looking for rental properties in [City]. I saw your listing at [Address] and wanted to learn more about it. Do you have a few minutes?\"</i>", styles['CustomBody']))
    story.append(Spacer(1, 6))
    story.append(Paragraph("<i>\"Great! Can you tell me a bit about the property's history and why you're selling?\"</i>", styles['CustomBody']))
    story.append(Spacer(1, 6))
    story.append(Paragraph("<i>\"What's your ideal timeline for closing?\"</i>", styles['CustomBody']))
    story.append(Spacer(1, 12))
    
    create_section(story, "SCRIPT 2: FOLLOW-UP CALL")
    story.append(Paragraph("<i>\"Hi [Name], this is [Your Name] following up on our conversation about [Address]. I've had a chance to run some numbers. Would you be open to discussing an offer?\"</i>", styles['CustomBody']))
    story.append(Spacer(1, 12))
    
    create_section(story, "SCRIPT 3: VOICEMAIL TEMPLATE")
    story.append(Paragraph("<i>\"Hi [Name], this is [Your Name], a local real estate investor. I'm interested in your property at [Address] and would love to discuss it with you. Please call me back at [Phone]. Again, that's [Your Name] at [Phone]. Thank you!\"</i>", styles['CustomBody']))
    story.append(Spacer(1, 12))
    
    create_section(story, "COMMON OBJECTIONS & RESPONSES")
    
    story.append(Paragraph("<b>\"Your offer is too low\"</b>", styles['SubHeader']))
    story.append(Paragraph("<i>\"I understand. My offer is based on current market conditions and the repairs needed. Can you help me understand what you had in mind? Maybe we can find a middle ground.\"</i>", styles['CustomBody']))
    story.append(Spacer(1, 8))
    
    story.append(Paragraph("<b>\"I'm not in a hurry to sell\"</b>", styles['SubHeader']))
    story.append(Paragraph("<i>\"That's completely fine. I'm building long-term relationships with property owners. Can I check back with you in a few months?\"</i>", styles['CustomBody']))
    story.append(Spacer(1, 8))
    
    story.append(Paragraph("<b>\"I already have an agent\"</b>", styles['SubHeader']))
    story.append(Paragraph("<i>\"That's great! I work with agents all the time. Would you be open to your agent presenting my offer alongside others?\"</i>", styles['CustomBody']))
    story.append(Spacer(1, 8))
    
    story.append(Paragraph("<b>\"How do I know you're legitimate?\"</b>", styles['SubHeader']))
    story.append(Paragraph("<i>\"Great question! I can provide references from other sellers I've worked with, and I always use a licensed title company for closings. Would you like their contact information?\"</i>", styles['CustomBody']))
    story.append(Spacer(1, 12))
    
    create_section(story, "PRE-CALL CHECKLIST")
    add_bullets(story, [
        "Research property on Zillow/Redfin",
        "Know your maximum offer number",
        "Have comparable sales data ready",
        "Prepare financing/proof of funds",
        "Clear calendar for potential showings"
    ])
    
    story.append(Spacer(1, 20))
    story.append(Paragraph("© 2025 The Section 8 Cashflow System™. All Rights Reserved.", styles['CustomBody']))
    
    doc.build(story)
    print("✓ Created Seller_Call_Scripts.pdf")

def create_offer_framing_language():
    """Create Offer Framing Language PDF"""
    doc = SimpleDocTemplate(
        os.path.join(OUTPUT_DIR, "Offer_Framing_Language.pdf"),
        pagesize=letter,
        rightMargin=0.75*inch,
        leftMargin=0.75*inch,
        topMargin=0.75*inch,
        bottomMargin=0.75*inch
    )
    story = []
    
    create_header(story, "Offer Framing Language", '"How to Present Offers That Get Accepted"')
    
    story.append(Paragraph("<b>Purpose:</b> Templates for presenting offers in a way that maximizes acceptance rates.", styles['CustomBody']))
    story.append(Spacer(1, 12))
    
    create_section(story, "VERBAL OFFER PRESENTATION")
    story.append(Paragraph("<i>\"[Name], after reviewing the property and running my numbers, I'd like to make an offer. Before I give you the number, let me explain my thinking...\"</i>", styles['CustomBody']))
    story.append(Spacer(1, 6))
    story.append(Paragraph("<i>\"Based on comparable sales in the area and the repairs needed, I'm prepared to offer [Amount]. Here's why this works for both of us...\"</i>", styles['CustomBody']))
    story.append(Spacer(1, 12))
    
    create_section(story, "THE RATIONALE-FIRST APPROACH")
    add_bullets(story, [
        "Always explain WHY before stating your number",
        "Reference specific comparable sales",
        "Detail repair costs with estimates",
        "Show your math transparently",
        "Frame it as a fair deal for both parties"
    ])
    
    create_section(story, "WRITTEN OFFER LETTER TEMPLATE")
    story.append(Paragraph("<b>Subject: Formal Offer for [Property Address]</b>", styles['CustomBody']))
    story.append(Spacer(1, 6))
    story.append(Paragraph("<i>\"Dear [Seller Name],</i>", styles['CustomBody']))
    story.append(Paragraph("<i>Thank you for taking the time to show me [Address]. After careful consideration, I am pleased to submit the following offer:</i>", styles['CustomBody']))
    story.append(Spacer(1, 6))
    story.append(Paragraph("<i>Purchase Price: $[Amount]</i>", styles['CustomBody']))
    story.append(Paragraph("<i>Earnest Money: $[Amount]</i>", styles['CustomBody']))
    story.append(Paragraph("<i>Financing: [Cash/Conventional/FHA]</i>", styles['CustomBody']))
    story.append(Paragraph("<i>Closing Timeline: [X] days</i>", styles['CustomBody']))
    story.append(Spacer(1, 6))
    story.append(Paragraph("<i>This offer reflects [brief rationale]. I am a serious buyer with [proof of funds/pre-approval] ready to move quickly.</i>", styles['CustomBody']))
    story.append(Paragraph("<i>Please let me know your thoughts. I'm flexible on closing date and happy to discuss any concerns.\"</i>", styles['CustomBody']))
    story.append(Spacer(1, 12))
    
    create_section(story, "NON-PRICE BENEFITS TO EMPHASIZE")
    add_bullets(story, [
        "Speed: \"I can close in as little as [X] days\"",
        "Certainty: \"I have proof of funds/pre-approval ready\"",
        "Flexibility: \"I'm flexible on closing date/possession\"",
        "Simplicity: \"I'm an experienced buyer, no surprises\"",
        "As-Is: \"I'll buy as-is, no repair requests\""
    ])
    
    create_section(story, "COUNTEROFFER RESPONSE")
    story.append(Paragraph("<i>\"Thank you for your counteroffer. I appreciate you working with me. After reviewing the numbers again, here's what I can do...\"</i>", styles['CustomBody']))
    story.append(Spacer(1, 6))
    add_bullets(story, [
        "Always acknowledge their counter",
        "Show you've reconsidered",
        "Move incrementally, not dramatically",
        "Ask for something in return"
    ])
    
    story.append(Spacer(1, 20))
    story.append(Paragraph("© 2025 The Section 8 Cashflow System™. All Rights Reserved.", styles['CustomBody']))
    
    doc.build(story)
    print("✓ Created Offer_Framing_Language.pdf")

def create_follow_up_email_templates():
    """Create Follow-Up Email Templates PDF"""
    doc = SimpleDocTemplate(
        os.path.join(OUTPUT_DIR, "Follow_Up_Email_Templates.pdf"),
        pagesize=letter,
        rightMargin=0.75*inch,
        leftMargin=0.75*inch,
        topMargin=0.75*inch,
        bottomMargin=0.75*inch
    )
    story = []
    
    create_header(story, "Follow-Up Email Templates", '"Consistent Follow-Up Wins Deals"')
    
    story.append(Paragraph("<b>Purpose:</b> Email templates for systematic follow-up with proven cadence recommendations.", styles['CustomBody']))
    story.append(Spacer(1, 12))
    
    create_section(story, "EMAIL 1: INITIAL CONTACT")
    story.append(Paragraph("<b>Subject: Interested Buyer for [Property Address]</b>", styles['CustomBody']))
    story.append(Spacer(1, 6))
    story.append(Paragraph("<i>\"Hi [Name],</i>", styles['CustomBody']))
    story.append(Paragraph("<i>I came across your property at [Address] and I'm very interested. I'm a local real estate investor looking for rental properties in [Area].</i>", styles['CustomBody']))
    story.append(Paragraph("<i>Would you be available for a quick call this week to discuss? I'm flexible with scheduling.</i>", styles['CustomBody']))
    story.append(Paragraph("<i>Best regards, [Your Name]\"</i>", styles['CustomBody']))
    story.append(Spacer(1, 12))
    
    create_section(story, "EMAIL 2: POST-CALL FOLLOW-UP")
    story.append(Paragraph("<b>Subject: Thank You - [Property Address]</b>", styles['CustomBody']))
    story.append(Spacer(1, 6))
    story.append(Paragraph("<i>\"Hi [Name],</i>", styles['CustomBody']))
    story.append(Paragraph("<i>Thank you for taking the time to speak with me about [Address]. I enjoyed learning more about the property.</i>", styles['CustomBody']))
    story.append(Paragraph("<i>As discussed, I'll be sending over my formal offer by [Day]. Please don't hesitate to reach out with any questions.</i>", styles['CustomBody']))
    story.append(Paragraph("<i>Best, [Your Name]\"</i>", styles['CustomBody']))
    story.append(Spacer(1, 12))
    
    create_section(story, "EMAIL 3: OFFER SUBMISSION")
    story.append(Paragraph("<b>Subject: Formal Offer - [Property Address]</b>", styles['CustomBody']))
    story.append(Spacer(1, 6))
    story.append(Paragraph("<i>\"Hi [Name],</i>", styles['CustomBody']))
    story.append(Paragraph("<i>Please find attached my formal offer for [Address]. Key terms:</i>", styles['CustomBody']))
    story.append(Paragraph("<i>- Purchase Price: $[Amount]</i>", styles['CustomBody']))
    story.append(Paragraph("<i>- Closing: [X] days</i>", styles['CustomBody']))
    story.append(Paragraph("<i>- Financing: [Type]</i>", styles['CustomBody']))
    story.append(Paragraph("<i>I'm excited about this opportunity and happy to discuss any questions.\"</i>", styles['CustomBody']))
    story.append(Spacer(1, 12))
    
    create_section(story, "EMAIL 4: NO RESPONSE FOLLOW-UP")
    story.append(Paragraph("<b>Subject: Following Up - [Property Address]</b>", styles['CustomBody']))
    story.append(Spacer(1, 6))
    story.append(Paragraph("<i>\"Hi [Name],</i>", styles['CustomBody']))
    story.append(Paragraph("<i>I wanted to follow up on my offer for [Address]. I understand you're busy, but I wanted to make sure you received it.</i>", styles['CustomBody']))
    story.append(Paragraph("<i>Is there any additional information I can provide? I remain very interested in the property.\"</i>", styles['CustomBody']))
    story.append(Spacer(1, 12))
    
    create_section(story, "EMAIL 5: LONG-TERM NURTURE (30+ Days)")
    story.append(Paragraph("<b>Subject: Checking In - [Property Address]</b>", styles['CustomBody']))
    story.append(Spacer(1, 6))
    story.append(Paragraph("<i>\"Hi [Name],</i>", styles['CustomBody']))
    story.append(Paragraph("<i>I hope this finds you well. I wanted to check in regarding [Address]. Has anything changed with your selling plans?</i>", styles['CustomBody']))
    story.append(Paragraph("<i>I'm still actively looking for properties in [Area] and would love to reconnect if the timing is better.\"</i>", styles['CustomBody']))
    story.append(Spacer(1, 12))
    
    create_section(story, "RECOMMENDED FOLLOW-UP CADENCE")
    add_bullets(story, [
        "Day 1: Initial contact email",
        "Day 2: Phone call if no response",
        "Day 4: Follow-up email",
        "Day 7: Second follow-up email",
        "Day 14: Check-in email",
        "Day 30: Monthly nurture begins",
        "Months 2-6: Monthly check-in emails"
    ])
    
    story.append(Spacer(1, 20))
    story.append(Paragraph("© 2025 The Section 8 Cashflow System™. All Rights Reserved.", styles['CustomBody']))
    
    doc.build(story)
    print("✓ Created Follow_Up_Email_Templates.pdf")

def create_off_market_negotiation_templates():
    """Create Off-Market Negotiation Templates PDF"""
    doc = SimpleDocTemplate(
        os.path.join(OUTPUT_DIR, "Off_Market_Negotiation_Templates.pdf"),
        pagesize=letter,
        rightMargin=0.75*inch,
        leftMargin=0.75*inch,
        topMargin=0.75*inch,
        bottomMargin=0.75*inch
    )
    story = []
    
    create_header(story, "Off-Market Negotiation Templates", '"Direct-to-Seller Success"')
    
    story.append(Paragraph("<b>Purpose:</b> Templates for approaching off-market sellers including direct mail, door hangers, and creative financing scenarios.", styles['CustomBody']))
    story.append(Spacer(1, 12))
    
    create_section(story, "DIRECT MAIL: YELLOW LETTER STYLE")
    story.append(Paragraph("<i>\"Dear [Name],</i>", styles['CustomBody']))
    story.append(Paragraph("<i>I noticed your property at [Address] and I'm interested in buying it. I'm a local investor who pays cash and can close quickly.</i>", styles['CustomBody']))
    story.append(Paragraph("<i>If you've ever thought about selling, please give me a call at [Phone]. No obligation, just a conversation.</i>", styles['CustomBody']))
    story.append(Paragraph("<i>- [Your Name]\"</i>", styles['CustomBody']))
    story.append(Spacer(1, 12))
    
    create_section(story, "DIRECT MAIL: PROFESSIONAL LETTER")
    story.append(Paragraph("<i>\"Dear Property Owner,</i>", styles['CustomBody']))
    story.append(Paragraph("<i>My name is [Your Name] and I am a real estate investor actively purchasing properties in [Area]. I am reaching out because I am interested in acquiring [Address].</i>", styles['CustomBody']))
    story.append(Paragraph("<i>Benefits of working with me:</i>", styles['CustomBody']))
    story.append(Paragraph("<i>- Fast closings (as quick as 14 days)</i>", styles['CustomBody']))
    story.append(Paragraph("<i>- Cash offers (no financing contingencies)</i>", styles['CustomBody']))
    story.append(Paragraph("<i>- Buy as-is (no repair requests)</i>", styles['CustomBody']))
    story.append(Paragraph("<i>- Flexible closing date</i>", styles['CustomBody']))
    story.append(Paragraph("<i>Please contact me at [Phone] or [Email] to discuss.\"</i>", styles['CustomBody']))
    story.append(Spacer(1, 12))
    
    create_section(story, "LETTER OF INTENT (LOI) TEMPLATE")
    story.append(Paragraph("<b>Key Terms to Include:</b>", styles['CustomBody']))
    add_bullets(story, [
        "Property Address",
        "Purchase Price: $[Amount]",
        "Earnest Money Deposit: $[Amount]",
        "Due Diligence Period: [X] days",
        "Closing Date: Within [X] days",
        "Financing: Cash / Conventional / Seller Financing",
        "Contingencies: Inspection, Financing, Clear Title",
        "Expiration: This LOI expires on [Date]"
    ])
    story.append(Spacer(1, 6))
    story.append(Paragraph("<b>Note:</b> LOIs are typically non-binding but show serious intent.", styles['CustomBody']))
    story.append(Spacer(1, 12))
    
    create_section(story, "SELLER FINANCING PROPOSAL")
    story.append(Paragraph("<i>\"[Name], I'd like to propose a creative structure that could work well for both of us:</i>", styles['CustomBody']))
    story.append(Paragraph("<i>- Purchase Price: $[Amount]</i>", styles['CustomBody']))
    story.append(Paragraph("<i>- Down Payment: $[Amount] (X%)</i>", styles['CustomBody']))
    story.append(Paragraph("<i>- Seller Carries: $[Amount]</i>", styles['CustomBody']))
    story.append(Paragraph("<i>- Interest Rate: [X]%</i>", styles['CustomBody']))
    story.append(Paragraph("<i>- Term: [X] years with balloon</i>", styles['CustomBody']))
    story.append(Paragraph("<i>- Monthly Payment: $[Amount]</i>", styles['CustomBody']))
    story.append(Spacer(1, 6))
    story.append(Paragraph("<i>This structure gives you monthly income, a good interest rate, and spreads out your tax liability over time.\"</i>", styles['CustomBody']))
    story.append(Spacer(1, 12))
    
    create_section(story, "NEGOTIATION PRINCIPLES")
    add_bullets(story, [
        "Listen more than you talk (80/20 rule)",
        "Find the seller's true motivation",
        "Never make the first offer if possible",
        "Be willing to walk away",
        "Create win-win scenarios",
        "Put everything in writing",
        "Always use proper legal documents"
    ])
    
    create_section(story, "CREATIVE DEAL STRUCTURES")
    add_bullets(story, [
        "Subject-To: Take over existing mortgage",
        "Lease Option: Rent with option to buy",
        "Land Contract: Installment sale",
        "Seller Second: Bank first, seller second mortgage",
        "Master Lease: Lease entire property portfolio"
    ])
    
    story.append(Spacer(1, 20))
    story.append(Paragraph("© 2025 The Section 8 Cashflow System™. All Rights Reserved.", styles['CustomBody']))
    
    doc.build(story)
    print("✓ Created Off_Market_Negotiation_Templates.pdf")

if __name__ == "__main__":
    print("Creating toolkit PDFs...")
    print(f"Output directory: {OUTPUT_DIR}")
    print()
    
    create_pha_vetting_checklist()
    create_inspection_readiness_checklist()
    create_entity_structure_diagram()
    create_risk_mitigation_framework()
    create_seller_call_scripts()
    create_offer_framing_language()
    create_follow_up_email_templates()
    create_off_market_negotiation_templates()
    
    print()
    print("✓ All toolkit PDFs created successfully!")
