import openpyxl
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter

wb = Workbook()
if 'Sheet' in wb.sheetnames:
    del wb['Sheet']

# =====================
# TAB 1: Deal Calculator
# =====================
ws1 = wb.create_sheet('Deal Calculator')

# Styling
header_fill = PatternFill(start_color='2C3E50', end_color='2C3E50', fill_type='solid')
header_font = Font(color='FFFFFF', bold=True, size=12)
section_fill = PatternFill(start_color='3498DB', end_color='3498DB', fill_type='solid')
section_font = Font(color='FFFFFF', bold=True, size=11)
input_fill = PatternFill(start_color='E8F8F5', end_color='E8F8F5', fill_type='solid')
output_fill = PatternFill(start_color='FEF9E7', end_color='FEF9E7', fill_type='solid')
good_fill = PatternFill(start_color='D5F4E6', end_color='D5F4E6', fill_type='solid')
warn_fill = PatternFill(start_color='FCF3CF', end_color='FCF3CF', fill_type='solid')
bad_fill = PatternFill(start_color='F5B7B1', end_color='F5B7B1', fill_type='solid')
thin_border = Border(
    left=Side(style='thin'),
    right=Side(style='thin'),
    top=Side(style='thin'),
    bottom=Side(style='thin')
)

# Column widths
ws1.column_dimensions['A'].width = 30
ws1.column_dimensions['B'].width = 18
ws1.column_dimensions['C'].width = 40

# Title
ws1.merge_cells('A1:C1')
ws1['A1'] = 'THE SECTION 8 CASHFLOW SYSTEM™'
ws1['A1'].font = Font(size=16, bold=True, color='2C3E50')
ws1['A1'].alignment = Alignment(horizontal='center', vertical='center')

ws1.merge_cells('A2:C2')
ws1['A2'] = 'Deal Analysis Calculator'
ws1['A2'].font = Font(size=14, bold=True, color='3498DB')
ws1['A2'].alignment = Alignment(horizontal='center', vertical='center')

ws1['A3'] = ''  # Blank row

# =====================
# PROPERTY INFORMATION
# =====================
row = 4
ws1.merge_cells(f'A{row}:C{row}')
ws1[f'A{row}'] = 'PROPERTY INFORMATION'
ws1[f'A{row}'].fill = section_fill
ws1[f'A{row}'].font = section_font
ws1[f'A{row}'].alignment = Alignment(horizontal='center')

row += 1
ws1[f'A{row}'] = 'Property Address'
ws1[f'B{row}'] = ''
ws1[f'B{row}'].fill = input_fill
ws1[f'B{row}'].border = thin_border
ws1[f'C{row}'] = 'Enter full address'
ws1[f'C{row}'].font = Font(italic=True, size=9)

row += 1
ws1[f'A{row}'] = 'Number of Units'
ws1[f'B{row}'] = 2
ws1[f'B{row}'].fill = input_fill
ws1[f'B{row}'].border = thin_border
ws1[f'B{row}'].number_format = '0'
ws1[f'C{row}'] = 'Total units (duplex=2, triplex=3, etc.)'
ws1[f'C{row}'].font = Font(italic=True, size=9)

row += 1
ws1[f'A{row}'] = 'Unit Mix'
ws1[f'B{row}'] = '2x 2BR'
ws1[f'B{row}'].fill = input_fill
ws1[f'B{row}'].border = thin_border
ws1[f'C{row}'] = 'Example: "2x 2BR" or "1x 2BR, 1x 3BR"'
ws1[f'C{row}'].font = Font(italic=True, size=9)

row += 1
ws1[f'A{row}'] = ''

# =====================
# ACQUISITION COSTS
# =====================
row += 1
ws1.merge_cells(f'A{row}:C{row}')
ws1[f'A{row}'] = 'ACQUISITION COSTS'
ws1[f'A{row}'].fill = section_fill
ws1[f'A{row}'].font = section_font
ws1[f'A{row}'].alignment = Alignment(horizontal='center')

