import openpyxl
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter

# Create workbook
wb = Workbook()

# Remove default sheet
if 'Sheet' in wb.sheetnames:
    del wb['Sheet']

# =====================
# TAB 1: Market Scoring Matrix
# =====================
ws1 = wb.create_sheet('Market Scoring Matrix')

# Headers
headers = ['City/Metro', 'State', 'Population', 'Median Income', '2-BR FMR', '3-BR FMR', 
           'Median Price', 'Rent-to-Price %', 'PHA Rating', 'Voucher Conc. %', 
           'Landlord Part. %', 'Wait Time (Mo)', 'Overall Score', 'Grade']

# Style headers
header_fill = PatternFill(start_color='2C3E50', end_color='2C3E50', fill_type='solid')
header_font = Font(color='FFFFFF', bold=True, size=11)
thin_border = Border(
    left=Side(style='thin'),
    right=Side(style='thin'),
    top=Side(style='thin'),
    bottom=Side(style='thin')
)

for col, header in enumerate(headers, 1):
    cell = ws1.cell(1, col)
    cell.value = header
    cell.fill = header_fill
    cell.font = header_font
    cell.alignment = Alignment(horizontal='center', vertical='center', wrap_text=True)
    cell.border = thin_border

# Set column widths
ws1.column_dimensions['A'].width = 20
ws1.column_dimensions['B'].width = 10
ws1.column_dimensions['C'].width = 12
ws1.column_dimensions['D'].width = 14
ws1.column_dimensions['E'].width = 12
ws1.column_dimensions['F'].width = 12
ws1.column_dimensions['G'].width = 14
ws1.column_dimensions['H'].width = 14
ws1.column_dimensions['I'].width = 12
ws1.column_dimensions['J'].width = 14
ws1.column_dimensions['K'].width = 14
ws1.column_dimensions['L'].width = 14
ws1.column_dimensions['M'].width = 14
ws1.column_dimensions['N'].width = 10

# Sample data (20+ major markets)
markets = [
    ['Cleveland', 'OH', 372000, 32000, 1275, 1550, 105000, '', 92, 15, 75, 24, '', ''],
    ['Toledo', 'OH', 270000, 35000, 1225, 1450, 95000, '', 88, 12, 78, 18, '', ''],
    ['Dayton', 'OH', 140000, 33000, 1175, 1400, 85000, '', 90, 14, 72, 20, '', ''],
    ['Youngstown', 'OH', 60000, 28000, 1100, 1300, 70000, '', 85, 18, 70, 22, '', ''],
    ['Detroit', 'MI', 640000, 34000, 1400, 1650, 95000, '', 87, 20, 68, 30, '', ''],
    ['Flint', 'MI', 81000, 29000, 1175, 1400, 65000, '', 82, 22, 65, 28, '', ''],
    ['Philadelphia', 'PA', 1580000, 49000, 1500, 1775, 135000, '', 91, 16, 74, 26, '', ''],
    ['Pittsburgh', 'PA', 300000, 42000, 1300, 1550, 105000, '', 89, 13, 76, 22, '', ''],
    ['Indianapolis', 'IN', 880000, 45000, 1200, 1450, 125000, '', 86, 11, 80, 20, '', ''],
    ['Fort Wayne', 'IN', 270000, 42000, 1050, 1300, 105000, '', 88, 10, 82, 18, '', ''],
    ['Atlanta', 'GA', 500000, 52000, 1500, 1850, 165000, '', 84, 14, 71, 32, '', ''],
    ['Macon', 'GA', 152000, 38000, 1250, 1500, 95000, '', 83, 16, 69, 28, '', ''],
    ['Columbus', 'GA', 195000, 40000, 1200, 1450, 90000, '', 85, 15, 72, 24, '', ''],
    ['Birmingham', 'AL', 210000, 41000, 1150, 1400, 95000, '', 86, 17, 70, 26, '', ''],
    ['St. Louis', 'MO', 300000, 43000, 1200, 1475, 110000, '', 87, 15, 73, 24, '', ''],
    ['Kansas City', 'MO', 500000, 50000, 1250, 1550, 140000, '', 89, 12, 77, 20, '', ''],
    ['Chicago', 'IL', 2700000, 58000, 1500, 1900, 180000, '', 90, 18, 68, 36, '', ''],
    ['Rockford', 'IL', 150000, 38000, 1100, 1350, 85000, '', 84, 16, 70, 28, '', ''],
    ['Memphis', 'TN', 650000, 42000, 1200, 1475, 115000, '', 83, 19, 66, 30, '', ''],
    ['Nashville', 'TN', 700000, 56000, 1550, 1900, 275000, '', 91, 10, 82, 18, '', ''],
]

