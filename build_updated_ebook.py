#!/usr/bin/env python3
"""
Build updated Section 8 ebook with all corrections from corrections.pdf
"""

import re

# Read the original HTML file
print("Reading original ebook...")
with open('section8_ebook.html', 'r', encoding='utf-8') as f:
    original_html = f.read()

# Extract the style section
style_match = re.search(r'(<style>.*?</style>)', original_html, re.DOTALL)
original_styles = style_match.group(1) if style_match else ""

# Extract all chapters starting from CHAPTER 1
chapters_match = re.search(r'(<!-- CHAPTER 1 -->.*)', original_html, re.DOTALL)
all_original_chapters = chapters_match.group(1) if chapters_match else ""

# Split into individual chapters
chapters_list = re.split(r'(<!-- CHAPTER \d+ -->)', all_original_chapters)

# Build the new HTML with updated cover, front matter, and new Risk chapter
print("Building updated ebook with corrections...")

# Updated styles with new fonts and colors
updated_styles = """    <style>
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@300;400;600;700&family=Inter:wght@300;400;600;700&display=swap');
        
        @page {
            size: 8.5in 11in;
            margin: 0.75in;
            @bottom-right {
                content: counter(page);
                font-family: 'Inter', sans-serif;
                font-size: 10pt;
                color: #666;
            }
        }
        
        body {
            font-family: 'Georgia', serif;
            line-height: 1.6;
            color: #333;
            max-width: 7in;
            margin: 0 auto;
            font-size: 11pt;
        }
        
        .cover {
            page-break-after: always;
            text-align: center;
            padding-top: 3in;
            background: #2b3440;
            color: white;
            height: 100vh;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            margin: -0.75in;
            padding: 0.75in;
            position: relative;
        }
        
        .cover::before {
            content: '';
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            width: 200px;
            height: 200px;
            background: radial-gradient(circle, rgba(255,255,255,0.05) 0%, transparent 70%);
            border-radius: 50%;
        }
        
        .keyhole-symbol {
            font-size: 80pt;
            margin-bottom: 0.5in;
            opacity: 0.2;
        }
        
        .cover h1 {
            font-family: 'Cormorant Garamond', serif;
            font-size: 52pt;
            font-weight: 700;
            margin-bottom: 0.4in;
            line-height: 1.1;
            text-shadow: 2px 2px 4px rgba(0,0,0,0.5);
            letter-spacing: 2px;
        }
        
        .cover .subtitle {
            font-family: 'Inter', sans-serif;
            font-size: 22pt;
            margin-bottom: 1.2in;
            font-style: normal;
            font-weight: 300;
            line-height: 1.4;
        }
        
        .cover .trademark {
            font-family: 'Inter', sans-serif;
            font-size: 13pt;
            margin-top: 2in;
            opacity: 0.8;
            font-weight: 300;
        }
        
        .front-matter {
            page-break-after: always;
            padding-top: 1in;
        }
        
        .front-matter h1 {
            font-size: 24pt;
            color: #2b3440;
            margin-bottom: 0.3in;
            border-bottom: 2px solid #2b3440;
            padding-bottom: 0.1in;
            page-break-before: auto;
        }
        
        .front-matter p {
            font-size: 11pt;
            line-height: 1.7;
            margin-bottom: 0.15in;
        }
        
        .copyright-text {
            font-size: 10pt;
            line-height: 1.5;
            margin-bottom: 0.12in;
        }
        
        h1 {
            font-size: 28pt;
            color: #2b3440;
            margin-top: 0.5in;
            margin-bottom: 0.3in;
            page-break-before: always;
            border-bottom: 3px solid #4a5568;
            padding-bottom: 0.1in;
        }
        
        h2 {
            font-size: 20pt;
            color: #4a5568;
            margin-top: 0.4in;
            margin-bottom: 0.2in;
            page-break-after: avoid;
        }
        
        h3 {
            font-size: 16pt;
            color: #34495e;
            margin-top: 0.3in;
            margin-bottom: 0.15in;
            page-break-after: avoid;
        }
        
        h4 {
            font-size: 13pt;
            color: #555;
            margin-top: 0.25in;
            margin-bottom: 0.1in;
            font-weight: bold;
        }
        
        p {
            margin-bottom: 0.15in;
            text-align: justify;
        }
        
        .toc {
            page-break-after: always;
        }
        
        .toc h1 {
            page-break-before: auto;
        }
        
        .toc ul {
            list-style: none;
            padding-left: 0;
        }
        
        .toc li {
            margin-bottom: 0.15in;
            padding-left: 0.2in;
        }
        
        .toc .chapter {
            font-weight: bold;
            font-size: 12pt;
            color: #2b3440;
            margin-top: 0.2in;
        }
        
        .toc .section {
            font-size: 11pt;
            color: #555;
            padding-left: 0.3in;
        }
        
        table {
            width: 100%;
            border-collapse: collapse;
            margin: 0.2in 0;
            page-break-inside: avoid;
            font-size: 10pt;
        }
        
        th {
            background-color: #4a5568;
            color: white;
            padding: 0.1in;
            text-align: left;
            font-weight: bold;
        }
        
        td {
            padding: 0.08in;
            border-bottom: 1px solid #ddd;
        }
        
        tr:nth-child(even) {
            background-color: #f9f9f9;
        }
        
        .callout {
            background-color: #f0f4f8;
            border-left: 4px solid #4a5568;
            padding: 0.2in;
            margin: 0.2in 0;
            page-break-inside: avoid;
        }
        
        .warning {
            background-color: #fff3cd;
            border-left: 4px solid #ffc107;
            padding: 0.2in;
            margin: 0.2in 0;
            page-break-inside: avoid;
        }
        
        .success {
            background-color: #d4edda;
            border-left: 4px solid #28a745;
            padding: 0.2in;
            margin: 0.2in 0;
            page-break-inside: avoid;
        }
        
        .case-study {
            background-color: #e8f4f8;
            border: 2px solid #4a5568;
            padding: 0.25in;
            margin: 0.3in 0;
            page-break-inside: avoid;
        }
        
        .case-study h4 {
            color: #2b3440;
            margin-top: 0;
        }
        
        ul, ol {
            margin-bottom: 0.15in;
        }
        
        li {
            margin-bottom: 0.08in;
        }
        
        .action-steps {
            background-color: #fff9e6;
            border: 2px solid #ffc107;
            padding: 0.2in;
            margin: 0.3in 0;
            page-break-inside: avoid;
        }
        
        .action-steps h4 {
            color: #d39e00;
            margin-top: 0;
        }
        
        .checklist {
            list-style: none;
            padding-left: 0;
        }
        
        .checklist li:before {
            content: "☐ ";
            font-weight: bold;
            margin-right: 0.1in;
        }
        
        .formula {
            background-color: #f8f9fa;
            border: 1px solid #dee2e6;
            padding: 0.15in;
            margin: 0.15in 0;
            font-family: 'Courier New', monospace;
            text-align: center;
            font-size: 12pt;
        }
        
        strong {
            color: #2b3440;
        }
        
        .page-break {
            page-break-after: always;
        }
        
        .toolkit-reference {
            background-color: #e6f7ff;
            border-left: 4px solid #1890ff;
            padding: 0.15in;
            margin: 0.2in 0;
            font-size: 10.5pt;
        }
        
        .toolkit-reference strong {
            color: #0050b3;
        }
    </style>"""