row += 1
ws1[f'A{row}'] = 'Purchase Price'
ws1[f'B{row}'] = 130000
ws1[f'B{row}'].fill = input_fill
ws1[f'B{row}'].border = thin_border
ws1[f'B{row}'].number_format = '$#,##0'
ws1[f'C{row}'] = 'Contract purchase price'
ws1[f'C{row}'].font = Font(italic=True, size=9)

row += 1
ws1[f'A{row}'] = 'Renovation Costs'
ws1[f'B{row}'] = 20000
ws1[f'B{row}'].fill = input_fill
ws1[f'B{row}'].border = thin_border
ws1[f'B{row}'].number_format = '$#,##0'
ws1[f'C{row}'] = 'Estimated rehab/repairs to pass inspection'
ws1[f'C{row}'].font = Font(italic=True, size=9)

row += 1
ws1[f'A{row}'] = 'Closing Costs'
ws1[f'B{row}'] = 3900
ws1[f'B{row}'].fill = input_fill
ws1[f'B{row}'].border = thin_border
ws1[f'B{row}'].number_format = '$#,##0'
ws1[f'C{row}'] = 'Typically 3-5% of purchase price'
ws1[f'C{row}'].font = Font(italic=True, size=9)

row += 1
ws1[f'A{row}'] = 'Total Investment'
ws1[f'B{row}'] = '=B11+B12+B13'
ws1[f'B{row}'].fill = output_fill
ws1[f'B{row}'].border = thin_border
ws1[f'B{row}'].font = Font(bold=True)
ws1[f'B{row}'].number_format = '$#,##0'
ws1[f'C{row}'] = 'Sum of all acquisition costs'
ws1[f'C{row}'].font = Font(italic=True, size=9)

row += 1
ws1[f'A{row}'] = ''

# =====================
# FINANCING
# =====================
row += 1
ws1.merge_cells(f'A{row}:C{row}')
ws1[f'A{row}'] = 'FINANCING'
ws1[f'A{row}'].fill = section_fill
ws1[f'A{row}'].font = section_font
ws1[f'A{row}'].alignment = Alignment(horizontal='center')

row += 1
ws1[f'A{row}'] = 'Down Payment %'
ws1[f'B{row}'] = 0.25
ws1[f'B{row}'].fill = input_fill
ws1[f'B{row}'].border = thin_border
ws1[f'B{row}'].number_format = '0%'
ws1[f'C{row}'] = 'Typically 20-25% for investment property'
ws1[f'C{row}'].font = Font(italic=True, size=9)

row += 1
ws1[f'A{row}'] = 'Down Payment Amount'
ws1[f'B{row}'] = '=B11*B17'
ws1[f'B{row}'].fill = output_fill
ws1[f'B{row}'].border = thin_border
ws1[f'B{row}'].font = Font(bold=True)
ws1[f'B{row}'].number_format = '$#,##0'
ws1[f'C{row}'] = 'Cash required at closing (excluding closing costs)'
ws1[f'C{row}'].font = Font(italic=True, size=9)

row += 1
ws1[f'A{row}'] = 'Loan Amount'
ws1[f'B{row}'] = '=B11-B18'
ws1[f'B{row}'].fill = output_fill
ws1[f'B{row}'].border = thin_border
ws1[f'B{row}'].font = Font(bold=True)
ws1[f'B{row}'].number_format = '$#,##0'
ws1[f'C{row}'] = 'Amount financed'
ws1[f'C{row}'].font = Font(italic=True, size=9)

row += 1
ws1[f'A{row}'] = 'Interest Rate'
ws1[f'B{row}'] = 0.07
ws1[f'B{row}'].fill = input_fill
ws1[f'B{row}'].border = thin_border
ws1[f'B{row}'].number_format = '0.00%'
ws1[f'C{row}'] = 'Annual interest rate'
ws1[f'C{row}'].font = Font(italic=True, size=9)

row += 1
ws1[f'A{row}'] = 'Loan Term (Years)'
ws1[f'B{row}'] = 30
ws1[f'B{row}'].fill = input_fill
ws1[f'B{row}'].border = thin_border
ws1[f'B{row}'].number_format = '0'
ws1[f'C{row}'] = 'Loan amortization period'
ws1[f'C{row}'].font = Font(italic=True, size=9)