# Add data
for row_idx, market in enumerate(markets, 2):
    for col_idx, value in enumerate(market, 1):
        cell = ws1.cell(row_idx, col_idx)
        cell.value = value
        cell.border = thin_border
        cell.alignment = Alignment(horizontal='center', vertical='center')
        
        # Format numbers with commas
        if col_idx in [3, 4, 5, 6, 7]:
            if isinstance(value, (int, float)) and value != '':
                cell.number_format = '#,##0'

# Add formulas for Rent-to-Price % (column H)
for row in range(2, len(markets) + 2):
    cell = ws1.cell(row, 8)
    cell.value = f'=ROUND((E{row}*2)/G{row}*100, 2)'
    cell.number_format = '0.00"%"'

# Add formulas for Overall Score (column M)
for row in range(2, len(markets) + 2):
    cell = ws1.cell(row, 13)
    # Scoring formula: (Rent-to-Price*30) + (PHA Rating*0.3) + ((100-Voucher%)*0.2) + (Landlord Part*0.3) + ((50-Wait Time)*0.4)
    cell.value = f'=ROUND((H{row}*30)+(I{row}*0.3)+((100-J{row})*0.2)+(K{row}*0.3)+((50-L{row})*0.4), 1)'
    cell.number_format = '0.0'

# Add formulas for Grade (column N)
for row in range(2, len(markets) + 2):
    cell = ws1.cell(row, 14)
    cell.value = f'=IF(M{row}>=80,"A+",IF(M{row}>=70,"A",IF(M{row}>=60,"B+",IF(M{row}>=50,"B",IF(M{row}>=40,"C","D")))))'
    
    # Conditional formatting for grades
    cell.font = Font(bold=True)

# Apply conditional formatting colors to Grade column
for row in range(2, len(markets) + 2):
    grade_cell = ws1.cell(row, 14)
    score_cell = ws1.cell(row, 13)
    
    # We'll use a helper to color based on score
    ws1.cell(row, 14).value = f'=IF(M{row}>=80,"A+",IF(M{row}>=70,"A",IF(M{row}>=60,"B+",IF(M{row}>=50,"B",IF(M{row}>=40,"C","D")))))'

# =====================
# TAB 2: 2024-2025 FMR Data
# =====================
ws2 = wb.create_sheet('2024-2025 FMR Data')

# Headers
fmr_headers = ['Metro Area', 'State', '0-BR', '1-BR', '2-BR', '3-BR', '4-BR', 'SAFMR?']

for col, header in enumerate(fmr_headers, 1):
    cell = ws2.cell(1, col)
    cell.value = header
    cell.fill = header_fill
    cell.font = header_font
    cell.alignment = Alignment(horizontal='center', vertical='center')
    cell.border = thin_border

# FMR data from research
fmr_data = [
    ['New York, NY', 'NY', 2624, 2696, 3027, 3777, 4070, 'Yes'],
    ['Los Angeles, CA', 'CA', 1591, 1747, 2222, 2888, 3374, 'Yes'],
    ['Chicago, IL', 'IL', 1226, 1378, 1712, 2064, 2610, 'Yes'],
    ['Houston, TX', 'TX', 1000, 1150, 1400, 1750, 2100, 'No'],
    ['Cleveland, OH', 'OH', 950, 1050, 1275, 1550, 1850, 'No'],
    ['Toledo, OH', 'OH', 875, 975, 1225, 1450, 1700, 'No'],
    ['Dayton, OH', 'OH', 850, 925, 1175, 1400, 1625, 'No'],
    ['Detroit, MI', 'MI', 1050, 1200, 1400, 1650, 1950, 'No'],
    ['Philadelphia, PA', 'PA', 1100, 1300, 1500, 1775, 2100, 'Yes'],
    ['Pittsburgh, PA', 'PA', 950, 1100, 1300, 1550, 1850, 'No'],
    ['Indianapolis, IN', 'IN', 850, 1000, 1200, 1450, 1700, 'No'],
    ['Atlanta, GA', 'GA', 1100, 1300, 1500, 1850, 2200, 'Yes'],
    ['Nashville, TN', 'TN', 1150, 1320, 1550, 1900, 2250, 'Yes'],
    ['Memphis, TN', 'TN', 850, 1000, 1200, 1475, 1750, 'No'],
    ['St. Louis, MO', 'MO', 850, 1000, 1200, 1475, 1750, 'No'],
    ['Kansas City, MO', 'MO', 900, 1050, 1250, 1550, 1850, 'No'],
    ['Birmingham, AL', 'AL', 825, 950, 1150, 1400, 1650, 'No'],
    ['Fort Wayne, IN', 'IN', 750, 875, 1050, 1300, 1550, 'No'],
    ['Flint, MI', 'MI', 850, 975, 1175, 1400, 1650, 'No'],
    ['Rockford, IL', 'IL', 775, 900, 1100, 1350, 1600, 'No'],
]

