import os

# File 6: Inspection Readiness Checklist
inspection_html = '''<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Inspection Readiness Checklist</title>
    <style>
        @page { size: letter; margin: 0.75in; }
        body { font-family: 'Segoe UI', Arial, sans-serif; font-size: 10pt; line-height: 1.5; color: #2C3E50; }
        .header { text-align: center; margin-bottom: 20px; border-bottom: 3px solid #2C3E50; padding-bottom: 10px; }
        .header h1 { font-size: 18pt; color: #2C3E50; margin: 5px 0; }
        .header h2 { font-size: 14pt; color: #3498DB; margin: 5px 0; }
        .header p { font-size: 10pt; color: #7F8C8D; font-style: italic; }
        .section { margin: 15px 0; page-break-inside: avoid; }
        .section-header { background: #2C3E50; color: white; padding: 8px 12px; font-size: 12pt; font-weight: 600; margin-bottom: 10px; }
        .room-header { background: #3498DB; color: white; padding: 6px 10px; font-size: 11pt; font-weight: 600; margin: 12px 0 8px 0; }
        .checklist-item { display: flex; margin-bottom: 8px; padding: 6px; background: #F8F9FA; border-left: 3px solid #3498DB; }
        .checkbox { width: 16px; height: 16px; border: 2px solid #2C3E50; margin-right: 10px; flex-shrink: 0; margin-top: 2px; }
        .item-content { flex: 1; font-size: 9.5pt; }
        .item-title { font-weight: 600; color: #2C3E50; }
        .item-detail { color: #5D6D7E; font-size: 9pt; margin-top: 2px; }
        .critical { border-left-color: #E74C3C; background: #FADBD8; }
        .critical .checkbox { border-color: #E74C3C; }
        .timeline-box { background: #FEF9E7; border: 2px solid #F39C12; padding: 12px; margin: 15px 0; }
        .timeline-box h3 { color: #2C3E50; margin-bottom: 8px; font-size: 11pt; }
        .timeline-item { margin: 6px 0; padding-left: 15px; }
        .footer { margin-top: 20px; padding-top: 10px; border-top: 2px solid #BDC3C7; text-align: center; font-size: 8pt; color: #7F8C8D; }
    </style>
</head>
<body>
    <div class="header">
        <h1>THE SECTION 8 CASHFLOW SYSTEM™</h1>
        <h2>Inspection Readiness Checklist</h2>
        <p>"Prevent $10,000 Surprises"</p>
    </div>
    
    <div style="background: #EBF5FB; padding: 12px; margin-bottom: 20px; border-left: 4px solid #3498DB;">
        <strong>Purpose:</strong> Ensure your property passes HQS/NSPIRE inspection on the first attempt. Use this checklist 30 days before scheduled PHA inspection.
    </div>

    <div class="timeline-box">
        <h3>📅 PRE-INSPECTION PREPARATION TIMELINE</h3>
        <div class="timeline-item"><strong>30 Days Out:</strong> Complete full internal inspection using this checklist</div>
        <div class="timeline-item"><strong>20 Days Out:</strong> Order materials and schedule contractor repairs</div>
        <div class="timeline-item"><strong>10 Days Out:</strong> Complete all repairs and replacements</div>
        <div class="timeline-item"><strong>7 Days Out:</strong> Final walkthrough and quality check</div>
        <div class="timeline-item"><strong>2 Days Out:</strong> Deep clean, test all systems again</div>
        <div class="timeline-item"><strong>Day of Inspection:</strong> Turn on all lights, heat/AC, unlock all doors/windows</div>
    </div>

    <div class="section">
        <div class="section-header">CRITICAL UNIVERSAL REQUIREMENTS (Most Common Failures)</div>
        
        <div class="checklist-item critical">
            <div class="checkbox"></div>
            <div class="item-content">
                <div class="item-title">✓ Smoke Detectors - EVERY Level, Inside EVERY Bedroom, Outside Sleeping Areas</div>
                <div class="item-detail">• Must be hardwired OR 10-year sealed battery (no replaceable 9V batteries)<br>• Test buttons must work<br>• No expired units (check manufacture date)<br>• Must be on ceiling or high on wall (4-12 inches from ceiling)</div>
            </div>
        </div>
        
        <div class="checklist-item critical">
            <div class="checkbox"></div>
            <div class="item-content">
                <div class="item-title">✓ Carbon Monoxide Detectors - Required if Gas Appliances or Attached Garage</div>
                <div class="item-detail">• Install outside each sleeping area<br>• 10-year sealed battery or hardwired<br>• Check expiration date (typically 5-7 years)<br>• Test buttons must work</div>
            </div>
        </div>
        
        <div class="checklist-item critical">
            <div class="checkbox"></div>
            <div class="item-content">
                <div class="item-title">✓ GFI Outlets - Kitchen, Bathrooms, Exterior, Garage, Within 6ft of Water Source</div>
                <div class="item-detail">• Test all GFI outlets with tester or test button<br>• Replace non-functional GFIs immediately<br>• Must trip and reset properly<br>• Install where missing (common issue)</div>
            </div>
        </div>
        
        <div class="checklist-item critical">
            <div class="checkbox"></div>
            <div class="item-content">
                <div class="item-title">✓ Water Heater - Temperature, TPR Valve, Drainage, Ventilation</div>
                <div class="item-detail">• Temperature set to 120°F maximum<br>• TPR valve must have discharge pipe extending to 6" from floor<br>• No leaks at connections<br>• Proper ventilation (if gas)<br>• Strapped/secured if earthquake zone</div>
            </div>
        </div>
        
        <div class="checklist-item critical">
            <div class="checkbox"></div>
            <div class="item-content">
                <div class="item-title">✓ All Windows - Must Open, Close, Lock; Screens Intact; No Broken Glass</div>
                <div class="item-detail">• Every window must open smoothly (not painted shut)<br>• Locking mechanisms must work<br>• Screens present and intact (no holes/tears)<br>• No cracked or broken glass<br>• No damaged frames</div>
            </div>
        </div>
    </div>

    <div class="section">
        <div class="section-header">LIVING ROOM INSPECTION</div>
        
        <div class="checklist-item">
            <div class="checkbox"></div>
            <div class="item-content">
                <div class="item-title">✓ Walls & Ceilings - No Holes, Cracks, Peeling Paint</div>
                <div class="item-detail">Paint must be intact. No water stains. Patch all holes.</div>
            </div>
        </div>
        
        <div class="checklist-item">
            <div class="checkbox"></div>
            <div class="item-content">
                <div class="item-title">✓ Flooring - Safe, Clean, No Trip Hazards</div>
                <div class="item-detail">Carpet must be secured, no major stains/tears. Tile/hardwood: no broken pieces.</div>
            </div>
        </div>
        
        <div class="checklist-item">
            <div class="checkbox"></div>
            <div class="item-content">
                <div class="item-title">✓ Electrical - All Outlets Work, Cover Plates Present</div>
                <div class="item-detail">Test every outlet. Replace missing/broken cover plates. No exposed wiring.</div>
            </div>
        </div>
        
        <div class="checklist-item">
            <div class="checkbox"></div>
            <div class="item-content">
                <div class="item-title">✓ Lighting - All Fixtures Work, Adequate Illumination</div>
                <div class="item-detail">Replace burned bulbs. All switches must work. Fixtures securely mounted.</div>
            </div>
        </div>
        
        <div class="checklist-item">
            <div class="checkbox"></div>
            <div class="item-content">
                <div class="item-title">✓ Heating - Functional in Every Room (67°F Minimum)</div>
                <div class="item-detail">Test furnace/radiators. Vents open and clean. Thermostat works.</div>
            </div>
        </div>
    </div>

    <div class="section">
        <div class="room-header">KITCHEN INSPECTION</div>
        
        <div class="checklist-item critical">
            <div class="checkbox"></div>
            <div class="item-content">
                <div class="item-title">✓ Stove/Oven - All Burners Work, Oven Heats, No Gas Leaks</div>
                <div class="item-detail">Test every burner and oven. Gas connections tight. Pilot lights working.</div>
            </div>
        </div>
        
        <div class="checklist-item critical">
            <div class="checkbox"></div>
            <div class="item-content">
                <div class="item-title">✓ Refrigerator - Cools Properly, Door Seals Work, No Leaks</div>
                <div class="item-detail">Temp below 40°F. Seals intact. Ice maker off or working properly.</div>
            </div>
        </div>
        
        <div class="checklist-item">
            <div class="checkbox"></div>
            <div class="item-content">
                <div class="item-title">✓ Sink - Hot/Cold Water, No Leaks, Drains Properly</div>
                <div class="item-detail">Check under sink for leaks. Water pressure adequate. Drain flows freely.</div>
            </div>
        </div>
        
        <div class="checklist-item">
            <div class="checkbox"></div>
            <div class="item-content">
                <div class="item-title">✓ Cabinets/Counters - Doors/Drawers Work, Surfaces Intact</div>
                <div class="item-detail">All hardware functional. Countertops clean, no major damage.</div>
            </div>
        </div>
        
        <div class="checklist-item critical">
            <div class="checkbox"></div>
            <div class="item-content">
                <div class="item-title">✓ GFI Outlets - Within 6 Feet of Sink, Test Functional</div>
                <div class="item-detail">Press test button. Should trip. Reset button should restore power.</div>
            </div>
        </div>
    </div>

    <div class="section">
        <div class="room-header">BATHROOM(S) INSPECTION</div>
        
        <div class="checklist-item critical">
            <div class="checkbox"></div>
            <div class="item-content">
                <div class="item-title">✓ Toilet - Flushes, No Leaks, Secure to Floor</div>
                <div class="item-detail">Flush test. Check base for water/soft floor. Check supply line.</div>
            </div>
        </div>
        
        <div class="checklist-item critical">
            <div class="checkbox"></div>
            <div class="item-content">
                <div class="item-title">✓ Bathtub/Shower - Hot/Cold Water, Drains, No Leaks, Safe Surface</div>
                <div class="item-detail">Test faucets/showerhead. Check caulking. Non-slip surface. Curtain rod secure.</div>
            </div>
        </div>
        
        <div class="checklist-item">
            <div class="checkbox"></div>
            <div class="item-content">
                <div class="item-title">✓ Sink - Hot/Cold Water, No Leaks, Drains Properly</div>
                <div class="item-detail">Check P-trap under sink. Faucet works. No leaks at connections.</div>
            </div>
        </div>
        
        <div class="checklist-item critical">
            <div class="checkbox"></div>
            <div class="item-content">
                <div class="item-title">✓ Ventilation - Exhaust Fan Works OR Window That Opens</div>
                <div class="item-detail">Test exhaust fan. If no fan, window must open. No excessive mold.</div>
            </div>
        </div>
        
        <div class="checklist-item critical">
            <div class="checkbox"></div>
            <div class="item-content">
                <div class="item-title">✓ GFI Outlets - All Bathroom Outlets, Test Functional</div>
                <div class="item-detail">Every outlet within 6 feet of water must be GFI protected.</div>
            </div>
        </div>
    </div>

    <div class="section">
        <div class="room-header">BEDROOM(S) INSPECTION</div>
        
        <div class="checklist-item critical">
            <div class="checkbox"></div>
            <div class="item-content">
                <div class="item-title">✓ Smoke Detector - Inside EVERY Bedroom (hardwired or 10-year battery)</div>
                <div class="item-detail">Test button must work. Check expiration date. Properly positioned.</div>
            </div>
        </div>
        
        <div class="checklist-item">
            <div class="checkbox"></div>
            <div class="item-content">
                <div class="item-title">✓ Windows - Open, Lock, Screens Intact, Emergency Egress If Basement</div>
                <div class="item-detail">All windows functional. Basement bedrooms need proper egress window.</div>
            </div>
        </div>
        
        <div class="checklist-item">
            <div class="checkbox"></div>
            <div class="item-content">
                <div class="item-title">✓ Closet - Door Works, Rod/Shelf Present, Adequate Space</div>
                <div class="item-detail">Closet functional. Minimum 24" deep for bedroom requirement.</div>
            </div>
        </div>
        
        <div class="checklist-item">
            <div class="checkbox"></div>
            <div class="item-content">
                <div class="item-title">✓ Electrical Outlets - Minimum 2 Per Bedroom, Both Work</div>
                <div class="item-detail">Test all outlets. Cover plates present. No damaged outlets.</div>
            </div>
        </div>
    </div>

    <div class="section">
        <div class="room-header">EXTERIOR & COMMON AREAS</div>
        
        <div class="checklist-item critical">
            <div class="checkbox"></div>
            <div class="item-content">
                <div class="item-title">✓ Entry Doors - Lock Securely, Deadbolts Work, No Damaged Frames</div>
                <div class="item-detail">All exterior doors lock. Keys provided. Weather stripping intact.</div>
            </div>
        </div>
        
        <div class="checklist-item critical">
            <div class="checkbox"></div>
            <div class="item-content">
                <div class="item-title">✓ Stairs/Handrails - 4+ Steps Require Continuous Handrail, Sturdy</div>
                <div class="item-detail">NSPIRE: Any stairs with 4+ steps must have handrail. Secure mounting.</div>
            </div>
        </div>
        
        <div class="checklist-item">
            <div class="checkbox"></div>
            <div class="item-content">
                <div class="item-title">✓ Exterior Lighting - Entrances Illuminated</div>
                <div class="item-detail">Front/back door lights work. Bulbs replaced. Fixtures secure.</div>
            </div>
        </div>
        
        <div class="checklist-item">
            <div class="checkbox"></div>
            <div class="item-content">
                <div class="item-title">✓ Roof/Gutters - No Leaks, Gutters Attached, Drainage Works</div>
                <div class="item-detail">Check for water stains inside. Gutters clear. Downspouts direct away.</div>
            </div>
        </div>
        
        <div class="checklist-item">
            <div class="checkbox"></div>
            <div class="item-content">
                <div class="item-title">✓ Foundation/Exterior Walls - No Major Cracks, Siding Intact</div>
                <div class="item-detail">Structural integrity. No large cracks. Paint/siding in good condition.</div>
            </div>
        </div>
    </div>

    <div class="section">
        <div class="section-header">SYSTEMS CHECKS</div>
        
        <div class="checklist-item critical">
            <div class="checkbox"></div>
            <div class="item-content">
                <div class="item-title">✓ HVAC System - Heating 67°F+, Cooling Works, Filters Clean</div>
                <div class="item-detail">Test both heating and cooling. Replace filters. Service if over 1 year.</div>
            </div>
        </div>
        
        <div class="checklist-item critical">
            <div class="checkbox"></div>
            <div class="item-content">
                <div class="item-title">✓ Plumbing - No Leaks, Adequate Pressure, Hot Water 120°F Max</div>
                <div class="item-detail">Check all visible pipes. Test water pressure. Adjust water heater temp.</div>
            </div>
        </div>
        
        <div class="checklist-item critical">
            <div class="checkbox"></div>
            <div class="item-content">
                <div class="item-title">✓ Electrical Panel - No Exposed Wiring, Properly Labeled, No Overload</div>
                <div class="item-detail">Cover secure. No double-tapped breakers. Adequate capacity.</div>
            </div>
        </div>
    </div>

    <div style="background: #FADBD8; border-left: 4px solid #E74C3C; padding: 12px; margin: 15px 0;">
        <strong style="color: #C0392B;">⚠️ AUTOMATIC FAILURES (Fix Immediately):</strong>
        <ul style="margin: 8px 0 0 20px; font-size: 9pt;">
            <li>Missing/non-functional smoke or CO detectors</li>
            <li>No hot water or water heater unsafe</li>
            <li>Non-functional stove, oven, or refrigerator</li>
            <li>Exposed electrical wiring or non-working outlets</li>
            <li>Gas leaks or non-functional furnace</li>
            <li>Broken windows or windows that don't open/lock</li>
            <li>Non-locking exterior doors</li>
            <li>Major roof leaks or structural issues</li>
            <li>No heat capability (must reach 67°F)</li>
            <li>Tripping hazards or unsafe stairs</li>
        </ul>
    </div>

    <div style="background: #D5F4E6; border-left: 4px solid #27AE60; padding: 12px; margin: 15px 0;">
        <strong style="color: #27AE60;">✓ DAY-OF-INSPECTION CHECKLIST:</strong>
        <ul style="margin: 8px 0 0 20px; font-size: 9pt;">
            <li>Turn on all lights in every room</li>
            <li>Set thermostat to demonstrate heating/cooling</li>
            <li>Unlock all doors and windows for inspector access</li>
            <li>Provide keys to all locks</li>
            <li>Remove all stored items from access panels</li>
            <li>Have proof of smoke/CO detector dates available</li>
            <li>Provide maintenance records if requested</li>
            <li>Be present or have representative available</li>
            <li>Have contractor on standby for minor fixes</li>
        </ul>
    </div>

    <div class="footer">
        <p>© 2025 The Section 8 Cashflow System™. All Rights Reserved.</p>
    </div>
</body>
</html>'''

import os
output_dir = os.path.join(os.path.dirname(__file__), 'section8landlord', 'nextjs_space', 'public', 'toolkit')
os.makedirs(output_dir, exist_ok=True)
with open(os.path.join(output_dir, 'Inspection_Readiness_Checklist.html'), 'w', encoding='utf-8') as f:
    f.write(inspection_html)

print("✓ Created Inspection Readiness Checklist HTML")