row += 1
ws1[f'A{row}'] = 'Monthly Mortgage Payment (PITI)'
ws1[f'B{row}'] = '=PMT(B20/12,B21*12,B19)'
ws1[f'B{row}'].fill = output_fill
ws1[f'B{row}'].border = thin_border
ws1[f'B{row}'].font = Font(bold=True)
ws1[f'B{row}'].number_format = '$#,##0'
ws1[f'C{row}'] = 'Principal, Interest, Taxes, Insurance'
ws1[f'C{row}'].font = Font(italic=True, size=9)

row += 1
ws1[f'A{row}'] = 'Total Cash Required'
ws1[f'B{row}'] = '=B18+B12+B13'
ws1[f'B{row}'].fill = output_fill
ws1[f'B{row}'].border = thin_border
ws1[f'B{row}'].font = Font(bold=True, size=14)
ws1[f'B{row}'].number_format = '$#,##0'
ws1[f'C{row}'] = 'Down payment + Renovation + Closing costs'
ws1[f'C{row}'].font = Font(italic=True, size=9)

row += 1
ws1[f'A{row}'] = ''

# =====================
# RENTAL INCOME
# =====================
row += 1
ws1.merge_cells(f'A{row}:C{row}')
ws1[f'A{row}'] = 'RENTAL INCOME (SECTION 8)'
ws1[f'A{row}'].fill = section_fill
ws1[f'A{row}'].font = section_font
ws1[f'A{row}'].alignment = Alignment(horizontal='center')

row += 1
ws1[f'A{row}'] = 'Section 8 Rent Per Unit'
ws1[f'B{row}'] = 1250
ws1[f'B{row}'].fill = input_fill
ws1[f'B{row}'].border = thin_border
ws1[f'B{row}'].number_format = '$#,##0'
ws1[f'C{row}'] = 'Payment standard from local PHA'
ws1[f'C{row}'].font = Font(italic=True, size=9)

row += 1
ws1[f'A{row}'] = 'Total Monthly Rent'
ws1[f'B{row}'] = '=B26*B6'
ws1[f'B{row}'].fill = output_fill
ws1[f'B{row}'].border = thin_border
ws1[f'B{row}'].font = Font(bold=True, size=14)
ws1[f'B{row}'].number_format = '$#,##0'
ws1[f'C{row}'] = 'Rent per unit × Number of units'
ws1[f'C{row}'].font = Font(italic=True, size=9)

row += 1
ws1[f'A{row}'] = ''

# =====================
# OPERATING EXPENSES
# =====================
row += 1
ws1.merge_cells(f'A{row}:C{row}')
ws1[f'A{row}'] = 'OPERATING EXPENSES'
ws1[f'A{row}'].fill = section_fill
ws1[f'A{row}'].font = section_font
ws1[f'A{row}'].alignment = Alignment(horizontal='center')

row += 1
ws1[f'A{row}'] = 'Property Tax (Monthly)'
ws1[f'B{row}'] = 200
ws1[f'B{row}'].fill = input_fill
ws1[f'B{row}'].border = thin_border
ws1[f'B{row}'].number_format = '$#,##0'
ws1[f'C{row}'] = 'Annual property tax ÷ 12'
ws1[f'C{row}'].font = Font(italic=True, size=9)

row += 1
ws1[f'A{row}'] = 'Insurance (Monthly)'
ws1[f'B{row}'] = 150
ws1[f'B{row}'].fill = input_fill
ws1[f'B{row}'].border = thin_border
ws1[f'B{row}'].number_format = '$#,##0'
ws1[f'C{row}'] = 'Landlord insurance premium ÷ 12'
ws1[f'C{row}'].font = Font(italic=True, size=9)

row += 1
ws1[f'A{row}'] = 'Maintenance Reserve'
ws1[f'B{row}'] = 100
ws1[f'B{row}'].fill = input_fill
ws1[f'B{row}'].border = thin_border
ws1[f'B{row}'].number_format = '$#,##0'
ws1[f'C{row}'] = 'Typically $50-100 per unit per month'
ws1[f'C{row}'].font = Font(italic=True, size=9)

