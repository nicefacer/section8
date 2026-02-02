"""
Generate Advanced PDF Toolkits from Markdown Files
Converts: Tenant Screening, Lease Templates, Property Compliance, Investor Interviews
"""
import os
import re
from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, KeepTogether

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
    fontName='Helvetica-Bold',
    alignment=1  # Center
))
styles.add(ParagraphStyle(
    name='Title2',
    fontSize=14,
    spaceAfter=12,
    textColor=colors.HexColor('#3498DB'),
    fontName='Helvetica-Bold',
    alignment=1  # Center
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
    fontSize=9,
    spaceAfter=6,
    textColor=colors.HexColor('#2C3E50'),
    leading=12
))
styles.add(ParagraphStyle(
    name='BulletText',
    fontSize=9,
    leftIndent=20,
    spaceAfter=4,
    textColor=colors.HexColor('#2C3E50'),
    bulletIndent=10,
    leading=12
))
styles.add(ParagraphStyle(
    name='CodeBlock',
    fontSize=8,
    leftIndent=20,
    rightIndent=20,
    spaceAfter=8,
    textColor=colors.HexColor('#2C3E50'),
    backColor=colors.HexColor('#F5F5F5'),
    fontName='Courier',
    leading=10
))
styles.add(ParagraphStyle(
    name='TableText',
    fontSize=8,
    textColor=colors.HexColor('#2C3E50'),
    leading=10
))
styles.add(ParagraphStyle(
    name='SmallText',
    fontSize=7,
    spaceAfter=4,
    textColor=colors.HexColor('#555555'),
    leading=9
))

def escape_html(text):
    """Escape special characters for ReportLab"""
    text = text.replace('&', '&amp;')
    text = text.replace('<', '&lt;')
    text = text.replace('>', '&gt;')
    return text