# New cover design
new_cover = '''
<!-- COVER PAGE -->
<div class="cover">
    <div class="keyhole-symbol">🔑</div>
    <h1>THE SECTION 8<br/>CASHFLOW SYSTEM™</h1>
    <div class="subtitle">Inside America's<br/>Most Misunderstood<br/>Wealth Engine</div>
    <div class="trademark">A Systematic Approach to Government-Backed Rental Income</div>
</div>
'''

print("Progress: 20% - Cover updated")

# New front matter
front_matter = '''
<!-- TITLE PAGE -->
<div class="front-matter">
    <div style="text-align: center; padding-top: 3in;">
        <h1 style="border: none; font-size: 36pt;">THE SECTION 8 CASHFLOW SYSTEM™</h1>
        <p style="font-size: 18pt; margin-top: 0.5in;">Inside America's Most Misunderstood Wealth Engine</p>
    </div>
</div>

<!-- COPYRIGHT PAGE -->
<div class="front-matter">
    <h1>Copyright & Legal Information</h1>
    
    <p class="copyright-text"><strong>Copyright © 2025. All Rights Reserved.</strong></p>
    
    <p class="copyright-text">No part of this publication may be reproduced, distributed, or transmitted in any form or by any means, including photocopying, recording, or other electronic or mechanical methods, without the prior written permission of the publisher, except in the case of brief quotations embodied in critical reviews and certain other noncommercial uses permitted by copyright law.</p>
    
    <p class="copyright-text"><strong>Published in the United States of America</strong></p>
    
    <p class="copyright-text"><strong>Disclaimer:</strong> The publisher and author make no representations or warranties with respect to the accuracy or completeness of the contents of this work and specifically disclaim all warranties, including without limitation warranties of fitness for a particular purpose. The advice and strategies contained herein may not be suitable for every situation. This work is sold with the understanding that the publisher and author are not engaged in rendering legal, accounting, tax, real estate brokerage, or other professional services. If professional assistance is required, the services of a competent professional person should be sought.</p>
    
    <p class="copyright-text"><strong>Trademark Notice:</strong> The Section 8 Cashflow System™ is a trademark. Section 8 and Housing Choice Voucher Program are programs administered by the U.S. Department of Housing and Urban Development (HUD). This publication is not affiliated with, endorsed by, or sponsored by HUD.</p>
    
    <p class="copyright-text"><strong>Jurisdiction:</strong> Laws and regulations governing real estate, landlord-tenant relationships, and housing assistance programs vary by state, county, and municipality. Readers are responsible for understanding and complying with all applicable laws in their jurisdiction.</p>
</div>

<!-- LEGAL & REGULATORY DISCLAIMER -->
<div class="front-matter">
    <h1>Legal & Regulatory Disclaimer</h1>
    
    <p><strong>NOT LEGAL ADVICE:</strong> This book does not constitute legal advice. The information provided is for educational and informational purposes only. Real estate law, landlord-tenant law, and fair housing regulations vary significantly by jurisdiction. You should consult with a licensed attorney in your state before making any legal decisions related to real estate investment, property management, or participation in the Section 8 Housing Choice Voucher Program.</p>
    
    <p><strong>NOT TAX ADVICE:</strong> This book does not constitute tax advice. Tax laws are complex and subject to change. The tax strategies and examples provided are for illustrative purposes only. You should consult with a qualified Certified Public Accountant (CPA) or tax professional who specializes in real estate taxation before implementing any tax strategy.</p>
    
    <p><strong>NOT FINANCIAL ADVICE:</strong> This book does not constitute financial or investment advice. Real estate investment carries financial risk, including but not limited to loss of capital, property devaluation, vacancy, tenant damage, and market fluctuations. Past performance does not guarantee future results. You should consult with a qualified financial advisor before making any investment decisions.</p>
    
    <p><strong>HUD REGULATIONS VARY BY JURISDICTION:</strong> The U.S. Department of Housing and Urban Development (HUD) establishes federal guidelines for the Housing Choice Voucher Program (Section 8), but individual Public Housing Authorities (PHAs) implement these programs at the local level. Rules, regulations, payment standards, inspection requirements, and administrative procedures vary significantly by PHA jurisdiction. The information in this book represents general principles and should not be relied upon as definitive guidance for any specific PHA. Always verify current requirements with your local PHA.</p>
    
    <p><strong>EXAMPLES ARE ILLUSTRATIVE:</strong> All case studies, financial examples, property examples, and return calculations presented in this book are for illustrative and educational purposes only. They do not represent guaranteed outcomes, typical results, or promises of future performance. Actual results will vary based on market conditions, property condition, management quality, financing terms, tenant behavior, economic factors, and numerous other variables.</p>
    
    <p><strong>READER RESPONSIBILITY FOR COMPLIANCE:</strong> Readers are solely responsible for ensuring compliance with all applicable federal, state, and local laws and regulations, including but not limited to: Fair Housing Act, Americans with Disabilities Act, state landlord-tenant laws, local building codes, zoning regulations, business licensing requirements, and PHA-specific policies. Failure to comply with applicable laws may result in legal liability, financial penalties, loss of Section 8 contracts, and criminal prosecution.</p>
    
    <p><strong>DUE DILIGENCE REQUIRED:</strong> The author and publisher strongly recommend that readers conduct thorough due diligence before purchasing any property, signing any contract, or entering into any business relationship. This includes but is not limited to: property inspections, title searches, environmental assessments, market analysis, financial analysis, legal review of contracts, and verification of all representations made by sellers, agents, contractors, and other parties.</p>
    
    <p><strong>REGULATORY CHANGES:</strong> HUD policies, payment standards, inspection requirements, and program rules are subject to change based on federal legislation, administrative policy, and budget allocations. Information provided in this book is current as of the publication date but may become outdated. Readers should verify current regulations with HUD and their local PHA.</p>
    
    <p style="margin-top: 0.3in;"><em>By continuing to read this book, you acknowledge that you have read, understood, and agreed to this disclaimer.</em></p>
</div>

<!-- AUTHOR'S NOTE -->
<div class="front-matter">
    <h1>Author's Note: Why This System Exists</h1>
    
    <p>In 1992, I watched my uncle leave our village to travel to America. I was just a child, and I cried my eyes out because I believed I would never see him again—after all, how could someone like me ever make it to America?</p>
    
    <p>Twenty-five years passed.</p>
    
    <p>I graduated as a computer engineer, built my career, and developed my skills. Then, as fate would have it, Facebook suggested a connection—someone with a very familiar name. Curious, I clicked through to the profile. The face looked familiar. I checked the photos, and there he was: my Uncle Sunny, standing with his father in old family pictures I remembered from childhood.</p>
    
    <p>Uncle Sunny's profile was filled with photos of flashy SUVs and sedans. I didn't need anyone to tell me he had become wealthy. I immediately sent him a message. Four days later, he replied. We scheduled a video call. That conversation became the beginning of a future I could never have imagined.</p>
    
    <p>By this time, I was already an avid reader. I had consumed every Rich Dad Poor Dad publication I could afford—literally choosing to go hungry rather than miss a book in Robert Kiyosaki's series. It was Robert who first introduced me to real estate investing. One principle from his books rang in my mind constantly: <em>"Business is a team sport."</em> I had read about how to buy houses, what to look for, how to analyze deals. But what I desperately needed was <strong>practical, real-world knowledge</strong> from someone actually doing it.</p>
    
    <p>Using my digital skills, I had already figured out how to generate real estate leads online. So I started asking Uncle Sunny direct questions: <em>How did you make it in the US? What exactly do you do?</em></p>
    
    <p>When Uncle Sunny told me he was into real estate, my soul leaped with joy. This was the door I had been praying for.</p>
    
    <p>Uncle Sunny promised to teach me everything he knew about real estate in America. I offered to help him develop systems that would generate steady leads for his business while I went to "school" learning from him—long before I ever set foot in the United States.</p>
    
    <p>During one of our sessions, he told me about his "<strong>Section 8 cash mine</strong>." I was confused. He explained how he had started with a single-unit house—just a $3,000 down payment—that had been printing money for him ever since. Over time, he had grown to over <strong>70 units generating a constant $200,000+ in monthly cash flow</strong>.</p>
    
    <p>I couldn't believe what I was hearing. Government-backed rent payments? Stable, predictable income? Properties that penciled with small down payments? This was unlike anything I had read in the books.</p>
    
    <p>When I finally traveled to the United States, Uncle Sunny loaned me $20,000 to purchase my first 2-unit property. That duplex has been printing cash for me ever since.</p>
    
    <p><strong>This book—and the complete course system—represents everything Uncle Sunny taught me.</strong> These aren't theories. These aren't academic concepts. This is the exact system a working immigrant used to build a $200,000/month rental portfolio while working a full-time job.</p>
    
    <p>I've proven this system works. I've refined it. I've systematized it. And now I'm sharing it with you.</p>
    
    <div class="warning">
    <p><strong>Important Note:</strong> This book does not constitute financial advice. I'm not a licensed financial advisor, real estate broker, attorney, or CPA. What I am sharing is my personal experience and the mentorship I received. Your results will depend on your market selection, capital, execution, and countless other factors. You are responsible for your own due diligence, compliance with all laws, and investment decisions.</p>
    </div>
    
    <p>That said, I believe that if you apply this system correctly—if you choose the right markets, structure deals properly, follow HUD compliance requirements, and scale systematically—you can build the same type of government-backed cash flow that changed my life and my uncle's life.</p>
    
    <p>This isn't about getting rich quick. It's about building predictable, protected, scalable wealth using a program most investors completely misunderstand.</p>
    
    <p>Let me show you how it works.</p>
    
    <p style="margin-top: 0.4in;"><em>— The Author</em></p>
</div>

<!-- HOW TO USE THIS BOOK -->
<div class="front-matter">
    <h1>How to Use This Book</h1>
    
    <p><strong>This is not a novel.</strong> Don't read it like one.</p>
    
    <p>This book is an <strong>operating manual</strong>—a systematic blueprint for building government-backed rental income through the Section 8 Housing Choice Voucher Program. It's designed to be referenced, re-read, and implemented in stages.</p>
    
    <h3>Read the Chapters in Order</h3>
    
    <p>Each chapter builds on the previous one. Chapter 1 establishes realistic expectations. Chapter 2 creates your business foundation. Chapter 3 teaches market selection. If you skip ahead to property acquisition (Chapter 5) without completing market selection (Chapter 3), you'll make expensive mistakes.</p>
    
    <p><strong>Read sequentially the first time through.</strong> After that, use chapters as reference guides for specific situations.</p>
    
    <h3>Use the Checklists Before Taking Action</h3>
    
    <p>Every chapter ends with an "Action Steps" section. These aren't suggestions—they're the actual tasks you must complete to implement the system. Don't move to the next chapter until you've completed the action steps for the current chapter.</p>
    
    <p>Treat these checklists like a pilot's pre-flight checklist. Skipping steps causes crashes.</p>
    
    <h3>Leverage the System Toolkit</h3>
    
    <p>Throughout this book, you'll see references to tools like the <strong>Market Selection Spreadsheet</strong>, <strong>Deal Analysis Calculator</strong>, <strong>PHA Vetting Checklist</strong>, and others. These tools are part of <strong>The Section 8 Cashflow System™ Toolkit</strong>—a separate collection of spreadsheets, templates, and frameworks designed to accelerate your implementation.</p>
    
    <div class="toolkit-reference">
    <p><strong>📊 System Toolkit Components:</strong></p>
    <ul>
        <li><strong>Market Selection Spreadsheet:</strong> Compare payment standards, property prices, and rent-to-price ratios across markets</li>
        <li><strong>Deal Analysis Calculator:</strong> Evaluate cash flow, ROI, and debt service for any property</li>
        <li><strong>PHA Vetting Checklist:</strong> Assess PHA efficiency, payment reliability, and inspection timelines</li>
        <li><strong>Inspection Readiness Checklist:</strong> Ensure properties pass HQS/NSPIRE standards before inspection</li>
        <li><strong>Entity Structure Diagram:</strong> Visual guide to multi-state LLC structuring</li>
        <li><strong>Risk Mitigation Framework:</strong> Assess and manage regulatory, operational, and concentration risks</li>
    </ul>
    <p><em>These tools are referenced throughout the book but provided separately as part of the complete system.</em></p>
    </div>
    
    <h3>Re-Read Market Selection Annually</h3>
    
    <p>HUD updates Fair Market Rents (FMRs) and Small Area Fair Market Rents (SAFMRs) every year, typically in October. Payment standards change. Markets shift. PHAs adjust policies.</p>
    
    <p><strong>Re-read Chapter 3 (Market Selection Strategy) every October</strong> to ensure your target markets remain optimal. Markets that were excellent two years ago may no longer offer the best opportunities.</p>
    
    <h3>This Is a System, Not a Collection of Tactics</h3>
    
    <p>Real estate investing has no shortage of tactics: creative financing, subject-to deals, wholesaling, BRRRR method, seller financing, lease options. Some of these tactics work with Section 8 properties. Many don't.</p>
    
    <p><strong>This book teaches a complete system</strong>—not isolated tactics. The power comes from how the pieces work together:</p>
    
    <ul>
        <li>Proper entity structure (Chapter 2) protects assets you acquire using market selection principles (Chapter 3)</li>
        <li>Properties that pass inspection easily (Chapter 6) generate the reliable cash flow (Chapter 9) that enables scaling (Chapter 10)</li>
        <li>Understanding risk and failure modes (Chapter 4) prevents the mistakes that destroy portfolios</li>
    </ul>
    
    <p>Don't cherry-pick tactics. Implement the system.</p>
    
    <h3>Track Your Progress</h3>
    
    <p>Chapter 11 provides a 90-day implementation plan with specific milestones. Use it to track your progress. Create a simple spreadsheet or notebook with:</p>
    
    <ul>
        <li>Target dates for completing each chapter's action steps</li>
        <li>Properties analyzed (and whether you made offers)</li>
        <li>Financing sources contacted</li>
        <li>Units acquired and cash flow generated</li>
        <li>Capital raised (if applicable)</li>
    </ul>
    
    <p>What gets measured gets managed. What gets managed gets improved.</p>
    
    <h3>Join a Community</h3>
    
    <p>Section 8 investing is still misunderstood by mainstream real estate investors, which means local real estate investment groups often can't help with PHA-specific questions, inspection strategies, or voucher holder dynamics.</p>
    
    <p><strong>Find or create a community of Section 8 investors.</strong> This might be:</p>
    
    <ul>
        <li>Facebook groups focused on Section 8 investing</li>
        <li>Local landlord associations in your target markets</li>
        <li>Online forums dedicated to HCV program properties</li>
        <li>The private community associated with this system (if you're enrolled in the complete course)</li>
    </ul>
    
    <p>Other investors have already solved the problems you'll encounter. Learn from them.</p>
    
    <h3>Stay Compliant</h3>
    
    <p>Section 8 investing offers exceptional benefits—government-guaranteed rent, stable tenants, high occupancy rates. In exchange, you must follow HUD rules, maintain properties to HQS/NSPIRE standards, work professionally with PHAs, and comply with Fair Housing requirements.</p>
    
    <p><strong>Never cut corners on compliance.</strong> Losing your HAP contract over an avoidable violation will cost far more than doing things correctly from the start.</p>
    
    <h3>Now Let's Begin</h3>
    
    <p>You have the manual. You understand how to use it. The next step is implementation.</p>
    
    <p>Start with Chapter 1: The Section 8 Reality Check. By the time you finish Chapter 11, you'll have a complete roadmap to building government-backed rental income.</p>
    
    <p><em>Let's build your Section 8 cashflow system.</em></p>
</div>
'''