row += 1
ws1[f'A{row}'] = 'CapEx Reserve'
ws1[f'B{row}'] = 100
ws1[f'B{row}'].fill = input_fill
ws1[f'B{row}'].border = thin_border
ws1[f'B{row}'].number_format = '$#,##0'
ws1[f'C{row}'] = 'Roof, HVAC, appliance replacement reserve'
ws1[f'C{row}'].font = Font(italic=True, size=9)

row += 1
ws1[f'A{row}'] = 'Vacancy Reserve'
ws1[f'B{row}'] = 125
ws1[f'B{row}'].fill = input_fill
ws1[f'B{row}'].border = thin_border
ws1[f'B{row}'].number_format = '$#,##0'
ws1[f'C{row}'] = 'Typically 5% of gross rent (S8 = lower)'
ws1[f'C{row}'].font = Font(italic=True, size=9)

row += 1
ws1[f'A{row}'] = 'Property Management'
ws1[f'B{row}'] = 225
ws1[f'B{row}'].fill = input_fill
ws1[f'B{row}'].border = thin_border
ws1[f'B{row}'].number_format = '$#,##0'
ws1[f'C{row}'] = 'Typically 8-10% of gross rent (if using PM)'
ws1[f'C{row}'].font = Font(italic=True, size=9)

row += 1
ws1[f'A{row}'] = 'Utilities (if landlord-paid)'
ws1[f'B{row}'] = 0
ws1[f'B{row}'].fill = input_fill
ws1[f'B{row}'].border = thin_border
ws1[f'B{row}'].number_format = '$#,##0'
ws1[f'C{row}'] = 'Water, sewer, trash (if not tenant-paid)'
ws1[f'C{row}'].font = Font(italic=True, size=9)

row += 1
ws1[f'A{row}'] = 'Total Operating Expenses'
ws1[f'B{row}'] = '=SUM(B30:B36)'
ws1[f'B{row}'].fill = output_fill
ws1[f'B{row}'].border = thin_border
ws1[f'B{row}'].font = Font(bold=True)
ws1[f'B{row}'].number_format = '$#,##0'
ws1[f'C{row}'] = 'Sum of all monthly expenses'
ws1[f'C{row}'].font = Font(italic=True, size=9)

row += 1
ws1[f'A{row}'] = ''

# =====================
# CASH FLOW ANALYSIS
# =====================
row += 1
ws1.merge_cells(f'A{row}:C{row}')
ws1[f'A{row}'] = 'CASH FLOW ANALYSIS'
ws1[f'A{row}'].fill = section_fill
ws1[f'A{row}'].font = section_font
ws1[f'A{row}'].alignment = Alignment(horizontal='center')

row += 1
ws1[f'A{row}'] = 'Gross Monthly Income'
ws1[f'B{row}'] = '=B27'
ws1[f'B{row}'].fill = output_fill
ws1[f'B{row}'].border = thin_border
ws1[f'B{row}'].font = Font(bold=True)
ws1[f'B{row}'].number_format = '$#,##0'
ws1[f'C{row}'] = 'Total Section 8 rent'
ws1[f'C{row}'].font = Font(italic=True, size=9)

row += 1
ws1[f'A{row}'] = 'Total Expenses (Opex + Debt)'
ws1[f'B{row}'] = '=B37+ABS(B22)'
ws1[f'B{row}'].fill = output_fill
ws1[f'B{row}'].border = thin_border
ws1[f'B{row}'].font = Font(bold=True)
ws1[f'B{row}'].number_format = '$#,##0'
ws1[f'C{row}'] = 'Operating expenses + Mortgage payment'
ws1[f'C{row}'].font = Font(italic=True, size=9)

row += 1
ws1[f'A{row}'] = 'NET MONTHLY CASH FLOW'
ws1[f'B{row}'] = '=B40-B41'
ws1[f'B{row}'].fill = good_fill
ws1[f'B{row}'].border = thin_border
ws1[f'B{row}'].font = Font(bold=True, size=16)
ws1[f'B{row}'].number_format = '$#,##0'
ws1[f'C{row}'] = 'Income - Expenses = Cash Flow'
ws1[f'C{row}'].font = Font(italic=True, size=9)

