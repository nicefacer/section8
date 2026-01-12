#!/bin/bash

# Create Entity Structure Diagram HTML
cat > /home/ubuntu/toolkit/Entity_Structure_Diagram.html << 'EOF'
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Entity Structure Diagram</title>
    <style>
        @page { size: letter landscape; margin: 0.5in; }
        body { font-family: 'Segoe UI', Arial, sans-serif; font-size: 11pt; color: #2C3E50; }
        .header { text-align: center; margin-bottom: 25px; }
        .header h1 { font-size: 22pt; color: #2C3E50; margin: 5px 0; }
        .header h2 { font-size: 16pt; color: #3498DB; margin: 5px 0; }
        .diagram-container { width: 100%; margin: 20px 0; }
        .entity-box { border: 3px solid #2C3E50; padding: 15px; margin: 10px; text-align: center; border-radius: 8px; background: white; }
        .holding-company { background: linear-gradient(135deg, #5DADE2 0%, #3498DB 100%); color: white; font-size: 16pt; font-weight: 700; padding: 20px; }
        .subsidiary { background: #ECF0F1; border-color: #34495E; font-size: 13pt; font-weight: 600; }
        .bank-account { background: #D5F4E6; border-color: #27AE60; font-size: 11pt; }
        .insurance { background: #FADBD8; border-color: #E74C3C; font-size: 11pt; }
        .arrow { text-align: center; font-size: 24pt; color: #2C3E50; margin: 10px 0; }
        .benefit-label { background: #FEF9E7; padding: 8px; border-left: 4px solid #F39C12; margin: 5px 0; font-size: 10pt; }
        .grid-container { display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; margin: 20px 0; }
        .notes-box { background: #EBF5FB; border: 2px solid #3498DB; padding: 15px; margin: 20px 0; border-radius: 5px; }
        .footer { margin-top: 30px; text-align: center; font-size: 9pt; color: #7F8C8D; }
    </style>
</head>
<body>
    <div class="header">
        <h1>THE SECTION 8 CASHFLOW SYSTEM™</h1>
        <h2>Entity Structure Diagram</h2>
        <p style="font-style: italic; color: #7F8C8D;">Asset Protection & Tax Optimization Structure</p>
    </div>
    
    <div style="text-align: center; margin: 20px 0;">
        <div style="display: inline-block; padding: 15px; background: #FEF9E7; border: 2px solid #F39C12; border-radius: 5px;">
            <strong>👤 YOU (Individual Investor)</strong><br>
            <span style="font-size: 10pt; color: #5D6D7E;">Ultimate Beneficial Owner</span>
        </div>
    </div>
    
    <div class="arrow">↓</div>
    
    <div style="text-align: center;">
        <div style="display: inline-block; width: 60%;">
            <div class="entity-box holding-company">
                <strong>WYOMING HOLDING LLC</strong><br>
                <span style="font-size: 11pt; font-weight: 400;">(Master Parent Company)</span>
                <div class="benefit-label">
                    ✓ Privacy Protection<br>
                    ✓ No State Income Tax<br>
                    ✓ Asset Segregation<br>
                    ✓ Charging Order Protection
                </div>
            </div>
        </div>
    </div>
    
    <div class="arrow">↓ Owns 100% ↓</div>
    
    <div class="grid-container">
        <div>
            <div class="entity-box subsidiary">
                <strong>OHIO PROPERTIES LLC</strong><br>
                <span style="font-size: 10pt;">(Foreign-Registered in OH)</span>
            </div>
            <div style="font-size: 9pt; margin-top: 8px; text-align: center;">
                Owns:<br>
                • 123 Main St, Cleveland<br>
                • 456 Oak Ave, Toledo<br>
                • 789 Elm St, Dayton
            </div>
        </div>
        
        <div>
            <div class="entity-box subsidiary">
                <strong>MICHIGAN PROPERTIES LLC</strong><br>
                <span style="font-size: 10pt;">(Foreign-Registered in MI)</span>
            </div>
            <div style="font-size: 9pt; margin-top: 8px; text-align: center;">
                Owns:<br>
                • 321 Park Dr, Detroit<br>
                • 654 Lake Rd, Flint
            </div>
        </div>
        
        <div>
            <div class="entity-box subsidiary">
                <strong>PENNSYLVANIA PROPERTIES LLC</strong><br>
                <span style="font-size: 10pt;">(Foreign-Registered in PA)</span>
            </div>
            <div style="font-size: 9pt; margin-top: 8px; text-align: center;">
                Owns:<br>
                • 987 Hill St, Philadelphia<br>
                • 246 River Ave, Pittsburgh
            </div>
        </div>
        
        <div>
            <div class="entity-box subsidiary">
                <strong>GEORGIA PROPERTIES LLC</strong><br>
                <span style="font-size: 10pt;">(Foreign-Registered in GA)</span>
            </div>
            <div style="font-size: 9pt; margin-top: 8px; text-align: center;">
                Owns:<br>
                • 135 Peach St, Atlanta<br>
                • 864 Pine Ln, Macon
            </div>
        </div>
    </div>
    
    <div style="margin: 30px 0; padding: 20px; background: #E8F8F5; border: 3px solid #27AE60; border-radius: 8px;">
        <h3 style="text-align: center; color: #27AE60; margin-bottom: 15px;">🛡️ LIABILITY FIREWALL</h3>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; font-size: 10pt;">
            <div>
                <strong>IF lawsuit occurs on Ohio property:</strong><br>
                ✓ Only Ohio LLC assets at risk<br>
                ✓ MI, PA, GA properties protected<br>
                ✓ Wyoming Holding LLC protected<br>
                ✓ Your personal assets protected
            </div>
            <div>
                <strong>IF lawsuit against you personally:</strong><br>
                ✓ Creditor can only get charging order<br>
                ✓ Cannot force LLC liquidation<br>
                ✓ Cannot access LLC assets<br>
                ✓ Properties remain protected
            </div>
        </div>
    </div>
    
    <div class="notes-box">
        <h3 style="color: #2C3E50; margin-bottom: 10px;">📋 BANKING STRUCTURE</h3>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; font-size: 10pt;">
            <div>
                <strong>Master Operating Account (Wyoming LLC):</strong><br>
                • Capital distributions from subsidiaries<br>
                • Inter-company transactions<br>
                • 6-month operating reserve<br>
                • Emergency fund<br><br>
                <strong>State Operating Accounts (Each Subsidiary):</strong><br>
                • Rental income deposits<br>
                • Property expenses<br>
                • Mortgage payments<br>
                • Contractor payments
            </div>
            <div>
                <strong>Security Deposit Trust Accounts:</strong><br>
                • Separate account required by most states<br>
                • Cannot commingle with operating funds<br>
                • One per subsidiary LLC<br>
                • Track separately in bookkeeping<br><br>
                <strong>Umbrella Insurance:</strong><br>
                • $1-2M umbrella policy over entire structure<br>
                • Covers all entities and properties<br>
                • Personal umbrella for additional protection<br>
                • Annual review and adjustment
            </div>
        </div>
    </div>
    
    <div style="background: #FADBD8; padding: 15px; border-left: 4px solid #E74C3C; margin: 20px 0;">
        <strong style="color: #C0392B;">⚠️ CRITICAL COMPLIANCE REQUIREMENTS:</strong>
        <ul style="margin: 8px 0 0 20px; font-size: 10pt;">
            <li><strong>Separate bank accounts:</strong> Never commingle funds between entities or personal accounts</li>
            <li><strong>Annual meetings:</strong> Document annual meetings with minutes (even if solo member)</li>
            <li><strong>Operating agreements:</strong> Maintain updated OAs for each entity</li>
            <li><strong>State registrations:</strong> File annual reports in Wyoming AND each operating state</li>
            <li><strong>Contracts:</strong> Sign all contracts as "Member of [LLC Name]" not personally</li>
            <li><strong>Tax filings:</strong> Separate tax returns for each entity (or consolidated if elected)</li>
            <li><strong>Documentation:</strong> Keep records of all inter-company transactions</li>
        </ul>
    </div>
    
    <div style="margin-top: 30px; padding: 20px; background: #F8F9FA; border-radius: 5px;">
        <h3 style="color: #2C3E50; text-align: center; margin-bottom: 15px;">ALTERNATIVE STRUCTURES FOR DIFFERENT PORTFOLIO SIZES</h3>
        <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 15px; font-size: 10pt;">
            <div style="background: white; padding: 12px; border: 2px solid #BDC3C7; border-radius: 5px;">
                <strong>1-3 Properties:</strong><br>
                • Single LLC in operating state<br>
                • Simpler structure<br>
                • Lower setup cost<br>
                • Adequate protection for small portfolio
            </div>
            <div style="background: white; padding: 12px; border: 2px solid #BDC3C7; border-radius: 5px;">
                <strong>4-20 Properties:</strong><br>
                • Wyoming Holding + State Subsidiaries<br>
                • Recommended structure (shown above)<br>
                • Scales efficiently<br>
                • Strong asset protection
            </div>
            <div style="background: white; padding: 12px; border: 2px solid #BDC3C7; border-radius: 5px;">
                <strong>20+ Properties:</strong><br>
                • Consider property-specific LLCs<br>
                • Land trust + LLC combination<br>
                • Series LLC (if available in state)<br>
                • Consult CPA & attorney
            </div>
        </div>
    </div>
    
    <div class="notes-box" style="margin-top: 20px;">
        <h3 style="color: #2C3E50; margin-bottom: 10px;">💰 SETUP COSTS (Typical)</h3>
        <table style="width: 100%; font-size: 10pt; border-collapse: collapse;">
            <tr style="background: #ECF0F1;">
                <td style="padding: 8px; border: 1px solid #BDC3C7;"><strong>Item</strong></td>
                <td style="padding: 8px; border: 1px solid #BDC3C7;"><strong>Cost Range</strong></td>
                <td style="padding: 8px; border: 1px solid #BDC3C7;"><strong>Frequency</strong></td>
            </tr>
            <tr>
                <td style="padding: 8px; border: 1px solid #BDC3C7;">Wyoming LLC Formation</td>
                <td style="padding: 8px; border: 1px solid #BDC3C7;">$100-200</td>
                <td style="padding: 8px; border: 1px solid #BDC3C7;">One-time</td>
            </tr>
            <tr>
                <td style="padding: 8px; border: 1px solid #BDC3C7;">State Subsidiary Formation (each)</td>
                <td style="padding: 8px; border: 1px solid #BDC3C7;">$100-300</td>
                <td style="padding: 8px; border: 1px solid #BDC3C7;">One-time per state</td>
            </tr>
            <tr>
                <td style="padding: 8px; border: 1px solid #BDC3C7;">Foreign Registration (each)</td>
                <td style="padding: 8px; border: 1px solid #BDC3C7;">$200-500</td>
                <td style="padding: 8px; border: 1px solid #BDC3C7;">One-time per state</td>
            </tr>
            <tr>
                <td style="padding: 8px; border: 1px solid #BDC3C7;">Registered Agent (per entity)</td>
                <td style="padding: 8px; border: 1px solid #BDC3C7;">$50-300</td>
                <td style="padding: 8px; border: 1px solid #BDC3C7;">Annual</td>
            </tr>
            <tr>
                <td style="padding: 8px; border: 1px solid #BDC3C7;">Operating Agreements (Attorney)</td>
                <td style="padding: 8px; border: 1px solid #BDC3C7;">$500-1,500</td>
                <td style="padding: 8px; border: 1px solid #BDC3C7;">One-time (per entity)</td>
            </tr>
            <tr>
                <td style="padding: 8px; border: 1px solid #BDC3C7;">Annual Reports (per entity)</td>
                <td style="padding: 8px; border: 1px solid #BDC3C7;">$50-300</td>
                <td style="padding: 8px; border: 1px solid #BDC3C7;">Annual</td>
            </tr>
            <tr style="background: #FEF9E7; font-weight: 600;">
                <td style="padding: 8px; border: 1px solid #BDC3C7;">TOTAL (4-state structure setup)</td>
                <td style="padding: 8px; border: 1px solid #BDC3C7;">$2,000-5,000</td>
                <td style="padding: 8px; border: 1px solid #BDC3C7;">Initial</td>
            </tr>
        </table>
    </div>
    
    <div class="footer">
        <p><strong>DISCLAIMER:</strong> This diagram is for educational purposes only. Consult with a licensed attorney and CPA in your jurisdiction before implementing any entity structure. Laws vary by state.</p>
        <p style="margin-top: 10px;">© 2025 The Section 8 Cashflow System™. All Rights Reserved.</p>
    </div>
</body>
</html>
EOF

echo "✓ Created Entity Structure Diagram HTML"

# Convert to PDF
chromium --headless --disable-gpu --no-sandbox --print-to-pdf=/home/ubuntu/toolkit/Entity_Structure_Diagram.pdf /home/ubuntu/toolkit/Entity_Structure_Diagram.html 2>&1 | grep "bytes written"
rm /home/ubuntu/toolkit/Entity_Structure_Diagram.html
echo "✓ Entity Structure Diagram PDF created!"