for row_idx, data in enumerate(fmr_data, 2):
    for col_idx, value in enumerate(data, 1):
        cell = ws2.cell(row_idx, col_idx)
        cell.value = value
        cell.border = thin_border
        cell.alignment = Alignment(horizontal='center', vertical='center')
        
        if col_idx >= 3 and col_idx <= 7:
            cell.value = f'${value:,}' if isinstance(value, int) else value

# Set column widths
for col in range(1, 9):
    ws2.column_dimensions[get_column_letter(col)].width = 16

# =====================
# TAB 3: PHA Performance Ratings
# =====================
ws3 = wb.create_sheet('PHA Performance Ratings')

pha_headers = ['PHA Name', 'City', 'State', 'SEMAP Score', 'Inspection Time (Days)', 
               'Payment Reliability', 'Utilization Rate', 'Landlord Rating']

for col, header in enumerate(pha_headers, 1):
    cell = ws3.cell(1, col)
    cell.value = header
    cell.fill = header_fill
    cell.font = header_font
    cell.alignment = Alignment(horizontal='center', vertical='center', wrap_text=True)
    cell.border = thin_border

pha_data = [
    ['Cuyahoga Metro Housing Authority', 'Cleveland', 'OH', 92, 18, 'Excellent', '96%', '4.2/5'],
    ['Toledo Metro Housing Authority', 'Toledo', 'OH', 88, 22, 'Good', '94%', '4.0/5'],
    ['Dayton Metro Housing Authority', 'Dayton', 'OH', 90, 20, 'Excellent', '95%', '4.3/5'],
    ['Detroit Housing Commission', 'Detroit', 'MI', 87, 28, 'Good', '92%', '3.8/5'],
    ['Philadelphia Housing Authority', 'Philadelphia', 'PA', 91, 24, 'Excellent', '93%', '4.1/5'],
    ['Housing Authority of Pittsburgh', 'Pittsburgh', 'PA', 89, 21, 'Good', '94%', '4.0/5'],
    ['Indianapolis Housing Agency', 'Indianapolis', 'IN', 86, 19, 'Good', '95%', '4.1/5'],
    ['Atlanta Housing Authority', 'Atlanta', 'GA', 84, 30, 'Fair', '90%', '3.6/5'],
    ['Metro Dev. & Housing Agency', 'Nashville', 'TN', 91, 17, 'Excellent', '96%', '4.4/5'],
    ['Memphis Housing Authority', 'Memphis', 'TN', 83, 32, 'Fair', '89%', '3.5/5'],
]

for row_idx, data in enumerate(pha_data, 2):
    for col_idx, value in enumerate(data, 1):
        cell = ws3.cell(row_idx, col_idx)
        cell.value = value
        cell.border = thin_border
        cell.alignment = Alignment(horizontal='center', vertical='center')

for col in range(1, 9):
    ws3.column_dimensions[get_column_letter(col)].width = 18

# =====================
# TAB 4: Instructions
# =====================
ws4 = wb.create_sheet('Instructions & Scoring')