row += 1
ws1[f'A{row}'] = 'Annual Cash Flow'
ws1[f'B{row}'] = '=B42*12'
ws1[f'B{row}'].fill = output_fill
ws1[f'B{row}'].border = thin_border
ws1[f'B{row}'].font = Font(bold=True, size=14)
ws1[f'B{row}'].number_format = '$#,##0'
ws1[f'C{row}'] = 'Monthly cash flow × 12'
ws1[f'C{row}'].font = Font(italic=True, size=9)

row += 1
ws1[f'A{row}'] = ''

# =====================
# KEY METRICS
# =====================
row += 1
ws1.merge_cells(f'A{row}:C{row}')
ws1[f'A{row}'] = 'KEY INVESTMENT METRICS'
ws1[f'A{row}'].fill = section_fill
ws1[f'A{row}'].font = section_font
ws1[f'A{row}'].alignment = Alignment(horizontal='center')

row += 1
ws1[f'A{row}'] = 'Cash-on-Cash ROI'
ws1[f'B{row}'] = '=B43/B23'
ws1[f'B{row}'].fill = good_fill
ws1[f'B{row}'].border = thin_border
ws1[f'B{row}'].font = Font(bold=True, size=14)
ws1[f'B{row}'].number_format = '0.0%'
ws1[f'C{row}'] = 'Annual cash flow ÷ Total cash invested'
ws1[f'C{row}'].font = Font(italic=True, size=9)

row += 1
ws1[f'A{row}'] = 'Cap Rate'
ws1[f'B{row}'] = '=(B43-B37*12)/B11'
ws1[f'B{row}'].fill = output_fill
ws1[f'B{row}'].border = thin_border
ws1[f'B{row}'].font = Font(bold=True)
ws1[f'B{row}'].number_format = '0.0%'
ws1[f'C{row}'] = 'NOI ÷ Purchase price (unlevered return)'
ws1[f'C{row}'].font = Font(italic=True, size=9)

row += 1
ws1[f'A{row}'] = 'Debt Service Coverage Ratio'
ws1[f'B{row}'] = '=(B27-B37)/ABS(B22)'
ws1[f'B{row}'].fill = output_fill
ws1[f'B{row}'].border = thin_border
ws1[f'B{row}'].font = Font(bold=True)
ws1[f'B{row}'].number_format = '0.00'
ws1[f'C{row}'] = 'NOI ÷ Debt service (target: 1.25+)'
ws1[f'C{row}'].font = Font(italic=True, size=9)

row += 1
ws1[f'A{row}'] = 'Rent-to-Price Ratio'
ws1[f'B{row}'] = '=B27/B11'
ws1[f'B{row}'].fill = output_fill
ws1[f'B{row}'].border = thin_border
ws1[f'B{row}'].font = Font(bold=True)
ws1[f'B{row}'].number_format = '0.00%'
ws1[f'C{row}'] = 'Monthly rent ÷ Purchase price (target: 1.5%+)'
ws1[f'C{row}'].font = Font(italic=True, size=9)

row += 1
ws1[f'A{row}'] = ''

# =====================
# SENSITIVITY ANALYSIS
# =====================
row += 1
ws1.merge_cells(f'A{row}:C{row}')
ws1[f'A{row}'] = 'SENSITIVITY ANALYSIS'
ws1[f'A{row}'].fill = section_fill
ws1[f'A{row}'].font = section_font
ws1[f'A{row}'].alignment = Alignment(horizontal='center')

row += 1
ws1[f'A{row}'] = 'Scenario'
ws1[f'B{row}'] = 'Adjustment'
ws1[f'C{row}'] = 'New Monthly Cash Flow'
ws1[f'A{row}'].font = Font(bold=True)
ws1[f'B{row}'].font = Font(bold=True)
ws1[f'C{row}'].font = Font(bold=True)
ws1[f'A{row}'].fill = header_fill
ws1[f'B{row}'].fill = header_fill
ws1[f'C{row}'].fill = header_fill
ws1[f'A{row}'].font = Font(color='FFFFFF', bold=True)
ws1[f'B{row}'].font = Font(color='FFFFFF', bold=True)
ws1[f'C{row}'].font = Font(color='FFFFFF', bold=True)

