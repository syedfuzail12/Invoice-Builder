# Design Guidelines: Invoicing Web Application

## Design Approach

**Selected Approach:** Design System-Inspired with Reference to Modern SaaS Tools

Drawing inspiration from professional invoicing platforms like Stripe Invoicing, FreshBooks, and Linear's clean productivity aesthetic. The design prioritizes clarity, efficiency, and professional presentation suitable for business users.

**Key Principles:**
- Clean, professional interface that inspires trust
- Efficient form completion with smart defaults
- Clear visual hierarchy for form sections
- Live preview of invoice as it's being created

---

## Core Design Elements

### Typography
- **Primary Font:** Inter or DM Sans via Google Fonts (professional, excellent readability)
- **Headings:** 
  - Page title: text-3xl font-semibold
  - Section headers: text-lg font-medium
  - Field labels: text-sm font-medium
- **Body Text:** text-base for input fields, text-sm for helper text
- **Monospace:** Use for invoice numbers and currency values

### Layout System

**Spacing Primitives:** Tailwind units of 2, 4, 6, and 8
- Form field gaps: gap-6
- Section padding: p-6 or p-8
- Button padding: px-6 py-3
- Input padding: px-4 py-3

**Page Structure:**
- Max-width container: max-w-6xl mx-auto
- Two-column layout on desktop (lg:grid-cols-2):
  - Left: Invoice creation form (sticky or scrollable)
  - Right: Live invoice preview
- Single column on mobile/tablet with preview below form

---

## Component Library

### Form Components

**Input Fields:**
- Rounded corners: rounded-lg
- Border treatment: border with subtle shadow on focus
- Consistent height: h-12 for text inputs
- Clear labels above inputs with required indicators
- Placeholder text for guidance

**Logo Upload:**
- Square upload zone (aspect-ratio-square)
- Default company logo displayed initially
- Drag-and-drop area with "Change Logo" button overlay
- Preview of uploaded logo immediately visible
- Size: 120px × 120px display area

**Dropdown (Payment Terms):**
- Custom styled select with arrow icon
- Options clearly listed with descriptive text
- Highlights selected option distinctly

**Date Pickers:**
- Calendar icon within input field
- Native date picker on mobile
- Custom calendar UI on desktop with today highlighted
- Smart: Due date auto-calculates when payment term or issue date changes

**Currency Selector:**
- Dropdown with flag icons (optional visual enhancement)
- INR pre-selected and prominent
- Common currencies at top of list

### Navigation & Structure

**Header:**
- Application logo/name on left
- Minimal top navigation (if needed: Dashboard, Invoices, Settings)
- User profile/account menu on right
- Height: h-16

**Form Sections:**
- Group related fields with subtle background cards (rounded-xl with light background)
- Visual separators between major sections
- Progressive disclosure if form becomes complex

### Invoice Preview Panel

**Live Preview Card:**
- Professional invoice layout mimicking PDF output
- Real-time updates as user types
- Subtle paper-like appearance with shadow
- All entered information displayed formatted
- "Download PDF" button prominently placed below preview

### Buttons

**Primary Action (Generate PDF):**
- Size: px-8 py-4 text-base
- Rounded: rounded-lg
- Fixed or sticky position for easy access
- Clear iconography (download icon)

**Secondary Actions:**
- Clear/Reset form: Ghost button style
- Save as draft: Outlined button

---

## Interaction Patterns

**Form Behavior:**
- Auto-save to draft every 30 seconds
- Field validation on blur with inline error messages
- Required field indicators (asterisk or "Required" badge)
- Tab navigation follows logical flow

**Smart Features:**
- Invoice number suggests next available number
- Due date automatically updates when payment terms change
- Currency symbol appears next to amount fields

**Feedback:**
- Success toast when PDF generated
- Loading state during PDF generation
- Error messages inline with clear fix instructions

---

## Responsive Behavior

**Desktop (lg+):**
- Side-by-side form and preview
- Preview can be sticky while scrolling form

**Tablet (md):**
- Form full width
- Preview below in collapsible section or separate tab

**Mobile:**
- Single column
- Preview accessible via "Preview Invoice" button/tab
- Form fields stack naturally
- Larger touch targets (min h-12)

---

## Images

**No hero images required** - this is a utility application focused on form completion.

**Logo Placeholder:**
- Generic company logo icon as default
- Described as: Professional, minimal line-art building/business icon in neutral tone
- Placement: Top-left of invoice preview and in upload zone

---

## Accessibility

- All form fields have associated labels
- Color is not the only indicator of validation states
- Keyboard navigation fully supported
- Focus states clearly visible with outline
- Error messages announced to screen readers
- Date pickers accessible via keyboard