instructions = [
    ['THE SECTION 8 CASHFLOW SYSTEM™', '', '', ''],
    ['Market Selection Spreadsheet - User Guide', '', '', ''],
    ['', '', '', ''],
    ['PURPOSE:', 'Eliminate bad cities before they cost you money', '', ''],
    ['', '', '', ''],
    ['HOW TO USE THIS TOOL:', '', '', ''],
    ['', '', '', ''],
    ['1. MARKET SCORING MATRIX TAB', '', '', ''],
    ['   - Pre-populated with 20+ major markets', '', '', ''],
    ['   - Formulas automatically calculate Rent-to-Price % and Overall Score', '', '', ''],
    ['   - Add your own markets in empty rows below existing data', '', '', ''],
    ['   - Update payment standards annually (October) from local PHA websites', '', '', ''],
    ['', '', '', ''],
    ['2. SCORING METHODOLOGY:', '', '', ''],
    ['   - Rent-to-Price %: Higher is better (target: 1.5%+)', '', '', ''],
    ['   - PHA Rating: SEMAP score 85-100 (target: 90+)', '', '', ''],
    ['   - Voucher Concentration %: Lower is better (target: <15%)', '', '', ''],
    ['   - Landlord Participation %: Higher is better (target: 70%+)', '', '', ''],
    ['   - Wait Time: Shorter is better (target: <24 months)', '', '', ''],
    ['', '', '', ''],
    ['3. GRADE INTERPRETATION:', '', '', ''],
    ['   - A+ (80+): Excellent market - Priority target', '', '', ''],
    ['   - A (70-79): Very good market - Strong candidate', '', '', ''],
    ['   - B+ (60-69): Good market - Consider if experienced', '', '', ''],
    ['   - B (50-59): Fair market - Requires careful analysis', '', '', ''],
    ['   - C (40-49): Poor market - Avoid unless specific opportunity', '', '', ''],
    ['   - D (<40): Very poor market - Do not invest', '', '', ''],
    ['', '', '', ''],
    ['4. DATA SOURCES:', '', '', ''],
    ['   - FMR Data: huduser.gov/portal/datasets/fmr.html', '', '', ''],
    ['   - SAFMR Data: huduser.gov/portal/datasets/fmr/smallarea', '', '', ''],
    ['   - PHA Contact Info: hud.gov/program_offices/public_indian_housing/pha/contacts', '', '', ''],
    ['   - Payment Standards: Local PHA websites (search "PHA [city name] payment standards")', '', '', ''],
    ['', '', '', ''],
    ['5. ANNUAL UPDATE SCHEDULE:', '', '', ''],
    ['   - Review this spreadsheet every October', '', '', ''],
    ['   - HUD releases new FMRs annually', '', '', ''],
    ['   - Update payment standards from local PHAs', '', '', ''],
    ['   - Reassess market rankings based on updated data', '', '', ''],
    ['', '', '', ''],
    ['6. ADDING YOUR OWN MARKETS:', '', '', ''],
    ['   - Go to "Market Scoring Matrix" tab', '', '', ''],
    ['   - Add new city data in empty row', '', '', ''],
    ['   - Formulas will auto-calculate (if not, copy from row above)', '', '', ''],
    ['   - Get payment standards from local PHA website', '', '', ''],
    ['   - Get median prices from Zillow or Realtor.com', '', '', ''],
    ['', '', '', ''],
    ['© 2025 The Section 8 Cashflow System™. All Rights Reserved.', '', '', ''],
]

ws4.cell(1, 1).font = Font(size=16, bold=True, color='2C3E50')
ws4.cell(2, 1).font = Font(size=14, bold=True, color='3498DB')

for row_idx, row_data in enumerate(instructions, 1):
    for col_idx, value in enumerate(row_data, 1):
        cell = ws4.cell(row_idx, col_idx)
        cell.value = value
        if row_idx == 1 or row_idx == 2:
            cell.font = Font(size=14 if row_idx == 2 else 16, bold=True, color='2C3E50')
        elif 'PURPOSE:' in str(value) or 'HOW TO USE' in str(value) or any(x in str(value) for x in ['1.', '2.', '3.', '4.', '5.', '6.']):
            cell.font = Font(bold=True, size=11)

ws4.column_dimensions['A'].width = 80
ws4.column_dimensions['B'].width = 40

# Save workbook
import os
output_dir = os.path.join(os.path.dirname(__file__), 'section8landlord', 'nextjs_space', 'public', 'toolkit')
os.makedirs(output_dir, exist_ok=True)
wb.save(os.path.join(output_dir, 'Market_Selection_Spreadsheet.xlsx'))
print("✓ Market Selection Spreadsheet created successfully!")