row += 1
ws1[f'A{row}'] = 'Rent Drops 10%'
ws1[f'B{row}'] = '-10%'
ws1[f'C{row}'] = '=B40*0.9-B41'
ws1[f'C{row}'].number_format = '$#,##0'
ws1[f'C{row}'].border = thin_border

row += 1
ws1[f'A{row}'] = 'Expenses Increase 15%'
ws1[f'B{row}'] = '+15%'
ws1[f'C{row}'] = '=B40-(B37*1.15+ABS(B22))'
ws1[f'C{row}'].number_format = '$#,##0'
ws1[f'C{row}'].border = thin_border

row += 1
ws1[f'A{row}'] = 'Vacancy 10% (vs 5%)'
ws1[f'B{row}'] = '+5%'
ws1[f'C{row}'] = '=(B40*0.95)-B41'
ws1[f'C{row}'].number_format = '$#,##0'
ws1[f'C{row}'].border = thin_border

row += 1
ws1[f'A{row}'] = 'Interest Rate +1%'
ws1[f'B{row}'] = '+1%'
ws1[f'C{row}'] = '=B40-(B37+ABS(PMT((B20+0.01)/12,B21*12,B19)))'
ws1[f'C{row}'].number_format = '$#,##0'
ws1[f'C{row}'].border = thin_border

# =====================
# TAB 2: Instructions
# =====================
ws2 = wb.create_sheet('Instructions')