def parse_markdown_to_pdf(md_file, pdf_file, title):
    """Convert markdown file to PDF with proper formatting"""
    
    # Read markdown file
    with open(md_file, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Create PDF
    doc = SimpleDocTemplate(
        pdf_file,
        pagesize=letter,
        rightMargin=0.75*inch,
        leftMargin=0.75*inch,
        topMargin=0.75*inch,
        bottomMargin=0.75*inch
    )
    
    story = []
    
    # Add header
    story.append(Paragraph("THE SECTION 8 CASHFLOW SYSTEM™", styles['Title1']))
    story.append(Paragraph(title, styles['Title2']))
    story.append(Spacer(1, 12))
    
    # Parse markdown content
    lines = content.split('\n')
    i = 0
    in_table = False
    table_data = []
    in_code_block = False
    code_block_lines = []
    
    while i < len(lines):
        line = lines[i].rstrip()
        
        # Skip front matter and main title lines
        if i < 10 and (line.startswith('#') or line.startswith('##') or line.startswith('**')):
            i += 1
            continue
        
        # Handle horizontal rules
        if line.strip() in ['---', '***', '___']:
            story.append(Spacer(1, 6))
            i += 1
            continue
        
        # Handle code blocks
        if line.startswith('```'):
            if in_code_block:
                # End code block
                if code_block_lines:
                    code_text = '\n'.join(code_block_lines)
                    story.append(Paragraph(f"<font name='Courier' size='7'>{escape_html(code_text)}</font>", styles['CodeBlock']))
                code_block_lines = []
                in_code_block = False
            else:
                # Start code block
                in_code_block = True
            i += 1
            continue
        
        if in_code_block:
            code_block_lines.append(line)
            i += 1
            continue
        
        # Handle tables
        if '|' in line and line.strip().startswith('|'):
            if not in_table:
                in_table = True
                table_data = []
            
            # Parse table row
            cells = [cell.strip() for cell in line.split('|')[1:-1]]
            
            # Skip separator rows
            if all(re.match(r'^-+$', cell.replace(':', '').strip()) for cell in cells if cell):
                i += 1
                continue
            
            table_data.append(cells)
            i += 1
            
            # Check if next line is still table
            if i >= len(lines) or '|' not in lines[i]:
                # End of table - create table
                if table_data:
                    # Create table with styling
                    t = Table(table_data, repeatRows=1)
                    t.setStyle(TableStyle([
                        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#2C3E50')),
                        ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
                        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
                        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
                        ('FONTSIZE', (0, 0), (-1, 0), 8),
                        ('FONTSIZE', (0, 1), (-1, -1), 7),
                        ('BOTTOMPADDING', (0, 0), (-1, 0), 8),
                        ('TOPPADDING', (0, 0), (-1, 0), 8),
                        ('GRID', (0, 0), (-1, -1), 0.5, colors.grey),
                        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
                    ]))
                    story.append(t)
                    story.append(Spacer(1, 10))
                in_table = False
                table_data = []
            continue
        
        # Handle headers
        if line.startswith('#### '):
            story.append(Paragraph(line[5:], styles['SubHeader']))
            i += 1
            continue
        elif line.startswith('### '):
            story.append(Paragraph(line[4:], styles['SectionHeader']))
            story.append(Spacer(1, 6))
            i += 1
            continue
        elif line.startswith('## '):
            # Major section - add page break before
            if story and len(story) > 5:
                story.append(PageBreak())
            story.append(Paragraph(line[3:], styles['SectionHeader']))
            story.append(Spacer(1, 6))
            i += 1
            continue
        elif line.startswith('# '):
            story.append(Paragraph(line[2:], styles['Title2']))
            i += 1
            continue
        
        # Handle checkboxes
        if line.strip().startswith('- [ ]') or line.strip().startswith('- [x]') or line.strip().startswith('- [X]'):
            checkbox = '☐' if '[ ]' in line else '☑'
            text = line.strip()[5:].strip()
            story.append(Paragraph(f"{checkbox} {escape_html(text)}", styles['BulletText']))
            i += 1
            continue
        
        # Handle bullet points
        if line.strip().startswith('- ') or line.strip().startswith('* '):
            text = line.strip()[2:]
            # Handle bold
            text = re.sub(r'\*\*(.*?)\*\*', r'<b>\1</b>', text)
            # Handle checkmarks and X marks
            text = text.replace('✅', '✓').replace('❌', '✗')
            story.append(Paragraph(f"• {text}", styles['BulletText']))
            i += 1
            continue
        
        # Handle numbered lists
        if re.match(r'^\d+\.\s', line.strip()):
            text = re.sub(r'^\d+\.\s', '', line.strip())
            text = re.sub(r'\*\*(.*?)\*\*', r'<b>\1</b>', text)
            story.append(Paragraph(text, styles['BulletText']))
            i += 1
            continue
        
        # Handle bold paragraphs
        if line.strip().startswith('**') and line.strip().endswith('**') and len(line.strip()) > 4:
            text = line.strip()[2:-2]
            story.append(Paragraph(f"<b>{escape_html(text)}</b>", styles['SubHeader']))
            i += 1
            continue
        
        # Handle regular paragraphs
        if line.strip():
            text = line.strip()
            # Convert markdown bold to HTML
            text = re.sub(r'\*\*(.*?)\*\*', r'<b>\1</b>', text)
            # Convert markdown italic to HTML
            text = re.sub(r'\*(.*?)\*', r'<i>\1</i>', text)
            # Handle inline code
            text = re.sub(r'`(.*?)`', r'<font name="Courier">\1</font>', text)
            
            # Escape remaining HTML except our tags
            parts = re.split(r'(<b>|</b>|<i>|</i>|<font.*?>|</font>)', text)
            for j in range(len(parts)):
                if not re.match(r'^</?[bi]>$', parts[j]) and not re.match(r'^</?font.*?>$', parts[j]):
                    parts[j] = parts[j].replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
            text = ''.join(parts)
            
            story.append(Paragraph(text, styles['CustomBody']))
        else:
            story.append(Spacer(1, 6))
        
        i += 1
    
    # Build PDF
    doc.build(story)
    print(f"✓ Created: {pdf_file}")

def main():
    """Generate all advanced toolkits"""
    
    base_dir = os.path.dirname(__file__)
    
    toolkits = [
        {
            'md': os.path.join(base_dir, 'TOOLKIT_Tenant_Screening_Framework.md'),
            'pdf': os.path.join(OUTPUT_DIR, 'Tenant_Screening_Framework.pdf'),
            'title': 'Tenant Screening Framework'
        },
        {
            'md': os.path.join(base_dir, 'TOOLKIT_Lease_Agreement_Templates.md'),
            'pdf': os.path.join(OUTPUT_DIR, 'Lease_Agreement_Templates.pdf'),
            'title': 'Lease Agreement Templates'
        },
        {
            'md': os.path.join(base_dir, 'TOOLKIT_Property_Compliance_Checklist.md'),
            'pdf': os.path.join(OUTPUT_DIR, 'Property_Compliance_Checklist.pdf'),
            'title': 'Property Compliance Checklist'
        },
        {
            'md': os.path.join(base_dir, 'TOOLKIT_Insider_Investor_Interviews.md'),
            'pdf': os.path.join(OUTPUT_DIR, 'Insider_Investor_Interviews.pdf'),
            'title': 'Insider Investor Interviews'
        }
    ]
    
    print("Generating Advanced Toolkits...")
    print("=" * 50)
    
    for toolkit in toolkits:
        if os.path.exists(toolkit['md']):
            parse_markdown_to_pdf(toolkit['md'], toolkit['pdf'], toolkit['title'])
        else:
            print(f"✗ Markdown file not found: {toolkit['md']}")
    
    print("=" * 50)
    print(f"All advanced toolkits generated in: {OUTPUT_DIR}")

if __name__ == "__main__":
    main()