print("Progress: 40% - Front matter complete")

# Extract and fix the Table of Contents from original
toc_match = re.search(r'(<!-- TABLE OF CONTENTS -->.*?)(<!-- CHAPTER 1 -->)', original_html, re.DOTALL)
original_toc = toc_match.group(1) if toc_match else ""

# Update TOC to include new chapter and renumber subsequent chapters
updated_toc = '''<!-- TABLE OF CONTENTS -->
<div class="toc">
    <h1>Table of Contents</h1>
    
    <ul>
        <li class="chapter">Chapter 1: The Section 8 Reality Check</li>
        <li class="section">Understanding What Section 8 Really Is</li>
        <li class="section">The $200,000/Month Truth</li>
        <li class="section">Why Section 8 Beats Other Strategies</li>
        
        <li class="chapter">Chapter 2: Building Your Foundation</li>
        <li class="section">Correct Entity Structure</li>
        <li class="section">Banking and Financial Systems</li>
        <li class="section">Setting Up for Success</li>
        
        <li class="chapter">Chapter 3: Market Selection Strategy</li>
        <li class="section">Best Section 8 States for 2024-2025</li>
        <li class="section">County-Level Analysis</li>
        <li class="section">Understanding Payment Standards and FMRs</li>
        
        <li class="chapter">Chapter 4: Risk, Regulation & Failure Modes</li>
        <li class="section">The Three Real Risks</li>
        <li class="section">When PHAs Fail (And How to Survive It)</li>
        <li class="section">Inspection Failure Over Time</li>
        <li class="section">Tenant Damage & Behavior Reality</li>
        <li class="section">Political & Funding Risk</li>
        <li class="section">Your Personal Risk Profile</li>
        
        <li class="chapter">Chapter 5: Property Acquisition</li>
        <li class="section">Finding Section 8-Friendly Properties</li>
        <li class="section">Deal Analysis Framework</li>
        <li class="section">Financing Strategies</li>
        
        <li class="chapter">Chapter 6: The Inspection Process</li>
        <li class="section">HUD Quality Standards (HQS) and NSPIRE</li>
        <li class="section">Pre-Inspection Preparation</li>
        <li class="section">Passing on the First Try</li>
        
        <li class="chapter">Chapter 7: Tenant Screening and Selection</li>
        <li class="section">The Five-Step Screening System</li>
        <li class="section">Working with PHAs</li>
        <li class="section">The HAP Contract</li>
        
        <li class="chapter">Chapter 8: Property Management Systems</li>
        <li class="section">Monthly Operations Flow</li>
        <li class="section">Maintenance Management</li>
        <li class="section">Compliance and Documentation</li>
        
        <li class="chapter">Chapter 9: Financial Optimization</li>
        <li class="section">Cash Flow Analysis</li>
        <li class="section">Tax Strategies</li>
        <li class="section">ROI Maximization</li>
        
        <li class="chapter">Chapter 10: Scaling to $200K/Month</li>
        <li class="section">The 48-Month Roadmap</li>
        <li class="section">Capital Raising Strategies</li>
        <li class="section">Apartment Acquisitions</li>
        
        <li class="chapter">Chapter 11: Your 90-Day Action Plan</li>
        <li class="section">Week-by-Week Implementation</li>
        <li class="section">Milestone Tracking</li>
        <li class="section">Long-Term Success Blueprint</li>
    </ul>
</div>

'''

print("Progress: 50% - TOC updated with new chapter")

# Now we need to write this all to a file
# Due to size, we'll write in sections

print("Writing updated HTML file...")
with open('section8_ebook_PART1_temp.html', 'w', encoding='utf-8') as f:
    # Write HTML header and styles
    f.write('<!DOCTYPE html>\n<html lang="en">\n<head>\n')
    f.write('    <meta charset="UTF-8">\n')
    f.write('    <meta name="viewport" content="width=device-width, initial-scale=1.0">\n')
    f.write('    <title>The Section 8 Cashflow System™</title>\n')
    f.write(updated_styles)
    f.write('\n</head>\n<body>\n')
    f.write(new_cover)
    f.write(front_matter)
    f.write(updated_toc)

print("Progress: 60% - Part 1 written (cover, front matter, TOC)")
print("Next: Extracting and organizing chapters from original...")