instructions = [
    ['THE SECTION 8 CASHFLOW SYSTEM™', '', ''],
    ['Deal Analysis Calculator - User Guide', '', ''],
    ['', '', ''],
    ['PURPOSE:', 'Know your cashflow in 5 minutes', ''],
    ['', '', ''],
    ['HOW TO USE THIS CALCULATOR:', '', ''],
    ['', '', ''],
    ['1. START WITH PROPERTY INFO:', '', ''],
    ['   - Enter property address and number of units', '', ''],
    ['   - Describe unit mix (e.g., "2x 2BR" or "1x 2BR, 1x 3BR")', '', ''],
    ['', '', ''],
    ['2. INPUT ACQUISITION COSTS:', '', ''],
    ['   - Purchase price (offer price)', '', ''],
    ['   - Renovation budget (use Inspection Checklist to estimate)', '', ''],
    ['   - Closing costs (typically 3-5% of purchase price)', '', ''],
    ['', '', ''],
    ['3. CONFIGURE FINANCING:', '', ''],
    ['   - Down payment % (20-25% typical for investment)', '', ''],
    ['   - Interest rate (current market rate)', '', ''],
    ['   - Loan term (typically 30 years)', '', ''],
    ['', '', ''],
    ['4. ENTER SECTION 8 RENT:', '', ''],
    ['   - Get payment standard from local PHA website', '', ''],
    ['   - Use FMR data from Market Selection Spreadsheet', '', ''],
    ['   - Enter rent per unit (calculator multiplies by # units)', '', ''],
    ['', '', ''],
    ['5. ESTIMATE OPERATING EXPENSES:', '', ''],
    ['   - Property Tax: Annual tax ÷ 12', '', ''],
    ['   - Insurance: Landlord policy premium ÷ 12', '', ''],
    ['   - Maintenance: $50-100 per unit per month', '', ''],
    ['   - CapEx: $50-100 per unit per month for reserves', '', ''],
    ['   - Vacancy: 5% of gross rent (Section 8 = lower)', '', ''],
    ['   - Property Management: 8-10% if using PM', '', ''],
    ['   - Utilities: Only if landlord-paid', '', ''],
    ['', '', ''],
    ['6. REVIEW KEY METRICS:', '', ''],
    ['   - Monthly Cash Flow: Target $300+ per unit', '', ''],
    ['   - Cash-on-Cash ROI: Target 15%+', '', ''],
    ['   - Cap Rate: Compare to market average', '', ''],
    ['   - DSCR: Target 1.25+ (lenders require 1.20+)', '', ''],
    ['   - Rent-to-Price: Target 1.5%+ for Section 8', '', ''],
    ['', '', ''],
    ['7. SENSITIVITY ANALYSIS:', '', ''],
    ['   - Review "what if" scenarios at bottom', '', ''],
    ['   - Ensure deal still works if rent drops 10%', '', ''],
    ['   - Check impact of expense increases', '', ''],
    ['   - Verify deal survives interest rate changes', '', ''],
    ['', '', ''],
    ['EVALUATION CRITERIA:', '', ''],
    ['', '', ''],
    ['✓ EXCELLENT DEAL:', '', ''],
    ['   - Cash Flow: $500+ per unit/month', '', ''],
    ['   - Cash-on-Cash ROI: 20%+', '', ''],
    ['   - Rent-to-Price: 2.0%+', '', ''],
    ['   - Still positive cash flow in worst-case sensitivity', '', ''],
    ['', '', ''],
    ['✓ GOOD DEAL:', '', ''],
    ['   - Cash Flow: $300-500 per unit/month', '', ''],
    ['   - Cash-on-Cash ROI: 15-20%', '', ''],
    ['   - Rent-to-Price: 1.5-2.0%', '', ''],
    ['   - Positive cash flow in 3/4 sensitivity scenarios', '', ''],
    ['', '', ''],
    ['⚠ MARGINAL DEAL:', '', ''],
    ['   - Cash Flow: $150-300 per unit/month', '', ''],
    ['   - Cash-on-Cash ROI: 10-15%', '', ''],
    ['   - Rent-to-Price: 1.2-1.5%', '', ''],
    ['   - Requires ideal conditions to work', '', ''],
    ['', '', ''],
    ['✗ AVOID:', '', ''],
    ['   - Cash Flow: <$150 per unit/month', '', ''],
    ['   - Cash-on-Cash ROI: <10%', '', ''],
    ['   - Rent-to-Price: <1.2%', '', ''],
    ['   - Negative cash flow in any sensitivity scenario', '', ''],
    ['', '', ''],
    ['TIPS:', '', ''],
    ['   - Always verify payment standards on PHA website', '', ''],
    ['   - Build in 15% expense buffer for unexpected costs', '', ''],
    ['   - Pre-inspect property before making offer', '', ''],
    ['   - Get contractor bids before finalizing renovation budget', '', ''],
    ['   - Compare results to other deals in same market', '', ''],
    ['', '', ''],
    ['© 2025 The Section 8 Cashflow System™. All Rights Reserved.', '', ''],
]

ws2.cell(1, 1).font = Font(size=16, bold=True, color='2C3E50')
ws2.cell(2, 1).font = Font(size=14, bold=True, color='3498DB')

for row_idx, row_data in enumerate(instructions, 1):
    for col_idx, value in enumerate(row_data, 1):
        cell = ws2.cell(row_idx, col_idx)
        cell.value = value
        if row_idx == 1 or row_idx == 2:
            cell.font = Font(size=14 if row_idx == 2 else 16, bold=True, color='2C3E50')
        elif any(x in str(value) for x in ['PURPOSE:', 'HOW TO USE', 'EVALUATION', 'TIPS:', '1.', '2.', '3.', '4.', '5.', '6.', '7.']):
            cell.font = Font(bold=True, size=11)
        elif any(x in str(value) for x in ['✓ EXCELLENT', '✓ GOOD', '⚠ MARGINAL', '✗ AVOID']):
            cell.font = Font(bold=True, size=11, color='C0392B' if '✗' in str(value) else '27AE60' if '✓' in str(value) else 'F39C12')

ws2.column_dimensions['A'].width = 80

# Save workbook
import os
output_dir = os.path.join(os.path.dirname(__file__), 'section8landlord', 'nextjs_space', 'public', 'toolkit')
os.makedirs(output_dir, exist_ok=True)
wb.save(os.path.join(output_dir, 'Deal_Analysis_Calculator.xlsx'))
print("✓ Deal Analysis Calculator created successfully!")
